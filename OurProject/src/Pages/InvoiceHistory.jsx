import React, { useEffect, useMemo, useState } from "react";
import { Search, Download, Receipt } from "lucide-react";
import api from "../api";
import { useNotification } from "../Context/NotificationContext";

const InvoiceHistory = () => {
  const { toast } = useNotification();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/invoices");
      setInvoices(Array.isArray(res.data) ? res.data : []);
    } catch {
      toast.error("Failed to load invoice history");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return invoices;
    return invoices.filter(
      (inv) =>
        String(inv.invoiceId || "").toLowerCase().includes(q) ||
        String(inv.customer || "").toLowerCase().includes(q) ||
        String(inv.phone || "").toLowerCase().includes(q)
    );
  }, [invoices, search]);

  const stats = useMemo(() => {
    let totalRevenue = 0;
    invoices.forEach((inv) => {
      totalRevenue += Number(inv.grandTotal ?? inv.sellingTotal) || 0;
    });
    return { totalRevenue, totalCount: invoices.length };
  }, [invoices]);

  const exportCsv = () => {
    const headers = [
      "Invoice ID",
      "Date",
      "Customer",
      "Phone",
      "Payment Mode",
      "Units",
      "Subtotal",
      "Discount",
      "Tax",
      "Grand Total",
    ];
    const rows = filtered.map((inv) => [
      `"${inv.invoiceId || ""}"`,
      `"${inv.createdAt ? new Date(inv.createdAt).toLocaleString() : ""}"`,
      `"${String(inv.customer || "Walk-in").replace(/"/g, '""')}"`,
      `"${inv.phone || ""}"`,
      `"${inv.paymentMode || ""}"`,
      Number(inv.totalUnits) || 0,
      Number(inv.sellingTotal) || 0,
      Number(inv.discountAmount) || 0,
      Number(inv.taxAmount) || 0,
      Number(inv.grandTotal ?? inv.sellingTotal) || 0,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `invoices-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Invoices exported to CSV");
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Receipt className="w-6 h-6 text-indigo-600" />
            Invoice History
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Search past bills and export sales records
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
          <p className="text-xs font-semibold text-emerald-700 uppercase">Total Sales</p>
          <p className="text-2xl font-bold text-emerald-900 mt-1">
            ₹{stats.totalRevenue.toFixed(2)}
          </p>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
          <p className="text-xs font-semibold text-blue-700 uppercase">Total Bills</p>
          <p className="text-2xl font-bold text-blue-900 mt-1">{stats.totalCount}</p>
        </div>
      </div>

      {/* Search */}
      <div className="mb-6 bg-white p-3 rounded-2xl border border-gray-200 shadow-sm">
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by invoice ID, customer name, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {loading ? (
        <p className="text-center py-12 text-gray-500 font-medium">Loading invoices...</p>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
          <p className="text-gray-500 font-medium">No invoices found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((inv) => {
            const total = Number(inv.grandTotal ?? inv.sellingTotal) || 0;
            return (
              <div
                key={inv._id}
                className="bg-white rounded-2xl border border-gray-200/80 shadow-sm p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 pb-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-gray-900">{inv.invoiceId}</span>
                      <span className="text-xs font-medium bg-gray-100 text-gray-700 px-2.5 py-0.5 rounded-full">
                        {inv.paymentMode || "Cash"}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      {inv.customer || "Walk-in Customer"}
                      {inv.phone ? ` • ${inv.phone}` : ""}
                      {" • "}
                      {inv.createdAt ? new Date(inv.createdAt).toLocaleString() : ""}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-900">₹{total.toFixed(2)}</p>
                    <p className="text-xs text-gray-500">{inv.totalUnits || 0} units</p>
                  </div>
                </div>

                {Array.isArray(inv.items) && inv.items.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {inv.items.map((it, idx) => (
                      <span
                        key={idx}
                        className="text-xs bg-gray-50 border border-gray-200 px-2.5 py-1 rounded-lg text-gray-700"
                      >
                        {it.name} × {it.qty} (₹{it.selling})
                      </span>
                    ))}
                  </div>
                )}

                {(Number(inv.discountAmount) > 0 || Number(inv.taxAmount) > 0) && (
                  <div className="mt-3 text-xs text-gray-500 flex flex-wrap gap-3">
                    {Number(inv.discountAmount) > 0 && (
                      <span>Discount: -₹{Number(inv.discountAmount).toFixed(2)}</span>
                    )}
                    {Number(inv.taxAmount) > 0 && (
                      <span>GST: +₹{Number(inv.taxAmount).toFixed(2)}</span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default InvoiceHistory;
