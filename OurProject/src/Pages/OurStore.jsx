
import React, { useEffect, useState } from "react";
import api from "../api";
import ExpiredProducts from "../Components/ExpiredProducts";
import { getProductImage } from "../data/dailyGroceries100";
import noImage from "../assets/noImage.jpg";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const COLORS = ["#1E90FF", "#32CD32"]; // Blue for Spent, Green for Expected

const OurStore = () => {
  const [MoreData, setMoreData] = useState([]);
  const [totalSpent, setTotalSpent] = useState(0);
  const [totalExpected, setTotalExpected] = useState(0);

  const data = JSON.parse(localStorage.getItem("userToken"));
  const userToken = data?.token;

  const FetchingData = async () => {
    try {
      const response = await api.get("/api/getAll");

      const today = new Date();

      // ✅ Filter only non-expired products
      const nonExpired = response.data.filter((item) => {
        const expiryDate = new Date(item.ProductExpiry);
        return expiryDate > today;
      });

      setMoreData(nonExpired);

      // ✅ Calculate totals
      let spent = 0;
      let expected = 0;

      nonExpired.forEach((item) => {
        const qty = Number(item.productQuantity) || 0;
        const actualPrice = Number(item.productActualPrice) || 0;
        const sellingPrice = Number(item.productSellingPrice) || 0;

        spent += actualPrice * qty;
        expected += sellingPrice * qty;
      });

      setTotalSpent(spent);
      setTotalExpected(expected);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    FetchingData();
  }, []);

  // Chart data
  const chartData = [
    { name: "Spent", value: totalSpent },
    { name: "Expected", value: totalExpected },
  ];

  return (
    <section aria-label="Store summary" className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-8">
      <h1 className="text-2xl font-bold mb-6">📦 Our Store Summary</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-blue-50 border border-blue-200 p-5 rounded-2xl shadow-sm">
          <h2 className="text-sm font-semibold text-blue-700 uppercase tracking-wide">
            💰 Total Money Spent
          </h2>
          <p className="text-2xl font-extrabold text-blue-900 mt-1">
            ₹{totalSpent.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 p-5 rounded-2xl shadow-sm">
          <h2 className="text-sm font-semibold text-emerald-700 uppercase tracking-wide">
            📈 Expected Revenue
          </h2>
          <p className="text-2xl font-extrabold text-emerald-900 mt-1">
            ₹{totalExpected.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
        <div
          className={`p-5 rounded-2xl shadow-sm border ${
            totalExpected - totalSpent >= 0
              ? "bg-indigo-50 border-indigo-200"
              : "bg-rose-50 border-rose-200"
          }`}
        >
          <h2
            className={`text-sm font-semibold uppercase tracking-wide ${
              totalExpected - totalSpent >= 0 ? "text-indigo-700" : "text-rose-700"
            }`}
          >
            {totalExpected - totalSpent >= 0 ? "✨ Projected Profit" : "⚠️ Projected Loss"}
          </h2>
          <p
            className={`text-2xl font-extrabold mt-1 ${
              totalExpected - totalSpent >= 0 ? "text-indigo-900" : "text-rose-900"
            }`}
          >
            ₹{Math.abs(totalExpected - totalSpent).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
        {/* Bar Chart */}
        <div className="bg-white shadow rounded-xl p-4">
          <h3 className="text-lg font-semibold mb-4 text-center">📊 Spent vs Expected (Bar)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#1E90FF">
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="bg-white shadow rounded-xl p-4">
          <h3 className="text-lg font-semibold mb-4 text-center">🥧 Distribution (Pie)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
      <ExpiredProducts></ExpiredProducts>

      {/* Products */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {MoreData.length > 0 ? (
          MoreData.map((item) => (
            <article
              key={item._id}
              className="bg-white shadow rounded-xl p-4 flex flex-col items-center text-center"
            >
              <img
                src={getProductImage(item.productname, item.productCategory, item.base64) || noImage}
                alt={item.productname}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = noImage;
                }}
                className="w-32 h-32 object-cover rounded-lg mb-4 bg-gray-100"
              />
              <h3 className="text-lg font-bold">{item.productname}</h3>
              <p className="text-gray-500">Qty: {item.productQuantity}</p>
              <p className="text-sm text-blue-700 font-bold">
                Spent Amount: ₹
                {item.productActualPrice * item.productQuantity}
              </p>
              <p className="text-sm text-green-500 font-bold">
                Generating Revenue: ₹
                {item.productSellingPrice * item.productQuantity}
              </p>
            </article>
          ))
        ) : (
          <p className="col-span-3 text-center text-gray-500">
            No non-expiring products available.
          </p>
        )}
      </div>
    </section>
  );
};

export default OurStore;
