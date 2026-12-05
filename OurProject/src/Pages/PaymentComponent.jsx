
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Bluetooth, CheckCircle2, Printer } from "lucide-react";
import { useNotification } from "../Context/NotificationContext";
import { printViaBluetooth } from "../utils/bluetoothPrint";
import { LOCAL_API_URL } from "../config";

const PaymentComponent = () => {
    const { toast } = useNotification();
    const [subscribed, setSubscribed] = useState(() =>
        JSON.parse(localStorage.getItem("paymentDetails") || "null")
    );

    const handlePayment = async (planName, amountInRupees) => {
        try {
            // Convert rupees to paise
            const amountInPaise = amountInRupees;

            // 1️⃣ Create order from backend
            const apiBase = import.meta.env.VITE_API_URL || "https://supermarket-jn89.onrender.com";
            const { data } = await axios.post(`${apiBase}/api/create-order`, {
                amount: amountInPaise
            });

            // 2️⃣ Open Razorpay payment window
            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID,
                amount: data.amount,
                currency: data.currency,
                name: "DukaanTrack Premium",
                description: `Subscription Plan: ${planName}`,
                order_id: data.id,
                handler: function (response) {
                    const details = {
                        invoiceId: `INV-${Date.now().toString().slice(-6)}`,
                        paymentId: response.razorpay_payment_id,
                        planName,
                        amount: amountInRupees,
                        date: new Date().toLocaleString(),
                    };
                    localStorage.setItem("paymentDetails", JSON.stringify(details));
                    setSubscribed(details);
                    if (userProfile?.token) {
                        axios
                            .put(`${LOCAL_API_URL}/api/subscription`, details, {
                                headers: { Authorization: `Bearer ${userProfile.token}` },
                            })
                            .catch(() => {});
                    }
                    toast.success(`Payment successful for ${planName}!`);
                },
                prefill: {
                    name: "John Doe",
                    email: "johndoe@example.com",
                    contact: "9999999999"
                },
                theme: { color: "#4F46E5" }
            };

            const rzp = new window.Razorpay(options);
            rzp.open();
        } catch (error) {
            console.error(error);
            toast.error("Unable to start Razorpay payment");
        }
    };

    const userProfile = JSON.parse(localStorage.getItem("userToken") || "null");

    useEffect(() => {
        if (!userProfile?.token) return;
        axios
            .get(`${LOCAL_API_URL}/api/subscription`, {
                headers: { Authorization: `Bearer ${userProfile.token}` },
            })
            .then((res) => {
                if (res.data?.planName) {
                    localStorage.setItem("paymentDetails", JSON.stringify(res.data));
                    setSubscribed(res.data);
                }
            })
            .catch(() => {});
    }, []);

    const handleBluetoothInvoice = async () => {
        if (!subscribed) return;
        try {
            await printViaBluetooth({
                title: "DukaanTrack Subscription",
                invoiceId: subscribed.invoiceId || "SUB-INV",
                date: subscribed.date || new Date().toLocaleString(),
                customer: userProfile?.name || "Store Owner",
                paymentMode: "Razorpay",
                items: [
                    {
                        name: `${subscribed.planName} Plan`,
                        qty: 1,
                        price: subscribed.amount || 0,
                    },
                ],
                total: subscribed.amount || 0,
            });
            toast.success("Subscription invoice sent to Bluetooth printer!");
        } catch (err) {
            if (err?.name === "NotFoundError") {
                toast.info("Bluetooth printer selection cancelled");
            } else {
                toast.error(err?.message || "Failed to connect to Bluetooth printer");
            }
        }
    };
    
    return (
        <div className="bg-gray-50 min-h-[calc(100vh-4rem)] p-6">
            {/* Header */}
            <div className="text-center mb-10">
                <h1 className="text-4xl font-bold text-indigo-600">DukaanTrack Premium</h1>
                <p className="text-gray-600 mt-2">Unlock full power of your shop management with our premium plans</p>
            </div>

            {/* Features */}
            <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto mb-10">
                {[
                    { title: "Unlimited Inventory", desc: "Manage unlimited products and stock without restrictions" },
                    { title: "Low Stock Alerts", desc: "Get instant notifications before items run out" },
                    { title: "Discount & Offers", desc: "Easily create offers and attract more customers" },
                    { title: "Multi-Device Sync", desc: "Access your store data anywhere, anytime" },
                    { title: "Advanced Reports", desc: "Track sales & profits with detailed analytics" },
                    { title: "Priority Support", desc: "Get dedicated 24/7 premium customer support" }
                ].map((f, i) => (
                    <div key={i} className="bg-white shadow-md rounded-xl p-6 hover:shadow-lg transition">
                        <h3 className="text-lg font-semibold text-indigo-600">{f.title}</h3>
                        <p className="text-gray-600 mt-2">{f.desc}</p>
                    </div>
                ))}
            </div>

            {/* Subscription Plans */}

            {!subscribed?<div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
                {[
                    { name: "Monthly", price: 19 },
                    { name: "3 Months", price: 49 },
                    { name: "Yearly", price: 179 }
                ].map((plan, i) => (
                    <div key={i} className="bg-white border border-gray-200 rounded-xl shadow-md text-center p-8 hover:shadow-xl transition">
                        <h2 className="text-2xl font-bold text-indigo-600">{plan.name}</h2>
                        <p className="text-3xl font-extrabold mt-4">₹{plan.price}</p>
                        <p className="text-gray-500 mb-6">Access all premium features</p>
                        <button
                            onClick={() => handlePayment(plan.name, plan.price)}
                            className="bg-green-400 text-black px-6 py-3 rounded-lg hover:bg-indigo-700 transition"
                        >
                            Subscribe Now
                        </button>
                    </div>
                ))}
            </div> : (
                <article className="printable-invoice max-w-md mx-auto bg-white rounded-2xl border border-emerald-200 shadow-lg p-6">
                    <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                        <h2 className="text-lg font-bold text-emerald-700 flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5 no-print" />
                            <span>Subscription Invoice</span>
                        </h2>
                        <span className="text-xs font-mono text-gray-500">
                            {subscribed.invoiceId || "ACTIVE"}
                        </span>
                    </div>

                    <div className="mt-4 space-y-2 text-sm text-gray-700">
                        <div className="flex justify-between">
                            <span className="text-gray-500">Subscriber</span>
                            <span className="font-semibold">{userProfile?.name || "Store Owner"}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">Plan</span>
                            <span className="font-semibold text-indigo-700">{subscribed.planName}</span>
                        </div>
                        {subscribed.amount && (
                            <div className="flex justify-between">
                                <span className="text-gray-500">Amount Paid</span>
                                <span className="font-bold text-gray-900">₹{subscribed.amount}</span>
                            </div>
                        )}
                        {subscribed.date && (
                            <div className="flex justify-between">
                                <span className="text-gray-500">Date</span>
                                <span>{subscribed.date}</span>
                            </div>
                        )}
                    </div>

                    <div className="mt-6 flex flex-col sm:flex-row gap-3 no-print">
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm flex items-center justify-center gap-2"
                        >
                            <Printer className="w-4 h-4" />
                            <span>Print Invoice</span>
                        </button>
                        <button
                            type="button"
                            onClick={handleBluetoothInvoice}
                            className="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm flex items-center justify-center gap-2"
                        >
                            <Bluetooth className="w-4 h-4" />
                            <span>Bluetooth Print</span>
                        </button>
                    </div>
                </article>
            )}
            
        </div>
    );
};

export default PaymentComponent;
