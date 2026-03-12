import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Initializing database...");

  // Create default config values if they don't exist
  const configs = [
    { key: "global_daily_limit", value: "100" },
    { key: "send_window_start", value: "08:00" },
    { key: "send_window_end", value: "20:00" },
    { key: "reply_probability", value: "0.7" },
    { key: "last_scheduler_run", value: new Date().toISOString() },
  ];

  for (const config of configs) {
    await prisma.warmupConfig.upsert({
      where: { key: config.key },
      update: {},
      create: config,
    });
  }

  console.log("Database initialized successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
