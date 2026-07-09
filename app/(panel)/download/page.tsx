"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import {
  Download,
  ExternalLink,
  FileText,
  RefreshCw,
  Shield,
  Lock,
  CheckCircle2,
  Server,
  Zap,
  Globe,
  ChevronRight,
  Package,
} from "lucide-react"
import { useSession } from "next-auth/react"

import { notify } from "@/lib/notifications"
import { fetchLatestVersion } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { ContentLayout } from "@/components/content-layout"

const features = [
  { icon: Zap, label: "Real-time Detection", desc: "AI-powered cheat detection" },
  { icon: Shield, label: "Full Protection", desc: "Aimbot, ESP, wallhack blocking" },
  { icon: Server, label: "Multi-Server", desc: "Manage all servers at once" },
  { icon: Globe, label: "VPN Blocker", desc: "Block VPNs automatically" },
]

export default function DownloadPage() {
  const [canDownload, setCanDownload] = useState<boolean>(false)
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [isDownloading, setIsDownloading] = useState<boolean>(false)
  const [versionInfo, setVersionInfo] = useState({
    version: "Loading...",
    updatedAt: new Date(),
  })

  const { data: session } = useSession()

  const getVersionInfo = async () => {
    try {
      const version = await fetchLatestVersion()
      if (version) setVersionInfo({ ...version, updatedAt: new Date(version.updatedAt) })
    } catch (error) {
      setVersionInfo({ version: "4.4.68", updatedAt: new Date() })
    }
  }

  const getActiveServers = async () => {
    if (!session?.user.id) return
    setIsLoading(true)
    try {
      const response = await fetch("/api/me/getActiveServers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      })
      if (response.ok) {
        const data = await response.json()
        setCanDownload(data.activeServers?.length > 0)
      }
    } catch (error) {
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDownload = async () => {
    if (!canDownload) return notify("Access Denied", "You need an active license.")
    try {
      setIsDownloading(true)
      const response = await fetch("/api/download/glockac")
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url; a.download = "GlockAC.zip"; document.body.appendChild(a)
        a.click()
        setTimeout(() => { document.body.removeChild(a); window.URL.revokeObjectURL(url) }, 200)
        notify("Download", "Successfully downloaded GlockAC.", "redirect", "Installation Guide", "https://ayznnn.gitbook.io/waveshield-v4/getting-started/installation-guide")
      } else notify("Download Failed", "Error downloading.")
    } catch (error) {
      notify("Download Failed", "Error downloading.")
    } finally {
      setTimeout(() => setIsDownloading(false), 1000)
    }
  }

  useEffect(() => {
    if (!session?.user.id) return
    getActiveServers()
    getVersionInfo()
  }, [session])

  return (
    <ContentLayout title="Download">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem><BreadcrumbLink asChild><Link href="/">Home</Link></BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbPage>Download</BreadcrumbPage></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </motion.div>

      <div className="mt-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.5 }}
        >
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary/10 via-primary/5 to-card border border-primary/10">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
            <div className="relative z-10 p-8 sm:p-12">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-sm font-semibold mb-6">
                <Package className="h-4 w-4 text-primary" />
                <span>v{versionInfo.version}</span>
                <span className="text-muted-foreground">/</span>
                <span className="text-primary">Latest Release</span>
              </div>

              <div className="max-w-2xl">
                <h1 className="text-4xl sm:text-5xl font-black tracking-tight">
                  <span className="bg-gradient-to-r from-foreground via-foreground to-muted-foreground bg-clip-text text-transparent">
                    Download
                  </span>
                  <br />
                  <span className="bg-gradient-to-r from-primary via-blue-400 to-violet-400 bg-clip-text text-transparent bg-[length:200%_100%] animate-gradient-shift">
                    GlockAC
                  </span>
                </h1>
                <p className="text-lg text-muted-foreground mt-4 leading-relaxed">
                  The most advanced anti-cheat system for FiveM. Deploy in minutes and protect your server with enterprise-grade detection.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 mt-8">
                {isLoading ? (
                  <div className="h-14 px-8 rounded-full bg-muted flex items-center gap-3 text-sm">
                    <RefreshCw className="h-5 w-5 animate-spin" />
                    Checking license...
                  </div>
                ) : canDownload ? (
                  <Button
                    onClick={handleDownload}
                    disabled={isDownloading}
                    size="lg"
                    className="h-14 px-10 rounded-full text-base gap-3 shadow-xl shadow-primary/20"
                  >
                    {isDownloading ? (
                      <><RefreshCw className="h-5 w-5 animate-spin" /> Downloading...</>
                    ) : (
                      <><Download className="h-5 w-5" /> Download Now</>
                    )}
                  </Button>
                ) : (
                  <>
                    <div className="h-14 px-6 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center gap-3 text-amber-500 text-sm font-medium">
                      <Lock className="h-5 w-5" />
                      License Required
                    </div>
                    <Button variant="outline" className="rounded-full h-14 px-8" asChild>
                      <Link href="/redeem">Get a License <ChevronRight className="h-4 w-4 ml-1" /></Link>
                    </Button>
                  </>
                )}
                <Button variant="ghost" className="rounded-full h-14 px-6 gap-2" asChild>
                  <Link href="https://ayznnn.gitbook.io/waveshield-v4/getting-started/installation-guide" target="_blank">
                    <FileText className="h-4 w-4" />
                    Guide
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-4 gap-6">
          <motion.div
            className="lg:col-span-3"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <div className="rounded-[2rem] bg-card/50 backdrop-blur border border-primary/10 p-8">
              <h2 className="text-xl font-bold mb-6">Core Features</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {features.map((f, i) => (
                  <div
                    key={i}
                    className="group p-5 rounded-2xl bg-primary/[0.03] border border-primary/[0.07] hover:bg-primary/[0.06] hover:border-primary/[0.12] transition-all cursor-default"
                  >
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <f.icon className="h-5 w-5 text-primary" />
                    </div>
                    <p className="font-semibold text-sm">{f.label}</p>
                    <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{f.desc}</p>
                  </div>
                ))}
              </div>

              <div className="mt-8 p-6 rounded-2xl bg-gradient-to-r from-primary/5 to-transparent border border-primary/10">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex-1">
                    <h3 className="font-semibold">Need help getting started?</h3>
                    <p className="text-sm text-muted-foreground mt-1">Check our documentation or join the Discord.</p>
                  </div>
                  <div className="flex gap-3">
                    <Button variant="outline" className="rounded-full h-11" asChild>
                      <Link href="https://ayznnn.gitbook.io/waveshield-v4/" target="_blank">
                        <ExternalLink className="h-4 w-4 mr-2" /> Docs
                      </Link>
                    </Button>
                    <Button variant="outline" className="rounded-full h-11" asChild>
                      <Link href="https://discord.gg/glockac" target="_blank">
                        Discord
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            <div className="rounded-[2rem] bg-card/50 backdrop-blur border border-primary/10 p-6 h-full">
              <h3 className="font-bold mb-5">System Info</h3>
              <div className="space-y-2">
                {[
                  ["Platform", "FiveM"],
                  ["OS", "Win / Linux"],
                  ["Framework", "ESX / QB"],
                  ["Size", "~5 MB"],
                  ["Version", `v${versionInfo.version}`],
                ].map(([k, v], i) => (
                  <div key={i} className="flex items-center justify-between py-2.5 px-3 rounded-xl bg-primary/[0.03]">
                    <span className="text-xs text-muted-foreground">{k}</span>
                    <span className="text-xs font-semibold">{v}</span>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-6 border-t border-primary/10 text-center">
                <p className="text-xs text-muted-foreground mb-3">Last updated {versionInfo.updatedAt.toLocaleDateString()}</p>
                <Button variant="ghost" size="sm" className="rounded-full text-xs" asChild>
                  <Link href="https://ayznnn.gitbook.io/waveshield-v4/changelog" target="_blank">View Changelog →</Link>
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </ContentLayout>
  )
}
