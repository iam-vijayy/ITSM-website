
"use client";

import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Header } from '@/components/layout/Header';
import { StatCard } from '@/components/dashboard/StatCard';
import { ActionCard } from '@/components/dashboard/ActionCard';
import { MockApiService, SystemStats } from '@/services/mockApi';
import { Users, Bot, Activity, UserCog, History, Server } from 'lucide-react';
import { SkeletonCard, SkeletonText } from '@/components/skeleton';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<SystemStats & { totalUsers?: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const res = await fetch('/api/admin/dashboard-metrics');
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      } else {
        console.error("Failed to fetch stats");
      }
    } catch (error) {
      console.error("Failed to fetch stats", error);
    } finally {
      if (isManual) setRefreshing(false);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
    // Poll every 30 seconds
    const interval = setInterval(() => fetchStats(), 30000);
    return () => clearInterval(interval);
  }, [fetchStats]);

  if (!user && loading) {
    return (
      <div aria-hidden="true" className="space-y-8">
        {/* Header skeleton */}
        <div className="mb-6">
          <div className="skeleton h-9 w-48 rounded-lg mb-2" />
          <SkeletonText height="0.875rem" style={{ width: '40%' }} />
        </div>
        {/* Stat cards skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[0, 1, 2, 3].map((i) => <SkeletonCard key={i} variant="metrics" />)}
        </div>
        {/* Action cards skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[0, 1].map((i) => <SkeletonCard key={i} />)}
        </div>
        {/* Status strip skeleton */}
        <div className="skeleton h-14 w-full rounded-xl" />
      </div>
    );
  }

  // Protect Admin Route
  if (user && user.role !== 'admin') {
    // If a regular user tries to access admin dashboard, send them to their dashboard
    if (typeof window !== 'undefined') window.location.href = '/dashboard'; // Hard redirect to be safe or use router
    return null;
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <Header
        title="Dashboard"
        subtitle="Real-time system monitoring and control"
        lastUpdated={stats?.lastUpdated}
        isRefreshing={refreshing}
        onRefresh={() => fetchStats(true)}
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Active Users"
          value={stats?.activeUsers?.toLocaleString() || '---'}
          icon={Users}
          trend={{ value: 0, label: 'in last 5m', isPositive: true }}
          loading={loading}
          delay={1}
        />
        <StatCard
          title="Total Users"
          value={stats?.totalUsers?.toLocaleString() || '---'}
          icon={UserCog}
          trend={{ value: 0, label: 'all time', isPositive: true }}
          loading={loading}
          delay={2}
        />
        <StatCard
          title="Total AI Requests"
          value={stats?.aiRequests?.toLocaleString() || '---'}
          icon={Bot}
          trend={{ value: 0, label: 'all time', isPositive: true }}
          loading={loading}
          delay={3}
        />
        <StatCard
          title="System Health"
          value={stats?.systemHealth === 'optimal' ? '98.9% Uptime' : 'Issues Detected'}
          icon={Activity}
          status={stats?.systemHealth}
          loading={loading}
          delay={4}
        />
      </div>

      {/* Action Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ActionCard
          title="User & Admin Management"
          description="Manage role-based access control, create new admin accounts, and oversee user permissions."
          icon={UserCog}
          href="/users"
          gradient="from-violet-600 to-indigo-600"
          delay={4}
        />
        <ActionCard
          title="User Logs & Search Activity"
          description="Audit AI interactions, review search history, and analyze system usage patterns."
          icon={History}
          href="/activity-logs"
          gradient="from-pink-500 to-rose-500"
          delay={5}
        />
      </div>

      {/* System Status Strip */}
      <div className="rounded-xl glass border border-white/5 p-4 flex flex-col sm:flex-row items-center justify-between text-sm gap-4 animate-slide-up" style={{ animationDelay: '600ms' }}>
        <div className="flex items-center gap-3 text-foreground-muted">
          <Server className="w-4 h-4" />
          <span>System Operational | Cache Logic: Redis (TTL 60s)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-emerald-400 font-medium">All Microservices Connected</span>
        </div>
      </div>
    </div>
  );
}
