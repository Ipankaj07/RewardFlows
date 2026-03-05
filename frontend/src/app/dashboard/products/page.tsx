"use client";

import CurrencyIcon, { getCurrencySymbol } from "@/components/CurrencyIcon";
import EmptyState from "@/components/EmptyState";
import Modal from "@/components/Modal";
import PageHeader from "@/components/PageHeader";
import { SkeletonPage } from "@/components/Skeleton";
import { productsApi, type ProductsListResponse } from "@/lib/api";
import { cn, formatCurrency } from "@/lib/utils";
import type { Product } from "@/types";
import {
    Box,
    Edit2,
    FileSpreadsheet,
    Filter,
    Package,
    Percent,
    Plus,
    Save,
    Search,
    Star,
    Tag,
    Upload,
} from "lucide-react";
import Papa from "papaparse";
import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);

  const loadProducts = useCallback(async () => {
    try {
      const data = (await productsApi.list()) as ProductsListResponse;
      setProducts(data?.products ?? []);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to load products";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Get unique categories
  const categories = useMemo(() => {
    const cats = new Set(products.map((p) => p.category).filter((c): c is string => Boolean(c)));
    return Array.from(cats).sort();
  }, [products]);

  // Filter products
  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku.toLowerCase().includes(search.toLowerCase()) ||
        (p.category ?? "").toLowerCase().includes(search.toLowerCase());
      const matchesCategory = !categoryFilter || p.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [products, search, categoryFilter]);

  // Stats
  const stats = useMemo(() => {
    const active = products.filter((p) => p.isActive).length;
    const totalValue = products.reduce((sum, p) => sum + p.price, 0);
    const avgPrice = products.length > 0 ? totalValue / products.length : 0;
    return { total: products.length, active, avgPrice, categories: categories.length };
  }, [products, categories]);

  if (loading) {
    return <SkeletonPage showStats statsCount={4} tableColumns={7} />;
  }

  return (
    <>
      <PageHeader
        title="Products"
        description="Manage your product catalog"
        action={
          <div className="flex gap-2">
            <button
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
              onClick={() => setShowImport(true)}
            >
              <Upload className="h-4 w-4" /> Import CSV
            </button>
            <button
              className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 transition-colors flex items-center gap-2 shadow-sm"
              onClick={() => setShowCreate(true)}
            >
              <Plus className="h-4 w-4" /> Add Product
            </button>
          </div>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <div className="card p-3 sm:p-4 flex items-center gap-2 sm:gap-3">
          <div className="p-2 sm:p-2.5 rounded-xl bg-blue-50 text-blue-600 flex-shrink-0">
            <Package className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats.total}</p>
            <p className="text-xs text-gray-500 truncate">Total Products</p>
          </div>
        </div>
        <div className="card p-3 sm:p-4 flex items-center gap-2 sm:gap-3">
          <div className="p-2 sm:p-2.5 rounded-xl bg-green-50 text-green-600 flex-shrink-0">
            <Box className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats.active}</p>
            <p className="text-xs text-gray-500 truncate">Active Products</p>
          </div>
        </div>
        <div className="card p-3 sm:p-4 flex items-center gap-2 sm:gap-3">
          <div className="p-2 sm:p-2.5 rounded-xl bg-purple-50 text-purple-600 flex-shrink-0">
            <CurrencyIcon className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-lg sm:text-2xl font-bold text-gray-900 truncate">{formatCurrency(stats.avgPrice)}</p>
            <p className="text-xs text-gray-500 truncate">Avg. Price</p>
          </div>
        </div>
        <div className="card p-3 sm:p-4 flex items-center gap-2 sm:gap-3">
          <div className="p-2 sm:p-2.5 rounded-xl bg-yellow-50 text-yellow-600 flex-shrink-0">
            <Tag className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats.categories}</p>
            <p className="text-xs text-gray-500 truncate">Categories</p>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
            placeholder="Search by name, SKU, or category…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {categories.length > 0 && (
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <select
              className="pl-10 pr-8 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 bg-white appearance-none cursor-pointer"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState message="No products found. Add your first product!" />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Product
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    SKU
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Commission
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Loyalty
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((p) => (
                  <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-brand-100 to-purple-100 flex items-center justify-center text-brand-600">
                          <Package className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{p.name}</p>
                          {p.description && (
                            <p className="text-xs text-gray-500 truncate max-w-[200px]">
                              {p.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                        {p.sku}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm font-semibold text-gray-900">
                        {formatCurrency(p.price)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {p.commissionPercentage != null ? (
                        <span className="inline-flex items-center gap-1 text-sm text-green-600">
                          <Percent className="h-3.5 w-3.5" />
                          {p.commissionPercentage}%
                        </span>
                      ) : (
                        <span className="text-gray-400 text-sm">Default</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {p.loyaltyPointsOverride != null ? (
                        <span className="inline-flex items-center gap-1 text-sm text-yellow-600">
                          <Star className="h-3.5 w-3.5 fill-yellow-400" />
                          {p.loyaltyPointsOverride}
                        </span>
                      ) : (
                        <span className="text-gray-400 text-sm">Default</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {p.category ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded-full">
                          <Tag className="h-3 w-3" />
                          {p.category}
                        </span>
                      ) : (
                        <span className="text-gray-400 text-sm">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex px-2 py-1 rounded-full text-xs font-medium",
                          p.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        )}
                      >
                        {p.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setEditProduct(p)}
                        className="p-2 text-gray-500 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
                        title="Edit product"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <CreateProductModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={() => {
          setShowCreate(false);
          loadProducts();
        }}
      />

      <ImportCSVModal
        open={showImport}
        onClose={() => setShowImport(false)}
        onImported={() => {
          setShowImport(false);
          loadProducts();
        }}
      />

      <EditProductModal
        product={editProduct}
        categories={categories}
        open={!!editProduct}
        onClose={() => setEditProduct(null)}
        onUpdated={() => {
          setEditProduct(null);
          loadProducts();
        }}
      />
    </>
  );
}

// ─── Create Product Modal ────────────────────────────

interface CreateProductFormState {
  name: string;
  sku: string;
  price: string;
  commissionPercentage: string;
  loyaltyPointsOverride: string;
  category: string;
  description: string;
}

const INITIAL_FORM_STATE: CreateProductFormState = {
  name: "",
  sku: "",
  price: "",
  commissionPercentage: "",
  loyaltyPointsOverride: "",
  category: "",
  description: "",
};

interface CreateProductModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

function CreateProductModal({ open, onClose, onCreated }: CreateProductModalProps) {
  const [form, setForm] = useState<CreateProductFormState>(INITIAL_FORM_STATE);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) setForm(INITIAL_FORM_STATE);
  }, [open]);

  const update = (field: keyof CreateProductFormState) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await productsApi.create({
        name: form.name,
        sku: form.sku,
        price: parseFloat(form.price),
        ...(form.commissionPercentage && { commissionPercentage: parseFloat(form.commissionPercentage) }),
        ...(form.loyaltyPointsOverride && { loyaltyPointsOverride: parseInt(form.loyaltyPointsOverride, 10) }),
        ...(form.category && { category: form.category }),
        ...(form.description && { description: form.description }),
      });
      toast.success("Product created successfully!");
      onCreated();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to create product";
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Add New Product" wide>
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Basic Info */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Package className="h-4 w-4 text-gray-400" />
            Basic Information
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Product Name <span className="text-red-500">*</span>
              </label>
              <input
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                value={form.name}
                onChange={update("name")}
                placeholder="Enter product name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                SKU <span className="text-red-500">*</span>
              </label>
              <input
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 font-mono"
                value={form.sku}
                onChange={update("sku")}
                placeholder="PROD-001"
                required
              />
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <CurrencyIcon className="h-4 w-4 text-gray-400" />
            Pricing & Commission
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Price <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">{getCurrencySymbol()}</span>
                <input
                  className="w-full pl-7 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.price}
                  onChange={update("price")}
                  placeholder="0.00"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Commission Override (%)
              </label>
              <div className="relative">
                <input
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={form.commissionPercentage}
                  onChange={update("commissionPercentage")}
                  placeholder="Use default"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Loyalty & Category */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Star className="h-4 w-4 text-gray-400" />
            Loyalty & Category
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Loyalty Points Override
              </label>
              <input
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                type="number"
                min="0"
                value={form.loyaltyPointsOverride}
                onChange={update("loyaltyPointsOverride")}
                placeholder="Use default calculation"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Category
              </label>
              <input
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                value={form.category}
                onChange={update("category")}
                placeholder="e.g., Electronics, Clothing"
              />
            </div>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Description
          </label>
          <textarea
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 min-h-[80px] resize-none"
            value={form.description}
            onChange={update("description")}
            placeholder="Add a description for this product..."
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
          <button
            type="button"
            className="px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            disabled={busy}
          >
            {busy ? (
              <>
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Creating...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                Create Product
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ─── CSV Import Modal ────────────────────────────────
function ImportCSVModal({
  open,
  onClose,
  onImported,
}: {
  open: boolean;
  onClose: () => void;
  onImported: () => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<Record<string, string>[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setFile(null);
      setPreview([]);
    }
  }, [open]);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    Papa.parse(f, {
      header: true,
      preview: 5,
      complete: (result) => setPreview(result.data as Record<string, string>[]),
    });
  };

  const handleImport = async () => {
    if (!file) return;
    setBusy(true);
    try {
      await productsApi.import(file);
      toast.success("Products imported successfully!");
      onImported();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to import products";
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Import Products from CSV" wide>
      <div className="space-y-5">
        {/* File Upload */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select CSV File
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-brand-400 transition-colors">
            <FileSpreadsheet className="h-10 w-10 text-gray-400 mx-auto mb-3" />
            <input
              type="file"
              accept=".csv"
              onChange={handleFile}
              className="hidden"
              id="csv-upload"
            />
            <label
              htmlFor="csv-upload"
              className="text-sm text-brand-600 font-medium hover:text-brand-700 cursor-pointer"
            >
              Click to upload
            </label>
            <span className="text-sm text-gray-500"> or drag and drop</span>
            <p className="text-xs text-gray-400 mt-2">
              Required: name, sku, price | Optional: commissionPercentage, loyaltyPointsOverride, category, description
            </p>
          </div>
          {file && (
            <p className="text-sm text-green-600 mt-2 flex items-center gap-1">
              ✓ {file.name} selected
            </p>
          )}
        </div>

        {/* Preview Table */}
        {preview.length > 0 && (
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">
              Preview (first 5 rows)
            </p>
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      {Object.keys(preview[0]).map((key) => (
                        <th key={key} className="px-3 py-2 text-left text-xs font-semibold text-gray-600 uppercase">
                          {key}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {preview.map((row, i) => (
                      <tr key={i} className="hover:bg-gray-50">
                        {Object.values(row).map((val, j) => (
                          <td key={j} className="px-3 py-2 text-gray-600">
                            {val || "—"}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
          <button
            type="button"
            className="px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="px-5 py-2.5 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            disabled={!file || busy}
            onClick={handleImport}
          >
            {busy ? (
              <>
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Importing...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                Import Products
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
}

// ─── Edit Product Modal ────────────────────────────────

interface EditProductFormState {
  name: string;
  sku: string;
  price: string;
  commissionPercentage: string;
  loyaltyPointsOverride: string;
  category: string;
  customCategory: string;
  description: string;
  isActive: boolean;
}

interface EditProductModalProps {
  product: Product | null;
  categories: string[];
  open: boolean;
  onClose: () => void;
  onUpdated: () => void;
}

function EditProductModal({ product, categories, open, onClose, onUpdated }: EditProductModalProps) {
  const [form, setForm] = useState<EditProductFormState>({
    name: "",
    sku: "",
    price: "",
    commissionPercentage: "",
    loyaltyPointsOverride: "",
    category: "",
    customCategory: "",
    description: "",
    isActive: true,
  });
  const [busy, setBusy] = useState(false);
  const [showCustomCategory, setShowCustomCategory] = useState(false);

  useEffect(() => {
    if (product && open) {
      const isExistingCategory = product.category && categories.includes(product.category);
      setForm({
        name: product.name,
        sku: product.sku,
        price: String(product.price),
        commissionPercentage: product.commissionPercentage != null ? String(product.commissionPercentage) : "",
        loyaltyPointsOverride: product.loyaltyPointsOverride != null ? String(product.loyaltyPointsOverride) : "",
        category: isExistingCategory ? product.category! : (product.category ? "__other__" : ""),
        customCategory: !isExistingCategory && product.category ? product.category : "",
        description: product.description || "",
        isActive: product.isActive,
      });
      setShowCustomCategory(!isExistingCategory && !!product.category);
    }
  }, [product, open, categories]);

  const update = (field: keyof EditProductFormState) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const value = e.target.type === "checkbox" 
      ? (e.target as HTMLInputElement).checked 
      : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, category: value }));
    setShowCustomCategory(value === "__other__");
    if (value !== "__other__") {
      setForm((prev) => ({ ...prev, customCategory: "" }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    setBusy(true);
    try {
      const finalCategory = form.category === "__other__" ? form.customCategory : form.category;
      await productsApi.update(product._id, {
        name: form.name,
        sku: form.sku,
        price: parseFloat(form.price),
        ...(form.commissionPercentage ? { commissionPercentage: parseFloat(form.commissionPercentage) } : { commissionPercentage: undefined }),
        ...(form.loyaltyPointsOverride ? { loyaltyPointsOverride: parseInt(form.loyaltyPointsOverride, 10) } : { loyaltyPointsOverride: undefined }),
        ...(finalCategory ? { category: finalCategory } : { category: undefined }),
        ...(form.description ? { description: form.description } : { description: undefined }),
        isActive: form.isActive,
      } as Partial<Product>);
      toast.success("Product updated successfully!");
      onUpdated();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to update product";
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  if (!product) return null;

  return (
    <Modal open={open} onClose={onClose} title="Edit Product" wide>
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Basic Info */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Package className="h-4 w-4 text-gray-400" />
            Basic Information
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Product Name <span className="text-red-500">*</span>
              </label>
              <input
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                value={form.name}
                onChange={update("name")}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                SKU <span className="text-red-500">*</span>
              </label>
              <input
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 font-mono"
                value={form.sku}
                onChange={update("sku")}
                required
              />
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <CurrencyIcon className="h-4 w-4 text-gray-400" />
            Pricing & Commission
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Price <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">$</span>
                <input
                  className="w-full pl-7 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.price}
                  onChange={update("price")}
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Commission Override (%)
              </label>
              <div className="relative">
                <input
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={form.commissionPercentage}
                  onChange={update("commissionPercentage")}
                  placeholder="Use default"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Loyalty & Category */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Star className="h-4 w-4 text-gray-400" />
            Loyalty & Category
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Loyalty Points Override
              </label>
              <input
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                type="number"
                min="0"
                value={form.loyaltyPointsOverride}
                onChange={update("loyaltyPointsOverride")}
                placeholder="Use default calculation"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Category
              </label>
              <select
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 bg-white"
                value={form.category}
                onChange={handleCategoryChange}
              >
                <option value="">No category</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
                <option value="__other__">➕ Add new category...</option>
              </select>
              {showCustomCategory && (
                <input
                  className="w-full mt-2 px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                  value={form.customCategory}
                  onChange={update("customCategory")}
                  placeholder="Enter new category name"
                  autoFocus
                />
              )}
            </div>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Description
          </label>
          <textarea
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 min-h-[80px] resize-none"
            value={form.description}
            onChange={update("description")}
          />
        </div>

        {/* Status */}
        <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
          <input
            type="checkbox"
            id="productIsActive"
            checked={form.isActive}
            onChange={(e) => setForm((prev) => ({ ...prev, isActive: e.target.checked }))}
            className="h-4 w-4 text-brand-600 focus:ring-brand-500 border-gray-300 rounded"
          />
          <label htmlFor="productIsActive" className="text-sm font-medium text-gray-700">
            Product is active
          </label>
          <span className="text-xs text-gray-500">
            Inactive products won&apos;t appear in sales
          </span>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
          <button
            type="button"
            className="px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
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
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
