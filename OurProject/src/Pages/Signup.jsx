
// import React, { useState } from 'react';
// import axios from "axios";
// import { useNavigate, Link } from "react-router-dom";
// import config from "../config";

// const Signup = () => {
//     const navigate = useNavigate();
//     const [signupDetails, setSignupDetails] = useState({
//         name: "",
//         password: "",
//         number: ""
//     });

//   const handleSignup = async (e) => {
//     e.preventDefault();

//     // ✅ Password validation (added)
//     if (signupDetails.password.length < 6) {
//         alert("Password must be at least 6 characters long");
//         return;
//     }

//     try {
//         await axios.post(
//             `https://supermarket-jn89.onrender.com/api/signup`,
//             signupDetails,
//             {
//                 headers: { "Content-Type": "application/json" }
//             }
//         );
//         navigate("/Login");
//     } catch (error) {
//         console.log(error);
//     }
// };


//     return (
//         <div className="flex justify-center items-center min-h-[calc(100vh-10rem)] lg:min-h-[calc(100vh-6rem)] bg-gray-100 px-4">
//             <form
//                 onSubmit={handleSignup}
//                 className="w-full max-w-md bg-white shadow-lg rounded-lg p-6 space-y-4"
//             >
//                 <h2 className="text-2xl font-bold text-center text-gray-700">Sign Up</h2>

//                 <input
//                     type="text"
//                     placeholder="Name"
//                     onChange={(e) => setSignupDetails({ ...signupDetails, name: e.target.value })}
//                     className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />

//                 <input
//                     type="password"
//                     placeholder="Password"
//                     onChange={(e) => setSignupDetails({ ...signupDetails, password: e.target.value })}
//                     className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />

//                 <input
//                     type="number"
//                     placeholder="Mobile Number"
//                     onChange={(e) => setSignupDetails({ ...signupDetails, number: e.target.value })}
//                     className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />

//                 <button
//                     type="submit"
//                     className="w-full bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 transition duration-200"
//                 >
//                     Submit
//                 </button>

//                 <p className="text-center text-sm text-gray-600">
//                     Already registered?{" "}
//                     <Link to="/Login" className="text-blue-500 hover:underline">
//                         Login
//                     </Link>
//                 </p>
//             </form>
//         </div>
//     );
// };

// export default Signup;
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { useNotification } from "../Context/NotificationContext";

import { API_BASE_URL } from "../config";

/* ================= AXIOS INSTANCE ================= */
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
  headers: {
    "Content-Type": "application/json",
  },
});

const Signup = () => {
  const navigate = useNavigate();
  const { toast } = useNotification();

  const [signupDetails, setSignupDetails] = useState({
    name: "",
    password: "",
    number: "",
  });

  /* ================= PRE-WARM BACKEND ================= */
  useEffect(() => {
    api.get("/").catch(() => {}); // wake Render server
  }, []);

  const handleSignup = async (e) => {
    e.preventDefault();

    if (signupDetails.name.trim().length < 2) {
      toast.warning("Name must be at least 2 characters");
      return;
    }

    // ✅ Password validation (unchanged)
    if (signupDetails.password.length < 6) {
      toast.warning("Password must be at least 6 characters long");
      return;
    }

    if (!/^\d{10}$/.test(String(signupDetails.number || "").trim())) {
      toast.warning("Please enter a valid 10-digit mobile number");
      return;
    }

    try {
      await api.post("/api/signup", signupDetails);
      toast.success("Account created successfully! Please login.");
      navigate("/Login");
    } catch (error) {
      console.error(error);
      toast.error("Signup failed. Please try again.");
    }
  };

  return (
    <div className="flex justify-center items-center min-h-[calc(100vh-10rem)] lg:min-h-[calc(100vh-6rem)] bg-gray-100 px-4">
      <form
        onSubmit={handleSignup}
        className="w-full max-w-md bg-white shadow-lg rounded-lg p-6 space-y-4"
      >
        <h2 className="text-2xl font-bold text-center text-gray-700">
          Sign Up
        </h2>

        <input
          type="text"
          placeholder="Name"
          onChange={(e) =>
            setSignupDetails({ ...signupDetails, name: e.target.value })
          }
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        />

        <input
          type="password"
          placeholder="Password"
          onChange={(e) =>
            setSignupDetails({ ...signupDetails, password: e.target.value })
          }
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        />

        <input
          type="number"
          placeholder="Mobile Number"
          onChange={(e) =>
            setSignupDetails({ ...signupDetails, number: e.target.value })
          }
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        />

        <button
          type="submit"
          className="w-full bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 transition duration-200"
        >
          Submit
        </button>

        <p className="text-center text-sm text-gray-600">
          Already registered?{" "}
          <Link to="/Login" className="text-blue-500 hover:underline">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Signup;
