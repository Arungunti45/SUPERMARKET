
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useNotification } from "../Context/NotificationContext";

const AddOwnStore = () => {
  const { toast } = useNotification();
  const [storeName, setStoreName] = useState("");
  const [storeOwner, setStoreOwner] = useState("");
  const [productName, setProductName] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [products, setProducts] = useState([]);
  const [storeExists, setStoreExists] = useState(false); // to check if store exists

  const data = JSON.parse(localStorage.getItem("userToken"));
  const userToken = data?.token;
  const Navigate = useNavigate();

  // Check if the user already has a store
  useEffect(() => {
    const checkStore = async () => {
      try {
        const res = await axios.get("https://supermarket-jn89.onrender.com/api/getyourproducts", {
          headers: { Authorization: `Bearer ${userToken}` },
        });
        if (res.data && res.data.length > 0) {
          setStoreExists(true);
          setStoreName(res.data[0].storeName);
          setStoreOwner(res.data[0].OwnerName);
        }
      } catch (err) {
        console.error("Error checking store:", err);
      }
    };
    checkStore();
  }, [userToken]);

  const addProduct = (e) => {
    e.preventDefault();
    if (!productName.trim()) {
      toast.warning("Enter a product name");
      return;
    }
    if (!productPrice || Number(productPrice) <= 0) {
      toast.warning("Product price must be greater than 0");
      return;
    }

    const newProduct = { name: productName.trim(), price: Number(productPrice) };
    setProducts([...products, newProduct]);
    setProductName("");
    setProductPrice("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!storeExists && (!storeName.trim() || !storeOwner.trim())) {
      toast.warning("Please enter both Store Name and Owner Name");
      return;
    }
    if (products.length === 0) {
      toast.warning("Add at least one product before saving");
      return;
    }

    const storeData = {
      storeName,
      storeOwner,
      products,
    };

    try {
      await axios.post("https://supermarket-jn89.onrender.com/api/poststoredata", storeData, {
        headers: { Authorization: `Bearer ${userToken}` },
      });
      toast.success("Store & products added successfully!");
      setProducts([]);
      setStoreExists(true); // store now exists
    } catch (err) {
      console.error(err);
      toast.error("Error saving store/products");
    }
  };

  return (
   <div className="max-w-full sm:max-w-lg md:max-w-2xl lg:max-w-3xl mx-auto mt-4 sm:mt-8 p-4 sm:p-6 bg-white shadow-md rounded-lg">
  <h2 className="text-xl sm:text-2xl md:text-3xl font-bold mb-4 text-center">
    Add Your Store / Products
  </h2>

  <form onSubmit={handleSubmit} className="space-y-4">
    {!storeExists && (
      <>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
          <div className="flex-1">
            <label className="block mb-1 font-medium text-sm sm:text-base">
              Store Name
            </label>
            <input
              type="text"
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full border px-3 py-2 rounded-md text-sm sm:text-base"
            />
          </div>

          <div className="flex-1">
            <label className="block mb-1 font-medium text-sm sm:text-base">
              Owner Name
            </label>
            <input
              type="text"
              value={storeOwner}
              onChange={(e) => setStoreOwner(e.target.value)}
              className="w-full border px-3 py-2 rounded-md text-sm sm:text-base"
            />
          </div>
        </div>
        <hr className="my-4" />
      </>
    )}

    <h3 className="text-lg sm:text-xl font-semibold mb-2">
      Add Products
    </h3>

    <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
      <input
        type="text"
        placeholder="Product Name"
        value={productName}
        onChange={(e) => setProductName(e.target.value)}
        className="flex-1 border px-3 py-2 rounded-md text-sm sm:text-base"
      />
      <input
        type="number"
        placeholder="Price"
        value={productPrice}
        onChange={(e) => setProductPrice(e.target.value)}
        className="w-full sm:w-24 border px-3 py-2 rounded-md text-sm sm:text-base"
      />
      <button
        type="button"
        onClick={addProduct}
        className="bg-blue-500 text-white px-3 py-2 rounded-md text-sm sm:text-base"
      >
        Add
      </button>
    </div>

    {products.length > 0 && (
      <ul className="mt-2 border rounded-md p-2 max-h-60 overflow-y-auto">
        {products.map((p, i) => (
          <li key={i} className="flex justify-between py-1 text-sm sm:text-base">
            <span>{p.name}</span>
            <span>₹{p.price}</span>
          </li>
        ))}
      </ul>
    )}

    <button
      type="submit"
      className="w-full bg-green-500 text-white py-2 rounded-md mt-4 text-sm sm:text-base"
    >
      Save
    </button>
  </form>

  <button
    onClick={() => Navigate("/yourpostedproducts")}
    className="w-full bg-gray-700 text-white py-2 rounded-md mt-4 text-sm sm:text-base"
  >
    Your Products
  </button>
</div>

  );
};

export default AddOwnStore;
