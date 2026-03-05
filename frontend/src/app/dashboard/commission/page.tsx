"use client";

import CurrencyIcon from "@/components/CurrencyIcon";
import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import { Skeleton, SkeletonCard } from "@/components/Skeleton";
import Spinner from "@/components/Spinner";
import StatCard from "@/components/StatCard";
import { useAuth } from "@/context/AuthContext";
import { commissionApi, usersApi, type CommissionBalanceResponse, type CommissionHistoryResponse } from "@/lib/api";
import type { CommissionWithdrawPayload } from "@/lib/api/commission";
import { PAYOUT_METHOD_LABELS } from "@/lib/constants";
import { formatCurrency, toNumber } from "@/lib/utils";
import type { CommissionTransaction, User } from "@/types";
import { UserRole } from "@/types";
import { TrendingDown, TrendingUp, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

// ─── Types ───────────────────────────────────────────────────────────────────

type FilterType = "ALL" | "EARNED" | "PAID_OUT";

interface CommissionState {
  available: number;
  totalEarned: number;
  totalPaidOut: number;
  transactions: CommissionTransaction[];
  page: number;
  totalPages: number;
  loading: boolean;
}

interface WithdrawForm {
  amount: string;
  method: string;
  notes: string;
  consultantId: string;
}

const DEFAULT_STATE: CommissionState = {
  available: 0,
  totalEarned: 0,
  totalPaidOut: 0,
  transactions: [],
  page: 1,
  totalPages: 1,
  loading: true,
};

const DEFAULT_FORM: WithdrawForm = {
  amount: "",
  method: "CASH",
  notes: "",
  consultantId: "",
};

const FILTER_TABS: { label: string; value: FilterType }[] = [
  { label: "All", value: "ALL" },
  { label: "Earned", value: "EARNED" },
  { label: "Withdraw", value: "PAID_OUT" },
];

// ─── Skeleton ────────────────────────────────────────────────────────────────

function CommissionSkeleton() {
  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div className="space-y-2">
          <Skeleton className="h-7 w-52" />
          <Skeleton className="h-4 w-80" />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        {[0, 1, 2].map((i) => <SkeletonCard key={i} />)}
      </div>
      <div className="card">
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
          <Skeleton className="h-5 w-44" />
          <Skeleton className="h-9 w-28 rounded-lg" />
        </div>
        <div className="px-5 py-3 border-b border-gray-100 flex gap-2">
          {[0, 1, 2].map((i) => <Skeleton key={i} className="h-8 w-20 rounded-full" />)}
        </div>
        <div className="divide-y divide-gray-100">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="px-5 py-4 flex gap-6">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-16 rounded-full" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-36 ml-auto" />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function CommissionPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === UserRole.ADMIN;

  const [state, setState] = useState<CommissionState>(DEFAULT_STATE);
  const [activeFilter, setActiveFilter] = useState<FilterType>("ALL");

  const [showModal, setShowModal] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  const [form, setForm] = useState<WithdrawForm>(DEFAULT_FORM);

  const [consultants, setConsultants] = useState<User[]>([]);

  // ── Data Loading ─────────────────────────────────────────────────────────

  const loadData = useCallback(async (page = 1, filter: FilterType = "ALL") => {
    setState((prev) => ({ ...prev, loading: true }));
    try {
      const historyParams = {
        page,
        limit: 50,
        ...(filter !== "ALL" ? { type: filter } : {}),
      };

      const [balanceData, historyData] = await Promise.all([
        commissionApi.balance() as Promise<CommissionBalanceResponse>,
        commissionApi.history(historyParams) as Promise<CommissionHistoryResponse>,
      ]);

      setState({
        available: toNumber(balanceData?.balance?.available),
        totalEarned: toNumber(balanceData?.balance?.total),
        totalPaidOut: toNumber(balanceData?.totalPaidOut),
        transactions: historyData?.commissions ?? [],
        page: historyData?.pagination?.page || 1,
        totalPages: historyData?.pagination?.pages || 1,
        loading: false,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to load commission data";
      toast.error(message);
      setState((prev) => ({ ...prev, loading: false }));
    }
  }, []);

  useEffect(() => {
    loadData(1, "ALL");
  }, [loadData]);

  useEffect(() => {
    if (!isAdmin) return;
    usersApi
      .list({ role: "CONSULTANT", limit: 100 })
      .then((data) => setConsultants(data.users ?? []))
      .catch(() => {/* silently ignore */});
  }, [isAdmin]);

  // ── Handlers ─────────────────────────────────────────────────────────────

  const handleFilterChange = (filter: FilterType) => {
    setActiveFilter(filter);
    loadData(1, filter);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= state.totalPages) {
      loadData(newPage, activeFilter);
    }
  };

  const handleOpenModal = () => {
    setForm(DEFAULT_FORM);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(form.amount);
    if (!amount || amount <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    if (isAdmin && !form.consultantId) {
      toast.error("Select a consultant");
      return;
    }

    setWithdrawing(true);
    try {
      const payload: CommissionWithdrawPayload = {
        amount,
        method: form.method,
        ...(form.notes ? { notes: form.notes } : {}),
        ...(isAdmin ? { consultantId: form.consultantId } : {}),
      };
      await commissionApi.withdraw(payload);
      toast.success("Withdrawal processed successfully");
      setShowModal(false);
      loadData(1, activeFilter);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Withdrawal failed";
      toast.error(message);
    } finally {
      setWithdrawing(false);
    }
  };

  if (state.loading && state.transactions.length === 0) return <CommissionSkeleton />;

  return (
    <>
      <PageHeader
        title={isAdmin ? "Platform Commission" : "My Commission"}
        description={
          isAdmin
            ? "Platform-wide commission earnings and payouts across all consultants"
            : "Track your commission earnings and payouts"
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        <StatCard
          title="Current Balance"
          value={formatCurrency(state.available)}
          subtitle={isAdmin ? "Available across platform" : "Available to withdraw"}
          icon={<CurrencyIcon className="h-5 w-5" />}
          color="green"
        />
        <StatCard
          title="Total Earned"
          value={formatCurrency(state.totalEarned)}
          subtitle={isAdmin ? "All-time platform earnings" : "All-time earnings"}
          icon={<TrendingUp className="h-5 w-5" />}
          color="blue"
        />
        <StatCard
          title="Total Paid Out"
          value={formatCurrency(state.totalPaidOut)}
          subtitle={isAdmin ? "All-time platform payouts" : "All-time payouts"}
          icon={<TrendingDown className="h-5 w-5" />}
          color="purple"
        />
      </div>

      {/* Transaction History */}
      <div className="card">
        {/* Header row */}
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between gap-4">
          <h2 className="font-semibold text-gray-900">
            {isAdmin ? "All Commission Transactions" : "Transaction History"}
          </h2>
          <button onClick={handleOpenModal} className="btn-primary text-sm px-4 py-2">
            {isAdmin ? "Withdraw on Behalf" : "Withdraw"}
          </button>
        </div>

        {/* Filter tabs */}
        <div className="px-5 py-3 border-b border-gray-100 flex gap-1">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => handleFilterChange(tab.value)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                activeFilter === tab.value
                  ? "bg-blue-600 text-white"
                  : "text-gray-500 hover:text-gray-700 hover:bg-gray-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {state.loading ? (
          <div className="py-12 flex justify-center">
            <Spinner />
          </div>
        ) : state.transactions.length === 0 ? (
          <EmptyState message="No commission transactions yet" />
        ) : (
          <>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    {isAdmin && <th>Consultant</th>}
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Balance After</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  {state.transactions.map((t) => {
                    const consultant =
                      t.consultantId && typeof t.consultantId === "object"
                        ? (t.consultantId as { firstName: string; lastName: string })
                        : null;

                    return (
                      <tr key={t._id}>
                        <td className="text-gray-500 text-xs">
                          {new Date(t.createdAt).toLocaleDateString()}
                        </td>
                        {isAdmin && (
                          <td className="text-sm text-gray-700">
                            {consultant
                              ? `${consultant.firstName} ${consultant.lastName}`
                              : "—"}
                          </td>
                        )}
                        <td>
                          <span
                            className={
                              t.type === "EARNED"
                                ? "badge-green"
                                : t.type === "PAID_OUT"
                                ? "badge-blue"
                                : t.type === "REFUNDED"
                                ? "badge-red"
                                : "badge-yellow"
                            }
                          >
                            {t.type === "PAID_OUT" ? "WITHDRAW" : t.type}
                          </span>
                        </td>
                        <td
                          className={`font-medium ${
                            t.amount >= 0 ? "text-green-600" : "text-red-600"
                          }`}
                        >
                          {t.amount >= 0 ? "+" : ""}
                          {formatCurrency(t.amount)}
                        </td>
                        <td>{formatCurrency(t.balanceAfter)}</td>
                        <td className="text-gray-500 text-sm">{t.description}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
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

      {/* Withdraw Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                {isAdmin ? "Withdraw on Behalf of Consultant" : "Withdraw Commission"}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
              {isAdmin ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Consultant <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={form.consultantId}
                    onChange={(e) => setForm((prev) => ({ ...prev, consultantId: e.target.value }))}
                    required
                    className="input w-full"
                  >
                    <option value="">Select consultant</option>
                    {consultants.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.firstName} {c.lastName}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  Available balance:{" "}
                  <span className="font-semibold text-gray-800">
                    {formatCurrency(state.available)}
                  </span>
                </p>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Amount (₹) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  value={form.amount}
                  onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))}
                  required
                  placeholder="0.00"
                  className="input w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Payment Method <span className="text-red-500">*</span>
                </label>
                <select
                  value={form.method}
                  onChange={(e) => setForm((prev) => ({ ...prev, method: e.target.value }))}
                  required
                  className="input w-full"
                >
                  {Object.entries(PAYOUT_METHOD_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes (optional)
                </label>
                <input
                  type="text"
                  value={form.notes}
                  onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
                  placeholder="e.g. Monthly payout"
                  className="input w-full"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-secondary flex-1"
                  disabled={withdrawing}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary flex-1"
                  disabled={withdrawing}
                >
                  {withdrawing ? "Processing..." : "Withdraw"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
