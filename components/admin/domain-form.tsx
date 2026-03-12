"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle, Check } from "lucide-react";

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
}

interface DomainFormProps {
  domainId?: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function DomainForm({
  domainId,
  onSuccess,
  onCancel,
}: DomainFormProps) {
  const [loading, setLoading] = useState(!!domainId);
  const [submitting, setSubmitting] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    domain: "",
    smtpHost: "",
    smtpPort: 587,
    smtpUser: "",
    smtpPassword: "",
    fromName: "",
    fromEmail: "",
    imapHost: "",
    imapPort: 993,
    imapUser: "",
    imapPassword: "",
    dailyLimit: 50,
    isActive: true,
  });

  useEffect(() => {
    if (domainId) {
      fetchDomain();
    }
  }, [domainId]);

  async function fetchDomain() {
    try {
      const response = await fetch(`/api/domains/${domainId}`);
      if (response.ok) {
        const data: Domain = await response.json();
        setForm((prev) => ({
          ...prev,
          ...data,
          smtpPassword: "",
          imapPassword: "",
        }));
      }
    } catch (err) {
      setError("Failed to load domain");
    } finally {
      setLoading(false);
    }
  }

  async function handleTestConnection() {
    setTesting(true);
    setTestResult(null);

    try {
      const response = await fetch(
        `/api/domains/${domainId || "new"}?test=connection`,
        {
          method: domainId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        },
      );

      const data = await response.json();

      if (response.ok) {
        setTestResult({
          success: true,
          message: "All connections verified successfully",
        });
      } else {
        setTestResult({
          success: false,
          message: data.errors?.join(", ") || "Connection test failed",
        });
      }
    } catch (err) {
      setTestResult({ success: false, message: "Error testing connection" });
    } finally {
      setTesting(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const url = domainId ? `/api/domains/${domainId}` : "/api/domains";
      const method = domainId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to save domain");
      }

      setSuccess(
        domainId ? "Domain updated successfully" : "Domain added successfully",
      );
      setTimeout(() => onSuccess(), 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <div className="text-center py-6">Loading...</div>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="w-4 h-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="border-green-200 bg-green-50">
          <Check className="w-4 h-4 text-green-600" />
          <AlertDescription className="text-green-800">
            {success}
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="basic" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="basic">Basic Info</TabsTrigger>
          <TabsTrigger value="smtp">SMTP Settings</TabsTrigger>
          <TabsTrigger value="imap">IMAP Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="basic" className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Domain Name</label>
              <Input
                placeholder="example.com"
                value={form.domain}
                onChange={(e) => setForm({ ...form, domain: e.target.value })}
                disabled={!!domainId}
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium">From Name</label>
              <Input
                placeholder="Your Name"
                value={form.fromName}
                onChange={(e) => setForm({ ...form, fromName: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium">From Email</label>
            <Input
              type="email"
              placeholder="noreply@example.com"
              value={form.fromEmail}
              onChange={(e) => setForm({ ...form, fromEmail: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium">Daily Send Limit</label>
            <Input
              type="number"
              min="1"
              value={form.dailyLimit}
              onChange={(e) =>
                setForm({ ...form, dailyLimit: parseInt(e.target.value) })
              }
              required
            />
          </div>
        </TabsContent>

        <TabsContent value="smtp" className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">SMTP Host</label>
              <Input
                placeholder="smtp.gmail.com"
                value={form.smtpHost}
                onChange={(e) => setForm({ ...form, smtpHost: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium">SMTP Port</label>
              <Input
                type="number"
                value={form.smtpPort}
                onChange={(e) =>
                  setForm({ ...form, smtpPort: parseInt(e.target.value) })
                }
                required
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium">SMTP Username</label>
            <Input
              placeholder="your-email@gmail.com"
              value={form.smtpUser}
              onChange={(e) => setForm({ ...form, smtpUser: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium">SMTP Password</label>
            <Input
              type="password"
              placeholder={
                domainId
                  ? "Leave blank to keep existing password"
                  : "Enter password"
              }
              value={form.smtpPassword}
              onChange={(e) =>
                setForm({ ...form, smtpPassword: e.target.value })
              }
              required={!domainId}
            />
          </div>
        </TabsContent>

        <TabsContent value="imap" className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">IMAP Host</label>
              <Input
                placeholder="imap.gmail.com"
                value={form.imapHost}
                onChange={(e) => setForm({ ...form, imapHost: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium">IMAP Port</label>
              <Input
                type="number"
                value={form.imapPort}
                onChange={(e) =>
                  setForm({ ...form, imapPort: parseInt(e.target.value) })
                }
                required
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium">IMAP Username</label>
            <Input
              placeholder="your-email@gmail.com"
              value={form.imapUser}
              onChange={(e) => setForm({ ...form, imapUser: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium">IMAP Password</label>
            <Input
              type="password"
              placeholder={
                domainId
                  ? "Leave blank to keep existing password"
                  : "Enter password"
              }
              value={form.imapPassword}
              onChange={(e) =>
                setForm({ ...form, imapPassword: e.target.value })
              }
              required={!domainId}
            />
          </div>
        </TabsContent>
      </Tabs>

      {testResult && (
        <Alert variant={testResult.success ? "default" : "destructive"}>
          <AlertDescription>{testResult.message}</AlertDescription>
        </Alert>
      )}

      <div className="flex gap-2 justify-end">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={handleTestConnection}
          disabled={testing || submitting}
        >
          {testing ? "Testing..." : "Test Connection"}
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : domainId ? "Update Domain" : "Add Domain"}
        </Button>
      </div>
    </form>
  );
}
