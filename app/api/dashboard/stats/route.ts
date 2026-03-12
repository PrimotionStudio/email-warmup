import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  try {
    // Get domain count
    const totalDomains = await prisma.domain.count();
    const activeDomains = await prisma.domain.count({
      where: { isActive: true },
    });

    // Get today's stats
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const sentToday = await prisma.warmupLog.count({
      where: {
        sentAt: { gte: today },
        status: { in: ["sent", "replied"] },
      },
    });

    const failedToday = await prisma.warmupLog.count({
      where: {
        sentAt: { gte: today },
        status: "failed",
      },
    });

    // Get this week stats
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    const sentThisWeek = await prisma.warmupLog.count({
      where: {
        sentAt: { gte: weekAgo },
        status: { in: ["sent", "replied"] },
      },
    });

    // Get success rate (last 30 days)
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const totalLogs = await prisma.warmupLog.count({
      where: {
        sentAt: { gte: thirtyDaysAgo },
      },
    });

    const successLogs = await prisma.warmupLog.count({
      where: {
        sentAt: { gte: thirtyDaysAgo },
        status: { in: ["sent", "replied"] },
      },
    });

    const successRate =
      totalLogs > 0 ? ((successLogs / totalLogs) * 100).toFixed(1) : 0;

    // Get daily send volume for last 30 days
    const dailyVolume = await getDailyVolumeData();

    // Calculate next scheduled run
    const nextRun = calculateNextScheduledRun();

    return NextResponse.json({
      summary: {
        totalDomains,
        activeDomains,
        sentToday,
        failedToday,
        sentThisWeek,
        successRate: parseFloat(String(successRate)),
      },
      dailyVolume,
      nextScheduledRun: nextRun,
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

async function getDailyVolumeData(): Promise<any[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const data = [];

  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);

    const count = await prisma.warmupLog.count({
      where: {
        sentAt: {
          gte: date,
          lt: nextDate,
        },
        status: { in: ["sent", "replied"] },
      },
    });

    data.push({
      date: date.toISOString().split("T")[0],
      count,
    });
  }

  return data;
}

function calculateNextScheduledRun(): string {
  const now = new Date();

  // Warmup scheduler runs every 30 minutes
  const minutes = now.getMinutes();
  const nextMinutes = Math.ceil(minutes / 30) * 30;

  if (nextMinutes >= 60) {
    const nextHour = new Date(now);
    nextHour.setHours(nextHour.getHours() + 1);
    nextHour.setMinutes(0);
    return nextHour.toISOString();
  } else {
    const nextRun = new Date(now);
    nextRun.setMinutes(nextMinutes);
    return nextRun.toISOString();
  }
}
