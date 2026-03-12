"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock } from "lucide-react";
import { useState, useEffect } from "react";

interface ScheduleCountdownProps {
  nextRun: string;
}

export default function ScheduleCountdown({ nextRun }: ScheduleCountdownProps) {
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const calculateTimeLeft = () => {
      const targetTime = new Date(nextRun).getTime();
      const now = new Date().getTime();
      const difference = targetTime - now;

      if (difference <= 0) {
        setTimeLeft("Running...");
        return;
      }

      const minutes = Math.floor((difference / 1000 / 60) % 60);
      const seconds = Math.floor((difference / 1000) % 60);

      setTimeLeft(`${minutes}m ${seconds}s`);
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [nextRun]);

  const nextRunTime = new Date(nextRun).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="w-5 h-5" />
          Next Scheduled Run
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-sm text-slate-600 mb-1">Time</p>
          <p className="text-2xl font-mono font-bold">{nextRunTime}</p>
        </div>

        <div className="bg-blue-50 rounded-lg p-3">
          <p className="text-sm text-slate-600 mb-1">Countdown</p>
          <p className="text-xl font-mono font-bold text-blue-600">
            {timeLeft}
          </p>
        </div>

        <div className="bg-slate-50 rounded-lg p-3">
          <p className="text-xs text-slate-600">
            Warmup cycle runs every 30 minutes during configured send window.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
