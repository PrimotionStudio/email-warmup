"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardHeader from "@/components/admin/dashboard-header";
import DomainsList from "@/components/admin/domains-list";
import DomainForm from "@/components/admin/domain-form";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Domain {
  id: string;
  domain: string;
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  fromName: string;
  fromEmail: string;
  imapHost: string;
  imapPort: number;
  imapUser: string;
  dailyLimit: number;
  isActive: boolean;
  sentTodayCount: number;
}

export default function DomainsPage() {
  const router = useRouter();
  const [domains, setDomains] = useState<Domain[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    fetchDomains();
  }, []);

  async function fetchDomains() {
    try {
      const response = await fetch("/api/domains");
      if (response.ok) {
        const data = await response.json();
        setDomains(data);
      }
    } catch (err) {
      console.error("Error fetching domains:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
  }

  const handleFormClose = () => {
    setShowForm(false);
    setEditingId(null);
  };

  const handleFormSuccess = async () => {
    await fetchDomains();
    handleFormClose();
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <DashboardHeader onLogout={handleLogout} />

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Domains</h1>
            <p className="text-sm text-slate-500 mt-1">
              Manage your email domains for warmup
            </p>
          </div>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Domain
          </Button>
        </div>

        <DomainsList
          domains={domains}
          loading={loading}
          onRefresh={fetchDomains}
          onEdit={(id) => {
            setEditingId(id);
            setShowForm(true);
          }}
          onDelete={() => fetchDomains()}
        />
      </div>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Edit Domain" : "Add New Domain"}
            </DialogTitle>
          </DialogHeader>
          <DomainForm
            domainId={editingId || undefined}
            onSuccess={handleFormSuccess}
            onCancel={handleFormClose}
          />
        </DialogContent>
      </Dialog>
    </main>
  );
}
