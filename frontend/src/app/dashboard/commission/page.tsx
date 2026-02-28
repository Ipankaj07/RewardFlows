"use client";

import CurrencyIcon from "@/components/CurrencyIcon";
import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import Spinner from "@/components/Spinner";
import StatCard from "@/components/StatCard";
import { commissionApi, type CommissionBalanceResponse } from "@/lib/api";
import { formatCurrency, toNumber } from "@/lib/utils";
import type { CommissionTransaction } from "@/types";
import { TrendingDown, TrendingUp } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

// ─── Types ───────────────────────────────────────────────────────────────────

interface CommissionState {
  available: number;
  pending: number;
  total: number;
  totalPaidOut: number;
  transactions: CommissionTransaction[];
}

const DEFAULT_STATE: CommissionState = {
  available: 0,
  pending: 0,
  total: 0,
  totalPaidOut: 0,
  transactions: [],
};

// ─── Component ───────────────────────────────────────────────────────────────

export default function CommissionPage() {
  const [state, setState] = useState<CommissionState>(DEFAULT_STATE);
  const [loading, setLoading] = useState(true);

  const loadBalance = useCallback(async () => {
    try {
      const data = (await commissionApi.balance()) as CommissionBalanceResponse;
      setState({
        available: toNumber(data?.balance?.available),
        pending: toNumber(data?.balance?.pending),
        total: toNumber(data?.balance?.total),
        totalPaidOut: toNumber(data?.totalPaidOut),
        transactions: data?.transactions ?? [],
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to load commission data";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBalance();
  }, [loadBalance]);

  if (loading) return <Spinner />;

  return (
    <>
      <PageHeader title="Commission" description="Track your commission earnings and payouts" />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        <StatCard
          title="Current Balance"
          value={formatCurrency(state.available)}
          subtitle={`Pending: ${formatCurrency(state.pending)}`}
          icon={<CurrencyIcon className="h-5 w-5" />}
          color="green"
        />
        <StatCard
          title="Total Earned"
          value={formatCurrency(state.total)}
          icon={<TrendingUp className="h-5 w-5" />}
          color="blue"
        />
        <StatCard
          title="Total Paid Out"
          value={formatCurrency(state.totalPaidOut)}
          icon={<TrendingDown className="h-5 w-5" />}
          color="purple"
        />
      </div>

      {/* Transactions */}
      <div className="card">
        <div className="px-5 py-4 border-b border-gray-200">
          <h2 className="font-semibold text-gray-900">Transaction History</h2>
        </div>

        {state.transactions.length === 0 ? (
          <EmptyState message="No commission transactions yet" />
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Balance After</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {state.transactions.map((t) => (
                  <tr key={t._id}>
                    <td className="text-gray-500 text-xs">
                      {new Date(t.createdAt).toLocaleDateString()}
                    </td>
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
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
