import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  try {
    const configs = await prisma.warmupConfig.findMany();
    const configMap = Object.fromEntries(configs.map((c) => [c.key, c.value]));

    return NextResponse.json(configMap);
  } catch (error) {
    console.error("Error fetching config:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();

    const updates = [];

    // Update each config key
    for (const [key, value] of Object.entries(body)) {
      updates.push(
        prisma.warmupConfig.upsert({
          where: { key },
          update: { value: String(value) },
          create: { key, value: String(value) },
        }),
      );
    }

    await Promise.all(updates);

    // Fetch updated config
    const configs = await prisma.warmupConfig.findMany();
    const configMap = Object.fromEntries(configs.map((c) => [c.key, c.value]));

    return NextResponse.json(configMap);
  } catch (error) {
    console.error("Error updating config:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
