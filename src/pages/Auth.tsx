import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Activity, ArrowRight, Loader2 } from "lucide-react";
import { z } from "zod";

const signUpSchema = z.object({
  name: z.string().min(2, "Name is too short").max(60),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "At least 8 characters"),
  city: z.string().min(2).max(80),
});
const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const Auth = () => {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isSignup = params.get("mode") === "signup";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("New Delhi, India");
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (user) navigate("/dashboard", { replace: true }); }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isSignup) {
        const parsed = signUpSchema.safeParse({ name, email, password, city });
        if (!parsed.success) { toast.error(parsed.error.issues[0].message); return; }
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { data: { display_name: name, city }, emailRedirectTo: `${window.location.origin}/dashboard` },
        });
        if (error) throw error;
        toast.success("Account created. Welcome to RentWise+");
      } else {
        const parsed = signInSchema.safeParse({ email, password });
        if (!parsed.success) { toast.error(parsed.error.issues[0].message); return; }
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Signed in.");
      }
    } catch (err: any) {
      toast.error(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: {
            access_type: "offline",
            prompt: "consent",
          },
        },
      });
      if (error) throw error;
    } catch (err: any) {
      toast.error(err.message || "Google sign-in is not configured yet.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh bg-background grid lg:grid-cols-2">
      {/* Left: form */}
      <div className="flex flex-col justify-between p-8 lg:p-12">
        <Link to="/" className="flex items-center gap-2 group w-fit">
          <div className="size-7 bg-primary rounded-sm flex items-center justify-center">
            <Activity className="size-4 text-primary-foreground" strokeWidth={2.5} />
          </div>
          <span className="font-display text-xl font-bold">RentWise<span className="text-primary">+</span></span>
        </Link>

        <div className="max-w-[420px] w-full mx-auto py-12">
          <div className="label-mono mb-2">// {isSignup ? 'New operator' : 'Returning operator'}</div>
          <h1 className="font-display text-3xl font-bold tracking-tight mb-2">
            {isSignup ? "Create your account" : "Welcome back"}
          </h1>
          <p className="text-muted-foreground mb-8 text-sm">
            {isSignup
              ? "Create an account to start listing and booking items in your city."
              : "Sign in to continue managing your rentals."}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignup && (
              <div className="space-y-1.5">
                <Label htmlFor="name" className="label-mono">Display name</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Riteek Kumar" required />
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="email" className="label-mono">Email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password" className="label-mono">Password</Label>
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={isSignup ? "8+ characters" : "••••••••"} required />
            </div>
            {isSignup && (
              <div className="space-y-1.5">
                <Label htmlFor="city" className="label-mono">City / neighborhood</Label>
                <Input id="city" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Delhi, India" required />
              </div>
            )}

            <Button type="submit" disabled={loading} className="w-full h-11 font-display uppercase tracking-wide text-sm">
              {loading ? <Loader2 className="size-4 animate-spin" /> : (
                <>{isSignup ? "Create account" : "Sign in"} <ArrowRight className="ml-2 size-4" /></>
              )}
            </Button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="flex-1 h-px bg-border" />
            <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">or</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          <Button type="button" variant="outline" onClick={handleGoogle} className="w-full h-11">
            <svg className="size-4 mr-2" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.83z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.83c.87-2.6 3.3-4.52 6.16-4.52z"/></svg>
            Continue with Google
          </Button>

          <div className="mt-8 text-sm text-muted-foreground text-center">
            {isSignup ? "Already have an account?" : "New to RentWise+?"}{" "}
            <button onClick={() => setParams(isSignup ? {} : { mode: "signup" })} className="text-primary hover:underline font-medium">
              {isSignup ? "Sign in" : "Create account"}
            </button>
          </div>
        </div>

        <div className="text-xs font-mono text-muted-foreground uppercase tracking-widest">v1.0.0 • Operational</div>
      </div>

      {/* Right: visual */}
      <div className="hidden lg:flex relative bg-card border-l border-border overflow-hidden">
        <div className="absolute inset-0 bg-gradient-mesh opacity-60" />
        <div className="absolute inset-0 grid-bg opacity-50" />
        <div className="relative z-10 p-12 flex flex-col justify-end">
          <div className="panel p-6 max-w-md">
            <div className="label-mono mb-3">// Live system</div>
            <div className="space-y-2 font-mono text-xs">
              <Row k="bookings.active" v="1,847" />
              <Row k="median.response_min" v="11" />
              <Row k="trust_score.median" v="87/100" />
              <Row k="deposit.recovery_pct" v="99.4%" />
              <Row k="status" v="operational" success />
            </div>
          </div>
          <p className="mt-6 font-display text-2xl font-semibold max-w-md leading-tight text-balance">
            "Listing my camera gear on RentWise+ helped me earn from equipment that would otherwise sit unused."
          </p>
          <p className="mt-3 text-sm text-muted-foreground">— Early owner story • New Delhi</p>
        </div>
      </div>
    </div>
  );
};

const Row = ({ k, v, success }: { k: string; v: string; success?: boolean }) => (
  <div className="flex justify-between items-center py-1.5 border-b border-border last:border-0">
    <span className="text-muted-foreground">{k}</span>
    <span className={`font-bold tabular-nums ${success ? 'text-success' : 'text-foreground'}`}>{v}</span>
  </div>
);

export default Auth;
