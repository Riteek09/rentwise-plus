import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const AuthCallback = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const finishAuth = async () => {
      const { error } = await supabase.auth.exchangeCodeForSession(window.location.href);

      if (error) {
        toast.error(error.message || "Could not complete sign-in.");
        navigate("/auth", { replace: true });
        return;
      }

      toast.success("Signed in with Google.");
      navigate("/dashboard", { replace: true });
    };

    finishAuth();
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
      <div className="text-center space-y-4">
        <Loader2 className="size-8 animate-spin mx-auto" />
        <div>
          <h1 className="text-xl font-semibold">Completing sign-in</h1>
          <p className="text-sm text-muted-foreground">Please wait while we connect your account.</p>
        </div>
      </div>
    </div>
  );
};

export default AuthCallback;
