"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import {
  CheckCircle2,
  ChevronRight,
  CreditCard,
  KeyRound,
  Loader2,
  Shield,
  Star,
  Clock,
  Infinity,
  Ticket,
  ExternalLink,
  Zap,
  Users,
  Headphones,
  BarChart3,
  ArrowRight,
} from "lucide-react"
import { useSession } from "next-auth/react"

import { notify } from "@/lib/notifications"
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
import { Input } from "@/components/ui/input"
import { ContentLayout } from "@/components/content-layout"

const plans = [
  { name: "1 Month", price: "€9.99", duration: "month", icon: Clock, popular: false },
  { name: "3 Months", price: "€24.99", duration: "3 months", icon: Zap, popular: true },
  { name: "6 Months", price: "€44.99", duration: "6 months", icon: Star, popular: false },
  { name: "Lifetime", price: "€149.99", duration: "lifetime", icon: Infinity, popular: false },
]

const perks = [
  { icon: Shield, text: "Real-time cheat detection" },
  { icon: Users, text: "Unlimited server slots" },
  { icon: Headphones, text: "Premium Discord support" },
  { icon: BarChart3, text: "Detailed analytics panel" },
]

export default function RedeemPage() {
  const [key, setKey] = useState("")
  const [isRedeeming, setIsRedeeming] = useState(false)
  const [redeemedInfo, setRedeemedInfo] = useState<{
    licenseId: string
    duration: string
    expiresAt: string
  } | null>(null)

  const { data: session } = useSession()

  const handleRedeemKey = async () => {
    if (!key.trim()) return notify("Error", "Please enter a valid key.")
    setIsRedeeming(true)
    try {
      const res = await fetch("/api/me/redeemLicense", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: session?.user.id,
          licenseKey: key.trim(),
        }),
      })
      if (res.ok) {
        const data = await res.json()
        setRedeemedInfo(data)
        notify("Success", "License redeemed successfully!")
      } else {
        const err = await res.json()
        notify("Error", err.error || "Invalid or already used key.")
      }
    } catch {
      notify("Error", "Failed to redeem key.")
    } finally {
      setIsRedeeming(false)
    }
  }

  return (
    <ContentLayout title="Redeem">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem><BreadcrumbLink asChild><Link href="/">Home</Link></BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbPage>Redeem</BreadcrumbPage></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </motion.div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-5 gap-6">
        <motion.div
          className="lg:col-span-3"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
        >
          <div className="rounded-[2rem] bg-card/50 backdrop-blur border border-primary/10 p-8">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-3xl font-black tracking-tight">Redeem License</h1>
                <p className="text-muted-foreground mt-2">Enter your license key below to activate your plan.</p>
              </div>
              <div className="hidden sm:flex w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 items-center justify-center">
                <KeyRound className="h-8 w-8 text-primary" />
              </div>
            </div>

            <div className="mt-8">
              {!redeemedInfo ? (
                <>
                  <div className="flex gap-3">
                    <div className="relative flex-1">
                      <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input
                        placeholder="XXXXX-XXXXX-XXXXX-XXXXX"
                        value={key}
                        onChange={(e) => setKey(e.target.value.toUpperCase())}
                        className="h-14 rounded-2xl pl-12 bg-primary/[0.03] border-primary/10 text-base tracking-widest font-mono"
                        onKeyDown={(e) => e.key === "Enter" && handleRedeemKey()}
                      />
                    </div>
                    <Button
                      onClick={handleRedeemKey}
                      disabled={isRedeeming || !key.trim()}
                      className="h-14 px-8 rounded-2xl gap-2 shrink-0"
                    >
                      {isRedeeming ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <><Shield className="h-5 w-5" /> Redeem</>
                      )}
                    </Button>
                  </div>

                  <div className="mt-6 p-4 rounded-2xl bg-gradient-to-r from-primary/5 via-primary/[0.02] to-transparent border border-primary/10">
                    <p className="text-xs text-muted-foreground">
                      <Ticket className="h-3.5 w-3.5 inline mr-1.5" />
                      Keys are purchased from our{" "}
                      <Link href="https://discord.gg/glockac" target="_blank" className="text-primary underline underline-offset-2">
                        official Discord
                      </Link>{" "}
                      or trusted resellers. Never share your key.
                    </p>
                  </div>
                </>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl bg-gradient-to-br from-green-500/10 to-green-500/5 border border-green-500/20 p-6"
                >
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-8 w-8 text-green-500" />
                    <div>
                      <h3 className="font-bold text-lg">License Activated!</h3>
                      <p className="text-sm text-muted-foreground">Your key has been redeemed successfully.</p>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3 rounded-xl bg-background/50">
                      <p className="text-xs text-muted-foreground">License ID</p>
                      <p className="font-mono text-sm font-semibold mt-0.5">{redeemedInfo.licenseId}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-background/50">
                      <p className="text-xs text-muted-foreground">Duration</p>
                      <p className="font-semibold text-sm mt-0.5 capitalize">{redeemedInfo.duration}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-background/50">
                      <p className="text-xs text-muted-foreground">Expires</p>
                      <p className="font-semibold text-sm mt-0.5">{new Date(redeemedInfo.expiresAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <Button className="mt-4 rounded-full" asChild>
                    <Link href="/dashboard">Go to Dashboard <ArrowRight className="h-4 w-4 ml-2" /></Link>
                  </Button>
                </motion.div>
              )}
            </div>
          </div>

          <motion.div
            className="rounded-[2rem] bg-card/50 backdrop-blur border border-primary/10 p-8 mt-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <h2 className="text-xl font-bold mb-6">Available Plans</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {plans.map((p, i) => (
                <div
                  key={i}
                  className={`relative p-5 rounded-2xl border transition-all hover:border-primary/30 ${
                    p.popular
                      ? "bg-gradient-to-br from-primary/15 to-primary/5 border-primary/30"
                      : "bg-primary/[0.02] border-primary/[0.07]"
                  }`}
                >
                  {p.popular && (
                    <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                      Popular
                    </div>
                  )}
                  <div className={`w-9 h-9 rounded-xl ${p.popular ? "bg-primary/20" : "bg-primary/10"} flex items-center justify-center mb-3`}>
                    <p.icon className={`h-4 w-4 ${p.popular ? "text-primary" : "text-muted-foreground"}`} />
                  </div>
                  <p className="text-sm font-semibold">{p.name}</p>
                  <p className="text-xl font-black mt-1">{p.price}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{p.duration}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          className="lg:col-span-2 space-y-6"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15, duration: 0.5 }}
        >
          <div className="rounded-[2rem] bg-card/50 backdrop-blur border border-primary/10 p-8">
            <h3 className="font-bold mb-5 flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              How It Works
            </h3>
            <div className="space-y-6">
              {[
                ["Purchase", "Buy a license key from our Discord or a reseller."],
                ["Enter Key", "Paste your key in the field above and click Redeem."],
                ["Activate", "The license is linked to your Discord account instantly."],
                ["Protect", "Add your server and start using GlockAC."],
              ].map(([step, desc], i) => (
                <div key={i} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                      {i + 1}
                    </div>
                    {i < 3 && <div className="w-0.5 flex-1 bg-primary/10 mt-1.5" />}
                  </div>
                  <div className="pb-4">
                    <p className="font-semibold text-sm">{step}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[2rem] bg-card/50 backdrop-blur border border-primary/10 p-8">
            <h3 className="font-bold mb-5">All Plans Include</h3>
            <div className="space-y-3">
              {perks.map((p, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <p.icon className="h-4 w-4 text-primary" />
                  </div>
                  <span className="text-sm">{p.text}</span>
                </div>
              ))}
            </div>
            <div className="mt-6 pt-6 border-t border-primary/10">
              <Button variant="outline" className="w-full rounded-full" asChild>
                <Link href="https://discord.gg/glockac" target="_blank">
                  <ExternalLink className="h-4 w-4 mr-2" /> Buy a License
                </Link>
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </ContentLayout>
  )
}
