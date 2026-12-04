
import React, { useEffect, useState } from "react";
import axios from "axios";
import { ExclamationTriangleIcon } from "@heroicons/react/24/solid";
import ExpiredProducts from "../Components/ExpiredProducts";
import { useNotification } from "../Context/NotificationContext";
import { getProductImage } from "../data/dailyGroceries100";
import noImage from "../assets/noImage.jpg";

const CheckExpires = () => {
  const { toast, confirmDialog } = useNotification();
  const [allData, setAllData] = useState({
    expired: [],
    within7Days: [],
    within15Days: [],
    within1Month: [],
    within2Months: [],
  });

  const data = JSON.parse(localStorage.getItem("userToken"));
  const userToken = data?.token;

  const fetchData = async () => {
    try {
      const response = await axios.get("https://supermarket-jn89.onrender.com/api/getAll", {
        headers: { Authorization: `Bearer ${userToken}` },
      });

      const today = new Date();

      const getDaysDiff = (expiry) => {
        const expiryDate = new Date(expiry);
        return Math.floor((expiryDate - today) / (1000 * 60 * 60 * 24));
      };

      const expired = [];
      const within7Days = [];
      const within15Days = [];
      const within1Month = [];
      const within2Months = [];

      response.data.forEach((item) => {
        const daysLeft = getDaysDiff(item.ProductExpiry);

        if (daysLeft < 0) {
          expired.push({ ...item, daysLeft });
        } else if (daysLeft >= 0 && daysLeft <= 7) {
          within7Days.push({ ...item, daysLeft });
        } else if (daysLeft > 7 && daysLeft <= 15) {
          within15Days.push({ ...item, daysLeft });
        } else if (daysLeft > 15 && daysLeft <= 30) {
          within1Month.push({ ...item, daysLeft });
        } else if (daysLeft > 30 && daysLeft <= 60) {
          within2Months.push({ ...item, daysLeft });
        }
      });

      setAllData({ expired, within7Days, within15Days, within1Month, within2Months });
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    const ok = await confirmDialog({
      title: "Delete Expired Product",
      message: "Are you sure you want to permanently delete this product?",
      confirmText: "Delete",
      cancelText: "Cancel",
      variant: "danger",
    });
    if (!ok) return;

    try {
      await axios.delete(`https://supermarket-jn89.onrender.com/api/delete/${id}`, {
        headers: { Authorization: `Bearer ${userToken}` },
      });
      toast.success("Product deleted successfully");
      fetchData(); // refresh list
    } catch (error) {
      console.error("Delete failed:", error);
      toast.error("Failed to delete product");
    }
  };

  const ProductGrid = ({ title, products, alert, expiredSection }) => (
    <div className="mb-8">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        {title} {alert && <ExclamationTriangleIcon className="w-6 h-6 text-red-500" />}
      </h2>

      {products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {products.map((product, index) => (
            <div
              key={index}
              className={`border rounded-lg shadow-sm p-4 flex flex-col items-center ${
                expiredSection ? "bg-gray-200 text-gray-500" : "bg-white"
              }`}
            >
              <img
                src={getProductImage(product.productname, product.productCategory, product.base64) || noImage}
                alt={product.productname}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = noImage;
                }}
                className="w-24 h-24 object-cover rounded-md mb-3"
              />
              <h3 className="font-semibold text-lg text-center">
                {product.productname}
              </h3>
              <p className="text-sm font-medium mt-2">
                {expiredSection ? "Expired" : `${product.daysLeft} Days Left`}
              </p>

              {expiredSection && (
                <button
                  onClick={() => handleDelete(product._id)}
                  className="mt-2 px-2 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600"
                >
                  Delete
                </button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-500">No products in this category.</p>
      )}
    </div>
  );

  return (
    <section aria-label="Expiry check" className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-8">
      <ProductGrid
        title="Expired Products"
        products={allData.expired}
        expiredSection
        alert
      />
      <ProductGrid title="Expiring Within 7 Days" products={allData.within7Days} alert />
      <ProductGrid title="Expiring Within 15 Days" products={allData.within15Days} />
      <ProductGrid title="Expiring Within 1 Month" products={allData.within1Month} />
      <ProductGrid title="Expiring Within 2 Months" products={allData.within2Months} />

      <ExpiredProducts />
    </section>
  );
};

export default CheckExpires;
