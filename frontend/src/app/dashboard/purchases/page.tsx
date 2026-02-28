"use client";

import CurrencyIcon from "@/components/CurrencyIcon";
import EmptyState from "@/components/EmptyState";
import { InvoiceModal } from "@/components/Invoice";
import Modal from "@/components/Modal";
import PageHeader from "@/components/PageHeader";
import { SkeletonPage } from "@/components/Skeleton";
import { useAuth } from "@/context/AuthContext";
import {
    productsApi,
    purchasesApi,
    usersApi,
    type ProductsListResponse,
    type PurchasesListResponse,
    type UsersListResponse,
} from "@/lib/api";
import { formatCurrency, formatNumber } from "@/lib/utils";
import type { Product, Purchase, User } from "@/types";
import { UserRole } from "@/types";
import {
    Calendar,
    CreditCard,
    Package,
    Plus,
    Receipt,
    ShoppingCart,
    Star,
    Trash2,
    User as UserIcon,
    Users
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function PurchasesPage() {
  const { hasRole } = useAuth();
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [selectedPurchase, setSelectedPurchase] = useState<Purchase | null>(null);

  const loadPurchases = useCallback(async () => {
    try {
      const data = (await purchasesApi.list()) as PurchasesListResponse;
      setPurchases(data?.purchases ?? []);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to load purchases";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPurchases();
  }, [loadPurchases]);

  const canCreate = hasRole(UserRole.ADMIN, UserRole.CONSULTANT);

  // Calculate stats
  const stats = useMemo(() => {
    const totalRevenue = purchases.reduce((sum, p) => sum + (p.total || 0), 0);
    const totalCommission = purchases.reduce(
      (sum, p) => sum + (p.commissionAmount || 0),
      0
    );
    const totalLoyalty = purchases.reduce(
      (sum, p) => sum + (p.loyaltyPointsEarned || 0),
      0
    );
    return { totalRevenue, totalCommission, totalLoyalty, count: purchases.length };
  }, [purchases]);

  return (
    <>
      <PageHeader
        title="Purchases"
        description="View and record customer purchases"
        action={
          canCreate ? (
            <button
              className="btn-primary flex items-center gap-2"
              onClick={() => setShowCreate(true)}
            >
              <Plus className="h-4 w-4" /> Record Purchase
            </button>
          ) : undefined
        }
      />

      {/* Stats Cards */}
      {!loading && purchases.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="card p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-blue-50 text-blue-600">
              <ShoppingCart className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Total Purchases</p>
              <p className="text-xl font-bold text-gray-900">{stats.count}</p>
            </div>
          </div>
          <div className="card p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-green-50 text-green-600">
              <CurrencyIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Total Revenue</p>
              <p className="text-xl font-bold text-gray-900">
                {formatCurrency(stats.totalRevenue)}
              </p>
            </div>
          </div>
          <div className="card p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-purple-50 text-purple-600">
              <CreditCard className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Total Commission</p>
              <p className="text-xl font-bold text-gray-900">
                {formatCurrency(stats.totalCommission)}
              </p>
            </div>
          </div>
          <div className="card p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-yellow-50 text-yellow-600">
              <Star className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Loyalty Points</p>
              <p className="text-xl font-bold text-gray-900">
                {formatNumber(stats.totalLoyalty)}
              </p>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <SkeletonPage showStats={true} showTable={true} tableRows={6} />
      ) : purchases.length === 0 ? (
        <EmptyState message="No purchases found. Record your first purchase!" />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Invoice
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Items
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Total
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Commission
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Points
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {purchases.map((p) => (
                  <tr
                    key={p._id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <span className="font-mono text-sm font-medium text-brand-600">
                        {p.invoiceNumber}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
                          <UserIcon className="h-4 w-4" />
                        </div>
                        <span className="text-sm text-gray-900">
                          {typeof p.customerId === "object"
                            ? `${p.customerId.firstName} ${p.customerId.lastName}`
                            : "Customer"}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 text-sm text-gray-600">
                        <Package className="h-3.5 w-3.5" />
                        {p.items.length} item{p.items.length !== 1 ? "s" : ""}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm font-semibold text-gray-900">
                        {formatCurrency(p.total || 0)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm font-medium text-green-600">
                        +{formatCurrency(p.commissionAmount || 0)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 text-sm text-yellow-600 font-medium">
                        <Star className="h-3.5 w-3.5 fill-yellow-400" />
                        {p.loyaltyPointsEarned || 0}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                          p.status === "completed" || p.status === "COMPLETED"
                            ? "bg-green-100 text-green-700"
                            : p.status === "pending" || p.status === "PENDING"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(p.createdAt).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => setSelectedPurchase(p)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-brand-600 bg-brand-50 rounded-lg hover:bg-brand-100 transition-colors"
                          title="View Invoice"
                        >
                          <Receipt className="h-3.5 w-3.5" />
                          Invoice
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <CreatePurchaseModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={() => {
          setShowCreate(false);
          loadPurchases();
        }}
      />

      {/* Invoice Modal */}
      {selectedPurchase && (
        <InvoiceModal
          open={!!selectedPurchase}
          purchase={selectedPurchase}
          onClose={() => setSelectedPurchase(null)}
        />
      )}
    </>
  );
}

// ─── Create Purchase Modal ───────────────────────────────────────────────────

interface PurchaseItem {
  productId: string;
  quantity: number;
}

interface CreatePurchaseModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

function CreatePurchaseModal({
  open,
  onClose,
  onCreated,
}: CreatePurchaseModalProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<User[]>([]);
  const [consultants, setConsultants] = useState<User[]>([]);
  const [customerId, setCustomerId] = useState("");
  const [consultantId, setConsultantId] = useState("");
  const [items, setItems] = useState<PurchaseItem[]>([
    { productId: "", quantity: 1 },
  ]);
  const [busy, setBusy] = useState(false);

  // Reset form when modal opens
  useEffect(() => {
    if (open) {
      setCustomerId("");
      setConsultantId("");
      setItems([{ productId: "", quantity: 1 }]);

      productsApi
        .list()
        .then((data) => {
          const response = data as ProductsListResponse;
          setProducts(response?.products ?? []);
        })
        .catch(() => {});

      usersApi
        .list({ role: UserRole.CUSTOMER })
        .then((data) => {
          const response = data as UsersListResponse;
          setCustomers(response?.users ?? []);
        })
        .catch(() => {});

      usersApi
        .list({ role: UserRole.CONSULTANT })
        .then((data) => {
          const response = data as UsersListResponse;
          setConsultants(response?.users ?? []);
        })
        .catch(() => {});
    }
  }, [open]);

  const addItem = () =>
    setItems((prev) => [...prev, { productId: "", quantity: 1 }]);

  const removeItem = (idx: number) =>
    setItems((prev) => prev.filter((_, i) => i !== idx));

  const updateItem = (
    idx: number,
    field: keyof PurchaseItem,
    value: string | number
  ) =>
    setItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );

  // Calculate totals
  const totals = useMemo(() => {
    let subtotal = 0;
    items.forEach((item) => {
      const product = products.find((p) => p._id === item.productId);
      if (product) {
        subtotal += product.price * item.quantity;
      }
    });
    return { subtotal, itemCount: items.filter((i) => i.productId).length };
  }, [items, products]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId) return toast.error("Please select a customer");
    if (!consultantId) return toast.error("Please select a consultant");
    if (items.some((it) => !it.productId || it.quantity < 1))
      return toast.error("Please complete all item fields");

    setBusy(true);
    try {
      await purchasesApi.create({
        customerId,
        consultantId,
        items,
        idempotencyKey: `purchase-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2)}`,
      });
      toast.success("Purchase recorded successfully!");
      onCreated();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to record purchase";
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Record New Purchase" wide>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Customer & Consultant Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              <span className="flex items-center gap-1.5">
                <UserIcon className="h-4 w-4 text-gray-400" />
                Customer <span className="text-red-500">*</span>
              </span>
            </label>
            <select
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 bg-white appearance-none cursor-pointer"
              style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.5rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1.5em 1.5em', paddingRight: '2.5rem' }}
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              required
            >
              <option value="">Select a customer...</option>
              {customers.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.firstName} {c.lastName} • {c.email}
                </option>
              ))}
            </select>
            {customers.length === 0 && (
              <p className="mt-1 text-xs text-gray-400">
                No customers found. Add customers first.
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              <span className="flex items-center gap-1.5">
                <Users className="h-4 w-4 text-gray-400" />
                Consultant <span className="text-red-500">*</span>
              </span>
            </label>
            <select
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 bg-white appearance-none cursor-pointer"
              style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.5rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1.5em 1.5em', paddingRight: '2.5rem' }}
              value={consultantId}
              onChange={(e) => setConsultantId(e.target.value)}
              required
            >
              <option value="">Select a consultant...</option>
              {consultants.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.firstName} {c.lastName} •{" "}
                  {c.consultantLevel?.toUpperCase() ?? "N/A"}
                </option>
              ))}
            </select>
            {consultants.length === 0 && (
              <p className="mt-1 text-xs text-gray-400">
                No consultants found. Add consultants first.
              </p>
            )}
          </div>
        </div>

        {/* Products Section */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="block text-sm font-medium text-gray-700">
              <span className="flex items-center gap-1.5">
                <Package className="h-4 w-4 text-gray-400" />
                Products <span className="text-red-500">*</span>
              </span>
            </label>
            <button
              type="button"
              className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700 transition-colors"
              onClick={addItem}
            >
              <Plus className="h-4 w-4" />
              Add Product
            </button>
          </div>

          <div className="space-y-3">
            {items.map((item, idx) => {
              const selectedProduct = products.find(
                (p) => p._id === item.productId
              );
              const lineTotal = selectedProduct
                ? selectedProduct.price * item.quantity
                : 0;

              return (
                <div
                  key={idx}
                  className="flex flex-col sm:flex-row gap-3 p-4 bg-gray-50 rounded-xl border border-gray-200"
                >
                  {/* Product Dropdown */}
                  <div className="flex-1 min-w-0">
                    <label className="block text-xs font-medium text-gray-500 mb-1.5">
                      Product
                    </label>
                    <select
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 bg-white appearance-none cursor-pointer"
                      style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.5rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1.5em 1.5em', paddingRight: '2.5rem' }}
                      value={item.productId}
                      onChange={(e) =>
                        updateItem(idx, "productId", e.target.value)
                      }
                      required
                    >
                      <option value="">Select a product...</option>
                      {products.map((p) => (
                        <option key={p._id} value={p._id}>
                          {p.name} — {formatCurrency(p.price)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Quantity */}
                  <div className="w-full sm:w-24">
                    <label className="block text-xs font-medium text-gray-500 mb-1.5">
                      Qty
                    </label>
                    <input
                      type="number"
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-center bg-white"
                      min={1}
                      value={item.quantity}
                      onChange={(e) =>
                        updateItem(
                          idx,
                          "quantity",
                          parseInt(e.target.value) || 1
                        )
                      }
                      required
                    />
                  </div>

                  {/* Line Total */}
                  <div className="w-full sm:w-28">
                    <label className="block text-xs font-medium text-gray-500 mb-1.5">
                      Subtotal
                    </label>
                    <div className="px-3 py-2.5 bg-white border border-gray-200 rounded-lg text-sm font-semibold text-gray-900 text-center">
                      {formatCurrency(lineTotal)}
                    </div>
                  </div>

                  {/* Remove Button */}
                  {items.length > 1 && (
                    <div className="flex items-end pb-0.5">
                      <button
                        type="button"
                        className="p-2.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                        onClick={() => removeItem(idx)}
                        title="Remove item"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {products.length === 0 && (
            <p className="mt-2 text-sm text-amber-600 bg-amber-50 rounded-lg p-3">
              ⚠️ No products found. Please add products first.
            </p>
          )}
        </div>

        {/* Order Summary */}
        <div className="bg-gradient-to-r from-brand-50 to-purple-50 rounded-xl p-4 border border-brand-100">
          <div className="flex items-center gap-2 mb-2">
            <ShoppingCart className="h-4 w-4 text-brand-600" />
            <h4 className="text-sm font-semibold text-gray-700">
              Order Summary
            </h4>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">
              {totals.itemCount} product{totals.itemCount !== 1 ? "s" : ""} selected
            </span>
            <div className="text-right">
              <p className="text-xs text-gray-500">Estimated Total</p>
              <p className="text-xl font-bold text-gray-900">
                {formatCurrency(totals.subtotal)}
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
          <button
            type="button"
            className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2 shadow-sm"
            disabled={busy}
          >
            {busy ? (
              <>
                <svg
                  className="animate-spin h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Recording...
              </>
            ) : (
              <>
                <ShoppingCart className="h-4 w-4" />
                Record Purchase
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
