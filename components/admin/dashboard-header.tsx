"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Mail, Settings, LogOut, Menu } from "lucide-react";
import { useState } from "react";

interface DashboardHeaderProps {
  onLogout: () => void;
}

export default function DashboardHeader({ onLogout }: DashboardHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/admin/dashboard" className="flex items-center gap-2">
            <Mail className="w-6 h-6 text-blue-600" />
            <span className="font-bold text-lg hidden sm:inline">
              Warmup Admin
            </span>
          </Link>

          <nav className="hidden sm:flex gap-6">
            <Link
              href="/admin/dashboard"
              className="text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              Dashboard
            </Link>
            <Link
              href="/admin/domains"
              className="text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              Domains
            </Link>
            <Link
              href="/admin/config"
              className="text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              Configuration
            </Link>
            <Link
              href="/admin/logs"
              className="text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              Logs
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="w-5 h-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href="/admin/dashboard">Dashboard</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/admin/domains">Domains</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/admin/config">Configuration</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/admin/logs">Logs</Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
