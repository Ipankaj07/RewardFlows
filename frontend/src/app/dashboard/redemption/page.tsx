"use client";

import CurrencyIcon from "@/components/CurrencyIcon";
import EmptyState from "@/components/EmptyState";
import Modal from "@/components/Modal";
import PageHeader from "@/components/PageHeader";
import Spinner from "@/components/Spinner";
import {
    loyaltyApi,
    redemptionApi,
    type LoyaltyBalanceResponse,
    type RedemptionCatalogResponse,
} from "@/lib/api";
import { formatNumber, toNumber } from "@/lib/utils";
import type { RedemptionCatalogItem } from "@/types";
import { Gift, ShoppingBag, Star } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

export default function RedemptionPage() {
  const [catalog, setCatalog] = useState<RedemptionCatalogItem[]>([]);
  const [loyaltyBalance, setLoyaltyBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showCashRedeem, setShowCashRedeem] = useState(false);
  const [selectedItem, setSelectedItem] = useState<RedemptionCatalogItem | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [catalogData, loyaltyData] = await Promise.all([
        redemptionApi.catalog(),
        loyaltyApi.balance(),
      ]);
      const catalogResponse = catalogData as RedemptionCatalogResponse;
      const loyaltyResponse = loyaltyData as LoyaltyBalanceResponse;
      setCatalog(catalogResponse?.items ?? []);
      setLoyaltyBalance(toNumber(loyaltyResponse?.balance?.current));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to load redemption data";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRedeemItem = (item: RedemptionCatalogItem) => {
    if (loyaltyBalance < item.pointsCost) {
      return toast.error("Insufficient loyalty points");
    }
    setSelectedItem(item);
  };

  const confirmRedeem = async () => {
    if (!selectedItem) return;
    try {
      await redemptionApi.redeem({
        catalogItemId: selectedItem._id,
        type: "catalog",
      });
      toast.success(`Redeemed: ${selectedItem.name}`);
      setSelectedItem(null);
      loadData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to redeem item";
      toast.error(message);
    }
  };

  if (loading) return <Spinner />;

  return (
    <>
      <PageHeader
        title="Redemption Catalog"
        description="Redeem your loyalty points for rewards"
        action={
          <button
            className="btn-primary flex items-center gap-2"
            onClick={() => setShowCashRedeem(true)}
          >
            <CurrencyIcon className="h-4 w-4" /> Redeem for Cash
          </button>
        }
      />

      {/* Balance banner */}
      <div className="card p-5 mb-6 flex items-center gap-4 bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200">
        <div className="p-3 rounded-lg bg-yellow-100 text-yellow-600">
          <Star className="h-6 w-6" />
        </div>
        <div>
          <p className="text-sm text-yellow-800 font-medium">Your Loyalty Points</p>
          <p className="text-3xl font-bold text-yellow-900">
            {loyaltyBalance.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Catalog grid */}
      {catalog.length === 0 ? (
        <EmptyState message="No items in the redemption catalog" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {catalog.map((item) => (
            <div key={item._id} className="card overflow-hidden flex flex-col">
              {/* Image placeholder */}
              <div className="h-40 bg-gradient-to-br from-brand-50 to-purple-50 flex items-center justify-center">
                {item.type === "CASH" ? (
                  <CurrencyIcon className="h-12 w-12 text-green-400" />
                ) : item.type === "VOUCHER" ? (
                  <Gift className="h-12 w-12 text-purple-400" />
                ) : (
                  <ShoppingBag className="h-12 w-12 text-brand-400" />
                )}
              </div>

              <div className="p-4 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-semibold text-gray-900">{item.name}</h3>
                  <span
                    className={
                      item.type === "CASH"
                        ? "badge-green"
                        : item.type === "VOUCHER"
                        ? "badge-purple"
                        : "badge-blue"
                    }
                  >
                    {item.type}
                  </span>
                </div>

                {item.description && (
                  <p className="text-sm text-gray-500 mb-3">{item.description}</p>
                )}

                <div className="mt-auto flex items-center justify-between pt-3 border-t border-gray-100">
                  <div className="flex items-center gap-1 text-yellow-600 font-semibold">
                    <Star className="h-4 w-4" />
                    {item.pointsCost.toLocaleString()} pts
                  </div>
                  {item.cashValue && (
                    <span className="text-sm text-gray-500">
                      Value: ${item.cashValue.toFixed(2)}
                    </span>
                  )}
                </div>

                <button
                  className="btn-primary w-full mt-3"
                  disabled={loyaltyBalance < item.pointsCost}
                  onClick={() => handleRedeemItem(item)}
                >
                  {loyaltyBalance < item.pointsCost ? "Not Enough Points" : "Redeem"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Confirm catalog redeem modal */}
      <Modal
        open={!!selectedItem}
        onClose={() => setSelectedItem(null)}
        title="Confirm Redemption"
      >
        {selectedItem && (
          <div className="space-y-4">
            <p className="text-gray-700">
              Are you sure you want to redeem <strong>{selectedItem.name}</strong> for{" "}
              <strong>{selectedItem.pointsCost.toLocaleString()}</strong> loyalty points?
            </p>
            <p className="text-sm text-gray-500">
              Your balance after redemption:{" "}
              <strong>{(loyaltyBalance - selectedItem.pointsCost).toLocaleString()}</strong> pts
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button className="btn-secondary" onClick={() => setSelectedItem(null)}>
                Cancel
              </button>
              <button className="btn-primary" onClick={confirmRedeem}>
                Confirm Redeem
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Cash redeem modal */}
      <CashRedeemModal
        open={showCashRedeem}
        onClose={() => setShowCashRedeem(false)}
        balance={loyaltyBalance}
        onRedeemed={() => {
          setShowCashRedeem(false);
          loadData();
        }}
      />
    </>
  );
}

// ─── Cash Redeem Modal ───────────────────────────────

interface CashRedeemModalProps {
  open: boolean;
  onClose: () => void;
  balance: number;
  onRedeemed: () => void;
}

function CashRedeemModal({ open, onClose, balance, onRedeemed }: CashRedeemModalProps) {
  const [points, setPoints] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const pts = parseInt(points, 10);
    if (!pts || pts <= 0) return toast.error("Enter a valid number of points");
    if (pts > balance) return toast.error("Insufficient points");

    setBusy(true);
    try {
      await redemptionApi.redeem({ points: pts, type: "cash" });
      toast.success("Points redeemed for cash!");
      setPoints("");
      onRedeemed();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to redeem points";
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Redeem Points for Cash">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Points to Redeem</label>
          <input
            className="input"
            type="number"
            min={1}
            max={balance}
            value={points}
            onChange={(e) => setPoints(e.target.value)}
            placeholder={`Max: ${formatNumber(balance)}`}
            required
          />
          <p className="text-xs text-gray-400 mt-1">
            Available: {formatNumber(balance)} points
          </p>
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={busy}>
            {busy ? "Processing…" : "Redeem for Cash"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
