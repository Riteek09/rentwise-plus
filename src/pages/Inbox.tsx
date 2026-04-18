import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate, useParams, Link } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Send, MessageSquare } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const Inbox = () => {
  const { user } = useAuth();
  const { id: convId } = useParams();
  const nav = useNavigate();
  const [convs, setConvs] = useState<any[]>([]);
  const [active, setActive] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const endRef = useRef<HTMLDivElement>(null);

  const loadConvs = async () => {
    if (!user) return;
    const { data } = await supabase.from("conversations").select("*, products(title, images)")
      .or(`participant_a.eq.${user.id},participant_b.eq.${user.id}`)
      .order("last_message_at", { ascending: false });
    // attach other participant profile
    const otherIds = (data || []).map((c) => c.participant_a === user.id ? c.participant_b : c.participant_a);
    const { data: profs } = otherIds.length ? await supabase.from("profiles").select("user_id, display_name").in("user_id", otherIds) : { data: [] } as any;
    const enriched = (data || []).map((c) => ({ ...c, other: (profs || []).find((p: any) => p.user_id === (c.participant_a === user.id ? c.participant_b : c.participant_a)) }));
    setConvs(enriched);
    setLoading(false);
    if (convId) {
      const found = enriched.find((c) => c.id === convId);
      setActive(found);
    } else if (enriched[0] && !active) {
      setActive(enriched[0]);
    }
  };

  const loadMessages = async (cid: string) => {
    const { data } = await supabase.from("messages").select("*").eq("conversation_id", cid).order("created_at", { ascending: true });
    setMessages(data || []);
    setTimeout(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
  };

  useEffect(() => { loadConvs(); }, [user, convId]);
  useEffect(() => { if (active) loadMessages(active.id); }, [active]);

  // realtime
  useEffect(() => {
    if (!active) return;
    const ch = supabase.channel(`conv:${active.id}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${active.id}` },
        (p) => setMessages((prev) => [...prev, p.new]))
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [active]);

  const send = async () => {
    if (!text.trim() || !active || !user) return;
    const body = text.trim(); setText("");
    const { error } = await supabase.from("messages").insert({ conversation_id: active.id, sender_id: user.id, body });
    if (error) { setText(body); }
  };

  if (loading) return <AppShell><div className="flex items-center justify-center h-96"><Loader2 className="size-6 animate-spin text-muted-foreground" /></div></AppShell>;

  return (
    <AppShell>
      <div className="label-mono mb-2">// Comms</div>
      <h1 className="font-display text-3xl font-bold tracking-tight mb-6">Inbox</h1>
      <div className="grid grid-cols-12 gap-4 h-[640px]">
        {/* Conversation list */}
        <div className="col-span-4 panel overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-border label-mono">// {convs.length} threads</div>
          <div className="flex-1 overflow-y-auto">
            {convs.length === 0 ? (
              <div className="p-6 text-center text-sm text-muted-foreground">
                <MessageSquare className="size-8 mx-auto mb-2 opacity-40" />
                No conversations yet. Message an owner from a listing to start.
              </div>
            ) : convs.map((c) => (
              <button key={c.id} onClick={() => { setActive(c); nav(`/inbox/${c.id}`); }}
                className={`w-full text-left px-4 py-3 border-b border-border hover:bg-muted/40 transition-colors ${active?.id === c.id ? 'bg-muted/60' : ''}`}>
                <div className="flex items-center gap-3">
                  <div className="size-9 rounded-sm bg-muted border border-border flex items-center justify-center font-bold text-sm shrink-0">
                    {c.other?.display_name?.[0] || "?"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">{c.other?.display_name || "Unknown"}</div>
                    <div className="text-xs text-muted-foreground truncate font-mono">{c.products?.title || "Direct"}</div>
                  </div>
                  <span className="text-[10px] text-muted-foreground font-mono shrink-0">{formatDistanceToNow(new Date(c.last_message_at), { addSuffix: false })}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Active thread */}
        <div className="col-span-8 panel flex flex-col overflow-hidden">
          {!active ? (
            <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground">Select a conversation</div>
          ) : (
            <>
              <div className="px-5 py-3 border-b border-border flex items-center gap-3">
                <div className="size-8 rounded-sm bg-muted border border-border flex items-center justify-center font-bold text-sm">
                  {active.other?.display_name?.[0]}
                </div>
                <div className="flex-1">
                  <div className="font-medium text-sm">{active.other?.display_name}</div>
                  {active.products && <Link to={`/listing/${active.product_id}`} className="text-xs text-muted-foreground hover:text-primary font-mono">{active.products.title}</Link>}
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                {messages.length === 0 && <div className="text-center text-sm text-muted-foreground py-8">No messages yet — say hello.</div>}
                {messages.map((m) => (
                  <div key={m.id} className={`flex ${m.sender_id === user?.id ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] px-3.5 py-2 rounded-md text-sm ${m.sender_id === user?.id ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                      {m.body}
                      <div className={`text-[10px] font-mono mt-1 opacity-60`}>{formatDistanceToNow(new Date(m.created_at), { addSuffix: true })}</div>
                    </div>
                  </div>
                ))}
                <div ref={endRef} />
              </div>
              <div className="border-t border-border p-3 flex gap-2">
                <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message…" onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} />
                <Button onClick={send} disabled={!text.trim()}><Send className="size-4" /></Button>
              </div>
            </>
          )}
        </div>
      </div>
    </AppShell>
  );
};

export default Inbox;
