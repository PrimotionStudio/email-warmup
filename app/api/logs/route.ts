import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const domainId = url.searchParams.get("domainId");
    const status = url.searchParams.get("status");
    const startDate = url.searchParams.get("startDate");
    const endDate = url.searchParams.get("endDate");
    const page = parseInt(url.searchParams.get("page") || "1");
    const limit = parseInt(url.searchParams.get("limit") || "50");

    const where: any = {};

    if (domainId) {
      where.OR = [{ fromDomainId: domainId }, { toDomainId: domainId }];
    }

    if (status) {
      where.status = status;
    }

    if (startDate || endDate) {
      where.sentAt = {};
      if (startDate) {
        where.sentAt.gte = new Date(startDate);
      }
      if (endDate) {
        where.sentAt.lte = new Date(endDate);
      }
    }

    // Get total count
    const total = await prisma.warmupLog.count({ where });

    // Get paginated logs with domain info
    const logs = await prisma.warmupLog.findMany({
      where,
      include: {
        fromDomain: {
          select: { domain: true },
        },
        toDomain: {
          select: { domain: true },
        },
      },
      orderBy: { sentAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    });

    return NextResponse.json({
      logs: logs.map((log) => ({
        id: log.id,
        from: log.fromDomain?.domain || "Unknown",
        to: log.toDomain?.domain || "Unknown",
        toEmail: log.toEmail,
        subject: log.subject,
        status: log.status,
        sentAt: log.sentAt,
        repliedAt: log.repliedAt,
        errorMessage: log.errorMessage,
      })),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching logs:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

// Export logs to CSV
export async function POST(request: NextRequest) {
  try {
    const url = new URL(request.url);
    if (url.searchParams.get("export") !== "csv") {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const domainId = url.searchParams.get("domainId");
    const status = url.searchParams.get("status");

    const where: any = {};

    if (domainId) {
      where.OR = [{ fromDomainId: domainId }, { toDomainId: domainId }];
    }

    if (status) {
      where.status = status;
    }

    const logs = await prisma.warmupLog.findMany({
      where,
      include: {
        fromDomain: { select: { domain: true } },
        toDomain: { select: { domain: true } },
      },
      orderBy: { sentAt: "desc" },
      take: 10000, // Limit to 10k rows
    });

    // Convert to CSV
    const csv = convertLogsToCSV(logs);

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": 'attachment; filename="warmup-logs.csv"',
      },
    });
  } catch (error) {
    console.error("Error exporting logs:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

function convertLogsToCSV(logs: any[]): string {
  const headers = [
    "From",
    "To",
    "Email",
    "Subject",
    "Status",
    "Sent At",
    "Replied At",
    "Error",
  ];
  const rows = logs.map((log) => [
    log.fromDomain?.domain || "Unknown",
    log.toDomain?.domain || "Unknown",
    log.toEmail,
    `"${log.subject.replace(/"/g, '""')}"`,
    log.status,
    log.sentAt.toISOString(),
    log.repliedAt?.toISOString() || "",
    log.errorMessage ? `"${log.errorMessage.replace(/"/g, '""')}"` : "",
  ]);

  return [headers, ...rows].map((row) => row.join(",")).join("\n");
}
