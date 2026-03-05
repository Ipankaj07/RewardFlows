"use client";

import CurrencyIcon from "@/components/CurrencyIcon";
import EmptyState from "@/components/EmptyState";
import Modal from "@/components/Modal";
import PageHeader from "@/components/PageHeader";
import { Skeleton, SkeletonCard } from "@/components/Skeleton";
import StatCard from "@/components/StatCard";
import { useAuth } from "@/context/AuthContext";
import {
  loyaltyApi,
  redemptionApi,
  usersApi,
  type LoyaltyBalanceResponse,
  type RedemptionCatalogResponse,
  type RedemptionHistoryResponse,
} from "@/lib/api";
import { formatCurrency, formatNumber, toNumber } from "@/lib/utils";
import type { RedemptionCatalogItem, User } from "@/types";
import { UserRole } from "@/types";
import { Gift, PackageOpen, ShoppingBag, Star, UserCheck } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

// ─── Helper ──────────────────────────────────────────────────────────────────

function getUserName(customerId: string | { firstName: string; lastName: string } | undefined) {
  if (!customerId) return "—";
  if (typeof customerId === "object") return `${customerId.firstName} ${customerId.lastName}`;
  return customerId;
}

// ─── Admin Redeem Modal ───────────────────────────────────────────────────────

interface AdminRedeemModalProps {
  open: boolean;
  onClose: () => void;
  catalog: RedemptionCatalogItem[];
  onRedeemed: () => void;
}

function AdminRedeemModal({ open, onClose, catalog, onRedeemed }: AdminRedeemModalProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userLoyaltyBalance, setUserLoyaltyBalance] = useState(0);
  const [redeemType, setRedeemType] = useState<"catalog" | "cash">("catalog");
  const [selectedItem, setSelectedItem] = useState<RedemptionCatalogItem | null>(null);
  const [points, setPoints] = useState("");
  const [busy, setBusy] = useState(false);
  const [loadingBalance, setLoadingBalance] = useState(false);

  // Load users on open
  useEffect(() => {
    if (!open) return;
    usersApi.list({ limit: 100, search: search || undefined }).then((data: any) => {
      setUsers(data?.users ?? []);
    }).catch(() => {});
  }, [open, search]);

  // Load loyalty balance when user is selected
  useEffect(() => {
    if (!selectedUser) { setUserLoyaltyBalance(0); return; }
    setLoadingBalance(true);
    loyaltyApi.balance(selectedUser._id).then((data: any) => {
      setUserLoyaltyBalance(toNumber(data?.balance?.current));
    }).catch(() => {
      setUserLoyaltyBalance(0);
    }).finally(() => setLoadingBalance(false));
  }, [selectedUser]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return toast.error("Please select a user");

    setBusy(true);
    try {
      if (redeemType === "catalog") {
        if (!selectedItem) return toast.error("Please select a catalog item");
        await redemptionApi.redeem({
          type: "catalog",
          catalogItemId: selectedItem._id,
          targetUserId: selectedUser._id,
        });
        toast.success(`Redeemed "${selectedItem.name}" for ${selectedUser.firstName} ${selectedUser.lastName}`);
      } else {
        const pts = parseInt(points, 10);
        if (!pts || pts <= 0) return toast.error("Enter a valid number of points");
        if (pts > userLoyaltyBalance) return toast.error("User has insufficient points");
        await redemptionApi.redeem({
          type: "cash",
          points: pts,
          targetUserId: selectedUser._id,
        });
        toast.success(`Redeemed ${pts} points for cash for ${selectedUser.firstName} ${selectedUser.lastName}`);
      }
      setSelectedUser(null);
      setSelectedItem(null);
      setPoints("");
      onRedeemed();
      onClose();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Redemption failed";
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  const handleClose = () => {
    setSelectedUser(null);
    setSelectedItem(null);
    setPoints("");
    setSearch("");
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose} title="Redeem on Behalf of User">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* User Search */}
        <div>
          <label className="label">Search & Select User</label>
          <input
            className="input"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setSelectedUser(null); }}
          />
          {users.length > 0 && !selectedUser && (
            <ul className="mt-1 border border-gray-200 rounded-lg max-h-40 overflow-y-auto divide-y divide-gray-100">
              {users
                .filter((u) =>
                  !search ||
                  `${u.firstName} ${u.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
                  (u.email || "").toLowerCase().includes(search.toLowerCase())
                )
                .slice(0, 10)
                .map((u) => (
                  <li
                    key={u._id}
                    onClick={() => { setSelectedUser(u); setSearch(`${u.firstName} ${u.lastName}`); }}
                    className="px-3 py-2 cursor-pointer hover:bg-brand-50 text-sm flex justify-between"
                  >
                    <span>{u.firstName} {u.lastName}</span>
                    <span className="text-gray-400 text-xs">{u.role}</span>
                  </li>
                ))}
            </ul>
          )}
        </div>

        {/* Selected User Balance */}
        {selectedUser && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex items-center gap-3">
            <UserCheck className="h-4 w-4 text-yellow-600" />
            <div className="flex-1">
              <p className="text-sm font-medium text-yellow-900">
                {selectedUser.firstName} {selectedUser.lastName}
                <span className="ml-2 text-xs text-yellow-600">{selectedUser.role}</span>
              </p>
              <p className="text-xs text-yellow-700">
                {loadingBalance
                  ? "Loading balance..."
                  : `Loyalty balance: ${formatNumber(userLoyaltyBalance)} pts`}
              </p>
            </div>
          </div>
        )}

        {/* Redeem Type */}
        <div>
          <label className="label">Redemption Type</label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setRedeemType("catalog")}
              className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${
                redeemType === "catalog"
                  ? "border-brand-500 bg-brand-50 text-brand-700"
                  : "border-gray-200 text-gray-600 hover:border-gray-300"
              }`}
            >
              Catalog Item
            </button>
            <button
              type="button"
              onClick={() => setRedeemType("cash")}
              className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${
                redeemType === "cash"
                  ? "border-brand-500 bg-brand-50 text-brand-700"
                  : "border-gray-200 text-gray-600 hover:border-gray-300"
              }`}
            >
              Cash Conversion
            </button>
          </div>
        </div>

        {/* Catalog Item Select */}
        {redeemType === "catalog" && (
          <div>
            <label className="label">Select Catalog Item</label>
            <select
              className="input"
              value={selectedItem?._id ?? ""}
              onChange={(e) => {
                const item = catalog.find((c) => c._id === e.target.value) ?? null;
                setSelectedItem(item);
              }}
              required
            >
              <option value="">— Choose item —</option>
              {catalog.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name} ({formatNumber(item.pointsRequired)} pts)
                </option>
              ))}
            </select>
            {selectedItem && selectedUser && (
              <p className={`text-xs mt-1 ${userLoyaltyBalance >= selectedItem.pointsRequired ? "text-green-600" : "text-red-600"}`}>
                {userLoyaltyBalance >= selectedItem.pointsRequired
                  ? `Balance after: ${formatNumber(userLoyaltyBalance - selectedItem.pointsRequired)} pts`
                  : "Insufficient points for this item"}
              </p>
            )}
          </div>
        )}

        {/* Cash Points Input */}
        {redeemType === "cash" && (
          <div>
            <label className="label">Points to Redeem</label>
            <input
              className="input"
              type="number"
              min={1}
              max={userLoyaltyBalance}
              value={points}
              onChange={(e) => setPoints(e.target.value)}
              placeholder={`Max: ${formatNumber(userLoyaltyBalance)}`}
              required
            />
            <p className="text-xs text-gray-400 mt-1">
              User balance: {formatNumber(userLoyaltyBalance)} pts
            </p>
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className="btn-secondary" onClick={handleClose}>Cancel</button>
          <button
            type="submit"
            className="btn-primary"
            disabled={busy || !selectedUser}
          >
            {busy ? "Processing…" : "Redeem"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ─── Cash Redeem Modal (for regular users) ────────────────────────────────────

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

// ─── Skeletons ───────────────────────────────────────────────────────────────

function AdminRedemptionSkeleton() {
  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div className="space-y-2">
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-4 w-80" />
        </div>
        <Skeleton className="h-10 w-40 rounded-lg" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        {[0, 1, 2].map((i) => <SkeletonCard key={i} />)}
      </div>
      <div className="card">
        <div className="px-5 py-4 border-b border-gray-200">
          <Skeleton className="h-5 w-48" />
        </div>
        <div className="divide-y divide-gray-100">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="px-5 py-4 flex gap-5">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-5 w-20 rounded-full ml-auto" />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function UserRedemptionSkeleton() {
  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div className="space-y-2">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-10 w-36 rounded-lg" />
      </div>
      {/* Balance banner */}
      <div className="card p-5 mb-6 flex items-center gap-4">
        <Skeleton className="h-12 w-12 rounded-lg flex-shrink-0" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-8 w-24" />
        </div>
      </div>
      {/* Catalog grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
        {[0, 1, 2].map((i) => (
          <div key={i} className="card overflow-hidden">
            <Skeleton className="h-40 w-full rounded-none" />
            <div className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-3/4" />
              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-20" />
              </div>
              <Skeleton className="h-9 w-full rounded-lg" />
            </div>
          </div>
        ))}
      </div>
      {/* History list */}
      <div className="card">
        <div className="px-5 py-4 border-b border-gray-200">
          <Skeleton className="h-5 w-40" />
        </div>
        <div className="divide-y divide-gray-100">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="px-5 py-4 flex items-center gap-4">
              <Skeleton className="h-10 w-10 rounded-full flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-28" />
              </div>
              <div className="text-right space-y-1">
                <Skeleton className="h-4 w-20 ml-auto" />
                <Skeleton className="h-3 w-16 ml-auto" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function RedemptionPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === UserRole.ADMIN;

  const [catalog, setCatalog] = useState<RedemptionCatalogItem[]>([]);
  const [loyaltyBalance, setLoyaltyBalance] = useState(0);
  const [history, setHistory] = useState<RedemptionHistoryResponse["redemptions"]>([]);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyTotalPages, setHistoryTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [showCashRedeem, setShowCashRedeem] = useState(false);
  const [showAdminRedeem, setShowAdminRedeem] = useState(false);
  const [selectedItem, setSelectedItem] = useState<RedemptionCatalogItem | null>(null);

  const loadData = useCallback(async (page = 1) => {
    try {
      const promises: Promise<any>[] = [
        redemptionApi.catalog(),
        redemptionApi.history({ page, limit: 20 }),
      ];

      // Non-admin users also fetch their own loyalty balance
      if (!isAdmin) {
        promises.push(loyaltyApi.balance());
      }

      const [catalogData, historyData, loyaltyData] = await Promise.all(promises);

      const catalogRes = catalogData as RedemptionCatalogResponse;
      const historyRes = historyData as RedemptionHistoryResponse;

      setCatalog(catalogRes?.items ?? []);
      setHistory(historyRes?.redemptions ?? []);
      setHistoryPage(historyRes?.pagination?.page || 1);
      setHistoryTotalPages(historyRes?.pagination?.pages || 1);

      if (loyaltyData) {
        const loyaltyRes = loyaltyData as LoyaltyBalanceResponse;
        setLoyaltyBalance(toNumber(loyaltyRes?.balance?.current));
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to load redemption data";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRedeemItem = (item: RedemptionCatalogItem) => {
    if (loyaltyBalance < item.pointsRequired) {
      return toast.error("Insufficient loyalty points");
    }
    setSelectedItem(item);
  };

  const confirmRedeem = async () => {
    if (!selectedItem) return;
    try {
      await redemptionApi.redeem({ catalogItemId: selectedItem._id, type: "catalog" });
      toast.success(`Redeemed: ${selectedItem.name}`);
      setSelectedItem(null);
      loadData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to redeem item";
      toast.error(message);
    }
  };

  const handleHistoryPageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= historyTotalPages) {
      loadData(newPage);
    }
  };

  if (loading) return isAdmin ? <AdminRedemptionSkeleton /> : <UserRedemptionSkeleton />;

  // ── Admin View ─────────────────────────────────────────────────────────────
  if (isAdmin) {
    return (
      <>
        <PageHeader
          title="Redemption Management"
          description="Platform-wide redemption history and manage user redemptions"
          action={
            <button
              className="btn-primary flex items-center gap-2"
              onClick={() => setShowAdminRedeem(true)}
            >
              <UserCheck className="h-4 w-4" /> Redeem on Behalf
            </button>
          }
        />

        {/* Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          <StatCard
            title="Total Redemptions"
            value={String(history.length)}
            subtitle="Loaded on current page"
            icon={<Gift className="h-5 w-5" />}
            color="purple"
          />
          <StatCard
            title="Catalog Items"
            value={String(catalog.length)}
            subtitle="Active items in catalog"
            icon={<PackageOpen className="h-5 w-5" />}
            color="blue"
          />
          <StatCard
            title="Cash Conversions"
            value={String(history.filter((r) => !r.cashValue || r.catalogItemName?.includes("Cash")).length)}
            subtitle="Approximate count"
            icon={<CurrencyIcon className="h-5 w-5" />}
            color="green"
          />
        </div>

        {/* All Redemption History */}
        <div className="card mb-6">
          <div className="px-5 py-4 border-b border-gray-200">
            <h2 className="font-semibold text-gray-900">All Platform Redemptions</h2>
          </div>

          {history.length === 0 ? (
            <EmptyState message="No redemptions yet" />
          ) : (
            <>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>User</th>
                      <th>Item</th>
                      <th>Points</th>
                      <th>Cash Value</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((r) => (
                      <tr key={r._id}>
                        <td className="text-gray-500 text-xs">
                          {new Date(r.createdAt).toLocaleDateString()}
                        </td>
                        <td className="text-sm text-gray-700">
                          {getUserName(r.customerId as any)}
                        </td>
                        <td className="text-sm">{r.catalogItemName}</td>
                        <td className="font-medium text-red-600">
                          -{formatNumber(r.pointsDeducted)} pts
                        </td>
                        <td className="text-sm text-gray-500">
                          {r.cashValue ? formatCurrency(r.cashValue) : "—"}
                        </td>
                        <td>
                          <span className={
                            r.status === "COMPLETED" ? "badge-green" :
                            r.status === "CANCELLED" ? "badge-red" :
                            r.status === "SHIPPED" || r.status === "DELIVERED" ? "badge-blue" :
                            "badge-yellow"
                          }>
                            {r.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {historyTotalPages > 1 && (
                <div className="px-5 py-4 border-t border-gray-200 flex items-center justify-between">
                  <p className="text-sm text-gray-500">
                    Page {historyPage} of {historyTotalPages}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleHistoryPageChange(historyPage - 1)}
                      disabled={historyPage <= 1}
                      className="btn-secondary text-sm px-3 py-1.5 disabled:opacity-50"
                    >
                      Previous
                    </button>
                    <button
                      onClick={() => handleHistoryPageChange(historyPage + 1)}
                      disabled={historyPage >= historyTotalPages}
                      className="btn-secondary text-sm px-3 py-1.5 disabled:opacity-50"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Admin Redeem Modal */}
        <AdminRedeemModal
          open={showAdminRedeem}
          onClose={() => setShowAdminRedeem(false)}
          catalog={catalog}
          onRedeemed={() => loadData()}
        />
      </>
    );
  }

  // ── Regular User / Consultant View ─────────────────────────────────────────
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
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
                  <span className={
                    item.type === "CASH" ? "badge-green" :
                    item.type === "VOUCHER" ? "badge-purple" :
                    "badge-blue"
                  }>
                    {item.type}
                  </span>
                </div>

                {item.description && (
                  <p className="text-sm text-gray-500 mb-3">{item.description}</p>
                )}

                <div className="mt-auto flex items-center justify-between pt-3 border-t border-gray-100">
                  <div className="flex items-center gap-1 text-yellow-600 font-semibold">
                    <Star className="h-4 w-4" />
                    {item.pointsRequired.toLocaleString()} pts
                  </div>
                  {item.cashValue && (
                    <span className="text-sm text-gray-500">
                      Value: {formatCurrency(item.cashValue)}
                    </span>
                  )}
                </div>

                <button
                  className="btn-primary w-full mt-3"
                  disabled={loyaltyBalance < item.pointsRequired}
                  onClick={() => handleRedeemItem(item)}
                >
                  {loyaltyBalance < item.pointsRequired ? "Not Enough Points" : "Redeem"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Redemption History */}
      <div className="card">
        <div className="px-5 py-4 border-b border-gray-200">
          <h2 className="font-semibold text-gray-900">Redemption History</h2>
        </div>

        {history.length === 0 ? (
          <EmptyState message="No redemptions yet" />
        ) : (
          <>
            <div className="divide-y divide-gray-100">
              {history.map((r) => (
                <div key={r._id} className="px-5 py-4 flex items-center gap-4 hover:bg-gray-50 transition-colors">
                  <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center flex-shrink-0">
                    <Gift className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 text-sm">{r.catalogItemName}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(r.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'short', year: 'numeric',
                      })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-red-600">
                      -{formatNumber(r.pointsDeducted)} pts
                    </p>
                    <span className={`text-xs ${
                      r.status === "COMPLETED" ? "text-green-600" :
                      r.status === "CANCELLED" ? "text-red-600" :
                      "text-yellow-600"
                    }`}>
                      {r.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {historyTotalPages > 1 && (
              <div className="px-5 py-4 border-t border-gray-200 flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  Page {historyPage} of {historyTotalPages}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleHistoryPageChange(historyPage - 1)}
                    disabled={historyPage <= 1}
                    className="btn-secondary text-sm px-3 py-1.5 disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => handleHistoryPageChange(historyPage + 1)}
                    disabled={historyPage >= historyTotalPages}
                    className="btn-secondary text-sm px-3 py-1.5 disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modals */}
      <Modal
        open={!!selectedItem}
        onClose={() => setSelectedItem(null)}
        title="Confirm Redemption"
      >
        {selectedItem && (
          <div className="space-y-4">
            <p className="text-gray-700">
              Are you sure you want to redeem <strong>{selectedItem.name}</strong> for{" "}
              <strong>{selectedItem.pointsRequired.toLocaleString()}</strong> loyalty points?
            </p>
            <p className="text-sm text-gray-500">
              Your balance after redemption:{" "}
              <strong>{(loyaltyBalance - selectedItem.pointsRequired).toLocaleString()}</strong> pts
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

