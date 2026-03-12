"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardHeader from "@/components/admin/dashboard-header";
import StatsCards from "@/components/admin/stats-cards";
import ActivityChart from "@/components/admin/activity-chart";
import RecentLogs from "@/components/admin/recent-logs";
import ScheduleCountdown from "@/components/admin/schedule-countdown";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface Stats {
  summary: {
    totalDomains: number;
    activeDomains: number;
    sentToday: number;
    failedToday: number;
    sentThisWeek: number;
    successRate: number;
  };
  dailyVolume: Array<{ date: string; count: number }>;
  nextScheduledRun: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  async function fetchStats() {
    try {
      const response = await fetch("/api/dashboard/stats");
      if (!response.ok) throw new Error("Failed to fetch stats");
      const data = await response.json();
      setStats(data);
      setLastUpdate(new Date());
      setError("");
    } catch (err) {
      setError("Failed to load dashboard data");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
  }

  async function triggerWarmup() {
    try {
      const response = await fetch("/api/warmup/trigger", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "warmup" }),
      });
      if (response.ok) {
        await fetchStats();
      }
    } catch (err) {
      console.error("Error triggering warmup:", err);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <DashboardHeader onLogout={handleLogout} />

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-96">
            <p className="text-slate-500">Loading dashboard...</p>
          </div>
        ) : stats ? (
          <>
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
                <p className="text-sm text-slate-500 mt-1">
                  Last updated: {lastUpdate.toLocaleTimeString()}
                </p>
              </div>
              <div className="flex gap-2">
                <Button onClick={triggerWarmup} variant="outline">
                  Trigger Warmup
                </Button>
                <Button onClick={fetchStats} variant="outline">
                  Refresh
                </Button>
              </div>
            </div>

            <StatsCards summary={stats.summary} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <ActivityChart data={stats.dailyVolume} />
              </div>
              <div>
                <ScheduleCountdown nextRun={stats.nextScheduledRun} />
              </div>
            </div>

            <RecentLogs />
          </>
        ) : null}
      </div>
    </main>
  );
}
