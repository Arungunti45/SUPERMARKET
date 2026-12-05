
// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import { useNavigate } from "react-router-dom";
// import Hero from "../Components/Hero";

// const About = () => {
//   const Navigate = useNavigate();
//   const [allProducts, setAllProducts] = useState([]);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [category, setCategory] = useState("All");
//   const [loading, setLoading] = useState(true); // 🔹 Loading state

//   const data = JSON.parse(localStorage.getItem("userToken"));
//   const userToken = data?.token;

//   useEffect(() => {
//     fetchProducts();
//   }, []);

//   const fetchProducts = async () => {
//     setLoading(true); // start loading
//     try {
//       const { data } = await axios.get(
//         "https://supermarket-jn89.onrender.com/api/getAll",
//         { headers: { Authorization: `Bearer ${userToken}` } }
//       );

//       const today = new Date();
//       const updated = (Array.isArray(data) ? data : []).map((item) => ({
//         ...item,
//         isExpired: new Date(item.ProductExpiry) < today,
//       }));

//       setAllProducts(updated);
//     } catch (err) {
//       console.error("Error fetching products:", err);
//     } finally {
//       setLoading(false); // stop loading
//     }
//   };

//   const handleIncrease = (item, e) => {
//     e.stopPropagation();
//     if (item.isExpired) return;

//     setAllProducts((prev) =>
//       prev.map((p) =>
//         p._id === item._id
//           ? {
//               ...p,
//               productQuantity: p.productQuantity + 1,
//               inpValue: (p.inpValue || 0) + 1,
//             }
//           : p
//       )
//     );

//     axios
//       .put(
//         `https://supermarket-jn89.onrender.com/api/update/${item._id}`,
//         {
//           counter: 1,
//           quantity: item.productQuantity + 1,
//           inpValue: (item.inpValue || 0) + 1,
//         },
//         { headers: { "Content-Type": "application/json" } }
//       )
//       .catch(() => fetchProducts());
//   };

//   const handleDecrease = (item, e) => {
//     e.stopPropagation();
//     if (item.productQuantity <= 0 || item.isExpired) return;

//     setAllProducts((prev) =>
//       prev.map((p) =>
//         p._id === item._id
//           ? { ...p, productQuantity: p.productQuantity - 1 }
//           : p
//       )
//     );

//     axios
//       .put(
//         `https://supermarket-jn89.onrender.com/api/updateDec/${item._id}`,
//         { counter: -1 },
//         { headers: { "Content-Type": "application/json" } }
//       )
//       .then(() => {
//         axios.post(
//           "https://supermarket-jn89.onrender.com/api/printdetails",
//           {
//             pName: item.productname,
//             selling: item.productSellingPrice,
//             quantity: 1,
//           },
//           { headers: { Authorization: `Bearer ${userToken}` } }
//         );
//       })
//       .catch(() => fetchProducts());
//   };

//   const handleDelete = async (item, e) => {
//     e.stopPropagation();
//     if (!confirm("Are you sure you want to delete this product?")) return;

//     setAllProducts((prev) => prev.filter((p) => p._id !== item._id));

//     try {
//       await axios.delete(
//         `https://supermarket-jn89.onrender.com/api/delete/${item._id}`
//       );
//     } catch {
//       fetchProducts();
//     }
//   };

//   const handleDetails = (item, e) => {
//     e.stopPropagation();
//     if (!item.isExpired) Navigate(`/MoreDetails/${item._id}`);
//   };

//   const filteredProducts = allProducts.filter(
//     (p) =>
//       (category === "All" || p.productCategory === category) &&
//       p.productname.toLowerCase().includes(searchTerm.toLowerCase())
//   );

//   return (
//     <div>
//       <Hero />

//       <section aria-label="Store inventory" className="p-4 mt-5">
//         {/* Search + Category */}
//         <div className="mb-10 flex flex-col md:flex-row gap-4 md:gap-6 w-full">
//           <select
//             onChange={(e) => setCategory(e.target.value)}
//             className="w-full md:w-1/3 px-4 py-2 border border-gray-300 rounded-lg"
//           >
//             <option value="All">All</option>
//             <option>Biscuits</option>
//             <option>Stationery</option>
//             <option>Cosmetics</option>
//             <option>Snacks & Chips</option>
//             <option>Chocolates</option>
//             <option>Bathroom Essentials</option>
//             <option>Edible Oils</option>
//             <option>Others</option>
//           </select>

//           <input
//             type="text"
//             placeholder="🔍 Search products..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             className="w-full md:w-2/3 px-4 py-2 border border-gray-300 rounded-lg shadow-sm"
//           />
//         </div>

//         <h1 className="text-2xl font-bold text-center mb-6">
//           Available Products
//         </h1>

//         {/* Product Grid */}
//         {loading ? (
//           <p className="text-center text-lg font-medium">Loading products...</p>
//         ) : filteredProducts.length === 0 ? (
//           <p className="text-center text-lg font-medium">No products found</p>
//         ) : (
//           <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 mb-8">
//             {filteredProducts.map((item) => {
//               const initialQuantity = Number(item?.inpValue) || 0;
//               const currentQuantity = Number(item?.productQuantity) || 0;
//               const sellingPrice = Number(item?.productSellingPrice) || 0;
//               const actualPrice = Number(item?.productActualPrice) || 0;

//               const itemsSold = Math.max(initialQuantity - currentQuantity, 0);
//               const currentSales = itemsSold * sellingPrice;
//               const totalAmountSpent = initialQuantity * actualPrice;

//               return (
//                 <div
//                   key={item._id}
//                   onClick={(e) => handleDetails(item, e)}
//                   className={`relative flex flex-col bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow ${
//                     item.isExpired
//                       ? "opacity-50 bg-gray-100 cursor-not-allowed"
//                       : ""
//                   }`}
//                 >
//                   {/* Delete Button */}
//                   <button
//                     onClick={(e) => handleDelete(item, e)}
//                     className="absolute top-2 right-2 bg-red-600 text-white w-7 h-7 flex items-center justify-center rounded-full hover:bg-red-700"
//                   >
//                     ✕
//                   </button>

//                   {/* Product Image */}
//                   <img
//                     src={
//                       item.base64 ||
//                       "https://via.placeholder.com/150?text=No+Image"
//                     }
//                     alt={item.productname}
//                     className="h-32 sm:h-40 md:h-48 w-full object-cover"
//                   />

//                   {/* Product Info */}
//                   <div className="p-2 sm:p-3 md:p-4">
//                     <h2
//                       className={`font-semibold ${
//                         item.isExpired ? "text-gray-500" : "text-black"
//                       }`}
//                     >
//                       {item.productname}
//                     </h2>
//                     <p className="text-xs text-gray-600">
//                       {item.productCategory}
//                     </p>

//                     {/* Price */}
//                     <div className="mt-2 flex justify-between text-xs">
//                       <span className="text-green-600 font-bold">
//                         Selling: ₹{item.productSellingPrice}
//                       </span>
//                       <span className="text-red-500 font-bold">
//                         MRP: ₹{item.productActualPrice}
//                       </span>
//                     </div>

//                     {/* Sales Info */}
//                     <div className="mt-2 space-y-2">
//                       <p className="text-gray-600 text-sm sm:text-base md:text-lg">
//                         Spent:{" "}
//                         <span className="font-bold text-black text-base sm:text-lg md:text-2xl">
//                           ₹{totalAmountSpent}
//                         </span>
//                       </p>
//                       <p className="text-gray-600 text-sm sm:text-base md:text-lg">
//                         Sales:{" "}
//                         <span className="font-bold text-green-600 text-base sm:text-lg md:text-2xl">
//                           ₹{currentSales}
//                         </span>
//                       </p>
//                       <p className="text-gray-600 text-sm sm:text-base md:text-lg">
//                         Sold:{" "}
//                         <span className="font-bold text-blue-600 text-base sm:text-lg md:text-2xl">
//                           {itemsSold}
//                         </span>
//                       </p>
//                     </div>

//                     {/* Quantity Controls */}
//                     <div className="flex w-full gap-2 mt-3">
//                       <button
//                         onClick={(e) => handleDecrease(item, e)}
//                         disabled={item.isExpired}
//                         className={`flex-1 py-2 rounded text-sm sm:text-base ${
//                           item.isExpired
//                             ? "bg-gray-400 cursor-not-allowed"
//                             : "bg-blue-600 text-white"
//                         }`}
//                       >
//                         -
//                       </button>

//                       <span className="flex-1 flex items-center justify-center font-bold text-lg sm:text-2xl bg-gray-100 rounded">
//                         {item.productQuantity}
//                       </span>

//                       <button
//                         onClick={(e) => handleIncrease(item, e)}
//                         disabled={item.isExpired}
//                         className={`flex-1 py-2 rounded text-sm sm:text-base ${
//                           item.isExpired
//                             ? "bg-gray-400 cursor-not-allowed"
//                             : "bg-green-600 text-white"
//                         }`}
//                       >
//                         +
//                       </button>
//                     </div>
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default About;
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Hero from "../Components/Hero";
import { useNotification } from "../Context/NotificationContext";
import noImage from "../assets/noImage.jpg";
import { DAILY_GROCERIES_100, getProductImage } from "../data/dailyGroceries100";
import api from "../api";

const About = () => {
  const Navigate = useNavigate();
  const { toast, confirmDialog } = useNotification();
  const [allProducts, setAllProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [editingProduct, setEditingProduct] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const data = JSON.parse(localStorage.getItem("userToken"));
  const userToken = data?.token;

  /* ================= PRE-WARM SERVER ================= */
  useEffect(() => {
    api.get("/").catch(() => {}); // wake Render
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/api/getAll", {
        headers: { Authorization: `Bearer ${userToken}` },
      });

      const today = new Date();
      const updated = (Array.isArray(data) ? data : []).map((item) => ({
        ...item,
        isExpired: new Date(item.ProductExpiry) < today,
      }));

      setAllProducts(updated);

      const hasVegetables = updated.some((p) => p.productCategory === "Vegetables");
      if (updated.length > 0 && !hasVegetables && userToken && !localStorage.getItem("vegSeeded_v1")) {
        localStorage.setItem("vegSeeded_v1", "true");
        const vegItems = DAILY_GROCERIES_100.filter((p) => p.productCategory === "Vegetables");
        await Promise.all(
          vegItems.map((item) =>
            api.post("/api/addproducts", item, {
              headers: { Authorization: `Bearer ${userToken}` },
            })
          )
        );
        toast.success(`Added ${vegItems.length} daily vegetables to your store!`);
        const refreshed = await api.get("/api/getAll", {
          headers: { Authorization: `Bearer ${userToken}` },
        });
        setAllProducts(
          (Array.isArray(refreshed.data) ? refreshed.data : []).map((item) => ({
            ...item,
            isExpired: new Date(item.ProductExpiry) < today,
          }))
        );
      }
    } catch (err) {
      console.error("Error fetching products:", err);
    } finally {
      setLoading(false);
    }
  };

  /* ================= OPTIMISTIC UPDATE (FAST UI) ================= */
  const handleIncrease = (item, e) => {
    e.stopPropagation();
    if (item.isExpired) return;

    setAllProducts((prev) =>
      prev.map((p) =>
        p._id === item._id
          ? {
              ...p,
              productQuantity: p.productQuantity + 1,
              inpValue: (p.inpValue || 0) + 1,
            }
          : p
      )
    );

    // fire-and-forget
    toast.success(`Added 1 "${item.productname}" (Qty: ${item.productQuantity + 1})`);
    api.put(`/api/update/${item._id}`, {
      counter: 1,
      quantity: item.productQuantity + 1,
      inpValue: (item.inpValue || 0) + 1,
    }).catch(() => {
      toast.error("Failed to update quantity");
      fetchProducts();
    });
  };

  const handleDecrease = (item, e) => {
    e.stopPropagation();
    if (item.productQuantity <= 0 || item.isExpired) return;

    setAllProducts((prev) =>
      prev.map((p) =>
        p._id === item._id
          ? { ...p, productQuantity: p.productQuantity - 1 }
          : p
      )
    );

    // update quantity
    toast.info(`Removed 1 "${item.productname}" (Qty: ${item.productQuantity - 1})`);
    api
      .put(`/api/updateDec/${item._id}`, { counter: -1 })
      .then(() => {
        // non-blocking print call
        api.post(
          "/api/printdetails",
          {
            pName: item.productname,
            selling: item.productSellingPrice,
            quantity: 1,
          },
          { headers: { Authorization: `Bearer ${userToken}` } }
        );
      })
      .catch(() => {
        toast.error("Failed to update quantity");
        fetchProducts();
      });
  };

  const handleDelete = async (item, e) => {
    e.stopPropagation();
    const ok = await confirmDialog({
      title: "Delete Product",
      message: `Are you sure you want to delete "${item.productname}" from your store?`,
      confirmText: "Delete",
      cancelText: "Cancel",
      variant: "danger",
    });
    if (!ok) return;

    setAllProducts((prev) => prev.filter((p) => p._id !== item._id));

    try {
      await api.delete(`/api/delete/${item._id}`);
      toast.success(`"${item.productname}" deleted successfully`);
    } catch {
      toast.error("Failed to delete product");
      fetchProducts();
    }
  };

  const handleDetails = (item, e) => {
    e.stopPropagation();
    if (!item.isExpired) Navigate(`/MoreDetails/${item._id}`);
  };

  const openEditModal = (item, e) => {
    e.stopPropagation();
    setEditingProduct({
      _id: item._id,
      productname: item.productname || "",
      productCategory: item.productCategory || "Others",
      productQuantity: item.productQuantity ?? 0,
      productActualPrice: item.productActualPrice ?? 0,
      productSellingPrice: item.productSellingPrice ?? 0,
      ProductExpiry: item.ProductExpiry ? String(item.ProductExpiry).slice(0, 10) : "",
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingProduct) return;
    setSavingEdit(true);
    try {
      const { _id, ...payload } = editingProduct;
      const res = await api.put(`/api/updateProduct/${_id}`, payload);
      setAllProducts((prev) =>
        prev.map((p) => (p._id === _id ? { ...p, ...res.data } : p))
      );
      toast.success(`Updated "${editingProduct.productname}"`);
      setEditingProduct(null);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update product");
    } finally {
      setSavingEdit(false);
    }
  };

  const exportInventoryCsv = () => {
    const headers = [
      "Name",
      "Category",
      "Quantity",
      "MRP/Actual Price",
      "Selling Price",
      "Expiry",
    ];
    const rows = filteredProducts.map((p) => [
      `"${String(p.productname || "").replace(/"/g, '""')}"`,
      `"${String(p.productCategory || "").replace(/"/g, '""')}"`,
      Number(p.productQuantity) || 0,
      Number(p.productActualPrice) || 0,
      Number(p.productSellingPrice) || 0,
      `"${String(p.ProductExpiry || "").slice(0, 10)}"`,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `inventory-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Inventory exported to CSV");
  };

  const filteredProducts = allProducts.filter(
    (p) =>
      (category === "All" || p.productCategory === category) &&
      p.productname.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-gray-50/70 min-h-[calc(100vh-4rem)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-8">
        <Hero onProductAdded={fetchProducts} />

        <section aria-label="Store inventory" className="mt-6">
          {/* Search + Category */}
          <div className="mb-8 flex flex-col md:flex-row gap-3 md:gap-4 w-full bg-white p-3 sm:p-4 rounded-2xl border border-gray-200/80 shadow-sm">
            <select
              onChange={(e) => setCategory(e.target.value)}
              className="w-full md:w-1/3 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
            <option value="All">All</option>
            <option>Vegetables</option>
            <option>Biscuits</option>
            <option>Stationery</option>
            <option>Cosmetics</option>
            <option>Snacks & Chips</option>
            <option>Chocolates</option>
            <option>Bathroom Essentials</option>
            <option>Edible Oils</option>
            <option>Others</option>
          </select>

            <input
              type="text"
              placeholder="🔍 Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full md:w-2/3 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
              Available Products
            </h1>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={exportInventoryCsv}
                className="text-xs sm:text-sm font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-full border border-indigo-200 transition"
              >
                ⬇ Export CSV
              </button>
              <span className="text-xs sm:text-sm font-medium text-gray-500 bg-white px-3 py-1 rounded-full border border-gray-200">
                {filteredProducts.length} {filteredProducts.length === 1 ? "item" : "items"}
              </span>
            </div>
          </div>

        {loading ? (
          <p className="text-center text-lg font-medium">Loading products...</p>
        ) : filteredProducts.length === 0 ? (
          <p className="text-center text-lg font-medium">No products found</p>
        ) : (
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 mb-8">
            {filteredProducts.map((item) => {
              const initialQuantity = Number(item?.inpValue) || 0;
              const currentQuantity = Number(item?.productQuantity) || 0;
              const sellingPrice = Number(item?.productSellingPrice) || 0;
              const actualPrice = Number(item?.productActualPrice) || 0;

              const itemsSold = Math.max(
                initialQuantity - currentQuantity,
                0
              );
              const currentSales = itemsSold * sellingPrice;
              const totalAmountSpent = initialQuantity * actualPrice;

              return (
                <article
                  key={item._id}
                  onClick={(e) => handleDetails(item, e)}
                  className={`relative flex flex-col bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden hover:shadow-md transition-all cursor-pointer ${
                    item.isExpired
                      ? "opacity-50 bg-gray-100 cursor-not-allowed"
                      : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={(e) => openEditModal(item, e)}
                    aria-label={`Edit ${item.productname}`}
                    className="absolute top-2.5 right-11 bg-blue-600 text-white w-7 h-7 flex items-center justify-center rounded-full shadow hover:bg-blue-700 transition text-xs font-bold"
                  >
                    ✎
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleDelete(item, e)}
                    aria-label={`Delete ${item.productname}`}
                    className="absolute top-2.5 right-2.5 bg-red-600 text-white w-7 h-7 flex items-center justify-center rounded-full shadow hover:bg-red-700 transition text-xs font-bold"
                  >
                    ✕
                  </button>

                  <img
                    src={getProductImage(item.productname, item.productCategory, item.base64) || noImage}
                    alt={item.productname}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = noImage;
                    }}
                    className="h-36 sm:h-40 md:h-44 w-full object-cover bg-gray-100"
                  />

                  <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="font-semibold text-gray-900 text-base leading-snug line-clamp-1">
                          {item.productname}
                        </h2>
                      </div>
                      <span className="inline-block mt-1 text-[11px] font-medium text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full">
                        {item.productCategory}
                      </span>

                      <div className="mt-3 flex items-center justify-between text-xs sm:text-sm">
                        <span className="text-emerald-600 font-bold">
                          Selling: ₹{item.productSellingPrice}
                        </span>
                        <span className="text-rose-500 font-semibold">
                          MRP: ₹{item.productActualPrice}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 flex w-full gap-2">
                      <button
                        type="button"
                        onClick={(e) => handleDecrease(item, e)}
                        disabled={item.isExpired}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-base py-2 rounded-xl flex items-center justify-center transition disabled:opacity-50"
                      >
                        −
                      </button>

                      <span className="flex-1 flex items-center justify-center font-bold text-gray-900 bg-gray-100 rounded-xl border border-gray-200/70">
                        {item.productQuantity}
                      </span>

                      <button
                        type="button"
                        onClick={(e) => handleIncrease(item, e)}
                        disabled={item.isExpired}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base py-2 rounded-xl flex items-center justify-center transition disabled:opacity-50"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
            </div>
          )}
        </section>
      </div>

      {editingProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setEditingProduct(null)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveEdit}
            className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Edit Product</h2>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="text-gray-400 hover:text-gray-600 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <label className="block font-medium text-gray-700 mb-1">Product Name</label>
                <input
                  type="text"
                  required
                  value={editingProduct.productname}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, productname: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-gray-700 mb-1">Category</label>
                  <select
                    value={editingProduct.productCategory}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, productCategory: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-lg"
                  >
                    <option>Vegetables</option>
                    <option>Biscuits</option>
                    <option>Stationery</option>
                    <option>Cosmetics</option>
                    <option>Snacks & Chips</option>
                    <option>Chocolates</option>
                    <option>Bathroom Essentials</option>
                    <option>Edible Oils</option>
                    <option>Others</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-gray-700 mb-1">Quantity</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={editingProduct.productQuantity}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, productQuantity: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-gray-700 mb-1">MRP / Actual (₹)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={editingProduct.productActualPrice}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, productActualPrice: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-gray-700 mb-1">Selling Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={editingProduct.productSellingPrice}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, productSellingPrice: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-1">Expiry Date</label>
                <input
                  type="date"
                  required
                  value={editingProduct.ProductExpiry}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, ProductExpiry: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={savingEdit}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition disabled:opacity-60"
              >
                {savingEdit ? "Saving..." : "Save Changes"}
              </button>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default About;
