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
} from "lucide-react";
import { useNotification } from "../Context/NotificationContext";
import { getProductImage } from "../data/dailyGroceries100";
import noImage from "../assets/noImage.jpg";

const api = axios.create({
  baseURL: "https://mymern-e51y.onrender.com",
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

const PAYMENT_API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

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
  const [processing, setProcessing] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const authData = JSON.parse(localStorage.getItem("userToken") || "null");
  const userToken = authData?.token;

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
    return {
      sellingTotal,
      mrpTotal,
      savings: Math.max(mrpTotal - sellingTotal, 0),
      totalUnits,
    };
  }, [cart]);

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

      // 3. Record Udhaar if payment mode is Udhaar
      if (modeUsed === "Udhaar") {
        await api.post(
          "/api/addkhatas",
          {
            customerName: customerName.trim(),
            items: cart.map((i) => `${i.productname} x${i.qty}`).join(", "),
            totalMoney: totals.sellingTotal,
            moneyGiven: 0,
            remainderDate: new Date(Date.now() + 7 * 86400000)
              .toISOString()
              .slice(0, 10),
            paymentStatus: "pending",
          },
          { headers: { Authorization: `Bearer ${userToken}` } }
        );
      }

      setReceipt({
        id: `BILL-${Date.now().toString().slice(-6)}`,
        date: new Date().toLocaleString(),
        customer: customerName.trim() || "Walk-in Customer",
        phone: customerPhone.trim(),
        paymentMode: modeUsed,
        items: cart,
        ...totals,
      });

      toast.success(
        `Payment complete! Stock deducted for ${cart.length} product(s).`
      );
      setCart([]);
      setCustomerName("");
      setCustomerPhone("");
      setStep(3);
      await fetchInventory();
    } catch (err) {
      console.error("Billing error:", err);
      toast.error("Failed to complete billing. Please try again.");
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

    if (paymentMode === "UPI / Card") {
      if (!window.Razorpay) {
        toast.error("Razorpay checkout is not loaded");
        return;
      }
      setProcessing(true);
      try {
        const { data } = await axios.post(`${PAYMENT_API_BASE}/api/create-order`, {
          amount: totals.sellingTotal,
        });
        const options = {
          key: import.meta.env.VITE_RAZORPAY_KEY_ID,
          amount: data.amount,
          currency: data.currency,
          name: "DukaanTrack Mart",
          description: `Customer Bill (${totals.totalUnits} items)`,
          order_id: data.id,
          handler: async () => {
            await finalizeSale("UPI / Card");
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

  return (
    <div className="bg-gray-50/70 min-h-screen">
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
            <span className="self-start sm:self-auto text-xs font-semibold px-3 py-1.5 rounded-full bg-white border border-gray-200 text-gray-600">
              {products.length} store items loaded
            </span>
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
            className="lg:col-span-5 xl:col-span-4 bg-white rounded-2xl border border-gray-200 shadow-sm p-4 sm:p-5 lg:sticky lg:top-20"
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
                </div>

                <div className="mt-5 p-3.5 rounded-xl bg-gray-50 border border-gray-200 space-y-1 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Items in Cart</span>
                    <span className="font-semibold">{totals.totalUnits}</span>
                  </div>
                  <div className="flex justify-between font-extrabold text-base text-gray-900">
                    <span>Amount to Pay</span>
                    <span>₹{totals.sellingTotal}</span>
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
                      ? `Pay ₹${totals.sellingTotal} via Razorpay`
                      : `Confirm ${paymentMode} & Deduct Stock`}
                  </span>
                </button>
              </>
            )}

            {/* STEP 3: PRINTER & BLUETOOTH */}
            {step === 3 && receipt && (
              <>
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <h2 className="text-lg font-bold text-emerald-700 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>3. Print &amp; Bluetooth</span>
                  </h2>
                  <span className="text-xs font-mono text-gray-500">
                    {receipt.id}
                  </span>
                </div>

                <div className="mt-3 text-xs text-gray-600 flex justify-between">
                  <span>
                    Customer: <strong>{receipt.customer}</strong>
                  </span>
                  <span>
                    Mode: <strong>{receipt.paymentMode}</strong>
                  </span>
                </div>

                <div className="mt-3 max-h-52 overflow-y-auto divide-y divide-gray-100 text-sm">
                  {receipt.items.map((item) => (
                    <div key={item._id} className="py-2 flex justify-between">
                      <span className="text-gray-800 truncate pr-2">
                        {item.productname} × {item.qty}
                      </span>
                      <span className="font-semibold">
                        ₹{(Number(item.productSellingPrice) || 0) * item.qty}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-3 pt-3 border-t border-gray-200 flex justify-between font-extrabold text-base text-gray-900">
                  <span>Paid Total</span>
                  <span>₹{receipt.sellingTotal}</span>
                </div>

                <div className="mt-4 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm flex items-center justify-center gap-2"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print Receipt</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate("/bluetoothprinter")}
                    className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm flex items-center justify-center gap-2"
                  >
                    <Bluetooth className="w-4 h-4" />
                    <span>Print via Bluetooth Printer</span>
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
    </div>
  );
};

export default Billing;
