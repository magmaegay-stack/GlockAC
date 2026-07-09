"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Shield, Zap, Eye, Swords, Users, BarChart3, ScrollText, Bot, Server, Globe, ChevronDown, Star, Sparkles, ArrowRight, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import Link from "next/link"
import { useRouter } from "next/navigation"

const fadeUp = { initial: { opacity: 0, y: 60 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-100px" }, transition: { duration: 0.6 } }
const stagger = { initial: { opacity: 0, y: 40 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-80px" }, transition: { staggerChildren: 0.12, duration: 0.5 } }

function LaserButton({ children, className = "", href, onClick }: { children: React.ReactNode, className?: string, href?: string, onClick?: () => void }) {
   const baseClass = `relative group inline-flex items-center justify-center gap-2 px-8 py-4 text-lg font-semibold rounded-full transition-all duration-300 bg-primary text-primary-foreground hover:brightness-125 hover:scale-105 cursor-pointer ${className}`
  const inner = (<><span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent -skew-x-12 translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000" />{children}</>)
  if (href) return <Link href={href} className={baseClass}>{inner}</Link>
  return <button onClick={onClick} className={baseClass}>{inner}</button>
}

function LaserOutlineButton({ children, className = "", href, onClick }: { children: React.ReactNode, className?: string, href?: string, onClick?: () => void }) {
   const baseClass = `relative group inline-flex items-center justify-center gap-2 px-8 py-4 text-lg font-semibold rounded-full transition-all duration-300 border border-primary/40 text-primary hover:bg-primary/10 hover:border-primary cursor-pointer ${className}`
  const inner = (<>{children}</>)
  if (href) return <Link href={href} className={baseClass}>{inner}</Link>
  return <button onClick={onClick} className={baseClass}>{inner}</button>
}

function SectionTitle({ title, subtitle, icon: Icon }: { title: string; subtitle?: string; icon?: any }) {
  return (
    <motion.div className="text-center mb-16" {...fadeUp}>
      {Icon && <Icon className="w-10 h-10 mx-auto mb-4 text-primary" />}
      <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-primary via-blue-400 to-primary bg-clip-text text-transparent">{title}</h2>
      {subtitle && <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{subtitle}</p>}
    </motion.div>
  )
}

function FeatureCard({ icon: Icon, title, desc, delay = 0 }: { icon: any; title: string; desc: string; delay?: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay, duration: 0.5 }}>
      <Card className="p-8 rounded-2xl bg-card/50 backdrop-blur border border-primary/10 hover:border-primary/30 transition-all duration-500 group hover:-translate-y-2 hover:shadow-xl hover:shadow-primary/5 h-full card-glow">
        <div className="rounded-full w-14 h-14 bg-primary/10 flex items-center justify-center mb-5 group-hover:bg-primary/20 transition-colors duration-300">
          <Icon className="w-7 h-7 text-primary" />
        </div>
        <h3 className="text-xl font-bold mb-3">{title}</h3>
        <p className="text-muted-foreground leading-relaxed">{desc}</p>
      </Card>
    </motion.div>
  )
}

function PricingCard({ name, price, period, popular, features, delay = 0 }: { name: string; price: string; period: string; popular?: boolean; features: string[]; delay?: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay, duration: 0.5 }} className="relative">
      {popular && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
          <span className="bg-primary text-primary-foreground text-sm font-bold px-5 py-1.5 rounded-full flex items-center gap-1 shadow-lg shadow-primary/30"><Sparkles className="w-4 h-4" /> PIÙ POPOLARE</span>
        </div>
      )}
      <Card className={`p-8 rounded-3xl border ${popular ? "border-primary/50 bg-primary/5 shadow-xl shadow-primary/10 card-glow" : "border-border/50 bg-card/50"} transition-all duration-500 hover:-translate-y-2 hover:shadow-xl ${popular ? "hover:shadow-primary/15" : "hover:shadow-primary/5"} h-full flex flex-col`}>
        <h3 className="text-2xl font-bold mb-2">{name}</h3>
        <div className="mb-6">
          <span className="text-5xl font-extrabold">{price}</span>
          <span className="text-muted-foreground ml-2">{period}</span>
        </div>
        <ul className="space-y-3 mb-8 flex-1">
          {features.map((f, i) => (
            <li key={i} className="flex items-start gap-3"><Check className="w-5 h-5 text-primary shrink-0 mt-0.5" /><span className="text-muted-foreground">{f}</span></li>
          ))}
        </ul>
        <LaserButton className="w-full text-base" onClick={() => window.location.href = "/login"}>Acquista Ora</LaserButton>
      </Card>
    </motion.div>
  )
}

function ReviewCard({ name, role, text, rating, delay = 0 }: { name: string; role: string; text: string; rating: number; delay?: number }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay, duration: 0.4 }}>
      <Card className="p-6 rounded-2xl border border-primary/10 bg-card/40 h-full card-glow">
        <div className="flex gap-1 mb-3">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`w-4 h-4 ${i < rating ? "text-yellow-500 fill-yellow-500" : "text-muted"}`} />)}</div>
        <p className="text-muted-foreground mb-4 italic leading-relaxed">{text}</p>
        <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">{name[0]}</div><div><p className="font-semibold text-sm">{name}</p><p className="text-xs text-muted-foreground">{role}</p></div></div>
      </Card>
    </motion.div>
  )
}

export default function LandingPage() {
  const router = useRouter()
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => { const handler = () => setScrolled(window.scrollY > 50); window.addEventListener("scroll", handler); return () => window.removeEventListener("scroll", handler) }, [])

  return (
    <div className="min-h-screen bg-background overflow-hidden wave-bg">
      <div className="wave-bg-content">
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? "bg-background/80 backdrop-blur-xl border-b border-border/50" : "bg-transparent"}`}>
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center shadow-lg shadow-primary/30"><Shield className="w-6 h-6 text-white" /></div>
            <span className="text-xl font-bold tracking-tight">Glock<span className="text-primary">AC</span></span>
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <Link href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Funzionalit&agrave;</Link>
            <Link href="#pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Prezzi</Link>
            <Link href="#reviews" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Recensioni</Link>
            <Link href="#faq" className="text-sm text-muted-foreground hover:text-foreground transition-colors">FAQ</Link>
            <Link href="/login"><Button variant="outline" className="rounded-full">Accedi</Button></Link>
            <Link href="/login"><LaserButton className="px-6 py-2.5 text-sm">Inizia Ora</LaserButton></Link>
          </div>
          <Link href="/login" className="md:hidden"><Button variant="outline" className="rounded-full text-sm">Accedi</Button></Link>
        </div>
      </nav>

      <section className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] rounded-full bg-primary/15 blur-[140px] animate-pulse-soft" />
          <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] rounded-full bg-primary/10 blur-[120px]" style={{ animation: "wave-flow 25s ease-in-out infinite" }} />
          <div className="absolute top-1/3 right-1/3 w-[300px] h-[300px] rounded-full bg-primary/8 blur-[100px]" style={{ animation: "float 7s ease-in-out infinite" }} />
          <div className="absolute top-1/2 left-1/2 w-2 h-2 rounded-full bg-primary/40 blur-[2px] animate-float" style={{ left: "15%", top: "20%" }} />
          <div className="absolute w-1.5 h-1.5 rounded-full bg-primary/60 blur-[1px] animate-float-delayed" style={{ left: "75%", top: "30%" }} />
          <div className="absolute w-1 h-1 rounded-full bg-primary/50 blur-[1px] animate-float" style={{ left: "50%", top: "15%", animationDelay: "3s" }} />
          <div className="absolute w-2 h-2 rounded-full bg-primary/30 blur-[2px] animate-float-delayed" style={{ left: "30%", top: "75%" }} />
          <div className="absolute w-1.5 h-1.5 rounded-full bg-primary/50 blur-[1px] animate-float" style={{ left: "80%", top: "70%", animationDelay: "1s" }} />
          <div className="absolute w-1 h-1 rounded-full bg-primary/40 blur-[1px] animate-float-delayed" style={{ left: "60%", top: "85%", animationDelay: "4s" }} />
        </div>

        <div className="relative z-10 text-center max-w-5xl mx-auto px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-sm text-primary mb-8 shadow-lg shadow-primary/10">
              <Sparkles className="w-4 h-4" /> La migliore protezione per il tuo server FiveM
            </div>
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }} className="text-5xl md:text-7xl lg:text-8xl font-extrabold tracking-tight mb-6 leading-tight">
            Proteggi il tuo{" "}
            <span className="bg-gradient-to-r from-primary via-blue-400 to-primary bg-clip-text text-transparent bg-[length:200%_100%] animate-gradient-shift">Server</span>
            <br />con GlockAC
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.6 }} className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            L&apos;anticheat pi&ugrave; avanzato per FiveM. Rilevamento in tempo reale, pannello web intuitivo, protezione totale contro cheat e exploit.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.6 }} className="flex flex-wrap justify-center gap-4">
            <LaserButton onClick={() => { const s = document.getElementById("pricing"); if (s) s.scrollIntoView({ behavior: "smooth" }) }}>
              Vedi Prezzi <ArrowRight className="w-5 h-5" />
            </LaserButton>
            <LaserOutlineButton onClick={() => router.push("/login")}>
              Pannello di Controllo
            </LaserOutlineButton>
          </motion.div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <ChevronDown className="w-8 h-8 text-muted-foreground" />
        </div>
      </section>

      <section className="py-20 border-y border-border/30">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <motion.p className="text-sm text-muted-foreground uppercase tracking-widest mb-10" {...fadeUp}>Fidati di centinaia di server</motion.p>
          <motion.div className="flex flex-wrap justify-center items-center gap-12 opacity-60" {...fadeUp}>
            {["Server A", "Server B", "Server C", "Server D", "Server E", "Server F"].map((name, i) => (
              <div key={i} className="flex items-center gap-3 px-6 py-3 rounded-full bg-card/50 border border-border/30">
                <Shield className="w-5 h-5 text-primary" /><span className="font-semibold text-sm">{name}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      <section id="features" className="py-28 relative">
        <div className="absolute inset-0 overflow-hidden"><div className="absolute top-1/3 right-0 w-[400px] h-[400px] rounded-full bg-primary/10 blur-[120px]" style={{ animation: "wave-flow 20s ease-in-out infinite" }} /></div>
        <div className="relative max-w-7xl mx-auto px-6">
          <SectionTitle title="Funzionalit&agrave;" subtitle="Tutto ci&ograve; che ti serve per proteggere il tuo server FiveM" icon={Bot} />
          <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" {...stagger}>
            <FeatureCard icon={Zap} title="Rilevamento Istantaneo" desc="Rileva cheat e exploit in tempo reale con algoritmi avanzati." delay={0} />
            <FeatureCard icon={Eye} title="Anti Aimbot &amp; ESP" desc="Blocca aimbot, silent aim, wallhack, ESP e altri cheat visivi." delay={0.1} />
            <FeatureCard icon={Swords} title="Anti Noclip &amp; Speed" desc="Previene noclip, speed hack, teleport e movimenti anomali." delay={0.2} />
            <FeatureCard icon={Shield} title="Anti Godmode" desc="Impedisce godmode, danni modificati, armor exploit e heal istantaneo." delay={0.3} />
            <FeatureCard icon={Users} title="Protezione Eventi" desc="Blocca lua injection, eventi dannosi, crash e tentativi di bypass." delay={0.4} />
            <FeatureCard icon={BarChart3} title="Pannello Web" desc="Gestisci ban, whitelist e statistiche dal browser." delay={0.5} />
            <FeatureCard icon={ScrollText} title="Log &amp; Report" desc="Registra attivit&agrave; sospette con report via Discord webhook." delay={0.6} />
            <FeatureCard icon={Server} title="Multi-Server" desc="Gestisci pi&ugrave; server da un unico pannello centralizzato." delay={0.7} />
            <FeatureCard icon={Globe} title="VPN Blocker" desc="Blocca VPN, proxy e IP sospetti automaticamente." delay={0.8} />
          </motion.div>
        </div>
      </section>

      <section id="staff-panel" className="py-28 bg-gradient-to-b from-background via-primary/5 to-background relative">
        <div className="max-w-7xl mx-auto px-6">
          <SectionTitle title="Staff Panel" subtitle="Pannello intuitivo per amministratori e moderatori" icon={BarChart3} />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {[
              { title: "Dashboard", desc: "Statistiche in tempo reale, grafici e monitoraggio giocatori su tutti i server." },
              { title: "Gestione Ban", desc: "Ban automatico e manuale con cronologia, note e screenshot." },
              { title: "Whitelist", desc: "Whitelist per giocatori fidati, staff e server partner." },
            ].map((item, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15, duration: 0.5 }}>
                <Card className="p-8 rounded-2xl border border-primary/10 bg-card/40 h-full card-glow">
                  <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                  <p className="text-muted-foreground">{item.desc}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="py-28 relative">
        <div className="absolute inset-0 overflow-hidden"><div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full bg-primary/10 blur-[120px]" style={{ animation: "wave-flow 22s ease-in-out infinite" }} /></div>
        <div className="relative max-w-7xl mx-auto px-6">
          <SectionTitle title="Prezzi" subtitle="Scegli il piano perfetto per il tuo server" icon={Sparkles} />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            <PricingCard name="1 Settimana" price="&euro;15" period="/sett" features={["Rilevamento in tempo reale", "Pannello web completo", "Protezione 24/7", "Log e report Discord", "Supporto via Discord", "Aggiornamenti inclusi"]} delay={0} />
            <PricingCard name="1 Mese" price="&euro;25" period="/mese" popular features={["Tutto del piano Base", "Anti VPN/Proxy", "Multi-server (fino a 3)", "Statistiche avanzate", "Priorit&agrave; supporto", "Backup configurazioni"]} delay={0.15} />
            <PricingCard name="3 Mesi" price="&euro;50" period="/3 mesi" features={["Tutto del piano Mese", "Fino a 5 server", "API accesso", "Log retention 90gg", "Staff panel completo", "Setup assistito"]} delay={0.3} />
            <PricingCard name="Lifetime" price="&euro;70" period="/una tantum" features={["Tutto del piano 3 Mesi", "Server illimitati", "Accesso vitalizio", "Tutte le feature future", "Supporto Premium", "Whitelist prioritaria"]} delay={0.45} />
          </div>
        </div>
      </section>

      <section id="demo" className="py-28 bg-gradient-to-b from-background via-primary/5 to-background relative">
        <div className="max-w-7xl mx-auto px-6">
          <SectionTitle title="Demo" subtitle="Prova l'anteprima non funzionante del pannello" icon={Eye} />
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <Card className="p-8 rounded-3xl border border-primary/20 bg-card/30 max-w-4xl mx-auto text-center card-glow">
              <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-primary/20"><Eye className="w-12 h-12 text-primary" /></div>
              <h3 className="text-2xl font-bold mb-4">Anteprima Panel</h3>
              <p className="text-muted-foreground mb-8 max-w-lg mx-auto">Versione dimostrativa del pannello. Non &egrave; possibile scaricare, generare key o usare funzionalit&agrave; reali.</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {["Dashboard", "Giocatori", "Ban List"].map((label, i) => (
                  <div key={i} className="p-6 rounded-2xl border border-border/50 bg-card/40 text-center">
                    <div className="w-8 h-8 rounded-full bg-muted mx-auto mb-3" />
                    <p className="text-sm font-semibold">{label}</p>
                    <p className="text-xs text-muted-foreground mt-1">Non disponibile in demo</p>
                  </div>
                ))}
              </div>
              <Button variant="outline" className="rounded-full mt-8" disabled>Download NON Disponibile</Button>
              <p className="text-xs text-muted-foreground mt-3">*Versione dimostrativa</p>
            </Card>
          </motion.div>
        </div>
      </section>

      <section id="reviews" className="py-28 relative">
        <div className="absolute inset-0 overflow-hidden"><div className="absolute top-1/2 right-1/4 w-[300px] h-[300px] rounded-full bg-primary/10 blur-[100px]" style={{ animation: "float 8s ease-in-out infinite" }} /></div>
        <div className="relative max-w-7xl mx-auto px-6">
          <SectionTitle title="Recensioni" subtitle="Cosa dicono i nostri clienti" icon={Star} />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <ReviewCard name="Marco R." role="Owner - Roleplay Italy" text="Miglior anticheat provato. Zero falsi positivi e blocco immediato." rating={5} delay={0} />
            <ReviewCard name="Alessandro B." role="Admin - GTA V RP" text="Da quando usiamo GlockAC i cheater sono spariti. Pannello fantastico." rating={5} delay={0.1} />
            <ReviewCard name="Luca M." role="Owner - City Life RP" text="Installazione facile, risultati immediati. Lo consiglio a tutti." rating={5} delay={0.2} />
            <ReviewCard name="Davide C." role="Developer - FiveM" text="Blocca cheat che altri anticheat non vedono. Davvero potente." rating={5} delay={0.3} />
            <ReviewCard name="Simone F." role="Admin - Italia RP" text="Prezzo onesto per la qualit&agrave;. Lifetime a 70&euro; &egrave; un affare." rating={5} delay={0.4} />
            <ReviewCard name="Francesco P." role="Owner - NextGen RP" text="Supporto rapido, sempre aggiornato. 5 stelle meritate." rating={5} delay={0.5} />
          </div>
        </div>
      </section>

      <section id="faq" className="py-28 bg-gradient-to-b from-background via-primary/5 to-background">
        <div className="max-w-3xl mx-auto px-6">
          <SectionTitle title="FAQ" subtitle="Domande frequenti" />
          <Accordion type="single" collapsible className="w-full space-y-4">
            {[
              { q: "Come funziona GlockAC?", a: "GlockAC &egrave; un anticheat lato server e client che monitora ogni azione in tempo reale, rilevando cheat con algoritmi avanzati." },
              { q: "Compatibile con il mio server?", a: "Funziona su qualsiasi server FiveM, Windows o Linux. Compatibile con ESX, QBCore, Standalone." },
              { q: "Posso provare prima?", a: "S&igrave;! La demo in questa pagina mostra l'interfaccia. Per una prova contatta il supporto Discord." },
              { q: "Prezzi una tantum o ricorrenti?", a: "Settimanale, mensile e trimestrale sono ricorrenti. Lifetime &egrave; una tantum." },
              { q: "Sistema di key?", a: "Dopo l'acquisto ricevi una key dal pannello. La inserisci nel config e l'anticheat si attiva." },
              { q: "Supporto?", a: "Supporto 24/7 tramite Discord. Piani superiori hanno priorit&agrave; e setup assistito." },
              { q: "Multi-server?", a: "S&igrave;, dai piani Mese in su supportiamo server multipli da un unico pannello." },
              { q: "Aggiornamenti?", a: "Rilasciamo aggiornamenti costanti. I clienti lifetime ricevono tutto." },
            ].map((faq, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.4 }}>
                <AccordionItem value={`faq-${i}`} className="border border-border/30 rounded-2xl px-6 bg-card/30">
                  <AccordionTrigger className="text-left font-semibold hover:text-primary transition-colors">{faq.q}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed">{faq.a}</AccordionContent>
                </AccordionItem>
              </motion.div>
            ))}
          </Accordion>
        </div>
      </section>

      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-primary/10 to-primary/20" />
        <div className="relative max-w-4xl mx-auto px-6 text-center">
          <motion.div {...fadeUp}>
            <h2 className="text-4xl md:text-5xl font-extrabold mb-6">Pronto a proteggere il tuo server?</h2>
            <p className="text-lg text-muted-foreground mb-10 max-w-xl mx-auto">Unisciti a centinaia di server che gi&agrave; si affidano a GlockAC.</p>
            <div className="flex flex-wrap justify-center gap-4">
              <LaserButton onClick={() => { const s = document.getElementById("pricing"); if (s) s.scrollIntoView({ behavior: "smooth" }) }}>Scegli il Piano <ArrowRight className="w-5 h-5" /></LaserButton>
              <LaserOutlineButton onClick={() => window.open("https://discord.gg/glockac", "_blank")}>Discord</LaserOutlineButton>
            </div>
          </motion.div>
        </div>
      </section>

      <footer className="border-t border-border/30 py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
            <div className="md:col-span-1">
              <div className="flex items-center gap-3 mb-4"><div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center shadow-lg shadow-primary/30"><Shield className="w-5 h-5 text-white" /></div><span className="font-bold text-lg">Glock<span className="text-primary">AC</span></span></div>
              <p className="text-sm text-muted-foreground">L&apos;anticheat pi&ugrave; avanzato per FiveM.</p>
            </div>
            {[
              { title: "Prodotto", links: [{ label: "Funzionalit&agrave;", href: "#features" }, { label: "Prezzi", href: "#pricing" }, { label: "Demo", href: "#demo" }, { label: "FAQ", href: "#faq" }] },
              { title: "Risorse", links: [{ label: "Documentazione", href: "#" }, { label: "API", href: "#" }, { label: "Discord", href: "https://discord.gg/glockac" }, { label: "Stato", href: "#" }] },
              { title: "Azienda", links: [{ label: "Termini", href: "#" }, { label: "Privacy", href: "#" }, { label: "Contatti", href: "#" }, { label: "Staff", href: "#" }] },
            ].map((col, i) => (
              <div key={i}>
                <h4 className="font-bold text-sm mb-4">{col.title}</h4>
                <ul className="space-y-2.5">{col.links.map((link, j) => <li key={j}><Link href={link.href} className="text-sm text-muted-foreground hover:text-primary transition-colors">{link.label}</Link></li>)}</ul>
              </div>
            ))}
          </div>
          <div className="border-t border-border/20 pt-8 text-center text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} GlockAC. Tutti i diritti riservati.
          </div>
        </div>
      </footer>
      </div>
    </div>
  )
}
