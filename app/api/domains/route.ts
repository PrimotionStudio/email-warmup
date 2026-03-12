import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { encryptPassword, decryptPassword } from "@/lib/encryption";

const prisma = new PrismaClient();

export async function GET() {
  try {
    const domains = await prisma.domain.findMany({
      select: {
        id: true,
        domain: true,
        smtpHost: true,
        smtpPort: true,
        smtpUser: true,
        fromName: true,
        fromEmail: true,
        dailyLimit: true,
        isActive: true,
        sentTodayCount: true,
        createdAt: true,
        // Don't return passwords
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(domains);
  } catch (error) {
    console.error("Error fetching domains:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate required fields
    const required = [
      "domain",
      "smtpHost",
      "smtpPort",
      "smtpUser",
      "smtpPassword",
      "imapHost",
      "imapPort",
      "imapUser",
      "imapPassword",
      "fromName",
      "fromEmail",
      "dailyLimit",
    ];

    for (const field of required) {
      if (!body[field]) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 },
        );
      }
    }

    // Check if domain already exists
    const existing = await prisma.domain.findUnique({
      where: { domain: body.domain },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Domain already exists" },
        { status: 400 },
      );
    }

    // Encrypt passwords
    const encryptedSmtpPassword = encryptPassword(body.smtpPassword);
    const encryptedImapPassword = encryptPassword(body.imapPassword);

    // Create domain
    const domain = await prisma.domain.create({
      data: {
        domain: body.domain,
        smtpHost: body.smtpHost,
        smtpPort: parseInt(body.smtpPort),
        smtpUser: body.smtpUser,
        smtpPassword: encryptedSmtpPassword,
        imapHost: body.imapHost,
        imapPort: parseInt(body.imapPort),
        imapUser: body.imapUser,
        imapPassword: encryptedImapPassword,
        fromName: body.fromName,
        fromEmail: body.fromEmail,
        dailyLimit: parseInt(body.dailyLimit),
        isActive: body.isActive !== false,
      },
    });

    return NextResponse.json(domain, { status: 201 });
  } catch (error) {
    console.error("Error creating domain:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
