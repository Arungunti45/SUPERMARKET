import React, { useState, useEffect } from "react";
import axios from "axios";
import { Store, Plus, Save, Package, ArrowRight, X, Pencil } from "lucide-react";
import { API_BASE_URL } from "../config";
import { useNavigate } from "react-router-dom";
import { useNotification } from "../Context/NotificationContext";
import { validateStoreInfo } from "../utils/validators";

const AddOwnStore = () => {
  const { toast } = useNotification();
  const [storeName, setStoreName] = useState("");
  const [storeOwner, setStoreOwner] = useState("");
  const [productName, setProductName] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [products, setProducts] = useState([]);
  const [storeExists, setStoreExists] = useState(false);
  const [savedProducts, setSavedProducts] = useState([]);
  const [loadingStore, setLoadingStore] = useState(true);
  const [editingStore, setEditingStore] = useState(false);
  const [savingStoreInfo, setSavingStoreInfo] = useState(false);

  const data = JSON.parse(localStorage.getItem("userToken"));
  const userToken = data?.token;
  const Navigate = useNavigate();

  const fetchStore = async () => {
    setLoadingStore(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/api/getyourproducts`, {
        headers: { Authorization: `Bearer ${userToken}` },
      });
      if (Array.isArray(res.data) && res.data.length > 0) {
        setStoreExists(true);
        setStoreName(res.data[0].storeName || "");
        setStoreOwner(res.data[0].OwnerName || "");
        const allItems = res.data.flatMap((s) =>
          Array.isArray(s.Products) ? s.Products : []
        );
        setSavedProducts(allItems);
      }
    } catch (err) {
      console.error("Error checking store:", err);
    } finally {
      setLoadingStore(false);
    }
  };

  useEffect(() => {
    fetchStore();
  }, [userToken]);

  const addProduct = (e) => {
    e.preventDefault();
    const trimmedName = productName.trim();
    if (trimmedName.length < 2) {
      toast.warning("Product name must be at least 2 characters");
      return;
    }
    if (!/^[a-zA-Z][a-zA-Z0-9\s&.,'()-]*$/.test(trimmedName)) {
      toast.warning("Product name must start with a letter (not only numbers)");
      return;
    }
    if (!productPrice || Number(productPrice) <= 0) {
      toast.warning("Product price must be greater than 0");
      return;
    }

    const newProduct = { name: productName.trim(), price: Number(productPrice) };
    setProducts((prev) => [...prev, newProduct]);
    setProductName("");
    setProductPrice("");
  };

  const removeStagedProduct = (idx) => {
    setProducts((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSaveStoreInfo = async () => {
    const storeErr = validateStoreInfo(storeName, storeOwner);
    if (storeErr) {
      toast.warning(storeErr);
      return;
    }
    setSavingStoreInfo(true);
    try {
      await axios.put(
        `${API_BASE_URL}/api/updatestore`,
        { storeName: storeName.trim(), storeOwner: storeOwner.trim() },
        { headers: { Authorization: `Bearer ${userToken}` } }
      );
      toast.success("Store & owner name updated!");
      setEditingStore(false);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update store info");
    } finally {
      setSavingStoreInfo(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!storeExists) {
      const storeErr = validateStoreInfo(storeName, storeOwner);
      if (storeErr) {
        toast.warning(storeErr);
        return;
      }
    }
    if (products.length === 0) {
      toast.warning("Add at least one product before saving");
      return;
    }

    try {
      await axios.post(
        `${API_BASE_URL}/api/poststoredata`,
        { storeName, storeOwner, products },
        { headers: { Authorization: `Bearer ${userToken}` } }
      );
      toast.success("Store & products added successfully!");
      setProducts([]);
      setStoreExists(true);
      fetchStore();
    } catch (err) {
      console.error(err);
      toast.error("Error saving store/products");
    }
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
          <Store className="w-6 h-6 text-blue-600" />
          <span>My Store &amp; Quick Catalog</span>
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Set up your store profile, stage products quickly, and manage your saved store catalog.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Add Store / Products Form */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-gray-200/80 shadow-sm p-5 sm:p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">
            Add Store / Products
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!storeExists || editingStore ? (
              <div className="space-y-3 pb-4 border-b border-gray-100">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block mb-1 font-medium text-xs text-gray-700">
                      Store Name
                    </label>
                    <input
                      type="text"
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      placeholder="e.g. Sri Sai Mart"
                      className="w-full border border-gray-200 bg-gray-50 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block mb-1 font-medium text-xs text-gray-700">
                      Owner Name
                    </label>
                    <input
                      type="text"
                      value={storeOwner}
                      onChange={(e) => setStoreOwner(e.target.value)}
                      placeholder="e.g. Arun"
                      className="w-full border border-gray-200 bg-gray-50 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                {storeExists && editingStore && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={savingStoreInfo}
                      onClick={handleSaveStoreInfo}
                      className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition disabled:opacity-60"
                    >
                      {savingStoreInfo ? "Saving..." : "Save Store Info"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingStore(false);
                        fetchStore();
                      }}
                      className="px-3.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-xl transition"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 flex items-center justify-between gap-3 text-sm">
                <div>
                  <p className="font-bold text-blue-900 m-0">{storeName}</p>
                  <p className="text-xs text-blue-700 m-0">Owner: {storeOwner}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold bg-white text-blue-700 px-2.5 py-1 rounded-full border border-blue-200">
                    Active Store
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditingStore(true)}
                    className="inline-flex items-center gap-1 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white px-2.5 py-1 rounded-lg transition"
                  >
                    <Pencil className="w-3 h-3" />
                    Edit
                  </button>
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-2">
                Stage Products to Add
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  placeholder="Product Name"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  className="flex-1 border border-gray-200 bg-gray-50 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="number"
                  placeholder="Price (₹)"
                  value={productPrice}
                  onChange={(e) => setProductPrice(e.target.value)}
                  className="w-full sm:w-28 border border-gray-200 bg-gray-50 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={addProduct}
                  className="inline-flex items-center justify-center gap-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-xl text-sm transition"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add</span>
                </button>
              </div>
            </div>

            {products.length > 0 && (
              <ul className="border border-gray-200 rounded-xl divide-y divide-gray-100 max-h-52 overflow-y-auto bg-gray-50/50">
                {products.map((p, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between px-3 py-2 text-sm"
                  >
                    <span className="font-medium text-gray-800">{p.name}</span>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-emerald-700">₹{p.price}</span>
                      <button
                        type="button"
                        onClick={() => removeStagedProduct(i)}
                        className="text-gray-400 hover:text-rose-600"
                        aria-label="Remove staged item"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl text-sm shadow-sm transition"
            >
              <Save className="w-4 h-4" />
              <span>Save to Store</span>
            </button>
          </form>
        </div>

        {/* Right: Saved Store Catalog Preview */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-gray-200/80 shadow-sm p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Package className="w-5 h-5 text-indigo-600" />
              <span>Saved Store Catalog ({savedProducts.length})</span>
            </h2>
          </div>

          {loadingStore ? (
            <p className="text-sm text-gray-500 py-8 text-center">Loading store catalog...</p>
          ) : savedProducts.length === 0 ? (
            <div className="text-center py-10 bg-gray-50 rounded-xl border border-dashed border-gray-200">
              <p className="text-sm font-medium text-gray-500">No saved store products yet</p>
              <p className="text-xs text-gray-400 mt-1">
                Add products on the left and click Save to Store.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100 max-h-72 overflow-y-auto">
              {savedProducts.map((item, idx) => (
                <li
                  key={idx}
                  className="py-2.5 flex items-center justify-between text-sm"
                >
                  <span className="font-medium text-gray-800">{item.name}</span>
                  <span className="font-semibold text-gray-900">₹{item.price}</span>
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            onClick={() => Navigate("/yourpostedproducts")}
            className="w-full inline-flex items-center justify-center gap-2 bg-gray-900 hover:bg-gray-800 text-white font-semibold py-2.5 rounded-xl text-sm transition"
          >
            <span>Open Full Store Products &amp; Print</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default AddOwnStore;
