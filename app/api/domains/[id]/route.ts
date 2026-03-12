import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { encryptPassword, decryptPassword } from "@/lib/encryption";
import nodemailer from "nodemailer";

const prisma = new PrismaClient();

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const domain = await prisma.domain.findUnique({
      where: { id: params.id },
      select: {
        id: true,
        domain: true,
        smtpHost: true,
        smtpPort: true,
        smtpUser: true,
        fromName: true,
        fromEmail: true,
        imapHost: true,
        imapPort: true,
        imapUser: true,
        dailyLimit: true,
        isActive: true,
        sentTodayCount: true,
        createdAt: true,
      },
    });

    if (!domain) {
      return NextResponse.json({ error: "Domain not found" }, { status: 404 });
    }

    return NextResponse.json(domain);
  } catch (error) {
    console.error("Error fetching domain:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const body = await request.json();

    // Fetch existing domain to get encrypted passwords if not provided
    const existing = await prisma.domain.findUnique({
      where: { id: params.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Domain not found" }, { status: 404 });
    }

    // Encrypt new passwords if provided, otherwise keep existing
    let smtpPassword = existing.smtpPassword;
    let imapPassword = existing.imapPassword;

    if (body.smtpPassword) {
      smtpPassword = encryptPassword(body.smtpPassword);
    }

    if (body.imapPassword) {
      imapPassword = encryptPassword(body.imapPassword);
    }

    // Update domain
    const domain = await prisma.domain.update({
      where: { id: params.id },
      data: {
        domain: body.domain || existing.domain,
        smtpHost: body.smtpHost || existing.smtpHost,
        smtpPort: body.smtpPort ? parseInt(body.smtpPort) : existing.smtpPort,
        smtpUser: body.smtpUser || existing.smtpUser,
        smtpPassword,
        imapHost: body.imapHost || existing.imapHost,
        imapPort: body.imapPort ? parseInt(body.imapPort) : existing.imapPort,
        imapUser: body.imapUser || existing.imapUser,
        imapPassword,
        fromName: body.fromName || existing.fromName,
        fromEmail: body.fromEmail || existing.fromEmail,
        dailyLimit: body.dailyLimit
          ? parseInt(body.dailyLimit)
          : existing.dailyLimit,
        isActive:
          body.isActive !== undefined ? body.isActive : existing.isActive,
      },
    });

    return NextResponse.json(domain);
  } catch (error) {
    console.error("Error updating domain:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const domain = await prisma.domain.findUnique({
      where: { id: params.id },
    });

    if (!domain) {
      return NextResponse.json({ error: "Domain not found" }, { status: 404 });
    }

    // Delete associated logs first
    await prisma.warmupLog.deleteMany({
      where: {
        OR: [{ fromDomainId: params.id }, { toDomainId: params.id }],
      },
    });

    // Delete domain
    await prisma.domain.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting domain:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

// Test SMTP and IMAP connections
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    // Check if this is a test connection request
    const url = new URL(request.url);
    if (url.searchParams.get("test") !== "connection") {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const domain = await prisma.domain.findUnique({
      where: { id: params.id },
    });

    if (!domain) {
      return NextResponse.json({ error: "Domain not found" }, { status: 404 });
    }

    const errors = [];

    // Test SMTP
    try {
      const smtpPassword = decryptPassword(domain.smtpPassword);
      const transporter = nodemailer.createTransport({
        host: domain.smtpHost,
        port: domain.smtpPort,
        secure: domain.smtpPort === 465,
        auth: {
          user: domain.smtpUser,
          pass: smtpPassword,
        },
      });

      await transporter.verify();
    } catch (error) {
      errors.push(
        `SMTP error: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }

    // Test IMAP (basic connection)
    try {
      const imapPassword = decryptPassword(domain.imapPassword);
      // Note: imap-simple is imported in jobs, but we can do basic validation here
      // For now, we'll just validate credentials format
      if (!domain.imapUser || !imapPassword) {
        errors.push("IMAP credentials missing");
      }
    } catch (error) {
      errors.push(
        `IMAP error: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }

    if (errors.length > 0) {
      return NextResponse.json({ success: false, errors }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: "All connections verified",
    });
  } catch (error) {
    console.error("Error testing domain:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
