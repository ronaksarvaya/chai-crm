"use client";

import React from "react";
import {
  Apple,
  Box,
  Candy,
  Cigarette,
  Coffee,
  Cookie,
  Croissant,
  CupSoda,
  Droplets,
  Flame,
  IceCream,
  Milk,
  Package,
  Sandwich,
  ShoppingBag,
  Soup,
  Sparkles,
  Tag,
  Utensils,
  Wine,
  type LucideIcon,
} from "lucide-react";
import { useTranslation } from "@/lib/i18n";

export const PRODUCT_ICON_MAP: Record<string, LucideIcon> = {
  Coffee,
  CupSoda,
  Cigarette,
  Cookie,
  Croissant,
  Milk,
  Droplets,
  Flame,
  Package,
  ShoppingBag,
  Utensils,
  Candy,
  IceCream,
  Sandwich,
  Soup,
  Wine,
  Apple,
  Sparkles,
  Tag,
  Box,
};

export const PRODUCT_ICON_NAMES = Object.keys(PRODUCT_ICON_MAP);

export function ProductIcon({
  name,
  className = "w-6 h-6",
}: {
  name?: string | null;
  className?: string;
}) {
  const IconComponent = (name && PRODUCT_ICON_MAP[name]) || Coffee;
  return <IconComponent className={className} aria-hidden="true" />;
}

export function IconPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (iconName: string) => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 p-2 rounded-lg border border-[#E6DFE1] bg-[#F8F5F5]">
      {PRODUCT_ICON_NAMES.map((iconName) => {
        const selected = value === iconName;
        return (
          <button
            key={iconName}
            type="button"
            onClick={() => onChange(iconName)}
            title={t(`icon.${iconName}`)}
            className={`flex items-center justify-center h-10 w-full rounded-md border transition-colors ${
              selected
                ? "bg-[#4B101D] text-white border-[#4B101D]"
                : "bg-white text-[#211A1C] border-[#E6DFE1] hover:border-[#7B1E32]"
            }`}
          >
            <ProductIcon name={iconName} className="w-5 h-5" />
          </button>
        );
      })}
    </div>
  );
}
