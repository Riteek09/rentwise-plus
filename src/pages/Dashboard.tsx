import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/layout/AppShell";
import { ProductCard, ProductCardData } from "@/components/ui/ProductCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sparkles, MapPin, TrendingUp, Search, Loader2, Database } from "lucide-react";
import { distanceKm } from "@/lib/geo";
import { toast } from "sonner";

type Profile = { user_id: string; display_name: string; city: string; latitude: number | null; longitude: number | null; trust_score: number };

const Dashboard = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) navigate("/auth", { replace: true });
  }, [user, authLoading, navigate]);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    const [{ data: p }, { data: prods }] = await Promise.all([
      supabase.from("profiles").select("*").eq("user_id", user.id).maybeSingle(),
      supabase.from("products").select("*, profiles!products_owner_id_fkey(display_name, trust_score, id_verified)").eq("is_active", true).limit(60),
    ]);
    setProfile(p as any);
    setProducts(prods || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, [user]);

  const seedDemo = async () => {
    setSeeding(true);
    try {
      const { data, error } = await supabase.functions.invoke("seed-demo");
      if (error) throw error;
      toast.success(`Seeded ${data.products_created} listings`);
      await load();
    } catch (e: any) {
      toast.error(e.message || "Seed failed");
    } finally {
      setSeeding(false);
    }
  };

  const userLoc = profile?.latitude && profile?.longitude ? { lat: profile.latitude, lng: profile.longitude } : { lat: 40.6892, lng: -73.99 };

  const enriched: ProductCardData[] = products
    .filter((p) => p.owner_id !== user?.id)
    .map((p) => ({
      id: p.id, title: p.title, category: p.category, city: p.city,
      base_price_per_day: Number(p.base_price_per_day),
      demand_score: p.demand_score, trending_score: p.trending_score,
      images: p.images,
      distance_km: distanceKm(userLoc, { lat: p.latitude, lng: p.longitude }),
      owner: p.profiles ? { display_name: p.profiles.display_name, trust_score: p.profiles.trust_score, verified: p.profiles.id_verified } : undefined,
    }));

  // Smart sections
  const recommended = [...enriched]
    .sort((a, b) => (a.distance_km || 0) - (b.distance_km || 0) + (b.demand_score - a.demand_score) * 0.01)
    .slice(0, 4)
    .map((p) => ({ ...p, reasoning: `MATCH: Popular near ${profile?.city?.split(",")[0] || "you"}` }));

  const nearby = [...enriched].sort((a, b) => (a.distance_km || 999) - (b.distance_km || 999)).slice(0, 4);
  const trending = [...enriched].sort((a, b) => b.trending_score - a.trending_score).slice(0, 4);
  const hotDeals = enriched.filter((p) => p.demand_score < 60).slice(0, 4);

  if (authLoading || loading) return (
    <AppShell><div className="flex items-center justify-center h-96"><Loader2 className="size-6 animate-spin text-muted-foreground" /></div></AppShell>
  );

  return (
    <AppShell>
      {/* Header */}
      <div className="mb-8">
        <div className="label-mono mb-2">// Operator dashboard</div>
        <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight">
          Good to see you{profile?.display_name ? `, ${profile.display_name.split(" ")[0]}` : ""}.
        </h1>
        <p className="text-muted-foreground mt-1">
          Operating zone: <span className="font-mono text-foreground">{profile?.city || "Brooklyn, NY"}</span>
        </p>
      </div>

      {/* Search bar */}
      <div className="panel p-2 flex flex-col md:flex-row gap-2 mb-10">
        <div className="flex-1 panel-recessed px-4 py-3">
          <div className="label-mono mb-1">Asset</div>
          <div className="flex items-center gap-2">
            <Search className="size-4 text-muted-foreground" />
            <Input placeholder="e.g. drone, miter saw, projector" className="border-0 bg-transparent p-0 h-auto focus-visible:ring-0 placeholder:text-muted-foreground/50" onKeyDown={(e) => { if (e.key === 'Enter') navigate(`/marketplace?q=${encodeURIComponent((e.target as HTMLInputElement).value)}`); }} />
          </div>
        </div>
        <div className="flex-1 panel-recessed px-4 py-3">
          <div className="label-mono mb-1">Zone</div>
          <div className="flex items-center gap-2">
            <MapPin className="size-4 text-muted-foreground" />
            <span className="text-sm font-medium">{profile?.city || "Brooklyn, NY"}</span>
          </div>
        </div>
        <Button onClick={() => navigate("/marketplace")} className="font-display uppercase tracking-wide px-8">Initialize search</Button>
      </div>

      {enriched.length === 0 ? (
        <div className="panel p-12 text-center">
          <Database className="size-10 text-muted-foreground mx-auto mb-4" />
          <h2 className="font-display text-xl font-semibold mb-2">No listings yet</h2>
          <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
            Seed the marketplace with realistic demo data — 5 verified owners, 12 listings, and review history. Takes a few seconds.
          </p>
          <Button onClick={seedDemo} disabled={seeding}>
            {seeding ? <><Loader2 className="size-4 mr-2 animate-spin" /> Seeding…</> : <>Seed demo data</>}
          </Button>
        </div>
      ) : (
        <div className="space-y-12">
          <Section title="Recommended for you" subtitle={`Hand-picked based on your zone and recent activity`} icon={Sparkles} items={recommended} />
          <Section title="Nearby rentals" subtitle="Sorted by distance from your operating zone" icon={MapPin} items={nearby} />
          <Section title="Trending in your area" subtitle="High demand right now — book before surge kicks in" icon={TrendingUp} items={trending} />
          {hotDeals.length > 0 && (
            <Section title="Hot deals" subtitle="Low demand windows = best price + zero competition" icon={Sparkles} items={hotDeals} />
          )}
        </div>
      )}
    </AppShell>
  );
};

const Section = ({ title, subtitle, icon: Icon, items }: { title: string; subtitle: string; icon: any; items: ProductCardData[] }) => (
  <section>
    <div className="flex items-end justify-between border-b border-border pb-4 mb-6">
      <div className="flex items-start gap-3">
        <div className="size-9 rounded-sm bg-card border border-border flex items-center justify-center mt-0.5">
          <Icon className="size-4 text-primary" />
        </div>
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight">{title}</h2>
          <p className="text-xs text-muted-foreground mt-0.5 font-mono uppercase tracking-wider">{subtitle}</p>
        </div>
      </div>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {items.map((p) => <ProductCard key={p.id} product={p} />)}
    </div>
  </section>
);

export default Dashboard;
