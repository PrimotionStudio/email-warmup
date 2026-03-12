import { NextRequest, NextResponse } from "next/server";
import { runWarmupCycle } from "@/lib/jobs/warmup-scheduler";
import { runImapPoller } from "@/lib/jobs/imap-poller";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const type = body.type || "warmup"; // warmup or imap

    console.log(`[API] Manual trigger for: ${type}`);

    if (type === "warmup") {
      await runWarmupCycle();
      return NextResponse.json({
        success: true,
        message: "Warmup cycle triggered",
      });
    } else if (type === "imap") {
      await runImapPoller();
      return NextResponse.json({
        success: true,
        message: "IMAP poller triggered",
      });
    } else {
      return NextResponse.json({ error: "Invalid type" }, { status: 400 });
    }
  } catch (error) {
    console.error("Error triggering warmup:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
