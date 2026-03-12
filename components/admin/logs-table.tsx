"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Log {
  id: string;
  from: string;
  to: string;
  toEmail: string;
  subject: string;
  status: string;
  sentAt: string;
}

interface LogsTableProps {
  data: {
    logs: Log[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  } | null;
  loading: boolean;
  page: number;
  onPageChange: (page: number) => void;
}

export default function LogsTable({
  data,
  loading,
  page,
  onPageChange,
}: LogsTableProps) {
  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive"> = {
      sent: "default",
      replied: "default",
      failed: "destructive",
      pending: "secondary",
    };
    return variants[status] || "secondary";
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-slate-500">Loading logs...</p>
        </CardContent>
      </Card>
    );
  }

  if (!data || data.logs.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-slate-500 text-center">No logs found</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Logs ({data.pagination.total} total)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>From</TableHead>
                <TableHead>To</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Sent At</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.logs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="font-medium">{log.from}</TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{log.to}</p>
                      <p className="text-xs text-slate-500">{log.toEmail}</p>
                    </div>
                  </TableCell>
                  <TableCell className="max-w-xs truncate">
                    {log.subject}
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadge(log.status)}>
                      {log.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">
                    {new Date(log.sentAt).toLocaleString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {data.pagination.pages > 1 && (
          <div className="flex items-center justify-between mt-6">
            <p className="text-sm text-slate-600">
              Page {page} of {data.pagination.pages}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(page - 1)}
                disabled={page === 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(page + 1)}
                disabled={page === data.pagination.pages}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
