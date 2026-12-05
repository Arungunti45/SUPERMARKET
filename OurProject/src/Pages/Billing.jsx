import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Bluetooth,
  CheckCircle2,
  CreditCard,
  Printer,
  Receipt,
  Search,
  ShoppingCart,
  Trash2,
  History,
  X,
} from "lucide-react";
import { useNotification } from "../Context/NotificationContext";
import { getProductImage } from "../data/dailyGroceries100";
import noImage from "../assets/noImage.jpg";
import { printViaBluetooth } from "../utils/bluetoothPrint";
import { API_BASE_URL } from "../config";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: { "Content-Type": "application/json" },
});

const PAYMENT_API_BASE = API_BASE_URL;

const CATEGORIES = [
  "All",
  "Vegetables",
  "Biscuits",
  "Snacks & Chips",
  "Chocolates",
  "Edible Oils",
  "Bathroom Essentials",
  "Cosmetics",
  "Stationery",
  "Others",
];

const STEPS = [
  { id: 1, label: "Add to Cart", icon: ShoppingCart },
  { id: 2, label: "Payment", icon: CreditCard },
  { id: 3, label: "Printer & Bluetooth", icon: Printer },
];

const Billing = () => {
  const navigate = useNavigate();
  const { toast, confirmDialog } = useNotification();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState([]);
  const [step, setStep] = useState(1); // 1: Cart, 2: Payment, 3: Printer & Bluetooth
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [paymentMode, setPaymentMode] = useState("Cash");
  const [udhaarPaid, setUdhaarPaid] = useState("");
  const [udhaarPayVia, setUdhaarPayVia] = useState("Cash");
  const [udhaarInterestRate, setUdhaarInterestRate] = useState("0");
  const [udhaarInterestType, setUdhaarInterestType] = useState("monthly");
  const [udhaarReminderDate, setUdhaarReminderDate] = useState(() =>
    new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)
  );
  const [processing, setProcessing] = useState(false);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [taxPercent, setTaxPercent] = useState(0);
  const [receipt, setReceipt] = useState(null);
  const [showHistory, setShowHistory] = useState(false);
  const [billHistory, setBillHistory] = useState(() =>
    JSON.parse(localStorage.getItem("billHistory") || "[]")
  );

  const authData = JSON.parse(localStorage.getItem("userToken") || "null");
  const userToken = authData?.token;

  const fetchBillHistory = async () => {
    if (!userToken) return;
    try {
      const res = await axios.get(`${PAYMENT_API_BASE}/api/invoices`, {
        headers: { Authorization: `Bearer ${userToken}` },
      });
      if (Array.isArray(res.data) && res.data.length > 0) {
        const mapped = res.data.map((inv) => ({
          id: inv.invoiceId || inv._id,
          date: inv.createdAt ? new Date(inv.createdAt).toLocaleString() : "",
          customer: inv.customer || "Walk-in Customer",
          phone: inv.phone || "",
          paymentMode: inv.paymentMode || "Cash",
          items: inv.items || [],
          sellingTotal: inv.sellingTotal || 0,
          mrpTotal: inv.mrpTotal || 0,
          savings: inv.savings || 0,
          totalUnits: inv.totalUnits || 0,
        }));
        setBillHistory(mapped);
        localStorage.setItem("billHistory", JSON.stringify(mapped.slice(0, 50)));
      }
    } catch {
      // fallback silently to localStorage billHistory
    }
  };

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/api/getAll", {
        headers: { Authorization: `Bearer ${userToken}` },
      });
      const today = new Date();
      const normalized = (Array.isArray(data) ? data : []).map((item) => ({
        ...item,
        isExpired: item.ProductExpiry ? new Date(item.ProductExpiry) < today : false,
      }));
      setProducts(normalized);
    } catch (err) {
      console.error("Failed to fetch inventory:", err);
      toast.error("Failed to load store inventory");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
    fetchBillHistory();
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCat = category === "All" || p.productCategory === category;
      const matchesSearch = (p.productname || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [products, category, searchTerm]);

  const cartQtyById = useMemo(() => {
    const map = {};
    cart.forEach((c) => {
      map[c._id] = c.qty;
    });
    return map;
  }, [cart]);

  const addToBill = (item) => {
    if (step === 3) {
      setStep(1);
      setReceipt(null);
    }
    if (item.isExpired) {
      toast.warning(`"${item.productname}" is expired and cannot be billed`);
      return;
    }
    const available = Number(item.productQuantity) || 0;
    if (available <= 0) {
      toast.warning(`"${item.productname}" is out of stock`);
      return;
    }

    const existing = cart.find((c) => c._id === item._id);
    if (existing) {
      if (existing.qty >= available) {
        toast.warning(`Only ${available} units of "${item.productname}" in stock`);
        return;
      }
      setCart((prev) =>
        prev.map((c) => (c._id === item._id ? { ...c, qty: c.qty + 1 } : c))
      );
      toast.success(`Added 1 "${item.productname}" (Cart Qty: ${existing.qty + 1})`);
    } else {
      setCart((prev) => [...prev, { ...item, qty: 1 }]);
      toast.success(`Added "${item.productname}" to cart`);
    }
  };

  const updateCartQty = (id, delta) => {
    const target = cart.find((c) => c._id === id);
    if (!target) return;

    const nextQty = target.qty + delta;
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((c) => c._id !== id));
      toast.info(`Removed "${target.productname}" from cart`);
      return;
    }

    const available = Number(target.productQuantity) || 0;
    if (nextQty > available) {
      toast.warning(`Only ${available} units available in stock`);
      return;
    }

    setCart((prev) =>
      prev.map((c) => (c._id === id ? { ...c, qty: nextQty } : c))
    );
  };

  const handleClearBill = async () => {
    if (cart.length === 0) return;
    const ok = await confirmDialog({
      title: "Clear Cart",
      message: "Are you sure you want to remove all items from this customer's cart?",
      confirmText: "Clear Cart",
      cancelText: "Cancel",
      variant: "danger",
    });
    if (!ok) return;
    setCart([]);
    setStep(1);
    toast.info("Cart cleared");
  };

  const totals = useMemo(() => {
    let sellingTotal = 0;
    let mrpTotal = 0;
    let totalUnits = 0;
    cart.forEach((item) => {
      const selling = Number(item.productSellingPrice) || 0;
      const mrp = Number(item.productActualPrice) || selling;
      sellingTotal += selling * item.qty;
      mrpTotal += mrp * item.qty;
      totalUnits += item.qty;
    });
    const discPct = Math.max(0, Math.min(Number(discountPercent) || 0, 100));
    const taxPct = Math.max(0, Math.min(Number(taxPercent) || 0, 100));
    const discountAmount = Number(((sellingTotal * discPct) / 100).toFixed(2));
    const afterDiscount = Math.max(sellingTotal - discountAmount, 0);
    const taxAmount = Number(((afterDiscount * taxPct) / 100).toFixed(2));
    const grandTotal = Number((afterDiscount + taxAmount).toFixed(2));
    return {
      sellingTotal,
      mrpTotal,
      savings: Math.max(mrpTotal - sellingTotal, 0),
      discountPercent: discPct,
      discountAmount,
      taxPercent: taxPct,
      taxAmount,
      grandTotal,
      totalUnits,
    };
  }, [cart, discountPercent, taxPercent]);

  const finalizeSale = async (modeUsed) => {
    setProcessing(true);
    try {
      // 1. Deduct stock from inventory
      await Promise.all(
        cart.map((item) =>
          api.put(`/api/updateDec/${item._id}`, { counter: -item.qty })
        )
      );

      // 2. Queue items for thermal/Bluetooth printer
      await Promise.allSettled(
        cart.map((item) =>
          api.post(
            "/api/printdetails",
            {
              pName: item.productname,
              selling: item.productSellingPrice,
              quantity: item.qty,
            },
            { headers: { Authorization: `Bearer ${userToken}` } }
          )
        )
      );

      const payableTotal = totals.grandTotal ?? totals.sellingTotal;
      const paidNow =
        modeUsed === "Udhaar"
          ? Number(udhaarPaid || 0)
          : payableTotal;
      const balanceDue = Math.max(payableTotal - paidNow, 0);

      // 3. Record Udhaar if payment mode is Udhaar
      if (modeUsed === "Udhaar") {
        if (!userToken) {
          toast.error("Please login again to record Udhaar");
          setProcessing(false);
          return;
        }
        const khataRes = await api.post(
          "/api/addkhatas",
          {
            customerName: customerName.trim(),
            customerPhone: customerPhone.trim(),
            items: cart.map((i) => `${i.productname} x${i.qty}`).join(", "),
            totalMoney: Number(totals.sellingTotal),
            moneyGiven: Number(paidNow),
            interestRate: Number(udhaarInterestRate || 0),
            interestType: udhaarInterestType,
            remainderDate: udhaarReminderDate,
            paymentStatus: balanceDue <= 0 ? "cleared" : "pending",
          },
          { headers: { Authorization: `Bearer ${userToken}` } }
        );
        const savedId = khataRes?.data?._id;
        const meta = JSON.parse(localStorage.getItem("udhaarMeta") || "{}");
        const metaEntry = {
          customerPhone: customerPhone.trim(),
          interestRate: Number(udhaarInterestRate || 0),
          interestType: udhaarInterestType || "monthly",
          createdAt: khataRes?.data?.createdAt || new Date().toISOString(),
        };
        if (savedId) meta[savedId] = metaEntry;
        meta[`${customerName.trim().toLowerCase()}|${Number(totals.sellingTotal)}|${udhaarReminderDate}`] = metaEntry;
        localStorage.setItem("udhaarMeta", JSON.stringify(meta));
      }

      const newReceipt = {
        id: `BILL-${Date.now().toString().slice(-6)}`,
        date: new Date().toLocaleString(),
        customer: customerName.trim() || "Walk-in Customer",
        phone: customerPhone.trim(),
        paymentMode: modeUsed,
        paidAmount: paidNow,
        remainingAmount: balanceDue,
        reminderDate: modeUsed === "Udhaar" ? udhaarReminderDate : "",
        items: cart,
        ...totals,
      };

      setReceipt(newReceipt);
      setBillHistory((prev) => {
        const next = [newReceipt, ...prev].slice(0, 50);
        localStorage.setItem("billHistory", JSON.stringify(next));
        return next;
      });

      // Persist invoice to backend (best-effort)
      axios
        .post(
          `${PAYMENT_API_BASE}/api/invoices`,
          { invoiceId: newReceipt.id, ...newReceipt },
          { headers: { Authorization: `Bearer ${userToken}` } }
        )
        .catch(() => {});

      // Auto-send SMS confirmation if 10-digit customer mobile was provided
      const cleanPhone = customerPhone.trim();
      if (/^\d{10}$/.test(cleanPhone) && userToken) {
        const smsText =
          modeUsed === "Udhaar" && balanceDue > 0
            ? `Hi ${newReceipt.customer}, DukaanTrack bill Rs.${totals.sellingTotal}. Paid Rs.${paidNow}, Udhaar Due: Rs.${balanceDue}${
                Number(udhaarInterestRate) > 0
                  ? ` (${udhaarInterestRate}%/${udhaarInterestType})`
                  : ""
              }. Reminder: ${udhaarReminderDate}.`
            : `Hi ${newReceipt.customer}, thank you for shopping at DukaanTrack! Paid Rs.${totals.sellingTotal} via ${modeUsed}. Invoice: ${newReceipt.id}.`;

        axios
          .post(
            `${PAYMENT_API_BASE}/api/send-udhaar-sms`,
            { to: cleanPhone, message: smsText },
            { headers: { Authorization: `Bearer ${userToken}` } }
          )
          .then(() => toast.info(`SMS sent to ${cleanPhone}`))
          .catch(() => {});
      }

      toast.success(
        `Payment complete! Stock deducted for ${cart.length} product(s).`
      );
      setCart([]);
      setCustomerName("");
      setCustomerPhone("");
      setUdhaarPaid("");
      setUdhaarPayVia("Cash");
      setUdhaarInterestRate("0");
      setUdhaarInterestType("monthly");
      setStep(3);
      await fetchInventory();
    } catch (err) {
      console.error("Billing error:", err);
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to complete billing. Please try again.";
      toast.error(msg);
    } finally {
      setProcessing(false);
    }
  };

  const handleProceedToPayment = () => {
    if (cart.length === 0) {
      toast.warning("Add at least one product to the cart first");
      return;
    }
    setStep(2);
  };

  const handleConfirmPayment = async () => {
    if (cart.length === 0) {
      toast.warning("Your cart is empty");
      setStep(1);
      return;
    }
    if (customerPhone.trim() && !/^\d{10}$/.test(customerPhone.trim())) {
      toast.warning("Customer phone number must be 10 digits");
      return;
    }
    if (paymentMode === "Udhaar" && customerName.trim().length < 2) {
      toast.warning("Enter customer name (min 2 chars) for Udhaar");
      return;
    }
    const udhaarPaidVal = Number(udhaarPaid || 0);
    if (paymentMode === "Udhaar") {
      if (udhaarPaidVal < 0 || udhaarPaidVal > totals.sellingTotal) {
        toast.warning(`Paid amount must be between ₹0 and ₹${totals.sellingTotal}`);
        return;
      }
      if (!udhaarReminderDate) {
        toast.warning("Please select a reminder date for Udhaar");
        return;
      }
    }

    const shouldOpenRazorpay =
      paymentMode === "UPI / Card" ||
      (paymentMode === "Udhaar" && udhaarPaidVal > 0 && udhaarPayVia === "UPI / Card");

    if (shouldOpenRazorpay) {
      if (!window.Razorpay) {
        toast.error("Razorpay checkout is not loaded");
        return;
      }
      const gatewayAmount =
        paymentMode === "Udhaar" ? udhaarPaidVal : totals.sellingTotal;
      setProcessing(true);
      try {
        const { data } = await axios.post(`${PAYMENT_API_BASE}/api/create-order`, {
          amount: gatewayAmount,
        });
        const options = {
          key: import.meta.env.VITE_RAZORPAY_KEY_ID,
          amount: data.amount,
          currency: data.currency,
          name: "DukaanTrack Mart",
          description:
            paymentMode === "Udhaar"
              ? `Advance Payment ₹${gatewayAmount} (Udhaar Bill)`
              : `Customer Bill (${totals.totalUnits} items)`,
          order_id: data.id,
          handler: async () => {
            await finalizeSale(
              paymentMode === "Udhaar" ? "Udhaar" : "UPI / Card"
            );
          },
          prefill: {
            name: customerName.trim() || "Walk-in Customer",
            contact: customerPhone.trim() || "9999999999",
          },
          theme: { color: "#2563EB" },
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
      } catch (err) {
        console.error(err);
        toast.error("Unable to start Razorpay payment");
      } finally {
        setProcessing(false);
      }
      return;
    }

    await finalizeSale(paymentMode);
  };

  const startNewBill = () => {
    setReceipt(null);
    setStep(1);
  };

  const handleBluetoothPrint = async () => {
    if (!receipt) return;
    try {
      await printViaBluetooth({
        title: "DukaanTrack Invoice",
        invoiceId: receipt.id,
        date: receipt.date,
        customer: receipt.customer,
        paymentMode: receipt.paymentMode,
        items: receipt.items,
        total: receipt.sellingTotal,
      });
      toast.success("Invoice sent to Bluetooth printer!");
    } catch (err) {
      if (err?.name === "NotFoundError") {
        toast.info("Bluetooth printer selection cancelled");
      } else {
        toast.error(err?.message || "Failed to connect to Bluetooth printer");
      }
    }
  };

  return (
    <div className="bg-gray-50/70 min-h-[calc(100vh-4rem)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-10">
        {/* Header & 3-Step Workflow Bar */}
        <header className="mb-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center gap-2">
                <Receipt className="w-7 h-7 text-blue-600" />
                <span>Counter Billing (POS)</span>
              </h1>
              <p className="text-sm text-gray-500 mt-0.5">
                Add to Cart → Payment → Printer &amp; Bluetooth
              </p>
            </div>
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setShowHistory(true)}
                className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white border border-gray-200 text-blue-700 hover:bg-blue-50 flex items-center gap-1.5 shadow-sm transition"
              >
                <History className="w-3.5 h-3.5" />
                <span>Bill History ({billHistory.length})</span>
              </button>
              <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white border border-gray-200 text-gray-600">
                {products.length} items
              </span>
            </div>
          </div>

          <nav
            aria-label="Billing steps"
            className="bg-white rounded-2xl border border-gray-200/80 shadow-sm p-3 flex items-center justify-between gap-2 overflow-x-auto"
          >
            {STEPS.map((s, idx) => {
              const Icon = s.icon;
              const active = step === s.id;
              const done = step > s.id;
              return (
                <React.Fragment key={s.id}>
                  <div
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition ${
                      active
                        ? "bg-blue-600 text-white shadow-sm"
                        : done
                        ? "bg-emerald-50 text-emerald-700"
                        : "text-gray-500"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>
                      {s.id}. {s.label}
                    </span>
                  </div>
                  {idx < STEPS.length - 1 && (
                    <ArrowRight className="w-4 h-4 text-gray-300 shrink-0" />
                  )}
                </React.Fragment>
              );
            })}
          </nav>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Product Search & Catalog */}
          <section
            aria-label="Search store products"
            className="lg:col-span-7 xl:col-span-8 space-y-4"
          >
            <div className="bg-white p-3 sm:p-4 rounded-2xl border border-gray-200/80 shadow-sm flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search product for customer cart..."
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="sm:w-48 px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {loading ? (
              <div className="bg-white rounded-2xl p-10 text-center text-gray-500 border border-gray-200">
                Loading store inventory...
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center text-gray-500 border border-gray-200">
                No matching products found.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredProducts.map((item) => {
                  const qty = Number(item.productQuantity) || 0;
                  const inCart = cartQtyById[item._id] || 0;
                  const disabled = item.isExpired || qty <= 0;

                  return (
                    <article
                      key={item._id}
                      className={`bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden flex flex-col justify-between transition ${
                        disabled ? "opacity-60" : "hover:shadow-md"
                      }`}
                    >
                      <div>
                        <div className="relative">
                          <img
                            src={
                              getProductImage(
                                item.productname,
                                item.productCategory,
                                item.base64
                              ) || noImage
                            }
                            alt={item.productname}
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = noImage;
                            }}
                            className="h-32 w-full object-cover bg-gray-100"
                          />
                          <span
                            className={`absolute top-2 left-2 px-2 py-0.5 rounded-full text-[11px] font-bold shadow-sm ${
                              qty <= 0
                                ? "bg-rose-600 text-white"
                                : qty <= 10
                                ? "bg-amber-500 text-white"
                                : "bg-white/95 text-gray-800"
                            }`}
                          >
                            {qty <= 0 ? "Out of Stock" : `Stock: ${qty}`}
                          </span>
                          {inCart > 0 && (
                            <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-600 text-white shadow">
                              In Cart: {inCart}
                            </span>
                          )}
                        </div>

                        <div className="p-3">
                          <h2 className="font-semibold text-gray-900 text-sm line-clamp-1">
                            {item.productname}
                          </h2>
                          <span className="inline-block mt-1 text-[11px] font-medium text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full">
                            {item.productCategory}
                          </span>
                          <div className="mt-2 flex items-center justify-between text-xs">
                            <span className="text-emerald-600 font-bold text-sm">
                              ₹{item.productSellingPrice}
                            </span>
                            <span className="text-gray-400 line-through">
                              MRP ₹{item.productActualPrice}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="px-3 pb-3">
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => addToBill(item)}
                          className="w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-semibold text-xs sm:text-sm transition"
                        >
                          {item.isExpired
                            ? "Expired"
                            : qty <= 0
                            ? "Out of Stock"
                            : inCart > 0
                            ? `+ Add More (${inCart})`
                            : "+ Add to Cart"}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Right: 3-Step POS Panel */}
          <aside
            aria-label="Checkout panel"
            className="lg:col-span-5 xl:col-span-4 bg-white rounded-2xl border border-gray-200 shadow-sm p-4 sm:p-5 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto"
          >
            {/* STEP 1: ADD TO CART */}
            {step === 1 && (
              <>
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <ShoppingCart className="w-5 h-5 text-blue-600" />
                    <span>1. Customer Cart</span>
                  </h2>
                  {cart.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearBill}
                      className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Clear</span>
                    </button>
                  )}
                </div>

                <div className="mt-3 max-h-72 overflow-y-auto divide-y divide-gray-100">
                  {cart.length === 0 ? (
                    <p className="py-12 text-center text-sm text-gray-400">
                      Select products from the left to add them to cart.
                    </p>
                  ) : (
                    cart.map((item) => (
                      <div
                        key={item._id}
                        className="py-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-gray-900 truncate">
                            {item.productname}
                          </p>
                          <p className="text-xs text-gray-500">
                            ₹{item.productSellingPrice} × {item.qty} ={" "}
                            <span className="font-bold text-gray-800">
                              ₹{(Number(item.productSellingPrice) || 0) * item.qty}
                            </span>
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item._id, -1)}
                            className="w-7 h-7 rounded-lg bg-blue-50 text-blue-700 font-bold hover:bg-blue-100"
                          >
                            −
                          </button>
                          <span className="w-6 text-center text-sm font-bold">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item._id, 1)}
                            className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 font-bold hover:bg-emerald-100"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-gray-100 space-y-1.5 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Total Units</span>
                    <span className="font-semibold">{totals.totalUnits}</span>
                  </div>
                  {totals.savings > 0 && (
                    <div className="flex justify-between text-emerald-600">
                      <span>Customer Savings</span>
                      <span className="font-semibold">₹{totals.savings}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-extrabold text-gray-900 pt-1">
                    <span>Grand Total</span>
                    <span>₹{totals.sellingTotal}</span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={cart.length === 0}
                  onClick={handleProceedToPayment}
                  className="mt-4 w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-bold text-sm shadow-sm transition flex items-center justify-center gap-2"
                >
                  <span>Proceed to Payment</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            )}

            {/* STEP 2: PAYMENT */}
            {step === 2 && (
              <>
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-xs font-semibold text-gray-600 hover:text-gray-900 flex items-center gap-1"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to Cart</span>
                  </button>
                  <h2 className="text-base font-bold text-gray-900">
                    2. Payment
                  </h2>
                </div>

                <div className="mt-4 space-y-3">
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={
                      paymentMode === "Udhaar"
                        ? "Customer Name (required)"
                        : "Customer Name (optional)"
                    }
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="tel"
                    maxLength={10}
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, ""))}
                    placeholder="10-digit Mobile (optional)"
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />

                  <div>
                    <p className="text-xs font-semibold text-gray-600 mb-1.5">
                      Select Payment Method
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {["Cash", "UPI / Card", "Udhaar"].map((mode) => (
                        <button
                          type="button"
                          key={mode}
                          onClick={() => setPaymentMode(mode)}
                          className={`py-2 px-2 rounded-xl text-xs font-semibold border transition ${
                            paymentMode === mode
                              ? "bg-blue-600 text-white border-blue-600"
                              : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                          }`}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>

                  {paymentMode === "Udhaar" && (
                    <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2.5">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          Amount Paid Now (₹)
                        </label>
                        <input
                          type="number"
                          min="0"
                          max={totals.sellingTotal}
                          value={udhaarPaid}
                          onChange={(e) => setUdhaarPaid(e.target.value)}
                          placeholder={`0 to ${totals.sellingTotal}`}
                          className="w-full px-3 py-2 bg-white border border-amber-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                        />
                      </div>
                      {Number(udhaarPaid || 0) > 0 && (
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">
                            Pay ₹{Math.min(Number(udhaarPaid || 0), totals.sellingTotal)} Now Via
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            {["Cash", "UPI / Card"].map((via) => (
                              <button
                                type="button"
                                key={via}
                                onClick={() => setUdhaarPayVia(via)}
                                className={`py-1.5 px-2 rounded-xl text-xs font-semibold border transition ${
                                  udhaarPayVia === via
                                    ? "bg-amber-600 text-white border-amber-600"
                                    : "bg-white text-gray-700 border-amber-300 hover:bg-amber-100/60"
                                }`}
                              >
                                {via === "UPI / Card" ? "Razorpay (UPI/Card)" : "Cash"}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          Reminder Date
                        </label>
                        <input
                          type="date"
                          value={udhaarReminderDate}
                          onChange={(e) => setUdhaarReminderDate(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-amber-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">
                            Interest (%)
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.5"
                            value={udhaarInterestRate}
                            onChange={(e) => setUdhaarInterestRate(e.target.value)}
                            className="w-full px-3 py-2 bg-white border border-amber-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">
                            Period
                          </label>
                          <select
                            value={udhaarInterestType}
                            onChange={(e) => setUdhaarInterestType(e.target.value)}
                            className="w-full px-2 py-2 bg-white border border-amber-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
                          >
                            <option value="daily">Daily</option>
                            <option value="monthly">Monthly</option>
                            <option value="yearly">Yearly</option>
                          </select>
                        </div>
                      </div>
                      <div className="pt-1 border-t border-amber-200/80 text-xs space-y-1">
                        <div className="flex justify-between text-emerald-700 font-semibold">
                          <span>Paid Now:</span>
                          <span>₹{Math.min(Number(udhaarPaid || 0), totals.sellingTotal)}</span>
                        </div>
                        <div className="flex justify-between text-rose-700 font-bold">
                          <span>Rest / Balance Due (Udhaar):</span>
                          <span>₹{Math.max(totals.sellingTotal - Number(udhaarPaid || 0), 0)}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Discount (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.5"
                      value={discountPercent}
                      onChange={(e) => setDiscountPercent(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      GST / Tax (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.5"
                      value={taxPercent}
                      onChange={(e) => setTaxPercent(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="mt-4 p-3.5 rounded-xl bg-gray-50 border border-gray-200 space-y-1 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Items in Cart</span>
                    <span className="font-semibold">{totals.totalUnits}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>₹{totals.sellingTotal.toFixed(2)}</span>
                  </div>
                  {totals.discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Discount ({totals.discountPercent}%)</span>
                      <span>-₹{totals.discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  {totals.taxAmount > 0 && (
                    <div className="flex justify-between text-gray-700">
                      <span>GST ({totals.taxPercent}%)</span>
                      <span>+₹{totals.taxAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-extrabold text-base text-gray-900 pt-1 border-t border-gray-200">
                    <span>Amount to Pay</span>
                    <span>₹{totals.grandTotal.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={processing}
                  onClick={handleConfirmPayment}
                  className="mt-4 w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 text-white font-bold text-sm shadow-sm transition flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {processing
                      ? "Processing..."
                      : paymentMode === "UPI / Card"
                      ? `Pay ₹${totals.grandTotal.toFixed(2)} via Razorpay`
                      : paymentMode === "Udhaar" &&
                        Number(udhaarPaid || 0) > 0 &&
                        udhaarPayVia === "UPI / Card"
                      ? `Pay ₹${Math.min(Number(udhaarPaid || 0), totals.grandTotal)} via Razorpay & Save Udhaar`
                      : `Confirm ${paymentMode} & Deduct Stock`}
                  </span>
                </button>
              </>
            )}

            {/* STEP 3: INVOICE, PRINTER & BLUETOOTH */}
            {step === 3 && receipt && (
              <>
                <div className="printable-invoice">
                  <div className="flex items-center justify-between pb-3 border-b border-gray-200">
                    <div>
                      <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 no-print" />
                        <span>DukaanTrack Tax Invoice</span>
                      </h2>
                      <p className="text-xs text-gray-500 mt-0.5">{receipt.date}</p>
                    </div>
                    <span className="text-xs font-mono font-bold text-gray-700 bg-gray-100 px-2 py-1 rounded">
                      {receipt.id}
                    </span>
                  </div>

                  <div className="mt-3 p-3 rounded-xl bg-gray-50 border border-gray-200/80 text-xs text-gray-600 space-y-1">
                    <div className="flex justify-between">
                      <span>Customer:</span>
                      <strong className="text-gray-900">{receipt.customer}</strong>
                    </div>
                    {receipt.phone && (
                      <div className="flex justify-between">
                        <span>Mobile:</span>
                        <strong className="text-gray-900">{receipt.phone}</strong>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Payment Mode:</span>
                      <strong className="text-gray-900">{receipt.paymentMode}</strong>
                    </div>
                  </div>

                  <div className="mt-3 max-h-52 overflow-y-auto invoice-scroll">
                    <table className="w-full text-xs sm:text-sm border-collapse">
                      <thead>
                        <tr className="border-b border-gray-200 text-gray-500 text-left">
                          <th className="py-1.5 font-semibold">Item</th>
                          <th className="py-1.5 font-semibold text-center">Qty</th>
                          <th className="py-1.5 font-semibold text-right">Rate</th>
                          <th className="py-1.5 font-semibold text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {receipt.items.map((item) => {
                          const rate = Number(item.productSellingPrice) || 0;
                          return (
                            <tr key={item._id}>
                              <td className="py-2 pr-2 text-gray-800 font-medium">
                                {item.productname}
                              </td>
                              <td className="py-2 text-center text-gray-700">
                                {item.qty}
                              </td>
                              <td className="py-2 text-right text-gray-600">
                                ₹{rate}
                              </td>
                              <td className="py-2 text-right font-semibold text-gray-900">
                                ₹{rate * item.qty}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-3 pt-3 border-t border-gray-200 space-y-1">
                    <div className="flex justify-between text-xs text-gray-600">
                      <span>Total Items</span>
                      <span>{receipt.totalUnits}</span>
                    </div>
                    {receipt.savings > 0 && (
                      <div className="flex justify-between text-xs text-emerald-600 font-semibold">
                        <span>You Saved (MRP Discount)</span>
                        <span>₹{receipt.savings}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-extrabold text-base text-gray-900 pt-1">
                      <span>Grand Total</span>
                      <span>₹{receipt.sellingTotal}</span>
                    </div>
                    <div className="flex justify-between text-xs text-emerald-700 font-semibold">
                      <span>Amount Paid</span>
                      <span>₹{receipt.paidAmount ?? receipt.sellingTotal}</span>
                    </div>
                    {(receipt.remainingAmount ?? 0) > 0 && (
                      <div className="flex justify-between text-xs text-rose-600 font-bold">
                        <span>Balance / Rest Due (Udhaar)</span>
                        <span>₹{receipt.remainingAmount}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-4 space-y-2 no-print">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm flex items-center justify-center gap-2"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print Invoice</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleBluetoothPrint}
                    className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm flex items-center justify-center gap-2"
                  >
                    <Bluetooth className="w-4 h-4" />
                    <span>Connect &amp; Print Bluetooth</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate("/bluetoothprinter")}
                    className="w-full py-2 px-4 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs"
                  >
                    Open Bluetooth Printer Settings
                  </button>
                  <button
                    type="button"
                    onClick={startNewBill}
                    className="w-full py-2 px-4 rounded-xl border border-gray-300 text-gray-700 font-semibold text-sm hover:bg-gray-50"
                  >
                    Start New Customer Bill
                  </button>
                </div>
              </>
            )}
          </aside>
        </div>
      </div>

      {/* Past Bills / Invoice History Modal */}
      {showHistory && (
        <div
          className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in"
          onClick={() => setShowHistory(false)}
          role="dialog"
          aria-modal="true"
        >
          <article
            className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl p-5 sm:p-6 animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-200">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <History className="w-5 h-5 text-blue-600" />
                <span>Past Customer Bills</span>
              </h2>
              <button
                type="button"
                onClick={() => setShowHistory(false)}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 max-h-96 overflow-y-auto divide-y divide-gray-100">
              {billHistory.length === 0 ? (
                <p className="py-10 text-center text-sm text-gray-400">
                  No past bills recorded yet.
                </p>
              ) : (
                billHistory.map((b, idx) => (
                  <div
                    key={`${b.id}-${idx}`}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-sm font-bold text-gray-900">
                        {b.id} • {b.customer}
                      </p>
                      <p className="text-xs text-gray-500">
                        {b.date} • {b.paymentMode} • {b.totalUnits || b.items?.length || 0} items
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-extrabold text-emerald-700 text-sm">
                        ₹{b.sellingTotal}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setReceipt(b);
                          setStep(3);
                          setShowHistory(false);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                      >
                        View &amp; Print
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </article>
        </div>
      )}
    </div>
  );
};

export default Billing;
