"use client";

import { CURRENCIES, getDefaultCurrency, type CurrencyCode } from "@/lib/utils";
import { useEffect, useState } from "react";

interface CurrencyIconProps {
  className?: string;
  currencyCode?: CurrencyCode;
}

/**
 * Currency Icon Component
 * Shows the appropriate currency symbol based on the selected currency
 */
export default function CurrencyIcon({ className = "h-5 w-5", currencyCode }: CurrencyIconProps) {
  const [currency, setCurrency] = useState<CurrencyCode>("INR");

  useEffect(() => {
    setCurrency(currencyCode || getDefaultCurrency());
  }, [currencyCode]);

  const symbol = CURRENCIES[currency]?.symbol || "₹";

  return (
    <span className={`font-semibold flex items-center justify-center ${className}`}>
      {symbol}
    </span>
  );
}

/**
 * Get currency symbol for use in non-component contexts
 */
export function getCurrencySymbol(currencyCode?: CurrencyCode): string {
  const code = currencyCode || getDefaultCurrency();
  return CURRENCIES[code]?.symbol || "₹";
}
