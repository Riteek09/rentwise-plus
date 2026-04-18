import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/layout/AppShell";
import { Loader2, DollarSign, Package, TrendingUp, Activity, Plus, PencilLine, EyeOff, Eye, Save, X } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

const CATEGORIES = ["cameras", "bikes", "tools", "party", "camping", "drones", "audio", "projectors", "sports", "other"] as const;

type ListingFormState = {
  id?: string;
  title: string;
  category: typeof CATEGORIES[number];
  city: string;
  description: string;
  base_price_per_day: string;
  item_value: string;
  deposit_percent: string;
  demand_score: string;
  trending_score: string;
  latitude: string;
  longitude: string;
  images: string;
};

const emptyForm = (fallbackCity = "New Delhi, India"): ListingFormState => ({
  title: "",
  category: "other",
  city: fallbackCity,
  description: "",
  base_price_per_day: "",
  item_value: "",
  deposit_percent: "18",
  demand_score: "65",
  trending_score: "60",
  latitude: "28.6139",
  longitude: "77.2090",
  images: "",
});

const OwnerPanel = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<ListingFormState>(emptyForm());

  const load = async () => {
    if (!user) return;
    setLoading(true);
    const [{ data: profileRow }, { data: p }, { data: b }, { data: r }] = await Promise.all([
      supabase.from("profiles").select("*").eq("user_id", user.id).maybeSingle(),
      supabase.from("products").select("*").eq("owner_id", user.id).order("created_at", { ascending: false }),
      supabase.from("bookings").select("*, products(title)").eq("owner_id", user.id),
      supabase.from("reviews").select("*, profiles!reviews_reviewer_id_fkey(display_name)").eq("reviewee_id", user.id).order("created_at", { ascending: false }).limit(5),
    ]);
    setProfile(profileRow || null);
    setProducts(p || []);
    setBookings(b || []);
    setReviews(r || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, [user]);

  useEffect(() => {
    if (profile && !showForm && !form.id && !form.city) {
      setForm(emptyForm(profile.city || "New Delhi, India"));
    }
  }, [profile, showForm, form.id, form.city]);

  const completed = bookings.filter((b) => b.current_status === "completed");
  const active = bookings.filter((b) => ["approved", "active"].includes(b.current_status));
  const earnings = completed.reduce((s, b) => s + Number(b.total_amount), 0);
  const utilization = products.length ? Math.min(100, Math.round((completed.length / (products.length * 4)) * 100)) : 0;

  const counts: Record<string, { title: string; n: number; rev: number }> = {};
  bookings.forEach((b) => {
    if (!counts[b.product_id]) counts[b.product_id] = { title: b.products?.title || "—", n: 0, rev: 0 };
    counts[b.product_id].n++;
    if (b.current_status === "completed") counts[b.product_id].rev += Number(b.total_amount);
  });
  const top = Object.entries(counts).sort((a, b) => b[1].n - a[1].n).slice(0, 5);

  const bookingCounts = useMemo(() => counts, [bookings]);

  const resetForm = () => {
    setForm(emptyForm(profile?.city || "New Delhi, India"));
    setShowForm(false);
  };

  const startCreate = () => {
    setForm(emptyForm(profile?.city || "New Delhi, India"));
    setShowForm(true);
  };

  const startEdit = (p: any) => {
    setForm({
      id: p.id,
      title: p.title || "",
      category: p.category || "other",
      city: p.city || profile?.city || "New Delhi, India",
      description: p.description || "",
      base_price_per_day: String(p.base_price_per_day ?? ""),
      item_value: String(p.item_value ?? ""),
      deposit_percent: String(p.deposit_percent ?? 18),
      demand_score: String(p.demand_score ?? 65),
      trending_score: String(p.trending_score ?? 60),
      latitude: String(p.latitude ?? profile?.latitude ?? 28.6139),
      longitude: String(p.longitude ?? profile?.longitude ?? 77.2090),
      images: (p.images || []).join("\n"),
    });
    setShowForm(true);
  };

  const saveListing = async () => {
    if (!user) return;
    if (!form.title.trim() || !form.description.trim() || !form.city.trim()) {
      toast.error("Title, city and description are required.");
      return;
    }

    const parsed = {
      title: form.title.trim(),
      category: form.category,
      city: form.city.trim(),
      description: form.description.trim(),
      base_price_per_day: Number(form.base_price_per_day),
      item_value: Number(form.item_value),
      deposit_percent: Number(form.deposit_percent),
      demand_score: Number(form.demand_score),
      trending_score: Number(form.trending_score),
      latitude: Number(form.latitude),
      longitude: Number(form.longitude),
      images: form.images.split(/\n|,/).map((s) => s.trim()).filter(Boolean),
    };

    if ([parsed.base_price_per_day, parsed.item_value, parsed.deposit_percent, parsed.demand_score, parsed.trending_score].some((n) => Number.isNaN(n))) {
      toast.error("Price, value, deposit, demand and trending fields must be numeric.");
      return;
    }
    if (Number.isNaN(parsed.latitude) || Number.isNaN(parsed.longitude)) {
      toast.error("Latitude and longitude must be valid numbers.");
      return;
    }
    if (parsed.images.length === 0) {
      toast.error("Add at least one image URL.");
      return;
    }

    setSaving(true);
    const payload = { ...parsed, owner_id: user.id, is_active: true };
    const query = form.id
      ? supabase.from("products").update(payload).eq("id", form.id).eq("owner_id", user.id)
      : supabase.from("products").insert(payload);

    const { error } = await query;
    setSaving(false);

    if (error) {
      toast.error(error.message || "Unable to save listing.");
      return;
    }

    toast.success(form.id ? "Listing updated" : "Listing created");
    resetForm();
    load();
  };

  const toggleListing = async (p: any) => {
    const { error } = await supabase.from("products").update({ is_active: !p.is_active }).eq("id", p.id).eq("owner_id", user?.id || "");
    if (error) {
      toast.error(error.message || "Failed to update listing status.");
      return;
    }
    toast.success(p.is_active ? "Listing hidden from marketplace" : "Listing reactivated");
    load();
  };

  if (loading) return <AppShell><div className="flex items-center justify-center h-96"><Loader2 className="size-6 animate-spin text-muted-foreground" /></div></AppShell>;

  return (
    <AppShell>
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="label-mono mb-2">// Owner panel</div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Performance & listings</h1>
          <p className="text-sm text-muted-foreground mt-1 font-mono">{products.length} total listings • {products.filter((p) => p.is_active).length} active in marketplace</p>
        </div>
        <Button onClick={startCreate} className="font-display uppercase tracking-wide"><Plus className="size-4 mr-2" />Add listing</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Kpi icon={DollarSign} label="Total earnings" value={`$${earnings.toFixed(0)}`} sub={`${completed.length} completed`} />
        <Kpi icon={Activity} label="Active bookings" value={String(active.length)} sub="approved + in use" />
        <Kpi icon={Package} label="Listings" value={String(products.length)} sub={`${products.filter((p) => p.is_active).length} active`} />
        <Kpi icon={TrendingUp} label="Utilization" value={`${utilization}%`} sub="last 30 days" bar={utilization} />
      </div>

      {showForm && (
        <div className="panel p-6 mb-6">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <div className="label-mono mb-1">// {form.id ? "Edit listing" : "New listing"}</div>
              <h2 className="font-display text-2xl font-bold">{form.id ? "Update your asset" : "Create a live marketplace listing"}</h2>
            </div>
            <Button variant="ghost" size="icon" onClick={resetForm}><X className="size-4" /></Button>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <Field label="Title"><Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="Canon R6 camera kit" /></Field>
            <Field label="Category">
              <Select value={form.category} onValueChange={(value: any) => setForm((f) => ({ ...f, category: value }))}>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
            <Field label="City / area"><Input value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} placeholder="Noida, India" /></Field>
            <Field label="Base price per day"><Input type="number" value={form.base_price_per_day} onChange={(e) => setForm((f) => ({ ...f, base_price_per_day: e.target.value }))} placeholder="1500" /></Field>
            <Field label="Item value"><Input type="number" value={form.item_value} onChange={(e) => setForm((f) => ({ ...f, item_value: e.target.value }))} placeholder="65000" /></Field>
            <Field label="Deposit %"><Input type="number" value={form.deposit_percent} onChange={(e) => setForm((f) => ({ ...f, deposit_percent: e.target.value }))} placeholder="18" /></Field>
            <Field label="Demand score (0-100)"><Input type="number" value={form.demand_score} onChange={(e) => setForm((f) => ({ ...f, demand_score: e.target.value }))} placeholder="72" /></Field>
            <Field label="Trending score (0-100)"><Input type="number" value={form.trending_score} onChange={(e) => setForm((f) => ({ ...f, trending_score: e.target.value }))} placeholder="70" /></Field>
            <Field label="Latitude"><Input type="number" value={form.latitude} onChange={(e) => setForm((f) => ({ ...f, latitude: e.target.value }))} placeholder="28.6139" /></Field>
            <Field label="Longitude"><Input type="number" value={form.longitude} onChange={(e) => setForm((f) => ({ ...f, longitude: e.target.value }))} placeholder="77.2090" /></Field>
            <div className="md:col-span-2">
              <Field label="Description"><Textarea rows={5} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Mention condition, accessories, rules and ideal use case." /></Field>
            </div>
            <div className="md:col-span-2">
              <Field label="Image URLs (one per line or comma separated)"><Textarea rows={4} value={form.images} onChange={(e) => setForm((f) => ({ ...f, images: e.target.value }))} placeholder={`https://...\nhttps://...`} /></Field>
            </div>
          </div>
          <div className="flex gap-3 mt-5">
            <Button onClick={saveListing} disabled={saving}>{saving ? <Loader2 className="size-4 animate-spin mr-2" /> : <Save className="size-4 mr-2" />}{form.id ? "Update listing" : "Create listing"}</Button>
            <Button variant="outline" onClick={resetForm}>Cancel</Button>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="panel p-6">
          <div className="label-mono mb-4">// Most rented items</div>
          {top.length === 0 ? (
            <p className="text-sm text-muted-foreground">No bookings yet.</p>
          ) : (
            <div className="space-y-3">
              {top.map(([id, t]) => (
                <Link key={id} to={`/listing/${id}`} className="flex items-center justify-between p-3 rounded-sm bg-background border border-border hover:border-primary/40 transition-colors">
                  <div className="font-medium text-sm truncate flex-1">{t.title}</div>
                  <div className="flex items-center gap-4 text-xs font-mono">
                    <span className="text-muted-foreground">{t.n} bookings</span>
                    <span className="font-bold tabular-nums text-foreground">${t.rev.toFixed(0)}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="panel p-6">
          <div className="label-mono mb-4">// Recent reviews</div>
          {reviews.length === 0 ? (
            <p className="text-sm text-muted-foreground">No reviews yet.</p>
          ) : (
            <div className="space-y-4">
              {reviews.map((r) => (
                <div key={r.id} className="border-l-2 border-border pl-4">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-warning text-xs font-mono">{"★".repeat(r.rating)}</span>
                    <span className="text-sm font-medium">{r.profiles?.display_name}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="panel mt-6 overflow-hidden">
        <div className="px-6 py-4 border-b border-border label-mono">// Your listings</div>
        {products.length === 0 ? (
          <div className="p-12 text-center text-sm text-muted-foreground">No listings yet. Create your first listing to start earning.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-background border-b border-border">
              <tr>
                <th className="text-left px-6 py-3 label-mono">Asset</th>
                <th className="text-left px-6 py-3 label-mono">Category</th>
                <th className="text-right px-6 py-3 label-mono">$/day</th>
                <th className="text-right px-6 py-3 label-mono">Demand</th>
                <th className="text-right px-6 py-3 label-mono">Bookings</th>
                <th className="text-right px-6 py-3 label-mono">Status</th>
                <th className="text-right px-6 py-3 label-mono">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                  <td className="px-6 py-3"><Link to={`/listing/${p.id}`} className="font-medium hover:text-primary">{p.title}</Link></td>
                  <td className="px-6 py-3 font-mono text-xs uppercase text-muted-foreground">{p.category}</td>
                  <td className="px-6 py-3 text-right tabular-nums font-mono">${p.base_price_per_day}</td>
                  <td className="px-6 py-3 text-right tabular-nums font-mono">{p.demand_score}</td>
                  <td className="px-6 py-3 text-right tabular-nums font-mono">{bookingCounts[p.id]?.n || 0}</td>
                  <td className="px-6 py-3 text-right tabular-nums font-mono">{p.is_active ? "Live" : "Hidden"}</td>
                  <td className="px-6 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Button size="sm" variant="outline" onClick={() => startEdit(p)}><PencilLine className="size-3.5 mr-1" />Edit</Button>
                      <Button size="sm" variant="outline" onClick={() => toggleListing(p)}>{p.is_active ? <EyeOff className="size-3.5 mr-1" /> : <Eye className="size-3.5 mr-1" />}{p.is_active ? "Hide" : "Show"}</Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AppShell>
  );
};

const Kpi = ({ icon: Icon, label, value, sub, bar }: { icon: any; label: string; value: string; sub: string; bar?: number }) => (
  <div className="panel p-5">
    <div className="flex items-center justify-between mb-3">
      <div className="label-mono">{label}</div>
      <Icon className="size-4 text-muted-foreground" />
    </div>
    <div className="font-display text-3xl font-bold tabular-nums">{value}</div>
    <div className="text-xs text-muted-foreground font-mono mt-1">{sub}</div>
    {typeof bar === "number" && (
      <div className="mt-3 h-1 bg-background rounded-full overflow-hidden">
        <div className="h-full bg-primary transition-all" style={{ width: `${bar}%` }} />
      </div>
    )}
  </div>
);

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="space-y-1.5">
    <Label className="label-mono">{label}</Label>
    {children}
  </div>
);

export default OwnerPanel;
