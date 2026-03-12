import { PrismaClient } from "@prisma/client";
import nodemailer from "nodemailer";
import { getRandomTemplate, getRandomSenderName } from "@/lib/email-templates";
import { decryptPassword } from "@/lib/encryption";

const prisma = new PrismaClient();

interface SchedulerConfig {
  globalDailyLimit: number;
  sendWindowStart: string; // HH:MM format
  sendWindowEnd: string;
  replyProbability: number; // 0-1
}

export async function getSchedulerConfig(): Promise<SchedulerConfig> {
  const configs = await prisma.warmupConfig.findMany({
    where: {
      key: {
        in: [
          "global_daily_limit",
          "send_window_start",
          "send_window_end",
          "reply_probability",
        ],
      },
    },
  });

  const configMap = new Map(configs.map((c) => [c.key, c.value]));

  return {
    globalDailyLimit: parseInt(configMap.get("global_daily_limit") || "100"),
    sendWindowStart: configMap.get("send_window_start") || "08:00",
    sendWindowEnd: configMap.get("send_window_end") || "20:00",
    replyProbability: parseFloat(configMap.get("reply_probability") || "0.7"),
  };
}

function isWithinSendWindow(start: string, end: string): boolean {
  const now = new Date();
  const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  return currentTime >= start && currentTime <= end;
}

export async function runWarmupCycle() {
  try {
    console.log("[WARMUP] Starting warmup cycle...");
    const config = await getSchedulerConfig();

    // Check if within send window
    if (!isWithinSendWindow(config.sendWindowStart, config.sendWindowEnd)) {
      console.log("[WARMUP] Outside send window, skipping cycle");
      return;
    }

    // Get all active domains
    const domains = await prisma.domain.findMany({
      where: { isActive: true },
    });

    if (domains.length === 0) {
      console.log("[WARMUP] No active domains found");
      return;
    }

    console.log(`[WARMUP] Found ${domains.length} active domains`);

    // For each domain, decide if it should send in this cycle
    for (const domain of domains) {
      await processDomain(domain, config);
    }

    console.log("[WARMUP] Warmup cycle completed");
  } catch (error) {
    console.error("[WARMUP] Error in warmup cycle:", error);
  }
}

async function processDomain(domain: any, config: SchedulerConfig) {
  try {
    // Reset daily count if it's a new day
    const today = new Date().toDateString();
    const lastReset = domain.lastResetDate.toDateString();

    if (today !== lastReset) {
      await prisma.domain.update({
        where: { id: domain.id },
        data: {
          sentTodayCount: 0,
          lastResetDate: new Date(),
        },
      });
      domain.sentTodayCount = 0;
    }

    // Check daily limit
    if (domain.sentTodayCount >= domain.dailyLimit) {
      console.log(
        `[WARMUP] Domain ${domain.domain} reached daily limit (${domain.sentTodayCount}/${domain.dailyLimit})`,
      );
      return;
    }

    // Random decision to send (add jitter)
    const sendProbability = 0.4; // 40% chance to send in each cycle
    if (Math.random() > sendProbability) {
      return;
    }

    // Get all other domains as potential recipients
    const otherDomains = await prisma.domain.findMany({
      where: {
        id: { not: domain.id },
        isActive: true,
      },
    });

    if (otherDomains.length === 0) {
      console.log(`[WARMUP] No other domains available for ${domain.domain}`);
      return;
    }

    // Pick a random recipient
    const recipientDomain =
      otherDomains[Math.floor(Math.random() * otherDomains.length)];

    // Send email
    await sendWarmupEmail(domain, recipientDomain, config);
  } catch (error) {
    console.error(`[WARMUP] Error processing domain ${domain.domain}:`, error);
  }
}

async function sendWarmupEmail(
  fromDomain: any,
  toDomain: any,
  config: SchedulerConfig,
) {
  try {
    // Get template
    const template = getRandomTemplate();
    const senderName = getRandomSenderName();

    // Decrypt passwords
    const smtpPassword = decryptPassword(fromDomain.smtpPassword);

    // Create transporter
    const transporter = nodemailer.createTransport({
      host: fromDomain.smtpHost,
      port: fromDomain.smtpPort,
      secure: fromDomain.smtpPort === 465,
      auth: {
        user: fromDomain.smtpUser,
        pass: smtpPassword,
      },
    });

    // Prepare email
    const mailOptions = {
      from: `${senderName} <${fromDomain.fromEmail}>`,
      to: toDomain.fromEmail,
      subject: template.subject,
      text: template.body,
      html: `<p>${template.body.replace(/\n/g, "<br>")}</p>`,
      headers: {
        "X-Warmup": "true",
        "X-Warmup-From": fromDomain.id,
        "X-Warmup-To": toDomain.id,
      },
    };

    // Send email
    const info = await transporter.sendMail(mailOptions);

    // Log success
    await prisma.warmupLog.create({
      data: {
        fromDomainId: fromDomain.id,
        toDomainId: toDomain.id,
        toEmail: toDomain.fromEmail,
        subject: template.subject,
        body: template.body,
        status: "sent",
        sentAt: new Date(),
      },
    });

    // Update domain sent count
    await prisma.domain.update({
      where: { id: fromDomain.id },
      data: {
        sentTodayCount: { increment: 1 },
      },
    });

    console.log(
      `[WARMUP] Email sent from ${fromDomain.domain} to ${toDomain.domain}`,
    );
  } catch (error) {
    console.error(
      `[WARMUP] Failed to send email from ${fromDomain.domain} to ${toDomain.domain}:`,
      error,
    );

    // Log failure
    await prisma.warmupLog.create({
      data: {
        fromDomainId: fromDomain.id,
        toDomainId: toDomain.id,
        toEmail: toDomain.fromEmail,
        subject: "Failed to generate",
        body: "Failed to generate",
        status: "failed",
        errorMessage: error instanceof Error ? error.message : "Unknown error",
        sentAt: new Date(),
      },
    });
  }
}
