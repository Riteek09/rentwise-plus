import { CheckCircle2, AlertTriangle, Shield, Sparkles } from "lucide-react";

type Variant = 'default' | 'primary' | 'success' | 'warning' | 'destructive' | 'verified';
const styles: Record<Variant, string> = {
  default: 'bg-muted/40 border-border text-muted-foreground',
  primary: 'bg-primary/10 border-primary/30 text-primary',
  success: 'bg-success/10 border-success/30 text-success',
  warning: 'bg-warning/10 border-warning/30 text-warning',
  destructive: 'bg-destructive/10 border-destructive/30 text-destructive',
  verified: 'bg-success/10 border-success/40 text-success',
};

export const StatusChip = ({ variant = 'default', children, icon }: { variant?: Variant; children: React.ReactNode; icon?: React.ReactNode }) => (
  <span className={`chip ${styles[variant]}`}>
    {icon && <span className="size-3 flex items-center justify-center">{icon}</span>}
    {children}
  </span>
);

export const VerifiedBadge = () => (
  <StatusChip variant="verified" icon={<CheckCircle2 className="size-3" strokeWidth={3} />}>Verified</StatusChip>
);

export const RiskBadge = ({ level }: { level: 'low' | 'medium' | 'high' }) => {
  const map = { low: 'success', medium: 'warning', high: 'destructive' } as const;
  return (
    <StatusChip variant={map[level]} icon={<Shield className="size-3" strokeWidth={3} />}>{level} risk</StatusChip>
  );
};

export const HotDealBadge = () => (
  <StatusChip variant="primary" icon={<Sparkles className="size-3" strokeWidth={3} />}>Hot Deal</StatusChip>
);

export const TrendingBadge = () => (
  <StatusChip variant="warning" icon={<AlertTriangle className="size-3" strokeWidth={3} />}>Trending</StatusChip>
);
