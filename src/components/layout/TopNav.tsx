import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Activity, MessageSquare, LayoutDashboard, Search, LogOut, User } from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const TopNav = () => {
  const { user, signOut } = useAuth();
  const loc = useLocation();
  const isLanding = loc.pathname === "/";

  return (
    <header className="border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-10">
          <Link to={user ? "/dashboard" : "/"} className="flex items-center gap-2 group">
            <div className="size-7 bg-primary rounded-sm flex items-center justify-center group-hover:shadow-glow transition-all">
              <Activity className="size-4 text-primary-foreground" strokeWidth={2.5} />
            </div>
            <span className="font-display text-xl font-bold tracking-tight">RentWise<span className="text-primary">+</span></span>
          </Link>

          {user && (
            <nav className="hidden md:flex items-center gap-1">
              <NavItem to="/dashboard" icon={LayoutDashboard} label="Dashboard" active={loc.pathname === "/dashboard"} />
              <NavItem to="/marketplace" icon={Search} label="Marketplace" active={loc.pathname.startsWith("/marketplace") || loc.pathname.startsWith("/listing")} />
              <NavItem to="/inbox" icon={MessageSquare} label="Inbox" active={loc.pathname.startsWith("/inbox")} />
              <NavItem to="/owner" icon={Activity} label="Owner Panel" active={loc.pathname.startsWith("/owner")} />
            </nav>
          )}
        </div>

        <div className="flex items-center gap-3">
          {!user && !isLanding && (
            <Button asChild variant="ghost" size="sm"><Link to="/auth">Sign in</Link></Button>
          )}
          {!user && isLanding && (
            <>
              <Button asChild variant="ghost" size="sm"><Link to="/auth">Sign in</Link></Button>
              <Button asChild size="sm" className="font-display uppercase tracking-wide"><Link to="/auth?mode=signup">Get access</Link></Button>
            </>
          )}
          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="size-9 rounded-sm bg-muted border border-border flex items-center justify-center font-bold text-sm hover:border-primary transition-colors">
                  {(user.email || "U")[0].toUpperCase()}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="px-2 py-1.5 text-xs text-muted-foreground truncate">{user.email}</div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild><Link to="/profile" className="cursor-pointer"><User className="size-4 mr-2" />Profile</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link to="/owner" className="cursor-pointer"><Activity className="size-4 mr-2" />Owner Panel</Link></DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={signOut} className="cursor-pointer text-destructive"><LogOut className="size-4 mr-2" />Sign out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  );
};

const NavItem = ({ to, icon: Icon, label, active }: { to: string; icon: any; label: string; active: boolean }) => (
  <Link
    to={to}
    className={`flex items-center gap-2 px-3 h-9 rounded-sm text-sm font-medium transition-colors ${
      active ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
    }`}
  >
    <Icon className="size-4" />
    {label}
  </Link>
);
