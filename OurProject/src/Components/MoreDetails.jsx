import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import axios from "axios";
import { API_BASE_URL } from "../config";
import { CalendarIcon, CurrencyRupeeIcon,ArrowsUpDownIcon, ChartBarIcon
   , TagIcon, CurrencyDollarIcon, CubeIcon } from "@heroicons/react/24/outline";
import CurrentSales from "./CurrentSales";
import { useNotification } from "../Context/NotificationContext";
import { getProductImage } from "../data/dailyGroceries100";
import { PRODUCT_CATEGORIES } from "../data/categories";
import { validateProductInput } from "../utils/validators";

const MoreDetails = ({salesData}) => {
  const { toast, confirmDialog } = useNotification();
  const navigate = useNavigate();
  console.log(salesData,"sales data");
  
  
  // console.log(moreData,"moreData");
  
  
    const[count,setCount]=useState(1)
    const[decreaseCount,setDecrease]=useState(-1)
   


    const increase = async (item) => {
  // update UI instantly
  setProduct((prev) =>
    prev ? { ...prev, productQuantity: prev.productQuantity + 1 } : prev
  );

  try {
    await axios.put(
      `${API_BASE_URL}/api/update/${item._id}`,
      {
        counter: 1,
        quantity: item.productQuantity + 1,
      },
      { headers: { "Content-Type": "application/json" } }
    );
    toast.success(`Added 1 "${item.productname}" (Qty: ${item.productQuantity + 1})`);
  } catch (err) {
    console.error("Error updating:", err);
    toast.error("Failed to update quantity");
    fetchOne(); // rollback if failed
  }
};

const decrease = async (item) => {
  if (item.productQuantity <= 0) return; // don’t allow below 0

  // update UI instantly
  setProduct((prev) =>
    prev ? { ...prev, productQuantity: prev.productQuantity - 1 } : prev
  );

  try {
    await axios.put(
      `${API_BASE_URL}/api/updateDec/${item._id}`,
      { counter: -1 },
      { headers: { "Content-Type": "application/json" } }
    );
    toast.info(`Removed 1 "${item.productname}" (Qty: ${item.productQuantity - 1})`);
  } catch (err) {
    console.error("Error decreasing:", err);
    toast.error("Failed to update quantity");
    fetchOne(); // rollback if failed
  }
};

  const Delete = async (item) => {
    const confirmation = await confirmDialog({
      title: "Delete Product",
      message: `Are you sure you want to delete "${item.productname}"? This action cannot be undone.`,
      confirmText: "Delete",
      cancelText: "Cancel",
      variant: "danger",
    });

    if (!confirmation) {
      toast.info("Deletion cancelled");
      return;
    }

    try {
      await axios.delete(`${API_BASE_URL}/api/delete/${item._id}`);
      toast.success(`"${item.productname}" deleted successfully`);
      navigate("/about");
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete product");
    }
  };
  const [product, setProduct] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const { id } = useParams();

  const openEditModal = () => {
    if (!product) return;
    setEditingProduct({
      productname: product.productname || "",
      productCategory: product.productCategory || "Others",
      productQuantity: product.productQuantity ?? 0,
      productActualPrice: product.productActualPrice ?? 0,
      productSellingPrice: product.productSellingPrice ?? 0,
      ProductExpiry: product.ProductExpiry ? String(product.ProductExpiry).slice(0, 10) : "",
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingProduct) return;
    const validationError = validateProductInput(editingProduct, {
      allowZeroQty: true,
      requireFutureExpiry: false,
    });
    if (validationError) {
      toast.warning(validationError);
      return;
    }
    setSavingEdit(true);
    try {
      const res = await axios.put(`${API_BASE_URL}/api/updateProduct/${id}`, editingProduct);
      setProduct(res.data);
      toast.success(`Updated "${editingProduct.productname}"`);
      setEditingProduct(null);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update product");
    } finally {
      setSavingEdit(false);
    }
  };
 const fetchOne = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/MoreDetails/${id}`);
        setProduct(response.data);
      } catch (error) {
        console.error("Error fetching product details:", error);
      }
    };
  useEffect(() => {
   

    fetchOne();
  }, [id]);

  if (!product) return <div></div>;

  return (
    <div className="p-5 sm:p-8 my-4 max-w-5xl mx-auto bg-white rounded-2xl border border-gray-200/80 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b border-gray-100">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
          {product.productname}
        </h1>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={openEditModal}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-sm transition"
          >
            Edit Product
          </button>
          <button
            type="button"
            onClick={() => Delete(product)}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-xl shadow-sm transition"
          >
            Delete Product
          </button>
        </div>
      </div>

      {/* Product Overview Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Image */}
        <div className="md:col-span-5">
          <img
            src={getProductImage(product.productname, product.productCategory, product.base64)}
            alt={product.productname}
            className="w-full h-72 object-cover rounded-2xl border border-gray-200 shadow-sm bg-gray-50"
          />
        </div>

        {/* Controls & Metrics */}
        <div className="md:col-span-7 flex flex-col justify-between gap-5">
          {/* Stock Adjustment Bar */}
          <div className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-2xl p-3.5">
            <span className="text-sm font-semibold text-gray-700">Adjust Stock</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => decrease(product)}
                className="w-10 h-10 bg-blue-600 hover:bg-blue-700 text-white text-lg font-bold rounded-xl flex items-center justify-center transition shadow-sm"
              >
                −
              </button>
              <span className="min-w-[3rem] text-center text-xl font-extrabold text-gray-900">
                {product.productQuantity}
              </span>
              <button
                type="button"
                onClick={() => increase(product)}
                className="w-10 h-10 bg-emerald-600 hover:bg-emerald-700 text-white text-lg font-bold rounded-xl flex items-center justify-center transition shadow-sm"
              >
                +
              </button>
            </div>
          </div>

          {/* 2x2 Price & Sales Cards */}
          <div className="grid grid-cols-2 gap-3.5">
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
              <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wide">
                Selling Price
              </p>
              <p className="text-2xl font-extrabold text-emerald-900 mt-1">
                ₹{product.productSellingPrice}
              </p>
            </div>

            <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4">
              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                MRP / Actual Price
              </p>
              <p className="text-2xl font-extrabold text-gray-900 mt-1">
                ₹{product.productActualPrice}
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
              <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide">
                Available Quantity
              </p>
              <p className="text-2xl font-extrabold text-blue-900 mt-1">
                {product.productQuantity}
              </p>
            </div>

            <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4">
              <p className="text-xs font-semibold text-indigo-700 uppercase tracking-wide">
                Current Sales
              </p>
              <p className="text-2xl font-extrabold text-indigo-900 mt-1">
                ₹{Math.max((Number(product.inpValue || 0) - Number(product.productQuantity || 0)) * Number(product.productSellingPrice || 0), 0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Category & Expiry */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 p-5 bg-blue-50/70 border border-blue-100 rounded-2xl">
      
      {/* Category */}
      <div className="flex items-center gap-3 sm:w-1/2">
        <TagIcon className="w-8 h-8 text-yellow-500" />
        <div>
          <p className="text-lg font-semibold text-gray-700">
            Category: <span className="font-bold">{product.productCategory}</span>
          </p>
          <p className="text-sm text-yellow-700 mt-1">
            The group or type this product belongs to.
          </p>
        </div>
      </div>
      
      {/* Expiry */}
      <div className="flex items-center gap-3 sm:w-1/2 justify-end">
        <CalendarIcon className="w-8 h-8 text-red-500" />
        <div>
          <p className="text-lg font-bold text-black-700 bg-red-100 px-3 py-1 rounded-lg shadow-inner inline-block">
            Expiry: {product.ProductExpiry}
          </p>
          <p className="text-sm text-red-600 mt-1">
            The date after which the product should not be used.
          </p>
        </div>
      </div>
      
    </div>

  {/* Price & Quantity */}
 <div className="max-w-4xl mx-auto bg-blue-50 rounded-lg p-8 shadow-lg grid gap-8  sm:grid-cols-3">

      {/* Selling Price Card */}
      <div className="bg-white p-6 rounded-lg shadow-md flex flex-col items-center text-center hover:shadow-xl transition-shadow duration-300">
        <TagIcon className="w-12 h-12 text-green-600 mb-4" />
        <p className="text-xl font-bold text-green-700 mb-2">
          Selling Price:
          <span className="font-normal text-black ml-1">Rs {product.productSellingPrice}</span>
        </p>
        <p className="text-gray-600 text-sm leading-relaxed">
          The price at which the product is offered for sale in the market.
        </p>
      </div>

      {/* Actual Price Card */}
      <div className="bg-white p-6 rounded-lg shadow-md flex flex-col items-center text-center hover:shadow-xl transition-shadow duration-300">
        <CurrencyDollarIcon className="w-12 h-12 text-gray-600 mb-4" />
        <p className="text-xl font-bold text-gray-700 mb-2">
          Actual Price:
          <span className="font-normal text-black ml-1">Rs {product.productActualPrice}</span>
        </p>
        <p className="text-gray-600 text-sm leading-relaxed">
          The original cost or base price before discounts or markups.
        </p>
      </div>

      {/* Quantity Card */}
      <div className="bg-white p-6 rounded-lg shadow-md  flex flex-col items-center text-center hover:shadow-xl transition-shadow duration-300">
        <CubeIcon className="w-12 h-12 text-blue-600 mb-4" />
        <p className="text-xl font-semibold text-blue-700 mb-2">
          Quantity:
          <span className="font-normal text-black ml-1">{product.productQuantity}</span>
        </p>
        <p className="text-gray-600 text-sm leading-relaxed">
          The total number of products currently in stock.
        </p>
        

      </div>

    </div>


  {/* Description */} <div className="flex flex-col sm:flex-row sm:justify-between gap-6 p-6 bg-gray-100 rounded-md shadow-md max-w-4xl mx-auto">
      
      {/* Total Spent */}
      <div className="flex flex-col items-center bg-white p-6 rounded-md shadow-sm flex-1">
        <CurrencyRupeeIcon className="w-10 h-10 text-blue-600 mb-3" />
        <p className="text-lg font-semibold text-blue-700 mb-1">Total Spent Amount</p>
        <p className="text-2xl font-bold text-black">
          Rs {product.productQuantity * product.productActualPrice}
        </p>
        <p className="text-xs text-gray-500 mt-2 text-center">
          The original cost price of all the products you purchased.
        </p>
      </div>

      {/* Expected Returns */}
      <div className="flex flex-col items-center bg-white p-6 rounded-md shadow-sm flex-1">
        <ArrowsUpDownIcon className="w-10 h-10 text-blue-700 mb-3" />
        <p className="text-lg font-semibold text-blue-700 mb-1">Expected Returns</p>
        <p className="text-2xl font-bold text-black">
          Rs {product.productQuantity * product.productSellingPrice}
        </p>
        <p className="text-xs text-gray-500 mt-2 text-center">
          The total revenue expected from selling all products at the selling price.
        </p>
      </div>

      {/* Expected Profit */}
      <div className=" flex flex-col items-center bg-green-100 p-6 rounded-md shadow-sm flex-1">
        <ChartBarIcon className="w-10 h-10 text-green-600 mb-3" />
        <p className="text-lg font-semibold text-green-700  mb-1">Expected Profit</p>
        <p className="text-2xl font-bold text-black">
          Rs {product.productQuantity * (product.productSellingPrice - product.productActualPrice)}
        </p>
        <p className="text-xs text-gray-500 mt-2 text-center">
          The estimated profit you’ll earn after selling all products.
        </p>
      </div>

    </div>
    {/* <CurrentSales></CurrentSales> */}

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
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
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

export default MoreDetails;
