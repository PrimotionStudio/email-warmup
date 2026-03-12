"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardHeader from "@/components/admin/dashboard-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Check, AlertCircle } from "lucide-react";

interface Config {
  global_daily_limit: string;
  send_window_start: string;
  send_window_end: string;
  reply_probability: string;
}

export default function ConfigPage() {
  const router = useRouter();
  const [config, setConfig] = useState<Config | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    fetchConfig();
  }, []);

  async function fetchConfig() {
    try {
      const response = await fetch("/api/config");
      if (response.ok) {
        const data = await response.json();
        setConfig(data);
      }
    } catch (err) {
      console.error("Error fetching config:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!config) return;

    setSaving(true);
    try {
      const response = await fetch("/api/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          global_daily_limit: config.global_daily_limit,
          send_window_start: config.send_window_start,
          send_window_end: config.send_window_end,
          reply_probability: config.reply_probability,
        }),
      });

      if (response.ok) {
        setMessage({
          type: "success",
          text: "Configuration updated successfully",
        });
        setTimeout(() => setMessage(null), 3000);
      } else {
        setMessage({ type: "error", text: "Failed to save configuration" });
      }
    } catch (err) {
      setMessage({ type: "error", text: "An error occurred" });
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50">
        <DashboardHeader onLogout={handleLogout} />
        <div className="max-w-3xl mx-auto p-6">Loading...</div>
      </main>
    );
  }

  if (!config) {
    return (
      <main className="min-h-screen bg-slate-50">
        <DashboardHeader onLogout={handleLogout} />
        <div className="max-w-3xl mx-auto p-6">
          Failed to load configuration
        </div>
      </main>
    );
  }

  const replyProb = parseFloat(config.reply_probability) * 100;

  return (
    <main className="min-h-screen bg-slate-50">
      <DashboardHeader onLogout={handleLogout} />

      <div className="max-w-3xl mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Global Configuration
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Configure system-wide warmup settings
          </p>
        </div>

        {message && (
          <Alert
            variant={message.type === "success" ? "default" : "destructive"}
          >
            {message.type === "success" ? (
              <Check className="w-4 h-4" />
            ) : (
              <AlertCircle className="w-4 h-4" />
            )}
            <AlertDescription>{message.text}</AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Send Window</CardTitle>
            <CardDescription>
              Time range during which warmup emails are sent daily
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium block mb-2">
                  Start Time (HH:MM)
                </label>
                <Input
                  type="time"
                  value={config.send_window_start}
                  onChange={(e) =>
                    setConfig({ ...config, send_window_start: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="text-sm font-medium block mb-2">
                  End Time (HH:MM)
                </label>
                <Input
                  type="time"
                  value={config.send_window_end}
                  onChange={(e) =>
                    setConfig({ ...config, send_window_end: e.target.value })
                  }
                />
              </div>
            </div>
            <p className="text-xs text-slate-500">
              Emails are only sent between these times. Useful for avoiding
              overnight sends.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Default Daily Send Limit</CardTitle>
            <CardDescription>
              Applied to domains that don't have their own override
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Input
              type="number"
              min="1"
              value={config.global_daily_limit}
              onChange={(e) =>
                setConfig({ ...config, global_daily_limit: e.target.value })
              }
            />
            <p className="text-xs text-slate-500 mt-2">
              Maximum emails to send per domain per day
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Auto-Reply Probability</CardTitle>
            <CardDescription>
              Chance that a received warmup email gets an automatic reply
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <label className="text-sm font-medium">Reply Probability</label>
                <span className="text-lg font-bold text-blue-600">
                  {replyProb.toFixed(0)}%
                </span>
              </div>
              <Slider
                value={[replyProb]}
                onValueChange={(val) =>
                  setConfig({
                    ...config,
                    reply_probability: (val[0] / 100).toFixed(2),
                  })
                }
                min={0}
                max={100}
                step={5}
                className="w-full"
              />
            </div>
            <p className="text-xs text-slate-500">
              Higher probability = more engagement simulation. Typical range:
              60-80%
            </p>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={fetchConfig}>
            Reset
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save Configuration"}
          </Button>
        </div>
      </div>
    </main>
  );
}
