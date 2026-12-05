import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Crown, PartyPopper, Sparkles, X } from "lucide-react";
import { useNotification } from "../Context/NotificationContext";
import { LOCAL_API_URL } from "../config";

const CELEBRATION_ITEMS = [
  { symbol: "🎉", left: "10%", delay: "0s" },
  { symbol: "✨", left: "24%", delay: "0.35s" },
  { symbol: "🎊", left: "40%", delay: "0.15s" },
  { symbol: "⭐", left: "58%", delay: "0.55s" },
  { symbol: "🎉", left: "74%", delay: "0.25s" },
  { symbol: "✨", left: "88%", delay: "0.45s" },
];

const UserProfile = () => {
  const { toast, confirmDialog } = useNotification();
  const [user, setUser] = useState({});
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({ name: "", mobileNum: "" });
  const [subscription, setSubscription] = useState(null);
  const [subModal, setSubModal] = useState(null); // "active" | "inactive" | null
  const Navigate = useNavigate();

  useEffect(() => {
    const dataFromLs = JSON.parse(localStorage.getItem("userToken"));
    if (dataFromLs) {
      setUser(dataFromLs);
      setFormData({
        name: dataFromLs.name || "",
        mobileNum: dataFromLs.mobileNum || ""
      });
    }
    const subData = JSON.parse(localStorage.getItem("paymentDetails") || "null");
    setSubscription(subData);

    if (dataFromLs?.token) {
      axios
        .get(`${LOCAL_API_URL}/api/subscription`, {
          headers: { Authorization: `Bearer ${dataFromLs.token}` },
        })
        .then((res) => {
          if (res.data?.planName) {
            localStorage.setItem("paymentDetails", JSON.stringify(res.data));
            setSubscription(res.data);
          }
        })
        .catch(() => {});
    }
  }, []);

  const handleSubscriptionClick = () => {
    const latestSub = JSON.parse(localStorage.getItem("paymentDetails") || "null");
    setSubscription(latestSub);
    if (latestSub && (latestSub.planName || latestSub.paymentId)) {
      setSubModal("active");
      toast.success(`Active ${latestSub.planName || "Premium"} subscription!`);
    } else {
      setSubModal("inactive");
    }
  };

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSave = () => {
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      toast.warning("Name must be at least 2 characters");
      return;
    }
    if (formData.mobileNum && !/^\d{10}$/.test(String(formData.mobileNum).trim())) {
      toast.warning("Mobile number must be 10 digits");
      return;
    }
    const existing = JSON.parse(localStorage.getItem("userToken") || "{}");
    const updatedUser = { ...existing, ...formData };
    setUser(updatedUser);
    localStorage.setItem("userToken", JSON.stringify(updatedUser));
    setEditMode(false);
    toast.success("Profile updated!");
  };
  const handleLogout = async () => {
    const ok = await confirmDialog({
      title: "Confirm Logout",
      message: "Are you sure you want to log out of your account?",
      confirmText: "Logout",
      cancelText: "Stay",
      variant: "warning",
    });
    if (ok) {
      localStorage.removeItem("userToken");
      localStorage.removeItem("storeDetails");
      toast.info("Logged out successfully");
      Navigate("/");
    } else {
      toast.info("You chose to stay");
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50 flex flex-col items-center p-4 sm:p-6">
      {/* Profile Card */}
      <section aria-label="User profile" className="bg-white shadow-sm border border-gray-200/80 rounded-2xl w-full max-w-md p-6 mt-4 sm:mt-8">
        <div className="flex flex-col items-center">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center text-3xl font-extrabold shadow-md ring-4 ring-blue-100">
            {(user.name || "U").charAt(0).toUpperCase()}
          </div>
          {!editMode ? (
            <>
              <h2 className="text-xl font-bold text-gray-900 mt-4">{user.name}</h2>
              <p className="text-sm text-gray-500">{user.mobileNum}</p>
              <div className="flex items-center gap-3 mt-5">
                <button
                  className="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition shadow-sm"
                  onClick={() => setEditMode(true)}
                >
                  Edit Profile
                </button>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 bg-rose-50 text-rose-600 border border-rose-200 text-sm font-semibold rounded-xl hover:bg-rose-100 transition"
                >
                  Logout
                </button>
              </div>
            </>
          ) : (
            <div className="mt-4 w-full">
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full border p-2 rounded mb-2"
                placeholder="Enter name"
              />
              <input
                type="text"
                name="mobileNum"
                value={formData.mobileNum}
                onChange={handleChange}
                className="w-full border p-2 rounded mb-2"
                placeholder="Enter mobile number"
              />
              <div className="flex gap-2">
                <button
                  className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
                  onClick={handleSave}
                >
                  Save
                </button>
                <button
                  className="flex-1 px-4 py-2 bg-green-400 text-white rounded-lg hover:bg-gray-500 transition"
                  onClick={() => setEditMode(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Subscription Section */}
      <section aria-label="Subscription status" className="bg-indigo-50 border border-indigo-100 shadow-md rounded-2xl w-full max-w-md p-6 mt-6 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-3 bg-white text-indigo-700 shadow-sm">
          <Crown className="w-4 h-4 text-amber-500" />
          <span>{subscription?.planName ? `Active: ${subscription.planName}` : "Subscription"}</span>
        </div>
        <h3 className="text-lg font-bold text-gray-900">Track Endless Items</h3>
        <p className="text-gray-600 text-sm mt-2">
          Upgrade to premium to track unlimited items, manage expiry dates, and access all features of DukaanTrack.
        </p>
        <button
          type="button"
          onClick={handleSubscriptionClick}
          className="mt-4 px-6 py-2.5 bg-indigo-600 text-white font-semibold rounded-xl shadow-sm hover:bg-indigo-700 transition"
        >
          {subscription?.planName ? "View My Subscription" : "Subscription"}
        </button>
      </section>

      {/* Animated Subscription Modal */}
      {subModal === "active" && (
        <div
          className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in"
          onClick={() => setSubModal(null)}
          role="dialog"
          aria-modal="true"
        >
          <article
            className="relative overflow-hidden w-full max-w-md bg-white rounded-3xl shadow-2xl border border-emerald-100 p-6 sm:p-8 text-center animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Floating celebration particles */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {CELEBRATION_ITEMS.map((c, idx) => (
                <span
                  key={idx}
                  className="absolute top-0 text-2xl animate-confetti"
                  style={{ left: c.left, animationDelay: c.delay }}
                >
                  {c.symbol}
                </span>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSubModal(null)}
              aria-label="Close"
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1 rounded-full"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative z-10 flex flex-col items-center">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4 animate-float-bounce shadow-sm">
                <PartyPopper className="w-9 h-9" />
              </div>

              <h2 className="text-2xl font-extrabold text-gray-900">
                🎉 Subscription Active!
              </h2>
              <p className="mt-2 text-sm text-gray-600 leading-relaxed">
                You have an active <span className="font-bold text-emerald-700">{subscription?.planName}</span> plan. Enjoy all DukaanTrack store features without limits!
              </p>

              <div className="mt-6 flex gap-3 w-full">
                <button
                  type="button"
                  onClick={() => {
                    setSubModal(null);
                    Navigate("/about");
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition"
                >
                  Enjoy Your Store
                </button>
                <button
                  type="button"
                  onClick={() => setSubModal(null)}
                  className="px-4 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-medium text-sm hover:bg-gray-50 transition"
                >
                  Close
                </button>
              </div>
            </div>
          </article>
        </div>
      )}

      {subModal === "inactive" && (
        <div
          className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in"
          onClick={() => setSubModal(null)}
          role="dialog"
          aria-modal="true"
        >
          <article
            className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-indigo-100 p-6 sm:p-8 text-center animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSubModal(null)}
              aria-label="Close"
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1 rounded-full"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-16 h-16 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center mx-auto mb-4 animate-float-bounce shadow-sm">
              <Sparkles className="w-8 h-8" />
            </div>

            <h2 className="text-2xl font-extrabold text-gray-900">
              No Active Subscription
            </h2>
            <p className="mt-2 text-sm text-gray-600 leading-relaxed">
              Select and activate a subscription plan to unlock unlimited inventory tracking, expiry alerts, and enjoy your store!
            </p>

            <div className="mt-6 flex flex-col sm:flex-row gap-3 w-full">
              <button
                type="button"
                onClick={() => {
                  setSubModal(null);
                  Navigate("/payment");
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-sm transition"
              >
                Select & Activate Plan
              </button>
              <button
                type="button"
                onClick={() => setSubModal(null)}
                className="px-4 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-medium text-sm hover:bg-gray-50 transition"
              >
                Later
              </button>
            </div>
          </article>
        </div>
      )}
    </div>
  );
};

export default UserProfile;
