"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

interface Log {
  id: string;
  from: string;
  to: string;
  toEmail: string;
  subject: string;
  status: string;
  sentAt: string;
}

export default function RecentLogs() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 60000); // Refresh every minute
    return () => clearInterval(interval);
  }, []);

  async function fetchLogs() {
    try {
      const response = await fetch("/api/logs?limit=5");
      if (response.ok) {
        const data = await response.json();
        setLogs(data.logs);
      }
    } catch (err) {
      console.error("Error fetching logs:", err);
    } finally {
      setLoading(false);
    }
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive"> = {
      sent: "default",
      replied: "default",
      failed: "destructive",
      pending: "secondary",
    };
    return variants[status] || "secondary";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-slate-500 text-sm">Loading...</p>
        ) : logs.length === 0 ? (
          <p className="text-slate-500 text-sm">No logs yet</p>
        ) : (
          <div className="space-y-4">
            {logs.map((log) => (
              <div
                key={log.id}
                className="flex items-start justify-between p-3 rounded-lg bg-slate-50 border border-slate-100"
              >
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-900">
                    {log.from} → {log.to}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 truncate">
                    {log.subject}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    {new Date(log.sentAt).toLocaleTimeString()}
                  </p>
                </div>
                <Badge variant={getStatusBadge(log.status)}>{log.status}</Badge>
              </div>
            ))}

            <Link href="/admin/logs">
              <Button variant="outline" className="w-full mt-4">
                View All Logs
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
