import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import { HotDealBadge, TrendingBadge, VerifiedBadge } from "./chips";
import { formatDistance } from "@/lib/geo";

export type ProductCardData = {
  id: string;
  title: string;
  category: string;
  city: string;
  base_price_per_day: number;
  demand_score: number;
  trending_score: number;
  images: string[];
  distance_km?: number;
  reasoning?: string;
  owner?: { display_name: string; trust_score: number; verified: boolean };
};

export const ProductCard = ({ product }: { product: ProductCardData }) => {
  const trending = product.trending_score >= 75;
  const hotDeal = product.demand_score < 60;
  return (
    <Link
      to={`/listing/${product.id}`}
      className="group flex flex-col panel hover:border-muted-foreground/40 transition-all duration-300 overflow-hidden"
    >
      <div className="bg-background p-1.5">
        <div className="relative aspect-[4/3] rounded-sm overflow-hidden border border-border bg-muted">
          {product.images?.[0] ? (
            <img
              src={product.images[0]}
              alt={product.title}
              loading="lazy"
              className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700"
            />
          ) : (
            <div className="w-full h-full bg-muted" />
          )}
          <div className="absolute top-2 left-2 flex gap-1.5">
            {trending && <TrendingBadge />}
            {hotDeal && <HotDealBadge />}
          </div>
        </div>
      </div>

      <div className="p-4 flex flex-col gap-3 flex-1">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display font-semibold text-[15px] leading-snug line-clamp-2 group-hover:text-primary transition-colors">
            {product.title}
          </h3>
          <div className="text-right shrink-0">
            <div className="font-display font-bold text-lg tabular-nums">${product.base_price_per_day}</div>
            <div className="text-[10px] text-muted-foreground font-mono uppercase">/day</div>
          </div>
        </div>

        {product.reasoning && (
          <div className="text-[11px] font-mono text-muted-foreground bg-background border-l-2 border-primary px-2 py-1.5 rounded-sm">
            {product.reasoning}
          </div>
        )}

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <MapPin className="size-3" />
          <span className="truncate">{product.city}</span>
          {typeof product.distance_km === 'number' && (
            <>
              <span className="text-border">•</span>
              <span className="font-mono tabular-nums">{formatDistance(product.distance_km)}</span>
            </>
          )}
        </div>

        {product.owner && (
          <div className="mt-auto pt-3 border-t border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="size-7 rounded-sm bg-muted border border-border flex items-center justify-center text-[11px] font-bold">
                {product.owner.display_name[0]}
              </div>
              <div className="text-xs">
                <div className="font-medium text-foreground">{product.owner.display_name}</div>
                <div className="text-muted-foreground font-mono tabular-nums text-[10px]">trust {product.owner.trust_score}</div>
              </div>
            </div>
            {product.owner.verified && <VerifiedBadge />}
          </div>
        )}
      </div>
    </Link>
  );
};
