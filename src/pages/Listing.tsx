import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Textarea } from "@/components/ui/textarea";
import { VerifiedBadge, RiskBadge, HotDealBadge, TrendingBadge, StatusChip } from "@/components/ui/chips";
import { computePricing } from "@/lib/pricing";
import { assessRisk } from "@/lib/risk";
import { distanceKm, formatDistance } from "@/lib/geo";
import { Shield, MapPin, Star, Flag, MessageSquare, Loader2, AlertTriangle, CheckCircle2, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { differenceInDays, format } from "date-fns";
import { DateRange } from "react-day-picker";

const Listing = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const [product, setProduct] = useState<any>(null);
  const [owner, setOwner] = useState<any>(null);
  const [me, setMe] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [range, setRange] = useState<DateRange | undefined>();
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      if (!id) return;
      setLoading(true);
      const { data: p } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
      if (!p) { setLoading(false); return; }
      setProduct(p);
      const [{ data: o }, { data: bs }, { data: rs }, meRes] = await Promise.all([
        supabase.from("profiles").select("*").eq("user_id", p.owner_id).maybeSingle(),
        supabase.from("bookings").select("start_date, end_date, current_status").eq("product_id", id).in("current_status", ["approved", "active"]),
        supabase.from("reviews").select("*, profiles!reviews_reviewer_id_fkey(display_name)").eq("product_id", id).order("created_at", { ascending: false }),
        user ? supabase.from("profiles").select("*").eq("user_id", user.id).maybeSingle() : Promise.resolve({ data: null } as any),
      ]);
      setOwner(o); setBookings(bs || []); setReviews(rs || []); setMe(meRes.data);
      setLoading(false);
    })();
  }, [id, user]);

  const blockedDates = useMemo(() => {
    const dates: Date[] = [];
    bookings.forEach((b) => {
      const start = new Date(b.start_date), end = new Date(b.end_date);
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) dates.push(new Date(d));
    });
    return dates;
  }, [bookings]);

  const days = range?.from && range?.to ? differenceInDays(range.to, range.from) + 1 : 0;
  const pricing = product && days ? computePricing({ basePerDay: Number(product.base_price_per_day), days, demandScore: product.demand_score }) : null;
  const risk = product && me ? assessRisk({
    itemValue: Number(product.item_value),
    basePerDay: Number(product.base_price_per_day),
    days: days || 1,
    category: product.category,
    baseDepositPct: product.deposit_percent,
    demandScore: product.demand_score,
    renterTrustScore: me.trust_score,
    renterCompletedBookings: me.completed_bookings_count,
    renterVerified: { email: me.email_verified, phone: me.phone_verified, id: me.id_verified },
  }) : null;

  const distance = product && me?.latitude ? distanceKm({ lat: me.latitude, lng: me.longitude }, { lat: product.latitude, lng: product.longitude }) : null;
  const avgRating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : null;

  const requestBooking = async () => {
    if (!user) { nav("/auth"); return; }
    if (!range?.from || !range?.to || !pricing || !risk) { toast.error("Pick start and end dates"); return; }
    if (product.owner_id === user.id) { toast.error("You can't book your own listing"); return; }
    setSubmitting(true);
    try {
      const { error } = await supabase.from("bookings").insert({
        product_id: product.id, renter_id: user.id, owner_id: product.owner_id,
        start_date: format(range.from, "yyyy-MM-dd"),
        end_date: format(range.to, "yyyy-MM-dd"),
        duration_days: days,
        base_amount: pricing.base, discount_amount: pricing.durationDiscount, surge_amount: pricing.surge,
        service_fee: pricing.serviceFee, total_amount: pricing.total,
        deposit_amount: risk.depositAmount, risk_level: risk.level,
        risk_factors: risk.factors as any,
        pricing_breakdown: pricing as any,
        current_status: "pending",
        status_history: [{ status: "pending", at: new Date().toISOString() }] as any,
        message: note || null,
      });
      if (error) throw error;
      toast.success("Booking request sent");
      nav("/profile");
    } catch (e: any) {
      toast.error(e.message || "Failed");
    } finally { setSubmitting(false); }
  };

  const startConversation = async () => {
    if (!user || !product) { nav("/auth"); return; }
    if (product.owner_id === user.id) return;
    const [a, b] = [user.id, product.owner_id].sort();
    const { data: existing } = await supabase.from("conversations").select("id").eq("participant_a", a).eq("participant_b", b).eq("product_id", product.id).maybeSingle();
    let convId = existing?.id;
    if (!convId) {
      const { data, error } = await supabase.from("conversations").insert({ participant_a: a, participant_b: b, product_id: product.id }).select("id").single();
      if (error) { toast.error(error.message); return; }
      convId = data.id;
    }
    nav(`/inbox/${convId}`);
  };

  const reportListing = async () => {
    if (!user) { nav("/auth"); return; }
    const reason = prompt("Why are you reporting this listing?");
    if (!reason) return;
    await supabase.from("reports").insert({ reporter_id: user.id, product_id: product.id, reason });
    toast.success("Report submitted. Thanks for helping keep RentWise+ safe.");
  };

  if (loading) return <AppShell><div className="flex items-center justify-center h-96"><Loader2 className="size-6 animate-spin text-muted-foreground" /></div></AppShell>;
  if (!product) return <AppShell><div className="text-center py-24"><h1 className="font-display text-2xl">Listing not found</h1></div></AppShell>;

  const isOwner = user?.id === product.owner_id;

  return (
    <AppShell>
      <div className="grid lg:grid-cols-3 gap-8">
        {/* LEFT — gallery + details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 mb-2">
              <Link to="/marketplace" className="text-xs font-mono text-muted-foreground uppercase tracking-widest hover:text-foreground">← Inventory</Link>
              <span className="text-border">/</span>
              <span className="text-xs font-mono uppercase tracking-widest text-muted-foreground">{product.category}</span>
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight">{product.title}</h1>
            <div className="flex flex-wrap items-center gap-2 mt-3">
              {product.trending_score >= 75 && <TrendingBadge />}
              {product.demand_score < 60 && <HotDealBadge />}
              <StatusChip variant="default"><MapPin className="size-3" />{product.city}{distance != null && ` • ${formatDistance(distance)}`}</StatusChip>
              {avgRating && <StatusChip variant="default"><Star className="size-3 fill-warning text-warning" />{avgRating.toFixed(1)} ({reviews.length})</StatusChip>}
            </div>
          </div>

          {/* Image grid */}
          <div className="grid grid-cols-3 gap-2">
            {product.images?.[0] && (
              <div className="col-span-3 panel-recessed p-1.5">
                <div className="aspect-[16/9] rounded-sm overflow-hidden border border-border">
                  <img src={product.images[0]} alt={product.title} className="w-full h-full object-cover" />
                </div>
              </div>
            )}
            {product.images?.slice(1, 4).map((src: string, i: number) => (
              <div key={i} className="panel-recessed p-1.5">
                <div className="aspect-square rounded-sm overflow-hidden border border-border">
                  <img src={src} alt="" className="w-full h-full object-cover" />
                </div>
              </div>
            ))}
          </div>

          {/* Description */}
          <div className="panel p-6">
            <div className="label-mono mb-3">// Description</div>
            <p className="text-sm leading-relaxed text-foreground/90 whitespace-pre-wrap">{product.description}</p>
          </div>

          {/* Trust + Owner */}
          {owner && (
            <div className="panel p-6">
              <div className="label-mono mb-4">// Owner & trust signals</div>
              <div className="flex items-center gap-4 mb-4">
                <div className="size-12 rounded-sm bg-muted border border-border flex items-center justify-center font-bold">
                  {owner.display_name[0]}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-display font-semibold">{owner.display_name}</span>
                    {owner.id_verified && <VerifiedBadge />}
                  </div>
                  <div className="text-xs text-muted-foreground font-mono mt-0.5">{owner.completed_bookings_count} rentals • response rate {owner.response_rate}%</div>
                </div>
                {!isOwner && (
                  <Button variant="outline" size="sm" onClick={startConversation}><MessageSquare className="size-4 mr-2" />Message</Button>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <Metric label="Trust score" value={`${owner.trust_score}/100`} />
                <Metric label="Email" value={owner.email_verified ? "Verified" : "—"} ok={owner.email_verified} />
                <Metric label="Phone" value={owner.phone_verified ? "Verified" : "—"} ok={owner.phone_verified} />
              </div>
            </div>
          )}

          {/* Reviews */}
          <div className="panel p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="label-mono">// Reviews ({reviews.length})</div>
              {avgRating && <span className="text-sm font-mono">{avgRating.toFixed(1)} ★</span>}
            </div>
            {reviews.length === 0 ? (
              <p className="text-sm text-muted-foreground">No reviews yet.</p>
            ) : (
              <div className="space-y-4">
                {reviews.map((r) => (
                  <div key={r.id} className="border-l-2 border-border pl-4">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm">{r.profiles?.display_name || "Renter"}</span>
                      <span className="text-warning font-mono text-xs">{"★".repeat(r.rating)}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{r.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button onClick={reportListing} className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-1.5">
            <Flag className="size-3" /> Report this listing
          </button>
        </div>

        {/* RIGHT — booking widget */}
        <aside className="space-y-4">
          <div className="panel-elevated p-6 sticky top-20">
            <div className="flex items-baseline justify-between mb-1">
              <div>
                <span className="font-display font-bold text-3xl tabular-nums">${product.base_price_per_day}</span>
                <span className="text-sm text-muted-foreground">/day</span>
              </div>
              {pricing?.hotDeal && <HotDealBadge />}
            </div>
            <p className="text-xs text-muted-foreground font-mono mb-5">demand {product.demand_score}/100</p>

            <div className="label-mono mb-2">// Select dates</div>
            <div className="panel-recessed p-2 mb-4">
              <Calendar
                mode="range"
                selected={range}
                onSelect={setRange}
                disabled={[{ before: new Date() }, ...blockedDates]}
                numberOfMonths={1}
                className="p-0 pointer-events-auto"
              />
            </div>

            {pricing && (
              <div className="space-y-2 text-sm border-t border-border pt-4 mb-4">
                <Row k={`Base × ${days}d`} v={`$${pricing.base.toFixed(0)}`} />
                {pricing.durationDiscount > 0 && <Row k={`Discount (${(pricing.durationDiscountPct * 100).toFixed(0)}%)`} v={`−$${pricing.durationDiscount.toFixed(0)}`} success />}
                {pricing.surge > 0 && <Row k={`Surge (${(pricing.surgePct * 100).toFixed(0)}%)`} v={`+$${pricing.surge.toFixed(0)}`} warn />}
                <Row k="Service fee" v={`$${pricing.serviceFee.toFixed(0)}`} muted />
                <div className="border-t border-border pt-2"><Row k="Total" v={`$${pricing.total.toFixed(0)}`} bold /></div>
              </div>
            )}

            {/* Risk Shield */}
            {risk && (
              <div className="panel-recessed p-3 mb-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="label-mono flex items-center gap-1.5"><Shield className="size-3" /> Risk Shield</div>
                  <RiskBadge level={risk.level} />
                </div>
                <div className="text-xs text-muted-foreground leading-relaxed">{risk.reasoning}</div>
                <div className="flex items-baseline justify-between border-t border-border pt-2">
                  <span className="text-xs font-mono uppercase text-muted-foreground">Deposit hold</span>
                  <span className="font-display font-bold tabular-nums">${risk.depositAmount}</span>
                </div>
                <ul className="space-y-1 text-[11px] mt-2">
                  {risk.factors.slice(0, 4).map((f, i) => (
                    <li key={i} className="flex items-start gap-1.5 text-muted-foreground">
                      {f.severity === 'positive' ? <CheckCircle2 className="size-3 text-success shrink-0 mt-0.5" /> :
                       f.severity === 'warning' ? <AlertTriangle className="size-3 text-warning shrink-0 mt-0.5" /> :
                       <span className="size-1 rounded-full bg-muted-foreground mt-1.5 shrink-0" />}
                      <span>{f.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {pricing && (
              <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note to owner (optional)" className="mb-3 text-sm" rows={2} />
            )}

            {isOwner ? (
              <Button disabled className="w-full">This is your listing</Button>
            ) : (
              <Button onClick={requestBooking} disabled={!pricing || submitting} className="w-full font-display uppercase tracking-wide">
                {submitting ? <Loader2 className="size-4 animate-spin" /> : <>Request booking <ArrowRight className="size-4 ml-2" /></>}
              </Button>
            )}
            <p className="text-[10px] text-center text-muted-foreground font-mono uppercase tracking-widest mt-3">Owner approval required • no charge yet</p>
          </div>
        </aside>
      </div>
    </AppShell>
  );
};

const Row = ({ k, v, bold, muted, success, warn }: { k: string; v: string; bold?: boolean; muted?: boolean; success?: boolean; warn?: boolean }) => (
  <div className="flex justify-between items-center">
    <span className={`text-sm ${muted ? 'text-muted-foreground' : ''}`}>{k}</span>
    <span className={`tabular-nums ${bold ? 'font-display font-bold text-base' : 'text-sm'} ${success ? 'text-success' : warn ? 'text-warning' : ''}`}>{v}</span>
  </div>
);

const Metric = ({ label, value, ok }: { label: string; value: string; ok?: boolean }) => (
  <div className="panel-recessed p-3">
    <div className="label-mono mb-1">{label}</div>
    <div className={`font-display font-bold ${ok ? 'text-success' : ''}`}>{value}</div>
  </div>
);

export default Listing;
