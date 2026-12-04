

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNotification } from "../Context/NotificationContext";
import { LOCAL_API_URL } from "../config";
import { calculateUdhaarInterest } from "../utils/udhaarInterest";

const UdhaarList = ({ refreshTrigger = 0 }) => {
  const { toast, confirmDialog } = useNotification();
  const [partialInputs, setPartialInputs] = useState({});
  const [phoneInputs, setPhoneInputs] = useState({});
  const [sendingSmsId, setSendingSmsId] = useState(null);
  const [allData, setAllData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("asc"); // asc / desc
  const [importantIds, setImportantIds] = useState(() => {
    return JSON.parse(localStorage.getItem("importantUdhaars")) || [];
  });

  const data = JSON.parse(localStorage.getItem("userToken"));
  const userToken = data?.token;

  const FetchData = async () => {
    try {
      const response = await axios.get("https://supermarket-jn89.onrender.com/api/getkhatas", {
        headers: { Authorization: `Bearer ${userToken}` },
      });
      const meta = JSON.parse(localStorage.getItem("udhaarMeta") || "{}");
      const merged = (Array.isArray(response.data) ? response.data : []).map((item) => {
        const fallbackKey = `${String(item.customerName || "").trim().toLowerCase()}|${item.totalMoney}|${item.remainderDate}`;
        const localMeta = meta[item._id] || meta[fallbackKey] || {};
        return {
          ...localMeta,
          ...item,
          customerPhone: item.customerPhone || localMeta.customerPhone || "",
          interestRate: item.interestRate ?? localMeta.interestRate ?? 0,
          interestType: item.interestType || localMeta.interestType || "monthly",
          createdAt: item.createdAt || localMeta.createdAt,
        };
      });
      setAllData(merged);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    FetchData();
  }, [refreshTrigger]);

  const DeletePayment = async (item) => {
    const ok = await confirmDialog({
      title: "Delete Udhaar Record",
      message: `Are you sure you want to delete "${item.customerName}"'s Udhaar record?`,
      confirmText: "Delete",
      cancelText: "Cancel",
      variant: "danger",
    });
    if (!ok) return;

    try {
      await axios.delete(`https://supermarket-jn89.onrender.com/api/deletekhata/${item._id}`);
      toast.success(`Deleted Udhaar record for ${item.customerName}`);
      FetchData();
    } catch (error) {
      console.log(error);
      toast.error("Failed to delete Udhaar record");
    }
  };

  const handleClearPayment = async (i) => {
    try {
      const money = i.totalMoney;
      await axios.put(
        `https://supermarket-jn89.onrender.com/api/updatekhata/${i._id}`,
        { money },
        {
          headers: { "Content-Type": "application/json" },
        }
      );
      toast.success(`Payment cleared for ${i.customerName}`);
      const phone = (phoneInputs[i._id] ?? i.customerPhone ?? "").trim();
      if (/^\d{10}$/.test(phone) && userToken) {
        const smsText = `Hi ${i.customerName}, your DukaanTrack Udhaar of Rs.${i.totalMoney} is now CLEARED. Thank you!`;
        axios
          .post(
            `${LOCAL_API_URL}/api/send-udhaar-sms`,
            { to: phone, message: smsText },
            { headers: { Authorization: `Bearer ${userToken}` } }
          )
          .then(() => toast.info(`SMS sent to ${phone}`))
          .catch(() => {});
      }
      FetchData();
    } catch (error) {
      console.log(error);
      toast.error("Failed to clear payment");
    }
  };

  const handlePartialPayment = async (item) => {
    const raw = partialInputs[item._id];
    const amount = Number(raw);
    const remaining = Number(item.totalMoney) - Number(item.moneyGiven || 0);

    if (!amount || amount <= 0) {
      toast.warning("Enter a valid partial amount greater than 0");
      return;
    }
    if (amount > remaining) {
      toast.warning(`Partial amount cannot exceed remaining ₹${remaining}`);
      return;
    }

    try {
      await axios.put(
        `${LOCAL_API_URL}/api/updatekhata/${item._id}`,
        { partialAmount: amount },
        { headers: { "Content-Type": "application/json" } }
      );
      toast.success(`Recorded ₹${amount} payment for ${item.customerName}`);
      const phone = (phoneInputs[item._id] ?? item.customerPhone ?? "").trim();
      if (/^\d{10}$/.test(phone) && userToken) {
        const nextRemaining = Math.max(remaining - amount, 0);
        const smsText = `Hi ${item.customerName}, received Rs.${amount} at DukaanTrack. Remaining Udhaar balance: Rs.${nextRemaining}. Thank you!`;
        axios
          .post(
            `${LOCAL_API_URL}/api/send-udhaar-sms`,
            { to: phone, message: smsText },
            { headers: { Authorization: `Bearer ${userToken}` } }
          )
          .then(() => toast.info(`SMS sent to ${phone}`))
          .catch(() => {});
      }
      setPartialInputs((prev) => ({ ...prev, [item._id]: "" }));
      FetchData();
    } catch (error) {
      console.log(error);
      toast.error("Failed to record partial payment (ensure local backend is running)");
    }
  };

  const handleSendSms = async (item, interestInfo) => {
    const phone = (phoneInputs[item._id] ?? item.customerPhone ?? "").trim();
    if (!/^\d{10}$/.test(phone) && !/^\+\d{10,15}$/.test(phone)) {
      toast.warning("Enter a valid 10-digit customer mobile number");
      return;
    }

    const msg = `Hi ${item.customerName}, reminder from DukaanTrack: Your Udhaar balance is Rs.${interestInfo.remaining}${
      interestInfo.interestAmount > 0
        ? ` + Interest Rs.${interestInfo.interestAmount} = Total Rs.${interestInfo.totalWithInterest}`
        : ""
    }. Due date: ${item.remainderDate}. Thank you!`;

    setSendingSmsId(item._id);
    try {
      await axios.post(
        `${LOCAL_API_URL}/api/send-udhaar-sms`,
        { to: phone, message: msg },
        { headers: { Authorization: `Bearer ${userToken}` } }
      );
      toast.success(`SMS reminder sent to ${phone}!`);
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
          "Failed to send SMS (check local backend & Twilio Verified Caller IDs)"
      );
    } finally {
      setSendingSmsId(null);
    }
  };

  const handleSendWhatsApp = (item, interestInfo) => {
    const phone = (phoneInputs[item._id] ?? item.customerPhone ?? "").trim();
    if (!/^\d{10}$/.test(phone)) {
      toast.warning("Enter a 10-digit mobile number for WhatsApp");
      return;
    }
    const msg = `Hi ${item.customerName}, reminder from DukaanTrack: Your Udhaar balance is Rs.${interestInfo.remaining}${
      interestInfo.interestAmount > 0
        ? ` + Interest Rs.${interestInfo.interestAmount} = Total Rs.${interestInfo.totalWithInterest}`
        : ""
    }. Due date: ${item.remainderDate}.`;
    window.open(`https://wa.me/91${phone}?text=${encodeURIComponent(msg)}`, "_blank");
  };

  const toggleImportant = (id) => {
    let updated = [...importantIds];
    if (updated.includes(id)) {
      updated = updated.filter((x) => x !== id);
    } else {
      updated.push(id);
    }
    setImportantIds(updated);
    localStorage.setItem("importantUdhaars", JSON.stringify(updated));
  };

  const getDaysLeft = (date) => {
    const today = new Date();
    const reminderDate = new Date(date);
    const diffTime = reminderDate - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)); // days left
  };

  // 🔍 Filter by search term
  const filteredData = allData.filter(
    (x) =>
      x.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      x.items.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 💰 Sort by remaining money
  const sortedData = [...filteredData].sort((a, b) => {
    const remainingA = Number(a.totalMoney) - Number(a.moneyGiven);
    const remainingB = Number(b.totalMoney) - Number(b.moneyGiven);
    return sortOrder === "asc" ? remainingA - remainingB : remainingB - remainingA;
  });

  return (
    <div className="mt-4 sm:mt-8 mb-8 px-4 sm:px-8 max-w-7xl mx-auto">
      <h1 className="font-bold mb-5 text-center text-2xl">Your Khatass</h1>

      {/* 🔍 Search + Sort Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-6">
        <input
          type="text"
          placeholder="Search by name or items..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full sm:w-1/2 px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg shadow hover:bg-indigo-700 transition"
        >
          Sort by Money ({sortOrder === "asc" ? "Low → High" : "High → Low"})
        </button>
      </div>

      {sortedData.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sortedData.map((x, i) => {
            const remaining = Number(x.totalMoney) - Number(x.moneyGiven);
            const daysLeft = getDaysLeft(x.remainderDate);
            const isImportant = importantIds.includes(x._id);
            const interestInfo = calculateUdhaarInterest(x);

            return (
              <div
                key={i}
                className={`border rounded-lg shadow-lg p-4 sm:p-6 hover:shadow-2xl transition transform hover:-translate-y-2 relative ${
                  isImportant ? "border-4 border-yellow-400" : "bg-white"
                }`}
              >
                {/* ⭐ Mark Important */}
                {/* Header: Customer + Status + Star */}
                <div className="flex items-start justify-between gap-2 pb-2 border-b border-gray-100">
                  <div className="min-w-0">
                    <h1 className="text-lg sm:text-xl font-bold text-gray-900 truncate">
                      {x.customerName}
                    </h1>
                    <p className="text-xs sm:text-sm text-gray-600 truncate mt-0.5">
                      🛒 <span className="font-medium">{x.items}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {remaining <= 0 ? (
                      <span className="px-2.5 py-1 text-xs font-semibold text-emerald-700 bg-emerald-100 rounded-full whitespace-nowrap">
                        ✅ Cleared
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 text-xs font-semibold text-rose-700 bg-rose-100 rounded-full whitespace-nowrap">
                        ⏳ Pending
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleImportant(x._id)}
                      className="text-yellow-500 text-xl leading-none"
                      title="Mark Important"
                    >
                      {isImportant ? "⭐" : "☆"}
                    </button>
                  </div>
                </div>

                {/* Money details */}
                <div className="mt-3 space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">💰 Total</span>
                    <span className="font-bold text-gray-900">₹{x.totalMoney}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">✅ Paid</span>
                    <span className="font-bold text-emerald-600">₹{x.moneyGiven}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">🔻 Remaining</span>
                    <span className="font-bold text-rose-600">
                      ₹{remaining > 0 ? remaining : 0}
                    </span>
                  </div>
                  {Number(x.interestRate) > 0 && remaining > 0 && (
                    <>
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-500">
                          📈 Interest ({x.interestRate}% / {x.interestType || "monthly"})
                        </span>
                        <span className="font-semibold text-amber-700">
                          +₹{interestInfo.interestAmount}{" "}
                          {interestInfo.daysElapsed === 0 && (
                            <span className="text-gray-400 font-normal">
                              (₹{Math.round(remaining * (Number(x.interestRate) / 100))}/{x.interestType === "daily" ? "day" : x.interestType === "yearly" ? "yr" : "mo"})
                            </span>
                          )}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm pt-0.5 border-t border-dashed border-gray-200">
                        <span className="text-gray-700 font-semibold">Total Due</span>
                        <span className="font-extrabold text-rose-700">
                          ₹{interestInfo.totalWithInterest}
                        </span>
                      </div>
                    </>
                  )}
                  <div className="flex justify-between text-xs pt-1">
                    <span className="text-gray-500">📅 Reminder</span>
                    <span className="text-indigo-700 font-medium">{x.remainderDate}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">⏳ Days Left</span>
                    <span className="text-purple-700 font-medium">
                      {daysLeft >= 0 ? `${daysLeft} days` : "Expired"}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-4 pt-3 border-t border-gray-100 space-y-2">
                  {remaining > 0 && (
                    <div className="flex items-center gap-2">
                      <input
                        type="tel"
                        maxLength={10}
                        placeholder="10-digit Mobile"
                        value={phoneInputs[x._id] ?? x.customerPhone ?? ""}
                        onChange={(e) =>
                          setPhoneInputs((prev) => ({
                            ...prev,
                            [x._id]: e.target.value.replace(/\D/g, ""),
                          }))
                        }
                        className="flex-1 min-w-0 px-3 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <button
                        type="button"
                        disabled={sendingSmsId === x._id}
                        onClick={() => handleSendSms(x, interestInfo)}
                        className="px-2.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold whitespace-nowrap hover:bg-indigo-700 disabled:opacity-60 transition"
                      >
                        {sendingSmsId === x._id ? "Sending..." : "📲 SMS"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSendWhatsApp(x, interestInfo)}
                        className="px-2.5 py-1.5 rounded-lg bg-green-600 text-white text-xs font-semibold whitespace-nowrap hover:bg-green-700 transition"
                      >
                        💬 WA
                      </button>
                    </div>
                  )}

                  {remaining > 0 && (
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        max={remaining}
                        placeholder="₹ Part"
                        value={partialInputs[x._id] || ""}
                        onChange={(e) =>
                          setPartialInputs((prev) => ({
                            ...prev,
                            [x._id]: e.target.value,
                          }))
                        }
                        className="flex-1 min-w-0 px-3 py-1.5 text-xs sm:text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        type="button"
                        onClick={() => handlePartialPayment(x)}
                        className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs sm:text-sm font-semibold whitespace-nowrap hover:bg-blue-700 transition"
                      >
                        Pay Part
                      </button>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    {remaining > 0 && (
                      <button
                        type="button"
                        onClick={() => handleClearPayment(x)}
                        className="flex-1 px-3 py-2 rounded-lg bg-emerald-600 text-white text-xs sm:text-sm font-semibold whitespace-nowrap hover:bg-emerald-700 transition"
                      >
                        Clear Full
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => DeletePayment(x)}
                      className="flex-1 px-3 py-2 rounded-lg bg-rose-600 text-white text-xs sm:text-sm font-semibold whitespace-nowrap hover:bg-rose-700 transition"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-center text-gray-500 font-semibold text-xl">
          😕 No Udhaar records found
        </p>
      )}
    </div>
  );
};

export default UdhaarList;
