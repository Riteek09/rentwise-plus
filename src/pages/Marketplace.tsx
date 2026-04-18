import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/layout/AppShell";
import { ProductCard, ProductCardData } from "@/components/ui/ProductCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, MapPin, SlidersHorizontal, Loader2 } from "lucide-react";
import { distanceKm } from "@/lib/geo";

const CATS = ['cameras', 'bikes', 'tools', 'party', 'camping', 'drones', 'audio', 'projectors', 'sports', 'other'] as const;
const RADII = [2, 5, 10, 25, 9999];

const Marketplace = () => {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const q = params.get("q") || "";
  const cat = params.get("cat") || "";
  const radius = Number(params.get("r") || 25);
  const maxPrice = Number(params.get("max") || 0);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [{ data: prods }, profRes] = await Promise.all([
        supabase.from("products").select("*, profiles!products_owner_id_fkey(display_name, trust_score, id_verified)").eq("is_active", true),
        user ? supabase.from("profiles").select("*").eq("user_id", user.id).maybeSingle() : Promise.resolve({ data: null } as any),
      ]);
      setProducts(prods || []);
      setProfile(profRes.data);
      setLoading(false);
    })();
  }, [user]);

  const userLoc = profile?.latitude && profile?.longitude ? { lat: profile.latitude, lng: profile.longitude } : { lat: 40.6892, lng: -73.99 };

  const filtered: ProductCardData[] = useMemo(() => {
    return products
      .filter((p) => p.owner_id !== user?.id)
      .map((p) => ({
        id: p.id, title: p.title, category: p.category, city: p.city,
        base_price_per_day: Number(p.base_price_per_day),
        demand_score: p.demand_score, trending_score: p.trending_score,
        images: p.images,
        distance_km: distanceKm(userLoc, { lat: p.latitude, lng: p.longitude }),
        owner: p.profiles ? { display_name: p.profiles.display_name, trust_score: p.profiles.trust_score, verified: p.profiles.id_verified } : undefined,
      }))
      .filter((p) => !q || p.title.toLowerCase().includes(q.toLowerCase()) || p.category.includes(q.toLowerCase()))
      .filter((p) => !cat || p.category === cat)
      .filter((p) => (p.distance_km ?? 0) <= radius)
      .filter((p) => !maxPrice || p.base_price_per_day <= maxPrice)
      .sort((a, b) => (a.distance_km || 0) - (b.distance_km || 0));
  }, [products, q, cat, radius, maxPrice, user, userLoc]);

  const setP = (k: string, v: string) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v); else next.delete(k);
    setParams(next);
  };

  return (
    <AppShell>
      <div className="flex items-end justify-between mb-6">
        <div>
          <div className="label-mono mb-2">// Marketplace</div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Inventory feed</h1>
          <p className="text-sm text-muted-foreground mt-1 font-mono">{filtered.length} active listings • zone {profile?.city || "Brooklyn"}</p>
        </div>
      </div>

      {/* Search row */}
      <div className="panel p-2 flex gap-2 mb-4">
        <div className="flex-1 panel-recessed px-4 py-2.5 flex items-center gap-2">
          <Search className="size-4 text-muted-foreground" />
          <Input
            placeholder="Search assets…"
            defaultValue={q}
            className="border-0 bg-transparent p-0 h-auto focus-visible:ring-0"
            onChange={(e) => setP("q", e.target.value)}
          />
        </div>
        <div className="px-4 py-2.5 panel-recessed flex items-center gap-2 text-sm">
          <MapPin className="size-4 text-muted-foreground" />
          <span className="font-mono">{profile?.city || "Brooklyn, NY"}</span>
        </div>
      </div>

      {/* Filter chips */}
      <div className="flex flex-wrap items-center gap-2 mb-8">
        <SlidersHorizontal className="size-4 text-muted-foreground mr-1" />
        <span className="label-mono mr-2">Category:</span>
        <Chip active={!cat} onClick={() => setP("cat", "")}>All</Chip>
        {CATS.map((c) => (
          <Chip key={c} active={cat === c} onClick={() => setP("cat", c)}>{c}</Chip>
        ))}
        <span className="label-mono ml-4 mr-2">Radius:</span>
        {RADII.map((r) => (
          <Chip key={r} active={radius === r} onClick={() => setP("r", String(r))}>{r === 9999 ? 'Any' : `${r} km`}</Chip>
        ))}
        <span className="label-mono ml-4 mr-2">Max $/day:</span>
        {[0, 50, 100, 200].map((m) => (
          <Chip key={m} active={maxPrice === m} onClick={() => setP("max", m ? String(m) : "")}>{m ? `≤ $${m}` : 'Any'}</Chip>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64"><Loader2 className="size-6 animate-spin text-muted-foreground" /></div>
      ) : filtered.length === 0 ? (
        <div className="panel p-12 text-center">
          <h3 className="font-display text-lg font-semibold mb-2">No matches in this zone</h3>
          <p className="text-sm text-muted-foreground mb-4">Try expanding your radius or clearing filters.</p>
          <Button variant="outline" onClick={() => setParams({})}>Reset filters</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </AppShell>
  );
};

const Chip = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button
    onClick={onClick}
    className={`px-3 h-7 rounded-sm text-xs font-medium transition-colors border ${
      active ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-border text-muted-foreground hover:text-foreground hover:border-muted-foreground/40'
    }`}
  >
    {children}
  </button>
);

export default Marketplace;
