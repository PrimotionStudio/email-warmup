import cron from "node-cron";
import { runWarmupCycle } from "./warmup-scheduler";
import { runImapPoller } from "./imap-poller";

let warmupScheduler: cron.ScheduledTask | null = null;
let imapScheduler: cron.ScheduledTask | null = null;

export function startJobSchedulers() {
  console.log("[JOBS] Starting background job schedulers...");

  // Run warmup cycle every 30 minutes
  warmupScheduler = cron.schedule("*/30 * * * *", async () => {
    console.log("[JOBS] Running warmup scheduler...");
    try {
      await runWarmupCycle();
    } catch (error) {
      console.error("[JOBS] Error in warmup scheduler:", error);
    }
  });

  // Run IMAP poller every 15 minutes
  imapScheduler = cron.schedule("*/15 * * * *", async () => {
    console.log("[JOBS] Running IMAP poller...");
    try {
      await runImapPoller();
    } catch (error) {
      console.error("[JOBS] Error in IMAP poller:", error);
    }
  });

  console.log("[JOBS] Scheduled: Warmup cycle every 30 minutes");
  console.log("[JOBS] Scheduled: IMAP poller every 15 minutes");
}

export function stopJobSchedulers() {
  console.log("[JOBS] Stopping background job schedulers...");

  if (warmupScheduler) {
    warmupScheduler.stop();
    warmupScheduler = null;
  }

  if (imapScheduler) {
    imapScheduler.stop();
    imapScheduler = null;
  }

  console.log("[JOBS] Job schedulers stopped");
}

export function isJobsRunning(): boolean {
  return warmupScheduler !== null && imapScheduler !== null;
}
