import { PrismaClient } from "@prisma/client";
import { simpleParser } from "mailparser";
import { connect, ImapSimple } from "imap-simple";
import nodemailer from "nodemailer";
import { getRandomReplyTemplate } from "@/lib/email-templates";
import { decryptPassword } from "@/lib/encryption";

const prisma = new PrismaClient();

interface ReplyProbability {
  value: number;
}

async function getReplyProbability(): Promise<number> {
  const config = await prisma.warmupConfig.findUnique({
    where: { key: "reply_probability" },
  });
  return parseFloat(config?.value || "0.7");
}

export async function runImapPoller() {
  try {
    console.log("[IMAP] Starting IMAP polling cycle...");
    const domains = await prisma.domain.findMany({
      where: { isActive: true },
    });

    for (const domain of domains) {
      await pollDomain(domain);
    }

    console.log("[IMAP] IMAP polling cycle completed");
  } catch (error) {
    console.error("[IMAP] Error in IMAP polling:", error);
  }
}

async function pollDomain(domain: any) {
  let connection: ImapSimple | null = null;
  try {
    console.log(`[IMAP] Polling domain: ${domain.domain}`);

    // Decrypt password
    const imapPassword = decryptPassword(domain.imapPassword);

    // Connect to IMAP
    connection = await connect({
      imap: {
        user: domain.imapUser,
        password: imapPassword,
        host: domain.imapHost,
        port: domain.imapPort,
        tls: domain.imapPort === 993,
        authTimeout: 10000,
      },
    });

    // Process new emails in inbox
    await processNewEmails(connection, domain);

    // Check spam folder and move warmup emails to inbox
    await cleanupSpamFolder(connection, domain);

    console.log(`[IMAP] Successfully polled ${domain.domain}`);
  } catch (error) {
    console.error(`[IMAP] Error polling domain ${domain.domain}:`, error);
  } finally {
    if (connection) {
      try {
        await connection.end();
      } catch (e) {
        console.error(
          `[IMAP] Error closing connection for ${domain.domain}:`,
          e,
        );
      }
    }
  }
}

async function processNewEmails(connection: ImapSimple, domain: any) {
  try {
    // Open inbox
    await connection.openBox("INBOX", false);

    // Search for unread emails
    const searchCriteria = ["UNSEEN"];
    const searchResults = await connection.search(searchCriteria);

    if (searchResults.length === 0) {
      console.log(`[IMAP] No unread emails in ${domain.domain}`);
      return;
    }

    console.log(
      `[IMAP] Found ${searchResults.length} unread emails in ${domain.domain}`,
    );

    const replyProb = await getReplyProbability();

    for (const message of searchResults) {
      try {
        // Get message structure
        const struct = await connection.getMailContent(message);

        if (!struct) continue;

        // Check for warmup header
        const headers = struct.headers || {};
        const isWarmup =
          headers["x-warmup"] === "true" || headers["x-warmup"] === ["true"];

        if (!isWarmup) {
          continue;
        }

        // Mark as read
        await connection.addFlags(message.uid, "\\Seen");

        // Extract email info
        const from = Array.isArray(headers.from)
          ? headers.from[0]
          : headers.from;
        const subject = Array.isArray(headers.subject)
          ? headers.subject[0]
          : headers.subject;

        console.log(
          `[IMAP] Processing warmup email from ${from} to ${domain.domain}`,
        );

        // Decide if we should reply
        if (Math.random() < replyProb) {
          await sendReply(domain, from, subject);
        }

        // Log as received/read
        await prisma.warmupLog.updateMany({
          where: {
            toDomainId: domain.id,
            toEmail: domain.fromEmail,
            subject: subject || "Unknown",
            status: "sent",
          },
          data: {
            status: "replied",
            repliedAt: new Date(),
          },
        });
      } catch (error) {
        console.error(
          `[IMAP] Error processing message in ${domain.domain}:`,
          error,
        );
      }
    }
  } catch (error) {
    console.error(
      `[IMAP] Error processing new emails in ${domain.domain}:`,
      error,
    );
  }
}

async function cleanupSpamFolder(connection: ImapSimple, domain: any) {
  try {
    // Try common spam folder names
    const spamFolders = ["[Gmail]/Spam", "Junk", "Spam", "SPAM"];

    for (const folderName of spamFolders) {
      try {
        const boxes = await connection.getBoxes();
        const spamBox = findBox(boxes, folderName);

        if (!spamBox) {
          continue;
        }

        await connection.openBox(spamBox.name, false);

        // Search for warmup emails
        const searchResults = await connection.search(["ALL"]);

        for (const message of searchResults) {
          try {
            const struct = await connection.getMailContent(message);
            if (!struct) continue;

            const headers = struct.headers || {};
            const isWarmup =
              headers["x-warmup"] === "true" ||
              headers["x-warmup"] === ["true"];

            if (isWarmup) {
              // Move to inbox
              await connection.moveToBox(message.uid, "INBOX");
              console.log(
                `[IMAP] Moved warmup email from ${spamBox.name} to INBOX`,
              );
            }
          } catch (error) {
            console.error(`[IMAP] Error processing spam message:`, error);
          }
        }
      } catch (error) {
        // Folder doesn't exist, continue
        continue;
      }
    }
  } catch (error) {
    console.error(
      `[IMAP] Error cleaning spam folder in ${domain.domain}:`,
      error,
    );
  }
}

function findBox(boxes: any, name: string): any {
  for (const box of Object.values(boxes)) {
    if (typeof box === "object" && box !== null) {
      const boxObj = box as any;
      if (boxObj.name === name) {
        return boxObj;
      }
      if (boxObj.children) {
        const found = findBox(boxObj.children, name);
        if (found) return found;
      }
    }
  }
  return null;
}

async function sendReply(
  domain: any,
  replyTo: string,
  originalSubject: string,
) {
  try {
    const template = getRandomReplyTemplate();
    const subject = template.subject.replace(
      "{original_subject}",
      originalSubject || "Your Email",
    );

    // Decrypt password
    const smtpPassword = decryptPassword(domain.smtpPassword);

    // Create transporter
    const transporter = nodemailer.createTransport({
      host: domain.smtpHost,
      port: domain.smtpPort,
      secure: domain.smtpPort === 465,
      auth: {
        user: domain.smtpUser,
        pass: smtpPassword,
      },
    });

    // Send reply
    await transporter.sendMail({
      from: domain.fromEmail,
      to: replyTo,
      subject,
      text: template.body,
      html: `<p>${template.body.replace(/\n/g, "<br>")}</p>`,
      headers: {
        "X-Warmup": "true",
        "X-Warmup-Reply": "true",
      },
    });

    console.log(`[IMAP] Sent reply to ${replyTo}`);
  } catch (error) {
    console.error(`[IMAP] Error sending reply:`, error);
  }
}
