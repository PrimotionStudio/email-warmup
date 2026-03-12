"use client";

import { useState } from "react";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Edit, Trash2, Power, PowerOff } from "lucide-react";

interface Domain {
  id: string;
  domain: string;
  smtpHost: string;
  fromEmail: string;
  dailyLimit: number;
  isActive: boolean;
  sentTodayCount: number;
}

interface DomainsListProps {
  domains: Domain[];
  loading: boolean;
  onRefresh: () => void;
  onEdit: (id: string) => void;
  onDelete: () => void;
}

export default function DomainsList({
  domains,
  loading,
  onRefresh,
  onEdit,
  onDelete,
}: DomainsListProps) {
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [toggling, setToggling] = useState<string | null>(null);

  async function handleDelete() {
    if (!deleteId) return;

    try {
      const response = await fetch(`/api/domains/${deleteId}`, {
        method: "DELETE",
      });
      if (response.ok) {
        onDelete();
        setDeleteId(null);
      }
    } catch (err) {
      console.error("Error deleting domain:", err);
    }
  }

  async function handleToggleActive(id: string, isActive: boolean) {
    setToggling(id);
    try {
      const response = await fetch(`/api/domains/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !isActive }),
      });
      if (response.ok) {
        onRefresh();
      }
    } catch (err) {
      console.error("Error toggling domain:", err);
    } finally {
      setToggling(null);
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-slate-500">Loading domains...</p>
        </CardContent>
      </Card>
    );
  }

  if (domains.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-slate-500 text-center">
            No domains configured yet.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>All Domains</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Domain</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Daily Limit</TableHead>
                  <TableHead>Sent Today</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {domains.map((domain) => (
                  <TableRow key={domain.id}>
                    <TableCell className="font-medium">
                      {domain.domain}
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">
                      {domain.fromEmail}
                    </TableCell>
                    <TableCell>{domain.dailyLimit}</TableCell>
                    <TableCell>
                      <span
                        className={
                          domain.sentTodayCount >= domain.dailyLimit
                            ? "text-red-600 font-medium"
                            : ""
                        }
                      >
                        {domain.sentTodayCount}/{domain.dailyLimit}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={domain.isActive ? "default" : "secondary"}
                      >
                        {domain.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          handleToggleActive(domain.id, domain.isActive)
                        }
                        disabled={toggling === domain.id}
                      >
                        {domain.isActive ? (
                          <Power className="w-4 h-4" />
                        ) : (
                          <PowerOff className="w-4 h-4" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEdit(domain.id)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteId(domain.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <AlertDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
      >
        <AlertDialogContent>
          <AlertDialogTitle>Delete Domain?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete this domain and all associated logs.
            This action cannot be undone.
          </AlertDialogDescription>
          <div className="flex gap-2 justify-end">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
