import React, { useState } from 'react'
import axios from 'axios';
import { API_BASE_URL } from "../config";
import { useNotification } from '../Context/NotificationContext';
import UdhaarList from './UdhaarList';
import { LOCAL_API_URL } from '../config';

const UdhaarCheckForm = () => {
  const { toast } = useNotification();
  const [refreshKey, setRefreshKey] = useState(0);

  const [formData, setFormData] = useState({
    customerName: "",
    customerPhone: "",
    items: "",
    totalMoney: "",
    moneyGiven: "",
    interestRate: "0",
    interestType: "monthly",
    remainderDate: "",
  });

     const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });

     }
  const handleSubmit=async(e)=>{

    e.preventDefault()

    if (formData.customerName.trim().length < 2) {
      toast.warning("Customer name must be at least 2 characters");
      return;
    }
    if (!formData.items.trim()) {
      toast.warning("Please enter the purchased items");
      return;
    }
    const total = Number(formData.totalMoney);
    const given = Number(formData.moneyGiven || 0);
    if (!total || total <= 0) {
      toast.warning("Total money must be greater than 0");
      return;
    }
    if (given < 0 || given > total) {
      toast.warning("Money given must be between 0 and Total Money");
      return;
    }
    if (formData.customerPhone && !/^\d{10}$/.test(formData.customerPhone.trim())) {
      toast.warning("Customer phone number must be 10 digits");
      return;
    }
    if (Number(formData.interestRate || 0) < 0) {
      toast.warning("Interest rate cannot be negative");
      return;
    }
    if (!formData.remainderDate) {
      toast.warning("Please select a reminder date");
      return;
    }
    
  const data=JSON.parse(localStorage.getItem("userToken")) 
  if (!data?.token) {
    toast.warning("Please login first");
    return;
  }

const userToken=data.token
console.log(userToken,"usertoken");


    try {
      const res = await axios.post(
        `${API_BASE_URL}/api/addkhatas`,
        formData,
        {
          headers: { Authorization: `Bearer ${userToken}` }
        }
      );

      const savedId = res?.data?._id;
      const meta = JSON.parse(localStorage.getItem("udhaarMeta") || "{}");
      const metaEntry = {
        customerPhone: formData.customerPhone.trim(),
        interestRate: Number(formData.interestRate || 0),
        interestType: formData.interestType || "monthly",
        createdAt: res?.data?.createdAt || new Date().toISOString(),
      };
      if (savedId) meta[savedId] = metaEntry;
      meta[`${formData.customerName.trim().toLowerCase()}|${formData.totalMoney}|${formData.remainderDate}`] = metaEntry;
      localStorage.setItem("udhaarMeta", JSON.stringify(meta));

      toast.success(`Udhaar entry added for ${formData.customerName || "customer"}`);
      setRefreshKey((k) => k + 1);

      const cleanPhone = formData.customerPhone.trim();
      if (/^\d{10}$/.test(cleanPhone)) {
        const remaining = Math.max(Number(formData.totalMoney) - Number(formData.moneyGiven || 0), 0);
        const smsText = `Hi ${formData.customerName.trim()}, Udhaar recorded at DukaanTrack: Total Rs.${formData.totalMoney}, Paid Rs.${formData.moneyGiven || 0}, Balance Rs.${remaining}. Due: ${formData.remainderDate}.`;
        axios
          .post(
            `${LOCAL_API_URL}/api/send-udhaar-sms`,
            { to: cleanPhone, message: smsText },
            { headers: { Authorization: `Bearer ${userToken}` } }
          )
          .then(() => toast.info(`SMS sent to ${cleanPhone}`))
          .catch(() => {});
      }
      setFormData({
        customerName: "",
        customerPhone: "",
        items: "",
        totalMoney: "",
        moneyGiven: "",
        interestRate: "0",
        interestType: "monthly",
        remainderDate: "",
      });
    } catch (err) {
      console.log(err);
      toast.error("Failed to add Udhaar entry");
    }
    
  }

 


    
  
  return (
    <div className="bg-gray-50/70 min-h-[calc(100vh-4rem)] py-6 px-4">
      <div className="max-w-lg mx-auto bg-white p-6 rounded-2xl shadow-md border border-gray-200/80">
        <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
          📝 Add Udhaar Entry
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Customer Name */}           <div>
            <label className="block text-gray-700 mb-1">Customer Name</label>
           <input
              type="text"
              name="customerName"
              value={formData.customerName}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Customer Phone */}
          <div>
            <label className="block text-gray-700 mb-1">Customer Mobile (for SMS / WhatsApp)</label>
            <input
              type="tel"
              name="customerPhone"
              maxLength={10}
              value={formData.customerPhone}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  customerPhone: e.target.value.replace(/\D/g, ""),
                })
              }
              placeholder="10-digit mobile number"
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Items */}
          <div>
            <label className="block text-gray-700 mb-1">Items</label>
            <input
              type="text"
              name="items"
              value={formData.items}
              onChange={handleChange}
              required
              placeholder="Eg: Biscuits, Chips"
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Total Money */}
          <div>
            <label className="block text-gray-700 mb-1">Total Money</label>
            <input
              type="number"
              name="totalMoney"
              value={formData.totalMoney}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Money Given */}
          <div>
            <label className="block text-gray-700 mb-1">Money Given</label>
            <input
              type="number"
              name="moneyGiven"
              value={formData.moneyGiven}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Interest Rate & Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-gray-700 mb-1">Interest Rate (%)</label>
              <input
                type="number"
                name="interestRate"
                min="0"
                step="0.5"
                value={formData.interestRate}
                onChange={handleChange}
                placeholder="e.g. 2"
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-1">Interest Type</label>
              <select
                name="interestType"
                value={formData.interestType}
                onChange={handleChange}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="daily">Daily (% per day)</option>
                <option value="monthly">Monthly (% per month)</option>
                <option value="yearly">Yearly (% per year)</option>
              </select>
            </div>
          </div>

          {/* Remainder Date */}
          <div>
            <label className="block text-gray-700 mb-1">Remainder Date</label>
            <input
              type="date"
              name="remainderDate"
              value={formData.remainderDate}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
          >
            Save Udhaar
          </button>
        </form>
      </div>

      {/* Live Udhaar Users List */}
      <div className="mt-8">
        <UdhaarList refreshTrigger={refreshKey} />
      </div>
    </div>
  )
}

export default UdhaarCheckForm

// import React from 'react'
// import { useState } from 'react';

// const UdhaarCheckForm = () => {
// const [formData, setFormData] = useState({
//     customerName: "",
//     items: "",
//     totalMoney: "",
//     moneyGiven: "",
//     remainderDate: "",
//   });

//   const handleChange = (e) => {
//     setFormData({ ...formData, [e.target.name]: e.target.value });
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     console.log("Udhaar Details:", formData);
//     alert("Udhaar entry saved ✅");
//     setFormData({
//       customerName: "",
//       items: "",
//       totalMoney: "",
//       moneyGiven: "",
//       remainderDate: "",
//     });
// // //   };


//   return (
   
   




//  <div className="min-h-screen flex justify-center items-center bg-gray-100 p-4">
//      <div className="w-full max-w-lg bg-black p-6 rounded-xl shadow-md">      <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
//           📝 Add Udhaar Entry
//       </h2>

//         <form onSubmit={handleSubmit} className="space-y-4">
//           {/* Customer Name */}           <div>
//             <label className="block text-gray-700 mb-1">Customer Name</label>
//            <input
//               type="text"
//               name="customerName"
//               value={formData.customerName}
//               onChange={handleChange}
//               required
//               className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
//             />
//           </div>

//           {/* Items */}
//           <div>
//             <label className="block text-gray-700 mb-1">Items</label>
//             <input
//               type="text"
//               name="items"
//               value={formData.items}
//               onChange={handleChange}
//               required
//               placeholder="Eg: Biscuits, Chips"
//               className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
//             />
//           </div>

//           {/* Total Money */}
//           <div>
//             <label className="block text-gray-700 mb-1">Total Money</label>
//             <input
//               type="number"
//               name="totalMoney"
//               value={formData.totalMoney}
//               onChange={handleChange}
//               required
//               className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
//             />
//           </div>

//           {/* Money Given */}
//           <div>
//             <label className="block text-gray-700 mb-1">Money Given</label>
//             <input
//               type="number"
//               name="moneyGiven"
//               value={formData.moneyGiven}
//               onChange={handleChange}
//               required
//               className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
//             />
//           </div>

//           {/* Remainder Date */}
//           <div>
//             <label className="block text-gray-700 mb-1">Remainder Date</label>
//             <input
//               type="date"
//               name="remainderDate"
//               value={formData.remainderDate}
//               onChange={handleChange}
//               required
//               className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
//             />
//           </div>

//           {/* Submit Button */}
//           <button
//             type="submit"
//             className="w-full py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
//           >
//             Save Udhaar
//           </button>
//         </form>
//         hwlmeojeeojoej
//       </div>
//     </div>
//   )}
// }


// export default UdhaarCheckForm
