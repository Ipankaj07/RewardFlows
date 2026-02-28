"use client";

import PageHeader from "@/components/PageHeader";
import { SkeletonForm } from "@/components/Skeleton";
import { settingsApi, type SettingsResponse } from "@/lib/api";
import {
    CURRENCIES,
    cn,
    getDefaultCurrency,
    setDefaultCurrency,
    type CurrencyCode,
} from "@/lib/utils";
import type { Settings } from "@/types";
import {
    Award,
    Building2,
    Check,
    CircleDollarSign,
    Coins,
    DollarSign,
    Gift,
    Globe,
    IndianRupee,
    Mail,
    MapPin,
    Percent,
    Phone,
    PoundSterling,
    Save,
    Star,
    Wallet
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

// ─── Types ───────────────────────────────────────────────────────────────────

interface SettingsFormState {
  // Organization Details
  organizationName: string;
  organizationAddress: string;
  organizationCity: string;
  organizationState: string;
  organizationZip: string;
  organizationCountry: string;
  organizationPhone: string;
  organizationEmail: string;
  organizationGST: string;
  // Other settings
  baseCommissionPercentage: string;
  bronzeMultiplier: string;
  silverMultiplier: string;
  goldMultiplier: string;
  platinumMultiplier: string;
  pointsPer100: string;
  cashConversionRate: string;
  minimumPayoutAmount: string;
  currency: CurrencyCode;
}

const INITIAL_FORM_STATE: SettingsFormState = {
  organizationName: "",
  organizationAddress: "",
  organizationCity: "",
  organizationState: "",
  organizationZip: "",
  organizationCountry: "",
  organizationPhone: "",
  organizationEmail: "",
  organizationGST: "",
  baseCommissionPercentage: "",
  bronzeMultiplier: "",
  silverMultiplier: "",
  goldMultiplier: "",
  platinumMultiplier: "",
  pointsPer100: "",
  cashConversionRate: "",
  minimumPayoutAmount: "",
  currency: "INR",
};

// Currency icons
const currencyIcons: Record<CurrencyCode, React.ReactNode> = {
  USD: <DollarSign className="h-5 w-5" />,
  INR: <IndianRupee className="h-5 w-5" />,
  GBP: <PoundSterling className="h-5 w-5" />,
  EUR: <CircleDollarSign className="h-5 w-5" />,
};

// ─── Component ───────────────────────────────────────────────────────────────

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<SettingsFormState>(INITIAL_FORM_STATE);
  const [savedCurrency, setSavedCurrency] = useState<CurrencyCode>(getDefaultCurrency());

  const loadSettings = useCallback(async () => {
    try {
      const data = (await settingsApi.get()) as SettingsResponse;
      const s = data?.settings ?? data;
      setSettings(s as Settings);
      // Use currency from backend, fallback to localStorage
      const backendCurrency = (s?.currency as CurrencyCode) || getDefaultCurrency();
      setSavedCurrency(backendCurrency);
      setDefaultCurrency(backendCurrency); // Sync localStorage
      setForm({
        organizationName: s?.organizationName ?? "",
        organizationAddress: s?.organizationAddress ?? "",
        organizationCity: s?.organizationCity ?? "",
        organizationState: s?.organizationState ?? "",
        organizationZip: s?.organizationZip ?? "",
        organizationCountry: s?.organizationCountry ?? "",
        organizationPhone: s?.organizationPhone ?? "",
        organizationEmail: s?.organizationEmail ?? "",
        organizationGST: s?.organizationGST ?? "",
        baseCommissionPercentage: String(s?.baseCommissionPercentage ?? ""),
        bronzeMultiplier: String(s?.consultantLevelMultipliers?.bronze ?? ""),
        silverMultiplier: String(s?.consultantLevelMultipliers?.silver ?? ""),
        goldMultiplier: String(s?.consultantLevelMultipliers?.gold ?? ""),
        platinumMultiplier: String(s?.consultantLevelMultipliers?.platinum ?? ""),
        pointsPer100: String(s?.pointsPer100 ?? ""),
        cashConversionRate: String(s?.cashConversionRate ?? ""),
        minimumPayoutAmount: String(s?.minimumPayoutAmount ?? ""),
        currency: backendCurrency,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to load settings";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await settingsApi.update({
        // Organization Details
        organizationName: form.organizationName,
        organizationAddress: form.organizationAddress,
        organizationCity: form.organizationCity,
        organizationState: form.organizationState,
        organizationZip: form.organizationZip,
        organizationCountry: form.organizationCountry,
        organizationPhone: form.organizationPhone,
        organizationEmail: form.organizationEmail,
        organizationGST: form.organizationGST,
        // Other settings
        currency: form.currency,
        baseCommissionPercentage: parseFloat(form.baseCommissionPercentage),
        consultantLevelMultipliers: {
          bronze: parseFloat(form.bronzeMultiplier),
          silver: parseFloat(form.silverMultiplier),
          gold: parseFloat(form.goldMultiplier),
          platinum: parseFloat(form.platinumMultiplier),
        },
        pointsPer100: parseInt(form.pointsPer100, 10),
        cashConversionRate: parseFloat(form.cashConversionRate),
        minimumPayoutAmount: parseFloat(form.minimumPayoutAmount),
      });
      // Save currency to localStorage for instant access
      setDefaultCurrency(form.currency);
      setSavedCurrency(form.currency);
      toast.success("Settings saved successfully!");
      loadSettings();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to update settings";
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  const update = (field: keyof SettingsFormState) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  if (loading) {
    return (
      <>
        <PageHeader
          title="Settings"
          description="Configure your application preferences"
        />
        <SkeletonForm fields={8} />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Settings"
        description="Configure organization details, commission rates, loyalty points, and payout rules"
      />

      <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
        {/* Organization Details */}
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Organization Details</h2>
              <p className="text-sm text-gray-500">These details will appear on invoices</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Organization Name
              </label>
              <input
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                type="text"
                placeholder="Your Company Name"
                value={form.organizationName}
                onChange={update("organizationName")}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                <MapPin className="inline h-4 w-4 mr-1" />
                Address
              </label>
              <input
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                type="text"
                placeholder="Street Address"
                value={form.organizationAddress}
                onChange={update("organizationAddress")}
              />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">City</label>
                <input
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                  type="text"
                  placeholder="City"
                  value={form.organizationCity}
                  onChange={update("organizationCity")}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">State</label>
                <input
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                  type="text"
                  placeholder="State"
                  value={form.organizationState}
                  onChange={update("organizationState")}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">ZIP Code</label>
                <input
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                  type="text"
                  placeholder="ZIP"
                  value={form.organizationZip}
                  onChange={update("organizationZip")}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Country</label>
                <input
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                  type="text"
                  placeholder="Country"
                  value={form.organizationCountry}
                  onChange={update("organizationCountry")}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  <Phone className="inline h-4 w-4 mr-1" />
                  Phone
                </label>
                <input
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={form.organizationPhone}
                  onChange={update("organizationPhone")}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  <Mail className="inline h-4 w-4 mr-1" />
                  Email
                </label>
                <input
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                  type="email"
                  placeholder="billing@yourcompany.com"
                  value={form.organizationEmail}
                  onChange={update("organizationEmail")}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                GST / Tax ID
              </label>
              <input
                className="w-full max-w-xs px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                type="text"
                placeholder="GSTIN / Tax ID Number"
                value={form.organizationGST}
                onChange={update("organizationGST")}
              />
              <p className="text-xs text-gray-400 mt-1">Will be displayed on invoices if provided</p>
            </div>
          </div>
        </div>

        {/* Currency Selection */}
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
              <Globe className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Currency</h2>
              <p className="text-sm text-gray-500">Select your preferred currency for display</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => {
              const isSelected = form.currency === code;
              const config = CURRENCIES[code];
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, currency: code }))}
                  className={cn(
                    "relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all",
                    isSelected
                      ? "border-brand-500 bg-brand-50 shadow-sm"
                      : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                  )}
                >
                  {isSelected && (
                    <div className="absolute top-2 right-2">
                      <Check className="h-4 w-4 text-brand-600" />
                    </div>
                  )}
                  <div className={cn(
                    "p-3 rounded-full",
                    isSelected ? "bg-brand-100 text-brand-600" : "bg-gray-100 text-gray-600"
                  )}>
                    {currencyIcons[code]}
                  </div>
                  <div className="text-center">
                    <p className={cn(
                      "font-semibold text-lg",
                      isSelected ? "text-brand-700" : "text-gray-900"
                    )}>
                      {config.symbol}
                    </p>
                    <p className="text-xs text-gray-500">{config.name}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Commission Settings */}
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-lg bg-green-50 text-green-600">
              <Percent className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Commission Settings</h2>
              <p className="text-sm text-gray-500">Configure base rates and level multipliers</p>
            </div>
          </div>
          
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Base Commission Percentage
              </label>
              <div className="relative max-w-xs">
                <input
                  className="w-full pl-4 pr-10 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={form.baseCommissionPercentage}
                  onChange={update("baseCommissionPercentage")}
                  required
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">%</span>
              </div>
              <p className="text-xs text-gray-400 mt-1">Default commission rate for all sales</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Consultant Level Multipliers
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3 bg-orange-50 rounded-lg border border-orange-100">
                  <div className="flex items-center gap-2 mb-2">
                    <Award className="h-4 w-4 text-orange-600" />
                    <span className="text-sm font-medium text-orange-700">Bronze</span>
                  </div>
                  <input
                    className="w-full px-3 py-2 border border-orange-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white"
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.bronzeMultiplier}
                    onChange={update("bronzeMultiplier")}
                    required
                  />
                </div>
                <div className="p-3 bg-gray-100 rounded-lg border border-gray-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Award className="h-4 w-4 text-gray-600" />
                    <span className="text-sm font-medium text-gray-700">Silver</span>
                  </div>
                  <input
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-gray-500 focus:border-gray-500 bg-white"
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.silverMultiplier}
                    onChange={update("silverMultiplier")}
                    required
                  />
                </div>
                <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-100">
                  <div className="flex items-center gap-2 mb-2">
                    <Award className="h-4 w-4 text-yellow-600" />
                    <span className="text-sm font-medium text-yellow-700">Gold</span>
                  </div>
                  <input
                    className="w-full px-3 py-2 border border-yellow-200 rounded-lg text-sm focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 bg-white"
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.goldMultiplier}
                    onChange={update("goldMultiplier")}
                    required
                  />
                </div>
                <div className="p-3 bg-purple-50 rounded-lg border border-purple-100">
                  <div className="flex items-center gap-2 mb-2">
                    <Star className="h-4 w-4 text-purple-600" />
                    <span className="text-sm font-medium text-purple-700">Platinum</span>
                  </div>
                  <input
                    className="w-full px-3 py-2 border border-purple-200 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white"
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.platinumMultiplier}
                    onChange={update("platinumMultiplier")}
                    required
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Loyalty Settings */}
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-lg bg-yellow-50 text-yellow-600">
              <Gift className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Loyalty Program</h2>
              <p className="text-sm text-gray-500">Configure points earning and conversion</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Points per {CURRENCIES[form.currency].symbol}100 Spent
              </label>
              <div className="relative">
                <Coins className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                  type="number"
                  min="0"
                  value={form.pointsPer100}
                  onChange={update("pointsPer100")}
                  required
                />
              </div>
              <p className="text-xs text-gray-400 mt-1">Points customers earn per {CURRENCIES[form.currency].symbol}100</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Cash Value per Point
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
                  {CURRENCIES[form.currency].symbol}
                </span>
                <input
                  className="w-full pl-8 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.cashConversionRate}
                  onChange={update("cashConversionRate")}
                  required
                />
              </div>
              <p className="text-xs text-gray-400 mt-1">Monetary value of each loyalty point</p>
            </div>
          </div>
        </div>

        {/* Payout Settings */}
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Payout Settings</h2>
              <p className="text-sm text-gray-500">Configure commission payout rules</p>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Minimum Payout Amount
            </label>
            <div className="relative max-w-xs">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
                {CURRENCIES[form.currency].symbol}
              </span>
              <input
                className="w-full pl-8 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                type="number"
                step="0.01"
                min="0"
                value={form.minimumPayoutAmount}
                onChange={update("minimumPayoutAmount")}
                required
              />
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Consultants must earn at least this amount before requesting payout
            </p>
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center justify-between pt-2">
          <p className="text-sm text-gray-500">
            Last updated: {settings?.updatedAt ? new Date(settings.updatedAt).toLocaleString() : "Never"}
          </p>
          <button
            type="submit"
            className="px-6 py-2.5 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2 shadow-sm"
            disabled={busy}
          >
            {busy ? (
              <>
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Settings
              </>
            )}
          </button>
        </div>
      </form>
    </>
  );
}
