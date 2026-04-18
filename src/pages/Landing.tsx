import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Shield, Zap, MapPin, TrendingUp, CheckCircle2, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TopNav } from "@/components/layout/TopNav";

const Landing = () => {
  return (
    <div className="min-h-dvh bg-background relative overflow-hidden">
      <TopNav />

      {/* Hero */}
      <section className="relative">
        <div className="absolute inset-0 bg-gradient-mesh opacity-60 pointer-events-none" />
        <div className="absolute inset-x-0 top-0 h-[480px] grid-bg pointer-events-none" />

        <div className="max-w-[1440px] mx-auto px-6 pt-20 pb-32 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-card border border-border rounded-sm text-xs font-mono text-muted-foreground mb-6">
              <span className="size-1.5 rounded-full bg-success animate-pulse-glow" />
              <span className="uppercase tracking-widest">Operational • Brooklyn, NY</span>
            </div>

            <h1 className="font-display text-5xl md:text-7xl font-bold leading-[1.05] tracking-tight text-balance mb-6">
              Rent anything.
              <br />
              <span className="text-muted-foreground">From your block,</span>
              <br />
              <span className="text-primary">in under an hour.</span>
            </h1>

            <p className="text-lg text-muted-foreground max-w-[60ch] mb-10 text-pretty leading-relaxed">
              RentWise+ is the hyperlocal rental marketplace built for trust, speed, and accountability. Smart pricing, deposit protection, and a risk shield on every booking — so renting from your neighbor feels safer than a chain.
            </p>

            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="font-display uppercase tracking-wide h-12 px-6 text-sm">
                <Link to="/auth?mode=signup">Get early access <ArrowRight className="ml-2 size-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="font-display uppercase tracking-wide h-12 px-6 text-sm">
                <Link to="/marketplace">Browse marketplace</Link>
              </Button>
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-3 text-xs font-mono text-muted-foreground uppercase tracking-widest">
              <Stat label="Avg pickup" value="42 min" />
              <Stat label="Trust score median" value="87/100" />
              <Stat label="Deposit recovery" value="99.4%" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Differentiators */}
      <section className="border-t border-border bg-card/30">
        <div className="max-w-[1440px] mx-auto px-6 py-24">
          <div className="flex items-end justify-between mb-12">
            <div>
              <div className="label-mono mb-2">// What makes RentWise+ different</div>
              <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight">Built like infrastructure.</h2>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Feature
              icon={Shield}
              title="Deposit Protection"
              body="Smart deposits sized to item value, demand, and renter trust. Held in escrow, refunded automatically on safe return."
            />
            <Feature
              icon={Activity}
              title="Risk Shield"
              body="Every booking gets a transparent risk score. See verification status, trust history, and fraud signals before you commit."
            />
            <Feature
              icon={Zap}
              title="Smart Pricing Engine"
              body="Duration discounts and demand-aware surge — explained line by line. No hidden fees, no surprise charges."
            />
            <Feature
              icon={MapPin}
              title="Hyperlocal by Default"
              body="Only listings within your radius. Faster pickup, safer interactions, real accountability."
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-border">
        <div className="max-w-[1440px] mx-auto px-6 py-24">
          <div className="grid lg:grid-cols-2 gap-16 items-start">
            <div>
              <div className="label-mono mb-2">// Workflow</div>
              <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight mb-4">A booking takes four steps.</h2>
              <p className="text-muted-foreground text-lg leading-relaxed max-w-[50ch]">
                We removed the friction. Request, get approved, pick up, return. The Risk Shield runs in the background — you never see a surprise.
              </p>
            </div>

            <div className="space-y-3">
              {[
                { n: '01', t: 'Request', d: 'Pick dates. Pricing is calculated transparently with discount + surge logic shown live.' },
                { n: '02', t: 'Approve', d: 'Owner reviews your trust profile and accepts. Median response time: 11 minutes.' },
                { n: '03', t: 'Active', d: 'Pick up locally. Deposit held in escrow. Status tracked end-to-end.' },
                { n: '04', t: 'Complete', d: 'Return the item. Deposit auto-refunded. Both parties review.' },
              ].map((s) => (
                <div key={s.n} className="panel p-5 flex items-start gap-5">
                  <span className="font-mono text-2xl font-bold text-primary tabular-nums shrink-0 mt-0.5">{s.n}</span>
                  <div className="flex-1">
                    <h3 className="font-display font-semibold text-lg mb-1">{s.t}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{s.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-border bg-gradient-to-b from-card/30 to-background">
        <div className="max-w-[1440px] mx-auto px-6 py-28 text-center">
          <h2 className="font-display text-4xl md:text-5xl font-bold tracking-tight mb-6 text-balance">
            Your neighbor has the gear<br />you were about to buy.
          </h2>
          <p className="text-muted-foreground text-lg mb-10 max-w-[55ch] mx-auto">
            Join the operators, creators, and weekend warriors already running on RentWise+.
          </p>
          <Button asChild size="lg" className="font-display uppercase tracking-wide h-12 px-8 text-sm">
            <Link to="/auth?mode=signup">Create your account <ArrowRight className="ml-2 size-4" /></Link>
          </Button>
        </div>
      </section>

      <footer className="border-t border-border py-8">
        <div className="max-w-[1440px] mx-auto px-6 flex items-center justify-between text-xs font-mono text-muted-foreground uppercase tracking-widest">
          <div>RentWise+ © 2026 — Built for trust.</div>
          <div className="flex gap-6"><span>v1.0.0</span><span>Status: operational</span></div>
        </div>
      </footer>
    </div>
  );
};

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-center gap-2">
    <CheckCircle2 className="size-3 text-success" />
    <span>{label}</span>
    <span className="text-foreground font-bold tabular-nums">{value}</span>
  </div>
);

const Feature = ({ icon: Icon, title, body }: { icon: any; title: string; body: string }) => (
  <div className="panel p-6 hover:border-primary/40 transition-colors group">
    <div className="size-9 rounded-sm bg-background border border-border flex items-center justify-center mb-5 group-hover:border-primary group-hover:text-primary transition-colors">
      <Icon className="size-4" />
    </div>
    <h3 className="font-display font-semibold text-base mb-2">{title}</h3>
    <p className="text-sm text-muted-foreground leading-relaxed">{body}</p>
  </div>
);

export default Landing;
