import { useQuery } from "@tanstack/react-query";
import { fetchItemDetail } from "@/lib/pokeapi-wiki";
import { getLocalizedName, capitalize } from "@/lib/pokeapi";
import { useLanguage, type Lang } from "@/lib/i18n";
import { Package } from "lucide-react";
import React from "react";

export function useLocalizedItemName(itemName: string): string {
  const { lang } = useLanguage();
  const apiItemName = itemName && itemName !== "None" ? itemName.toLowerCase().replace(/\./g, "").replace(/\s+/g, "-") : null;
  const { data: itemDetail } = useQuery({
    queryKey: ["summaryCardItemDetail", apiItemName],
    queryFn: () => apiItemName ? fetchItemDetail(apiItemName) : Promise.resolve(null),
    enabled: !!apiItemName,
    staleTime: Infinity,
  });
  if (itemDetail?.names) {
    return getLocalizedName(itemDetail.names, capitalize(itemName.replace(/-/g, " ")), lang);
  }
  return capitalize(itemName.replace(/-/g, " "));
}

export function ItemSprite({ itemName, className = "w-4 h-4 object-contain", fallback = true }: { itemName: string; className?: string; fallback?: boolean }) {
  const apiItemName = itemName && itemName !== "None" ? itemName.toLowerCase().replace(/\./g, "").replace(/\s+/g, "-") : null;
  const { data: itemDetail, isLoading } = useQuery({
    queryKey: ["summaryCardItemDetail", apiItemName],
    queryFn: () => apiItemName ? fetchItemDetail(apiItemName) : Promise.resolve(null),
    enabled: !!apiItemName,
    staleTime: Infinity,
  });
  if (isLoading) return null;
  if (itemDetail?.sprites?.default) {
    return <img src={itemDetail.sprites.default} alt={itemName} className={className} loading="lazy" />;
  }
  if (fallback && apiItemName) {
    return <Package size={14} className="text-muted-foreground/60 flex-shrink-0" />;
  }
  return null;
}

export function SummaryItemWithImage({ itemName, hideName = false }: { itemName: string, hideName?: boolean }) {
  const apiItemName = itemName && itemName !== "None" ? itemName.toLowerCase().replace(/\./g, "").replace(/\s+/g, "-") : null;
  const { data: itemDetail } = useQuery({
    queryKey: ["summaryCardItemDetail", apiItemName],
    queryFn: () => apiItemName ? fetchItemDetail(apiItemName) : Promise.resolve(null),
    enabled: !!apiItemName,
    staleTime: Infinity,
  });
  return (
    <div className="flex items-center gap-2">
      {itemDetail && itemDetail.sprites?.default && (
        <img src={itemDetail.sprites.default} alt={itemName} className="w-6 h-6 object-contain image-rendering-pixelated border border-white bg-white rounded-full" loading="lazy" />
      )}
      {!hideName && (
        <span className="font-display text-xs text-white bg-gradient-to-r from-cyan-600 to-pink-500 rounded px-2 py-0.5 border border-white/30 shadow drop-shadow">{itemName && itemName !== "None" ? itemName : "No Item"}</span>
      )}
    </div>
  );
}
