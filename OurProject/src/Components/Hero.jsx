// // import React, { useState } from "react";
// // import Tesseract from "tesseract.js";

// // const preprocessImage = (file) => {
// //   return new Promise((resolve) => {
// //     const img = new Image();
// //     img.src = URL.createObjectURL(file);

// //     img.onload = () => {
// //       const canvas = document.createElement("canvas");
// //       const ctx = canvas.getContext("2d");

// //       // Upscale the image (improves accuracy)
// //       const scale = 2;
// //       canvas.width = img.width * scale;
// //       canvas.height = img.height * scale;

// //       // Draw upscale
// //       ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

// //       // Convert to grayscale
// //       const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
// //       let data = imgData.data;

// //       for (let i = 0; i < data.length; i += 4) {
// //         let r = data[i];
// //         let g = data[i + 1];
// //         let b = data[i + 2];

// //         // grayscale formula
// //         let gray = 0.3 * r + 0.59 * g + 0.11 * b;

// //         data[i] = data[i + 1] = data[i + 2] = gray;
// //       }

// //       ctx.putImageData(imgData, 0, 0);

// //       canvas.toBlob((blob) => resolve(blob));
// //     };
// //   });
// // };

// // export default function Hero() {
// //   const [imageURL, setImageURL] = useState(null);
// //   const [textOutput, setTextOutput] = useState("");
// //   const [loading, setLoading] = useState(false);

// //   const handleImageUpload = async (e) => {
// //     const file = e.target.files[0];
// //     if (!file) return;

// //     const url = URL.createObjectURL(file);
// //     setImageURL(url);

// //     setLoading(true);

// //     try {
// //       const preprocessedBlob = await preprocessImage(file);

// //       const {
// //         data: { text },
// //       } = await Tesseract.recognize(preprocessedBlob, "eng+hin+tel", {
// //         logger: (m) => console.log(m),
// //         langPath: "https://tessdata.projectnaptha.com/4.0.0",
// //       });

// //       setTextOutput(text);
// //     } catch (err) {
// //       console.error(err);
// //       setTextOutput("Error reading text");
// //     }

// //     setLoading(false);
// //   };

// //   return (
// //     <div className="p-10 max-w-xl mx-auto">
// //       <h1 className="text-xl font-bold text-center mb-4">OCR (Hindi + Telugu)</h1>

// //       <input type="file" accept="image/*" onChange={handleImageUpload} />

// //       {imageURL && (
// //         <img src={imageURL} alt="" className="mt-4 rounded shadow-md" />
// //       )}

// //       {loading && (
// //         <p className="mt-4 text-blue-500 text-center">Processing image...</p>
// //       )}

// //       {textOutput && (
// //         <div className="mt-6 p-4 bg-white shadow border rounded">
// //           <h2 className="font-bold mb-3">Extracted Text:</h2>
// //           <pre className="whitespace-pre-wrap">{textOutput}</pre>
// //         </div>
// //       )}
// //     </div>
// //   );
// // }


// import React, { useState, useRef } from "react";
// import axios from "axios";
// import image from "../assets/noImage.jpg";

// const Hero = () => {
//   const myref = useRef(null);

//   const [handleProducts, setHandleproducts] = useState({
//     productname: "",
//     productCategory: "",
//     productQuantity: "",
//     productActualPrice: "",
//     productSellingPrice: "",
//     ProductExpiry: "",
//     base64:"",
//     // inpValue:""
//   });

//   const [base64, setBase64Image] = useState(image);
//   const [inpValue, setInpvalue] = useState("");
//   const [showForm, setShowForm] = useState(false); // 👈 toggle state

//   const handleForm = async (e) => {
//     e.preventDefault();
//     // setInpvalue(myref.current.value);

//     const FinalData = { ...handleProducts, base64, inpValue };
//     const data = JSON.parse(localStorage.getItem("userToken"));
//     const userToken = data?.token;

//     try {
//       const res = await axios.post(
//         "https://supermarket-jn89.onrender.com/api/addproducts",

//         FinalData,
//         {
//           headers: { Authorization: `Bearer ${userToken}` },
//         }
//       );
//       console.log(res);

//       alert("✅ Product saved!");
//       setShowForm(false); // hide after submit
//     } catch (err) {
//       console.error(err);
//       alert("❌ Failed to save product");
//     }
//   };

//   return (
//     <div className="bg-gray-50 mx-auto mt-4 w-full max-w-xl px-4 sm:px-0">

//       {/* Add Item Button */}
//       {!showForm && (
//         <button
//           onClick={() => setShowForm(true)}
//           className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition duration-200"
//         >
//           ➕ Add Item
//         </button>
//       )}

//       {/* Product Form */}
//       {showForm && (
//         <div className="max-w-3xl mx-auto mt-10 p-4 sm:p-6 md:p-8 bg-white shadow-lg rounded-2xl border border-gray-200 overflow-y-auto">
//           <h2 className="text-xl sm:text-2xl font-bold mb-6 text-gray-800 text-center">
//             📦 Add New Product
//           </h2>

//           <form className="space-y-6" onSubmit={handleForm}>
//             {/* Product Name */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Product Name
//               </label>
//               <input
//                 onChange={(e) =>
//                   setHandleproducts({
//                     ...handleProducts,
//                     productname: e.target.value,
//                   })
//                 }
//                 type="text"
//                 placeholder="e.g. Parle-G Biscuit"
//                 required
//                 className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Category
//               </label>
//               <select
//                 onChange={(e) =>
//                   setHandleproducts({
//                     ...handleProducts,
//                     productCategory: e.target.value,
//                   })
//                 }
//                 className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//               >
//                 <option value="">Choose Category</option>
//                 <option>Biscuits</option>
//                 <option>Stationery</option>
//                 <option>Cosmetics</option>
//                 <option>Snacks & Chips</option>
//                 <option>Chocolates</option>
//                 <option>Bathroom Essentials</option>
//                 <option>Edible Oils</option>
//                 <option>Others</option>
//               </select>
//             </div>

     
//             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Stock Quantity
//                 </label>
//                 <input
//                   ref={myref}
//                   type="number"
//                   onChange={(e) =>
//                     setHandleproducts({
//                       ...handleProducts,
//                       productQuantity: e.target.value,
//                     })
//                   }
//                   placeholder="e.g. 25"
//                   min="1"
//                   required
//                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Actual Price (₹)
//                 </label>
//                 <input
//                   type="number"
//                   onChange={(e) =>
//                     setHandleproducts({
//                       ...handleProducts,
//                       productActualPrice: e.target.value,
//                     })
//                   }
//                   placeholder="e.g. 10"
//                   min="0"
//                   required
//                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Selling Price (₹)
//                 </label>
//                 <input
//                   type="number"
//                   onChange={(e) =>
//                     setHandleproducts({
//                       ...handleProducts,
//                       productSellingPrice: e.target.value,
//                     })
//                   }
//                   placeholder="e.g. 12"
//                   min="0"
//                   required
//                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Expiry Date
//                 </label>
//                 <input
//                   type="date"
//                   onChange={(e) =>
//                     setHandleproducts({
//                       ...handleProducts,
//                       ProductExpiry: e.target.value,
//                     })
//                   }
//                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />
//               </div>
//             </div>

           
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Upload Product Image
//               </label>
//               <input
//                 type="file"
//                 onChange={(e) => {
//                   const file = e.target.files[0];
//                   if (file) {
//                     const reader = new FileReader();
//                     reader.onloadend = () => setBase64Image(reader.result);
//                     reader.readAsDataURL(file);
//                   }
//                 }}
//                 className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 
//                   file:border file:rounded-lg file:text-sm file:font-semibold 
//                   file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
//               />
//             </div> 

//             {/* Submit + Cancel */}
//             <div className="flex gap-3">
//               <button
//                 type="submit"
//                 className="flex-1 py-3 px-4 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition duration-200"
//               >
//                 Save Product
//               </button>
//               <button
//                 type="button"
//                 onClick={() => setShowForm(false)}
//                 className="flex-1 py-3 px-4 bg-gray-500 hover:bg-gray-600 text-white font-semibold rounded-lg transition duration-200"
//               >
//                 Cancel
//               </button>
//             </div>
//           </form>
//         </div>
//       )}
//     </div>
//   );
// };

// export default Hero;
import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import image from "../assets/noImage.jpg";
import { useNotification } from "../Context/NotificationContext";

/* ================= AXIOS INSTANCE ================= */
const api = axios.create({
  baseURL: "https://supermarket-jn89.onrender.com",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

const Hero = ({ onProductAdded }) => {
  const myref = useRef(null);
  const { toast } = useNotification();

  const [handleProducts, setHandleproducts] = useState({
    productname: "",
    productCategory: "",
    productQuantity: "",
    productActualPrice: "",
    productSellingPrice: "",
    ProductExpiry: "",
    base64: "",
  });

  const [base64, setBase64Image] = useState(image);
  const [inpValue, setInpvalue] = useState("");
  const [showForm, setShowForm] = useState(false);

  /* ================= PRE-WARM BACKEND ================= */
  useEffect(() => {
    api.get("/").catch(() => {});
  }, []);

  const handleForm = async (e) => {
    e.preventDefault();

    const name = handleProducts.productname.trim();
    const qty = Number(handleProducts.productQuantity);
    const actualPrice = Number(handleProducts.productActualPrice);
    const sellingPrice = Number(handleProducts.productSellingPrice);

    if (name.length < 2) {
      toast.warning("Product name must be at least 2 characters");
      return;
    }
    if (!handleProducts.productCategory) {
      toast.warning("Please select a product category");
      return;
    }
    if (!qty || qty <= 0) {
      toast.warning("Stock quantity must be greater than 0");
      return;
    }
    if (!actualPrice || actualPrice <= 0 || !sellingPrice || sellingPrice <= 0) {
      toast.warning("MRP and Selling Price must be greater than 0");
      return;
    }
    if (!handleProducts.ProductExpiry) {
      toast.warning("Please select an expiry date");
      return;
    }

    const FinalData = { ...handleProducts, productname: name, base64, inpValue };
    const data = JSON.parse(localStorage.getItem("userToken"));
    const userToken = data?.token;
    if (!userToken) {
      toast.warning("Please login first to add a product");
      return;
    }

    // 🔥 Optimistic UI: close instantly
    setShowForm(false);

    try {
      await api.post("/api/addproducts", FinalData, {
        headers: { Authorization: `Bearer ${userToken}` },
      });

      toast.success(`"${handleProducts.productname || "Product"}" added to store!`);
      onProductAdded?.();
    } catch (err) {
      console.error(err);
      toast.error("Failed to save product");
    }
  };

  return (
    <div className="mx-auto mt-2 w-full max-w-md px-4 sm:px-0">

      {/* Add Item Button */}
      {!showForm && (
        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="w-full py-2.5 px-5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-sm hover:shadow transition duration-200 flex items-center justify-center gap-2"
        >
          <span>➕</span>
          <span>Add Item</span>
        </button>
      )}

      {/* Product Form */}
      {showForm && (
        <div className="max-w-3xl mx-auto mt-10 p-4 sm:p-6 md:p-8 bg-white shadow-lg rounded-2xl border border-gray-200 overflow-y-auto">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-gray-800 text-center">
            📦 Add New Product
          </h2>

          <form className="space-y-6" onSubmit={handleForm}>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Product Name
              </label>
              <input
                onChange={(e) =>
                  setHandleproducts({
                    ...handleProducts,
                    productname: e.target.value,
                  })
                }
                type="text"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category
              </label>
              <select
                onChange={(e) =>
                  setHandleproducts({
                    ...handleProducts,
                    productCategory: e.target.value,
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Choose Category</option>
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                ref={myref}
                type="number"
                placeholder="Stock Quantity"
                min="1"
                required
                onChange={(e) =>
                  setHandleproducts({
                    ...handleProducts,
                    productQuantity: e.target.value,
                  })
                }
                className="px-4 py-2 border rounded-lg"
              />

              <input
                type="number"
                placeholder="Actual Price"
                min="0"
                required
                onChange={(e) =>
                  setHandleproducts({
                    ...handleProducts,
                    productActualPrice: e.target.value,
                  })
                }
                className="px-4 py-2 border rounded-lg"
              />

              <input
                type="number"
                placeholder="Selling Price"
                min="0"
                required
                onChange={(e) =>
                  setHandleproducts({
                    ...handleProducts,
                    productSellingPrice: e.target.value,
                  })
                }
                className="px-4 py-2 border rounded-lg"
              />

              <input
                type="date"
                onChange={(e) =>
                  setHandleproducts({
                    ...handleProducts,
                    ProductExpiry: e.target.value,
                  })
                }
                className="px-4 py-2 border rounded-lg"
              />
            </div>

            {/* Image Upload (async, non-blocking) */}
            <input
              type="file"
              onChange={(e) => {
                const file = e.target.files[0];
                if (!file) return;

                const reader = new FileReader();
                reader.onloadend = () => setBase64Image(reader.result);
                reader.readAsDataURL(file);
              }}
              className="block w-full text-sm"
            />

            <div className="flex gap-3">
              <button
                type="submit"
                className="flex-1 py-3 bg-green-600 text-white rounded-lg"
              >
                Save Product
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="flex-1 py-3 bg-gray-500 text-white rounded-lg"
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

export default Hero;
