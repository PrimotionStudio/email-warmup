"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Globe, Zap, TrendingUp, AlertCircle } from "lucide-react";

interface StatsCardProps {
  summary: {
    totalDomains: number;
    activeDomains: number;
    sentToday: number;
    failedToday: number;
    sentThisWeek: number;
    successRate: number;
  };
}

export default function StatsCards({ summary }: StatsCardProps) {
  const stats = [
    {
      title: "Active Domains",
      value: summary.activeDomains,
      total: summary.totalDomains,
      icon: Globe,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "Sent Today",
      value: summary.sentToday,
      subtitle: `${summary.failedToday} failed`,
      icon: Zap,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: "Sent This Week",
      value: summary.sentThisWeek,
      icon: TrendingUp,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      title: "Success Rate",
      value: `${summary.successRate}%`,
      subtitle: "Last 30 days",
      icon: AlertCircle,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => {
        const IconComponent = stat.icon;
        return (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <div className={`${stat.bgColor} p-2 rounded-lg`}>
                <IconComponent className={`w-4 h-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              {stat.subtitle && (
                <p className="text-xs text-slate-500 mt-1">{stat.subtitle}</p>
              )}
              {stat.total && (
                <p className="text-xs text-slate-500 mt-1">
                  of {stat.total} total
                </p>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
