"use client";

import CurrencyIcon from "@/components/CurrencyIcon";
import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import Spinner from "@/components/Spinner";
import StatCard from "@/components/StatCard";
import { useAuth } from "@/context/AuthContext";
import { commissionApi, type CommissionBalanceResponse, type CommissionHistoryResponse } from "@/lib/api";
import { formatCurrency, toNumber } from "@/lib/utils";
import type { CommissionTransaction } from "@/types";
import { UserRole } from "@/types";
import { TrendingDown, TrendingUp } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

// ─── Types ───────────────────────────────────────────────────────────────────

interface CommissionState {
  available: number;
  totalEarned: number;
  totalPaidOut: number;
  transactions: CommissionTransaction[];
  page: number;
  totalPages: number;
  loading: boolean;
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

// ─── Component ───────────────────────────────────────────────────────────────

export default function CommissionPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === UserRole.ADMIN;

  const [state, setState] = useState<CommissionState>(DEFAULT_STATE);

  const loadData = useCallback(async (page = 1) => {
    setState((prev) => ({ ...prev, loading: true }));
    try {
      const [balanceData, historyData] = await Promise.all([
        commissionApi.balance() as Promise<CommissionBalanceResponse>,
        commissionApi.history({ page, limit: 50 }) as Promise<CommissionHistoryResponse>,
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
    loadData();
  }, [loadData]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= state.totalPages) {
      loadData(newPage);
    }
  };

  if (state.loading && state.transactions.length === 0) return <Spinner />;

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
        <div className="px-5 py-4 border-b border-gray-200">
          <h2 className="font-semibold text-gray-900">
            {isAdmin ? "All Commission Transactions" : "Transaction History"}
          </h2>
        </div>

        {state.transactions.length === 0 ? (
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
                            {t.type}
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
    </>
  );
}
