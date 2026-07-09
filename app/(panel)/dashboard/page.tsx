"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import {
  Activity,
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  FileText,
  Gauge,
  Home,
  Server,
  Shield,
  User,
  Users,
  Zap,
} from "lucide-react"
import { useSession } from "next-auth/react"

import { notify } from "@/lib/notifications"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ContentLayout } from "@/components/content-layout"

type ActiveServer = {
  licenseId: string
  serverIp: string
  expiresAt: string
}

type RecentActivity = {
  action: string
  timestamp: string
  details: string
}

export default function DashboardPage() {
  const [activeServers, setActiveServers] = useState<ActiveServer[]>([])
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])
  const [stats, setStats] = useState({
    totalLicenses: 0,
    activeServers: 0,
    totalDetections: 0,
    expiryTrend: "stable",
  })

  const { data: session } = useSession()

  const getActiveServers = async () => {
    if (!session?.user.id) return
    try {
      const response = await fetch("/api/me/getActiveServers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      })
      if (response.ok) {
        const data = await response.json()
        const servers = data.activeServers || data.servers || data || []
        setActiveServers(servers)
        setStats((prev) => ({ ...prev, activeServers: servers.length }))
      }
    } catch (error) {
      console.error(error)
    }
  }

  const getRecentActivity = async () => {
    if (!session?.user.id) return
    try {
      const response = await fetch("/api/me/getRecentActivity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      })
      if (response.ok) {
        const data = await response.json()
        setRecentActivity(data.recentActivity || data.activities || data || [])
      }
    } catch (error) {
      console.error(error)
    }
  }

  const getStats = async () => {
    if (!session?.user.id) return
    try {
      const response = await fetch("/api/me/getDashboardStats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      })
      if (response.ok) {
        const data = await response.json()
        setStats((prev) => ({
          ...prev,
          totalLicenses: data.totalLicenses || 0,
          totalDetections: data.totalDetections || 0,
        }))
      }
    } catch (error) {
      console.error(error)
    }
  }

  const copyToClipboard = (ip: string) => {
    navigator.clipboard.writeText(ip)
    notify("Copied", "Server IP copied to clipboard.")
  }

  useEffect(() => {
    if (!session?.user.id) return
    getStats()
    getActiveServers()
    getRecentActivity()
  }, [session])

  const statCards = [
    { label: "Active Licenses", value: stats.activeServers, icon: Shield, sub: "Currently active" },
    { label: "Protected Servers", value: stats.activeServers, icon: Server, sub: "Online" },
    { label: "Total Detections", value: stats.totalDetections.toLocaleString(), icon: Zap, sub: "All time" },
    { label: "Expiry Trend", value: stats.expiryTrend, icon: Activity, sub: "Last 30 days" },
  ]

  return (
    <ContentLayout title="Dashboard">
      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
              Welcome back
            </h1>
            <p className="text-muted-foreground mt-1">
              Here&apos;s what&apos;s happening with your servers.
            </p>
          </div>
          <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-sm font-medium">
            <Home className="h-4 w-4 text-primary" />
            Overview
          </div>
        </motion.div>

        <motion.div
          className="grid grid-cols-2 sm:grid-cols-4 gap-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.4 }}
        >
          {statCards.map((s, i) => (
            <div
              key={i}
              className="p-5 rounded-2xl bg-card/50 backdrop-blur border border-primary/10 hover:border-primary/20 transition-all"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{s.label}</span>
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <s.icon className="h-4 w-4 text-primary" />
                </div>
              </div>
              <p className="text-2xl font-black">{s.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{s.sub}</p>
            </div>
          ))}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <motion.div
            className="lg:col-span-3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
          >
            <div className="rounded-[2rem] bg-card/50 backdrop-blur border border-primary/10 p-6 sm:p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold">Your Servers</h2>
                <Badge variant="outline" className="rounded-full text-xs font-normal px-3 py-1">
                  {activeServers.length} active
                </Badge>
              </div>

              {activeServers.length > 0 ? (
                <div className="space-y-3">
                  {activeServers.map((srv, i) => (
                    <div
                      key={i}
                      className="group p-4 rounded-2xl bg-primary/[0.02] border border-primary/[0.07] hover:bg-primary/[0.04] hover:border-primary/[0.12] transition-all"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center shrink-0">
                            <Server className="h-5 w-5 text-primary" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold truncate">{srv.serverIp}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="secondary" className="rounded-full text-[10px] h-5 px-2 font-normal">
                                <CheckCircle2 className="h-3 w-3 mr-1 text-green-500" />
                                Active
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                Expires {new Date(srv.expiresAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => copyToClipboard(srv.serverIp)}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl" asChild>
                            <Link href={`/server/${srv.licenseId}`}>
                              <ArrowRight className="h-4 w-4" />
                            </Link>
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Server className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                  <p className="font-semibold text-muted-foreground">No servers yet</p>
                  <p className="text-sm text-muted-foreground/60 mt-1">Redeem a license to get started.</p>
                  <Button className="mt-4 rounded-full" asChild>
                    <Link href="/redeem">Redeem License <ArrowRight className="h-4 w-4 ml-2" /></Link>
                  </Button>
                </div>
              )}
            </div>
          </motion.div>

          <motion.div
            className="lg:col-span-2 space-y-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.4 }}
          >
            <div className="rounded-[2rem] bg-card/50 backdrop-blur border border-primary/10 p-6 sm:p-8">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                Recent Activity
              </h2>
              {recentActivity.length > 0 ? (
                <div className="space-y-4">
                  {recentActivity.slice(0, 5).map((act, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="w-2 h-2 rounded-full bg-primary/40 mt-2 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{act.action}</p>
                        <p className="text-xs text-muted-foreground mt-0.5 truncate">{act.details}</p>
                        <p className="text-[11px] text-muted-foreground/60 mt-0.5">
                          {new Date(act.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Clock className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">No recent activity</p>
                </div>
              )}
            </div>

            <div className="rounded-[2rem] bg-gradient-to-br from-primary/10 via-primary/5 to-card border border-primary/10 p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                  <FileText className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">Quick Links</h3>
                  <p className="text-xs text-muted-foreground">Essential resources</p>
                </div>
              </div>
              <div className="space-y-2">
                {[
                  ["Installation Guide", "https://ayznnn.gitbook.io/waveshield-v4/getting-started/installation-guide"],
                  ["Configuration", "https://ayznnn.gitbook.io/waveshield-v4/configuration"],
                  ["Discord Support", "https://discord.gg/glockac"],
                ].map(([label, url], i) => (
                  <Button key={i} variant="ghost" className="w-full justify-between rounded-xl h-11 text-sm" asChild>
                    <Link href={url} target="_blank">
                      {label}
                      <ExternalLink className="h-4 w-4 text-muted-foreground" />
                    </Link>
                  </Button>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </ContentLayout>
  )
}
