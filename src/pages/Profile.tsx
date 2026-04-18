import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { StatusChip, RiskBadge } from "@/components/ui/chips";
import { Loader2, Calendar, Package, ArrowRight, Check, X, PencilLine, Save } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Tab = "renting" | "lending";
const STATUS_FLOW: { key: string; label: string }[] = [
  { key: "pending", label: "Request Sent" },
  { key: "approved", label: "Owner Approved" },
  { key: "active", label: "In Use" },
  { key: "completed", label: "Completed" },
];

const Profile = () => {
  const { user } = useAuth();
  const [me, setMe] = useState<any>(null);
  const [tab, setTab] = useState<Tab>("renting");
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ display_name: "", city: "", bio: "" });

  const load = async () => {
    if (!user) return;
    setLoading(true);
    const [{ data: profile }, { data: bk }] = await Promise.all([
      supabase.from("profiles").select("*").eq("user_id", user.id).maybeSingle(),
      supabase.from("bookings").select("*, products(title, images, city)").or(`renter_id.eq.${user.id},owner_id.eq.${user.id}`).order("created_at", { ascending: false }),
    ]);
    setMe(profile);
    setBookings(bk || []);
    setForm({ display_name: profile?.display_name || "", city: profile?.city || "", bio: profile?.bio || "" });
    setLoading(false);
  };
  useEffect(() => { load(); }, [user]);

  const updateStatus = async (id: string, status: "pending" | "approved" | "active" | "completed" | "rejected" | "cancelled") => {
    const bk = bookings.find((b) => b.id === id);
    const history = [...(bk.status_history || []), { status, at: new Date().toISOString() }];
    const { error } = await supabase.from("bookings").update({ current_status: status, status_history: history as any }).eq("id", id);
    if (error) toast.error(error.message); else { toast.success(`Booking ${status}`); load(); }
  };

  const saveProfile = async () => {
    if (!user) return;
    if (!form.display_name.trim() || !form.city.trim()) {
      toast.error("Display name and city are required.");
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("profiles").update({
      display_name: form.display_name.trim(),
      city: form.city.trim(),
      bio: form.bio.trim() || null,
    }).eq("user_id", user.id);
    setSaving(false);
    if (error) {
      toast.error(error.message || "Could not update profile.");
      return;
    }
    toast.success("Profile updated");
    setEditing(false);
    load();
  };

  const filtered = bookings.filter((b) => tab === "renting" ? b.renter_id === user?.id : b.owner_id === user?.id);

  if (loading || !me) return <AppShell><div className="flex items-center justify-center h-96"><Loader2 className="size-6 animate-spin text-muted-foreground" /></div></AppShell>;

  return (
    <AppShell>
      <div className="panel p-6 mb-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
          <div className="size-16 rounded-sm bg-muted border border-border flex items-center justify-center font-display text-2xl font-bold shrink-0">
            {me.display_name[0]}
          </div>
          <div className="flex-1">
            {!editing ? (
              <>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl font-bold">{me.display_name}</h1>
                    <p className="text-sm text-muted-foreground font-mono">{me.city}</p>
                  </div>
                  <Button variant="outline" onClick={() => setEditing(true)}><PencilLine className="size-4 mr-2" />Edit profile</Button>
                </div>
                {me.bio && <p className="text-sm text-muted-foreground mt-3 max-w-2xl">{me.bio}</p>}
              </>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="label-mono">Display name</Label>
                  <Input value={form.display_name} onChange={(e) => setForm((f) => ({ ...f, display_name: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label className="label-mono">City</Label>
                  <Input value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} />
                </div>
                <div className="md:col-span-2 space-y-1.5">
                  <Label className="label-mono">Bio</Label>
                  <Textarea rows={3} value={form.bio} onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))} placeholder="Tell renters what kind of items you share and how quickly you respond." />
                </div>
                <div className="md:col-span-2 flex gap-3">
                  <Button onClick={saveProfile} disabled={saving}>{saving ? <Loader2 className="size-4 animate-spin mr-2" /> : <Save className="size-4 mr-2" />}Save changes</Button>
                  <Button variant="outline" onClick={() => { setEditing(false); setForm({ display_name: me.display_name || "", city: me.city || "", bio: me.bio || "" }); }}>Cancel</Button>
                </div>
              </div>
            )}
            <div className="flex items-center gap-4 mt-4 text-xs font-mono flex-wrap">
              <span>Trust <span className="text-foreground font-bold tabular-nums">{me.trust_score}</span></span>
              <span>Bookings <span className="text-foreground font-bold tabular-nums">{me.completed_bookings_count}</span></span>
              <span>Response <span className="text-foreground font-bold tabular-nums">{me.response_rate}%</span></span>
            </div>
          </div>
          <div className="flex flex-col gap-1.5 items-start lg:items-end">
            {me.email_verified && <StatusChip variant="verified">Email verified</StatusChip>}
            {me.phone_verified && <StatusChip variant="verified">Phone verified</StatusChip>}
            {me.id_verified && <StatusChip variant="verified">ID verified</StatusChip>}
          </div>
        </div>
      </div>

      <div className="flex gap-1 mb-4 border-b border-border">
        {(["renting", "lending"] as Tab[]).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-medium uppercase tracking-wide font-display border-b-2 -mb-px transition-colors ${
              tab === t ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}>
            {t === "renting" ? "My rentals" : "Lending out"}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="panel p-12 text-center">
          <Package className="size-10 text-muted-foreground mx-auto mb-3" />
          <h3 className="font-display text-lg font-semibold mb-1">No {tab === "renting" ? "rentals" : "lending activity"} yet</h3>
          <p className="text-sm text-muted-foreground mb-4">{tab === "renting" ? "Browse the marketplace to book your first item." : "Open Owner Panel to create a listing and start receiving requests."}</p>
          <Button asChild variant="outline"><Link to={tab === "renting" ? "/marketplace" : "/owner"}>{tab === "renting" ? "Open marketplace" : "Open Owner Panel"}</Link></Button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((b) => <BookingCard key={b.id} booking={b} isOwner={tab === "lending"} onAction={updateStatus} />)}
        </div>
      )}
    </AppShell>
  );
};

const BookingCard = ({ booking, isOwner, onAction }: { booking: any; isOwner: boolean; onAction: (id: string, status: string) => void }) => {
  const stepIdx = STATUS_FLOW.findIndex((s) => s.key === booking.current_status);
  const isTerminated = ["rejected", "cancelled"].includes(booking.current_status);

  return (
    <div className="panel p-5">
      <div className="flex gap-4">
        <div className="size-20 rounded-sm overflow-hidden border border-border bg-muted shrink-0">
          {booking.products?.images?.[0] && <img src={booking.products.images[0]} alt="" className="w-full h-full object-cover" />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div>
              <Link to={`/listing/${booking.product_id}`} className="font-display font-semibold hover:text-primary">{booking.products?.title}</Link>
              <div className="text-xs text-muted-foreground font-mono mt-0.5 flex items-center gap-1.5">
                <Calendar className="size-3" />
                {format(new Date(booking.start_date), "MMM d")} → {format(new Date(booking.end_date), "MMM d")} • {booking.duration_days}d
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="font-display font-bold text-lg tabular-nums">${Number(booking.total_amount).toFixed(0)}</div>
              <div className="flex items-center gap-1.5 mt-0.5 justify-end">
                <RiskBadge level={booking.risk_level} />
              </div>
            </div>
          </div>

          {!isTerminated ? (
            <div className="flex items-center gap-1 mt-3">
              {STATUS_FLOW.map((s, i) => (
                <div key={s.key} className="flex-1 flex items-center gap-1">
                  <div className={`flex-1 h-1 rounded-full ${i <= stepIdx ? "bg-primary" : "bg-border"}`} />
                  {i === STATUS_FLOW.length - 1 && (
                    <span className={`text-[10px] font-mono uppercase tracking-widest ${i <= stepIdx ? "text-primary" : "text-muted-foreground"}`}>{s.label}</span>
                  )}
                </div>
              ))}
              <span className={`text-[10px] font-mono uppercase tracking-widest ml-2 ${stepIdx >= 0 ? "text-foreground" : ""}`}>
                {STATUS_FLOW[stepIdx]?.label || booking.current_status}
              </span>
            </div>
          ) : (
            <StatusChip variant="destructive">{booking.current_status}</StatusChip>
          )}

          <div className="flex gap-2 mt-3 flex-wrap">
            {isOwner && booking.current_status === "pending" && (
              <>
                <Button size="sm" onClick={() => onAction(booking.id, "approved")}><Check className="size-3 mr-1" />Approve</Button>
                <Button size="sm" variant="outline" onClick={() => onAction(booking.id, "rejected")}><X className="size-3 mr-1" />Reject</Button>
              </>
            )}
            {isOwner && booking.current_status === "approved" && (
              <Button size="sm" onClick={() => onAction(booking.id, "active")}>Mark active <ArrowRight className="size-3 ml-1" /></Button>
            )}
            {isOwner && booking.current_status === "active" && (
              <Button size="sm" onClick={() => onAction(booking.id, "completed")}>Mark complete <ArrowRight className="size-3 ml-1" /></Button>
            )}
            {!isOwner && ["pending", "approved"].includes(booking.current_status) && (
              <Button size="sm" variant="outline" onClick={() => onAction(booking.id, "cancelled")}>Cancel</Button>
            )}
            <Link to={`/listing/${booking.product_id}`} className="text-xs font-mono text-muted-foreground hover:text-foreground self-center">View listing →</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
