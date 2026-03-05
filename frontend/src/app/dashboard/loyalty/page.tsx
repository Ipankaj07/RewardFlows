"use client";

import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import { Skeleton, SkeletonCard } from "@/components/Skeleton";
import Spinner from "@/components/Spinner";
import StatCard from "@/components/StatCard";
import { useAuth } from "@/context/AuthContext";
import { loyaltyApi, type LoyaltyBalanceResponse, type LoyaltyHistoryResponse } from "@/lib/api";
import { formatNumber, toNumber } from "@/lib/utils";
import type { LoyaltyTransaction } from "@/types";
import { UserRole } from "@/types";
import { ArrowDown, ArrowUp, Gift, RefreshCw, Star, TrendingUp } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

// ─── Types ───────────────────────────────────────────────────────────────────

interface LoyaltyState {
  current: number;
  totalEarned: number;
  totalRedeemed: number;
  transactions: LoyaltyTransaction[];
  loading: boolean;
  page: number;
  totalPages: number;
  filter: 'ALL' | 'EARNED' | 'REDEEMED';
}

const DEFAULT_STATE: LoyaltyState = {
  current: 0,
  totalEarned: 0,
  totalRedeemed: 0,
  transactions: [],
  loading: true,
  page: 1,
  totalPages: 1,
  filter: 'ALL',
};

// ─── Skeleton ────────────────────────────────────────────────────────────────

function LoyaltySkeleton() {
  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div className="space-y-2">
          <Skeleton className="h-7 w-52" />
          <Skeleton className="h-4 w-80" />
        </div>
        <Skeleton className="h-9 w-28 rounded-lg" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        {[0, 1, 2].map((i) => <SkeletonCard key={i} />)}
      </div>
      <div className="card">
        <div className="px-5 py-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <Skeleton className="h-5 w-44" />
          <div className="flex gap-2">
            {[0, 1, 2].map((i) => <Skeleton key={i} className="h-7 w-20 rounded-full" />)}
          </div>
        </div>
        <div className="divide-y divide-gray-100">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="px-5 py-4 flex items-center gap-4">
              <Skeleton className="h-10 w-10 rounded-full flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-32" />
              </div>
              <div className="text-right space-y-1">
                <Skeleton className="h-4 w-20 ml-auto" />
                <Skeleton className="h-3 w-24 ml-auto" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function LoyaltyPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === UserRole.ADMIN;

  const [state, setState] = useState<LoyaltyState>(DEFAULT_STATE);

  const loadData = useCallback(async (page = 1, filter: 'ALL' | 'EARNED' | 'REDEEMED' = 'ALL') => {
    setState(prev => ({ ...prev, loading: true }));
    try {
      const [balanceData, historyData] = await Promise.all([
        loyaltyApi.balance() as Promise<LoyaltyBalanceResponse>,
        loyaltyApi.history({
          page,
          limit: 20,
          type: filter === 'ALL' ? undefined : filter,
        }) as Promise<LoyaltyHistoryResponse>,
      ]);

      setState({
        current: toNumber(balanceData?.balance?.current),
        totalEarned: toNumber(balanceData?.balance?.totalEarned),
        totalRedeemed: toNumber(balanceData?.balance?.totalRedeemed),
        transactions: historyData?.transactions ?? [],
        loading: false,
        page: historyData?.pagination?.page || 1,
        totalPages: historyData?.pagination?.pages || 1,
        filter,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to load loyalty data";
      toast.error(message);
      setState(prev => ({ ...prev, loading: false }));
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleFilterChange = (filter: 'ALL' | 'EARNED' | 'REDEEMED') => {
    loadData(1, filter);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= state.totalPages) {
      loadData(newPage, state.filter);
    }
  };

  if (state.loading && state.transactions.length === 0) return <LoyaltySkeleton />;

  return (
    <>
      <PageHeader
        title={isAdmin ? "Platform Loyalty Points" : "Loyalty Points"}
        description={
          isAdmin
            ? "Platform-wide loyalty points earned and redeemed across all users"
            : "Track your loyalty points balance and redemption history"
        }
        action={
          <button
            onClick={() => loadData(state.page, state.filter)}
            className="btn-secondary flex items-center gap-2"
            disabled={state.loading}
          >
            <RefreshCw className={`h-4 w-4 ${state.loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        <StatCard
          title="Current Balance"
          value={formatNumber(state.current)}
          subtitle={isAdmin ? "Total available across platform" : "Available points"}
          icon={<Star className="h-5 w-5" />}
          color="yellow"
        />
        <StatCard
          title="Total Earned"
          value={formatNumber(state.totalEarned)}
          subtitle={isAdmin ? "All-time platform points earned" : "All-time points earned"}
          icon={<TrendingUp className="h-5 w-5" />}
          color="green"
        />
        <StatCard
          title="Total Redeemed"
          value={formatNumber(state.totalRedeemed)}
          subtitle={isAdmin ? "All-time platform redemptions" : "Points used for rewards"}
          icon={<Gift className="h-5 w-5" />}
          color="purple"
        />
      </div>

      {/* Transactions */}
      <div className="card">
        <div className="px-5 py-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="font-semibold text-gray-900">
            {isAdmin ? "All Loyalty Transactions" : "Transaction History"}
          </h2>

          {/* Filter Tabs */}
          <div className="flex gap-2">
            {(['ALL', 'EARNED', 'REDEEMED'] as const).map((f) => (
              <button
                key={f}
                onClick={() => handleFilterChange(f)}
                className={`px-3 py-1.5 text-xs font-medium rounded-full transition-colors ${
                  state.filter === f
                    ? 'bg-brand-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {f === 'ALL' ? 'All' : f === 'EARNED' ? 'Earned' : 'Redeemed'}
              </button>
            ))}
          </div>
        </div>

        {state.transactions.length === 0 ? (
          <EmptyState
            message={
              state.filter === 'ALL'
                ? "No loyalty transactions yet"
                : `No ${state.filter.toLowerCase()} transactions`
            }
          />
        ) : (
          <>
            <div className="divide-y divide-gray-100">
              {state.transactions.map((t) => {
                const customer =
                  t.customerId && typeof t.customerId === 'object'
                    ? (t.customerId as { firstName: string; lastName: string })
                    : null;

                return (
                  <div key={t._id} className="px-5 py-4 flex items-center gap-4 hover:bg-gray-50 transition-colors">
                    {/* Icon */}
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                      t.type === 'EARNED'
                        ? 'bg-green-100 text-green-600'
                        : t.type === 'REDEEMED'
                        ? 'bg-purple-100 text-purple-600'
                        : t.type === 'EXPIRED'
                        ? 'bg-red-100 text-red-600'
                        : 'bg-yellow-100 text-yellow-600'
                    }`}>
                      {t.type === 'EARNED' ? (
                        <ArrowDown className="h-5 w-5" />
                      ) : t.type === 'REDEEMED' ? (
                        <ArrowUp className="h-5 w-5" />
                      ) : (
                        <Gift className="h-5 w-5" />
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium text-gray-900 text-sm">{t.description || t.type}</p>
                        {isAdmin && customer && (
                          <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                            {customer.firstName} {customer.lastName}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500">
                        {new Date(t.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>

                    {/* Points */}
                    <div className="text-right">
                      <p className={`font-semibold ${
                        t.points >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {t.points >= 0 ? '+' : ''}{formatNumber(t.points)} pts
                      </p>
                      <p className="text-xs text-gray-500">
                        Balance: {formatNumber(t.balanceAfter)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {state.totalPages > 1 && (
              <div className="px-5 py-4 border-t border-gray-200 flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  Page {state.page} of {state.totalPages}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => handlePageChange(state.page - 1)}
                    disabled={state.page <= 1}
                    className="btn-secondary text-sm px-3 py-1.5 disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => handlePageChange(state.page + 1)}
                    disabled={state.page >= state.totalPages}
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
    </>
  );
}
