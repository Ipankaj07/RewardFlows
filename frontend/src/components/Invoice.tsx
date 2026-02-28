"use client";

import { settingsApi, type SettingsResponse } from "@/lib/api";
import { CURRENCIES, getDefaultCurrency, type CurrencyCode } from "@/lib/utils";
import type { Purchase, PurchaseItem, Settings } from "@/types";
import {
    Building2,
    Calendar,
    Download,
    Mail,
    MapPin,
    Phone,
    Printer,
    Receipt,
    X
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

// ─── Types ───────────────────────────────────────────────────────────────────

interface InvoiceProps {
  purchase: Purchase;
  onClose: () => void;
}

interface InvoiceModalProps extends InvoiceProps {
  open: boolean;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const formatCurrencyForInvoice = (amount: number, currencyCode: CurrencyCode) => {
  const config = CURRENCIES[currencyCode];
  return new Intl.NumberFormat(config.locale, {
    style: "currency",
    currency: currencyCode,
  }).format(amount);
};

// ─── Invoice Component ───────────────────────────────────────────────────────

function Invoice({
  purchase,
  onClose,
}: InvoiceProps) {
  const invoiceRef = useRef<HTMLDivElement>(null);
  const [currency] = useState<CurrencyCode>(getDefaultCurrency());
  const [orgSettings, setOrgSettings] = useState<Settings | null>(null);

  // Fetch organization details from settings
  const loadOrgSettings = useCallback(async () => {
    try {
      const data = (await settingsApi.get()) as SettingsResponse;
      const s = data?.settings ?? data;
      setOrgSettings(s as Settings);
    } catch {
      // Use defaults if settings fail to load
    }
  }, []);

  useEffect(() => {
    loadOrgSettings();
  }, [loadOrgSettings]);

  // Organization details from settings or defaults
  const organizationName = orgSettings?.organizationName || "RewardFlow";
  const organizationAddress = orgSettings?.organizationAddress 
    ? `${orgSettings.organizationAddress}${orgSettings.organizationCity ? `, ${orgSettings.organizationCity}` : ''}${orgSettings.organizationState ? `, ${orgSettings.organizationState}` : ''} ${orgSettings.organizationZip || ''}`.trim()
    : "123 Business Avenue, Suite 100";
  const organizationPhone = orgSettings?.organizationPhone || "+1 (555) 123-4567";
  const organizationEmail = orgSettings?.organizationEmail || "billing@rewardflow.com";
  const organizationGST = orgSettings?.organizationGST || "";

  const formatCurrency = (amount: number) => formatCurrencyForInvoice(amount, currency);

  // Get customer info
  const customer =
    typeof purchase.customerId === "object" ? purchase.customerId : null;
  const customerName = customer
    ? `${customer.firstName} ${customer.lastName}`
    : "Customer";
  const customerMobile = customer?.mobile || "N/A";
  const customerEmail = customer?.email || null;

  // Get consultant info
  const consultant =
    typeof purchase.consultantId === "object" ? purchase.consultantId : null;
  const consultantName = consultant
    ? `${consultant.firstName} ${consultant.lastName}`
    : "N/A";
  const consultantMobile = consultant?.mobile || null;
  const consultantEmail = consultant?.email || null;

  // Invoice date
  const invoiceDate = new Date(purchase.createdAt);
  const formattedDate = invoiceDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // Handle print
  const handlePrint = () => {
    const printContent = invoiceRef.current;
    if (!printContent) return;

    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    // Get customer and consultant info safely
    const custMobile = customer?.mobile || "N/A";
    const custEmail = customer?.email || "";
    const consultMobile = consultant?.mobile || "";
    const consultEmail = consultant?.email || "";

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Invoice - ${purchase.invoiceNumber}</title>
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { 
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
              color: #1f2937; 
              background: white; 
              line-height: 1.5;
              font-size: 14px;
            }
            .invoice-container { 
              max-width: 800px; 
              margin: 0 auto; 
              padding: 40px;
            }
            .header { 
              display: flex; 
              justify-content: space-between; 
              align-items: flex-start; 
              margin-bottom: 40px; 
              padding-bottom: 20px; 
              border-bottom: 3px solid #6366f1; 
            }
            .logo-section { }
            .logo { 
              font-size: 28px; 
              font-weight: 700; 
              color: #6366f1; 
              margin-bottom: 12px;
            }
            .company-info { 
              font-size: 13px; 
              color: #6b7280; 
              line-height: 1.8;
            }
            .invoice-title { text-align: right; }
            .invoice-title h1 { 
              font-size: 36px; 
              font-weight: 800; 
              color: #111827; 
              margin-bottom: 8px;
              letter-spacing: -1px;
            }
            .invoice-number { 
              color: #6b7280; 
              font-size: 14px; 
              font-family: monospace;
              background: #f3f4f6;
              padding: 4px 12px;
              border-radius: 4px;
              display: inline-block;
              margin-bottom: 12px;
            }
            .billing-section { 
              display: flex; 
              justify-content: space-between; 
              margin-bottom: 40px;
              background: #f9fafb;
              padding: 24px;
              border-radius: 8px;
            }
            .billing-box { flex: 1; }
            .billing-box h3 { 
              font-size: 11px; 
              font-weight: 700; 
              color: #6366f1; 
              text-transform: uppercase; 
              letter-spacing: 0.1em; 
              margin-bottom: 10px;
              border-bottom: 2px solid #6366f1;
              padding-bottom: 4px;
              display: inline-block;
            }
            .billing-box .name { 
              font-weight: 600; 
              color: #111827; 
              font-size: 16px;
              margin-bottom: 4px;
            }
            .billing-box .email { 
              font-size: 13px; 
              color: #6b7280;
            }
            .table-container { margin-bottom: 30px; }
            table { 
              width: 100%; 
              border-collapse: collapse;
              border: 1px solid #e5e7eb;
              border-radius: 8px;
              overflow: hidden;
            }
            th { 
              background: #6366f1; 
              padding: 14px 16px; 
              text-align: left; 
              font-size: 12px; 
              font-weight: 600; 
              color: white; 
              text-transform: uppercase; 
              letter-spacing: 0.05em;
            }
            th:last-child { text-align: right; }
            td { 
              padding: 16px; 
              border-bottom: 1px solid #e5e7eb; 
              font-size: 14px; 
              color: #374151;
            }
            tr:last-child td { border-bottom: none; }
            tr:nth-child(even) { background: #f9fafb; }
            .text-right { text-align: right; }
            .text-center { text-align: center; }
            .product-name { font-weight: 600; color: #111827; }
            .totals { 
              margin-left: auto; 
              width: 280px;
              background: #f9fafb;
              padding: 20px;
              border-radius: 8px;
            }
            .total-row { 
              display: flex; 
              justify-content: space-between; 
              padding: 8px 0; 
              font-size: 14px; 
              color: #374151;
            }
            .total-row.grand-total { 
              font-size: 18px; 
              font-weight: 700; 
              color: #111827;
              border-top: 2px solid #6366f1;
              padding-top: 16px;
              margin-top: 8px;
            }
            .grand-total .amount { color: #6366f1; }
            .footer { 
              margin-top: 60px; 
              padding-top: 20px; 
              border-top: 1px solid #e5e7eb; 
              text-align: center; 
              color: #9ca3af; 
              font-size: 12px;
            }
            .badge { 
              display: inline-block; 
              padding: 6px 16px; 
              border-radius: 20px; 
              font-size: 12px; 
              font-weight: 600;
              text-transform: uppercase;
              letter-spacing: 0.05em;
            }
            .badge-green { background: #dcfce7; color: #166534; }
            .badge-yellow { background: #fef3c7; color: #92400e; }
            .badge-red { background: #fee2e2; color: #991b1b; }
            .points-section { 
              background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); 
              border: 2px solid #f59e0b; 
              border-radius: 12px; 
              padding: 20px; 
              margin-bottom: 30px;
              display: flex;
              justify-content: space-between;
              align-items: center;
            }
            .points-title { font-weight: 600; color: #92400e; font-size: 16px; }
            .points-subtitle { font-size: 13px; color: #a16207; }
            .points-value { font-size: 32px; font-weight: 800; color: #d97706; }
            @media print {
              body { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
              .no-print { display: none !important; }
              @page { margin: 20mm; }
            }
          </style>
        </head>
        <body>
          <div class="invoice-container">
            <div class="header">
              <div class="logo-section">
                <div class="logo">📦 ${organizationName}</div>
                <div class="company-info">
                  ${organizationAddress}<br/>
                  ${organizationPhone}<br/>
                  ${organizationEmail}${organizationGST ? `<br/>GST: ${organizationGST}` : ''}
                </div>
              </div>
              <div class="invoice-title">
                <h1>INVOICE</h1>
                <div class="invoice-number">${purchase.invoiceNumber}</div>
                <div>
                  <span class="badge ${purchase.status === 'COMPLETED' ? 'badge-green' : purchase.status === 'PENDING' ? 'badge-yellow' : 'badge-red'}">
                    ${purchase.status}
                  </span>
                </div>
              </div>
            </div>
            
            <div class="billing-section">
              <div class="billing-box">
                <h3>Bill To</h3>
                <p class="name">${customerName}</p>
                <p class="email">📱 ${custMobile}</p>
                ${custEmail ? `<p class="email">📧 ${custEmail}</p>` : ''}
              </div>
              <div class="billing-box">
                <h3>Consultant</h3>
                <p class="name">${consultantName}</p>
                ${consultMobile ? `<p class="email">📱 ${consultMobile}</p>` : ''}
                ${consultEmail ? `<p class="email">📧 ${consultEmail}</p>` : ''}
              </div>
              <div class="billing-box">
                <h3>Invoice Date</h3>
                <p class="name">${formattedDate}</p>
              </div>
            </div>
            
            <div class="table-container">
              <table>
                <thead>
                  <tr>
                    <th style="width: 50%">Item Description</th>
                    <th class="text-center" style="width: 15%">Quantity</th>
                    <th class="text-right" style="width: 17.5%">Unit Price</th>
                    <th class="text-right" style="width: 17.5%">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  ${purchase.items.map((item: PurchaseItem) => `
                    <tr>
                      <td class="product-name">${item.productName}</td>
                      <td class="text-center">${item.quantity}</td>
                      <td class="text-right">${formatCurrency(item.unitPrice)}</td>
                      <td class="text-right" style="font-weight: 600;">${formatCurrency(item.subtotal)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
            
            ${(purchase.loyaltyPointsEarned || 0) > 0 ? `
              <div class="points-section">
                <div>
                  <div class="points-title">🎉 Loyalty Points Earned</div>
                  <div class="points-subtitle">Thank you for your purchase!</div>
                </div>
                <div class="points-value">+${purchase.loyaltyPointsEarned}</div>
              </div>
            ` : ''}
            
            <div style="display: flex; justify-content: flex-end;">
              <div class="totals">
                <div class="total-row">
                  <span>Subtotal</span>
                  <span>${formatCurrency(purchase.subtotal || purchase.total || 0)}</span>
                </div>
                <div class="total-row">
                  <span>Tax</span>
                  <span>${formatCurrency(purchase.tax || 0)}</span>
                </div>
                <div class="total-row grand-total">
                  <span>Total</span>
                  <span class="amount">${formatCurrency(purchase.total || 0)}</span>
                </div>
              </div>
            </div>
            
            <div class="footer">
              <p style="font-size: 14px; color: #374151; margin-bottom: 8px;">Thank you for your business!</p>
              <p>Invoice generated by ${organizationName} • Powered by RewardFlow</p>
            </div>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  // Status badge classes
  const getStatusBadge = (status: string) => {
    const s = status.toLowerCase();
    if (s === "completed") return "badge badge-green";
    if (s === "pending") return "badge badge-yellow";
    return "badge badge-red";
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Actions Bar */}
        <div className="flex items-center justify-between px-6 py-4 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <Receipt className="h-5 w-5 text-brand-600" />
            <span className="font-semibold text-gray-900">Invoice Preview</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Printer className="h-4 w-4" />
              Print
            </button>
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 transition-colors"
            >
              <Download className="h-4 w-4" />
              Download PDF
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Invoice Content */}
        <div className="flex-1 overflow-auto p-6 bg-gray-50">
          <div
            ref={invoiceRef}
            className="invoice-container bg-white rounded-xl shadow-sm p-8 mx-auto"
            style={{ maxWidth: "800px" }}
          >
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-10 pb-6 border-b-2 border-gray-200">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="p-2 bg-brand-100 rounded-lg">
                    <Building2 className="h-6 w-6 text-brand-600" />
                  </div>
                  <span className="text-xl sm:text-2xl font-bold text-brand-600">
                    {organizationName}
                  </span>
                </div>
                <div className="space-y-1 text-sm text-gray-500">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 flex-shrink-0" />
                    <span className="truncate">{organizationAddress}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 flex-shrink-0" />
                    {organizationPhone}
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 flex-shrink-0" />
                    <span className="truncate">{organizationEmail}</span>
                  </div>
                  {organizationGST && (
                    <div className="flex items-center gap-2 font-medium text-gray-600">
                      <Receipt className="h-4 w-4 flex-shrink-0" />
                      <span>GST: {organizationGST}</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="sm:text-right">
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">INVOICE</h1>
                <p className="text-sm text-gray-500 font-mono">
                  #{purchase.invoiceNumber}
                </p>
                <div className="mt-3">
                  <span className={getStatusBadge(purchase.status)}>
                    {purchase.status.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>

            {/* Billing Info */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 mb-10">
              <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Bill To
                </h3>
                <p className="font-semibold text-gray-900 mb-1">{customerName}</p>
                <div className="flex items-center gap-2 text-sm text-gray-500 break-all">
                  <Phone className="h-3.5 w-3.5 flex-shrink-0" />
                  <span className="truncate">{customerMobile}</span>
                </div>
                {customerEmail && (
                  <div className="flex items-center gap-2 text-sm text-gray-500 break-all mt-1">
                    <Mail className="h-3.5 w-3.5 flex-shrink-0" />
                    <span className="truncate">{customerEmail}</span>
                  </div>
                )}
              </div>
              <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Consultant
                </h3>
                <p className="font-semibold text-gray-900 mb-1">{consultantName}</p>
                {consultantMobile && (
                  <div className="flex items-center gap-2 text-sm text-gray-500 break-all">
                    <Phone className="h-3.5 w-3.5 flex-shrink-0" />
                    <span className="truncate">{consultantMobile}</span>
                  </div>
                )}
                {consultantEmail && (
                  <div className="flex items-center gap-2 text-sm text-gray-500 break-all mt-1">
                    <Mail className="h-3.5 w-3.5 flex-shrink-0" />
                    <span className="truncate">{consultantEmail}</span>
                  </div>
                )}
              </div>
              <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Invoice Date
                </h3>
                <div className="flex items-center gap-2 text-gray-900">
                  <Calendar className="h-4 w-4 text-gray-400 flex-shrink-0" />
                  {formattedDate}
                </div>
              </div>
            </div>

            {/* Items Table */}
            <div className="mb-8 overflow-x-auto">
              <table className="w-full min-w-[400px]">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-3 sm:px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider rounded-l-lg">
                      Item
                    </th>
                    <th className="px-2 sm:px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Qty
                    </th>
                    <th className="px-2 sm:px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Unit Price
                    </th>
                    <th className="px-3 sm:px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider rounded-r-lg">
                      Subtotal
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {purchase.items.map((item: PurchaseItem, index: number) => (
                    <tr key={index}>
                      <td className="px-3 sm:px-4 py-4">
                        <p className="font-medium text-gray-900 text-sm sm:text-base">
                          {item.productName}
                        </p>
                      </td>
                      <td className="px-2 sm:px-4 py-4 text-center text-gray-600 text-sm">
                        {item.quantity}
                      </td>
                      <td className="px-2 sm:px-4 py-4 text-right text-gray-600 text-sm whitespace-nowrap">
                        {formatCurrency(item.unitPrice)}
                      </td>
                      <td className="px-3 sm:px-4 py-4 text-right font-medium text-gray-900 text-sm whitespace-nowrap">
                        {formatCurrency(item.subtotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Loyalty Points */}
            {(purchase.loyaltyPointsEarned || 0) > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-8 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-yellow-800">
                    🎉 Loyalty Points Earned
                  </p>
                  <p className="text-sm text-yellow-700">
                    Thank you for your purchase! Points added to your account.
                  </p>
                </div>
                <div className="text-3xl font-bold text-yellow-600">
                  +{purchase.loyaltyPointsEarned || 0}
                </div>
              </div>
            )}

            {/* Totals */}
            <div className="flex justify-end">
              <div className="w-72">
                <div className="flex justify-between py-2 text-sm">
                  <span className="text-gray-500">Subtotal</span>
                  <span className="text-gray-900">
                    {formatCurrency(purchase.subtotal || purchase.total || 0)}
                  </span>
                </div>
                <div className="flex justify-between py-2 text-sm">
                  <span className="text-gray-500">Tax</span>
                  <span className="text-gray-900">{formatCurrency(purchase.tax || 0)}</span>
                </div>
                <div className="flex justify-between py-4 mt-2 border-t-2 border-gray-200">
                  <span className="text-lg font-semibold text-gray-900">
                    Total
                  </span>
                  <span className="text-xl font-bold text-brand-600">
                    {formatCurrency(purchase.total || 0)}
                  </span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-12 pt-6 border-t border-gray-200 text-center">
              <p className="text-sm text-gray-500">
                Thank you for your business!
              </p>
              <p className="text-xs text-gray-400 mt-2">
                This invoice was generated by {organizationName} • Powered by
                RewardFlow
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Invoice Modal Wrapper ───────────────────────────────────────────────────

export function InvoiceModal({ open, ...props }: InvoiceModalProps) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  return <Invoice {...props} />;
}

export default InvoiceModal;
