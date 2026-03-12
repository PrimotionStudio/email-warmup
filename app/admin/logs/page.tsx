"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import DashboardHeader from "@/components/admin/dashboard-header";
import LogsTable from "@/components/admin/logs-table";
import LogsFilters from "@/components/admin/logs-filters";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

interface Log {
  id: string;
  from: string;
  to: string;
  toEmail: string;
  subject: string;
  status: string;
  sentAt: string;
}

interface LogsResponse {
  logs: Log[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export default function LogsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [data, setData] = useState<LogsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  // Filter state
  const [domainId, setDomainId] = useState(searchParams.get("domainId") || "");
  const [status, setStatus] = useState(searchParams.get("status") || "");
  const [page, setPage] = useState(parseInt(searchParams.get("page") || "1"));

  useEffect(() => {
    fetchLogs();
  }, [domainId, status, page]);

  async function fetchLogs() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (domainId) params.append("domainId", domainId);
      if (status) params.append("status", status);
      params.append("page", page.toString());
      params.append("limit", "25");

      const response = await fetch(`/api/logs?${params}`);
      if (response.ok) {
        const result: LogsResponse = await response.json();
        setData(result);
      }
    } catch (err) {
      console.error("Error fetching logs:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleExportCSV() {
    setExporting(true);
    try {
      const params = new URLSearchParams();
      if (domainId) params.append("domainId", domainId);
      if (status) params.append("status", status);
      params.append("export", "csv");

      const response = await fetch(`/api/logs?${params}`, { method: "POST" });
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `warmup-logs-${new Date().toISOString().split("T")[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (err) {
      console.error("Error exporting logs:", err);
    } finally {
      setExporting(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <DashboardHeader onLogout={handleLogout} />

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Activity Logs</h1>
            <p className="text-sm text-slate-500 mt-1">
              View all warmup email activity
            </p>
          </div>
          <Button
            onClick={handleExportCSV}
            disabled={exporting}
            variant="outline"
          >
            <Download className="w-4 h-4 mr-2" />
            {exporting ? "Exporting..." : "Export CSV"}
          </Button>
        </div>

        <LogsFilters
          domainId={domainId}
          status={status}
          onDomainChange={setDomainId}
          onStatusChange={setStatus}
          onReset={() => {
            setDomainId("");
            setStatus("");
            setPage(1);
          }}
        />

        <LogsTable
          data={data}
          loading={loading}
          page={page}
          onPageChange={setPage}
        />
      </div>
    </main>
  );
}
