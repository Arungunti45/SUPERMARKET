import React, { useState, useEffect } from "react";
import axios from "axios";
import { Printer, Bluetooth, Trash2, CheckCircle2, AlertCircle, Settings } from "lucide-react";
import { API_BASE_URL } from "../config";
import { useNotification } from "../Context/NotificationContext";

const DEFAULT_SETTINGS = {
  storeName: "DukaanTrack Supermarket",
  storeSubtitle: "Fresh Groceries & Daily Needs",
  footerText: "Thank you for shopping with us!",
  paperWidth: "58mm",
};

const BluetoothPrinter = () => {
  const { toast, confirmDialog } = useNotification();
  const [device, setDevice] = useState(null);
  const [connected, setConnected] = useState(false);
  const [alldata, setAlldata] = useState([]);
  const [settings, setSettings] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("printerSettings") || "null");
      return saved ? { ...DEFAULT_SETTINGS, ...saved } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const data = JSON.parse(localStorage.getItem("userToken"));
  const userToken = data?.token;

  const fetchData = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/getprintdetails`, {
        headers: { Authorization: `Bearer ${userToken}` },
      });
      setAlldata(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error fetching print queue:", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const saveSettings = (next) => {
    setSettings(next);
    localStorage.setItem("printerSettings", JSON.stringify(next));
  };

  const connectPrinter = async () => {
    if (!navigator.bluetooth) {
      toast.error("Web Bluetooth is not supported in this browser. Use Chrome or Edge.");
      return;
    }
    try {
      const btDevice = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: [0x18f0],
      });

      await btDevice.gatt.connect();
      setDevice(btDevice);
      setConnected(true);
      toast.success(`Connected to ${btDevice.name || "Bluetooth Printer"}`);
    } catch (error) {
      console.error("Error connecting:", error);
      toast.warning("Printer connection cancelled or failed");
    }
  };

  const sendEscPosText = async (text) => {
    const service = await device.gatt.getPrimaryService(0x18f0);
    const characteristic = await service.getCharacteristic(0x2af1);
    const encoder = new TextEncoder();
    const bytes = encoder.encode(text);

    const chunkSize = 200;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      await characteristic.writeValue(bytes.slice(i, i + chunkSize));
    }

    const cutCommand = new Uint8Array([0x1d, 0x56, 0x00]);
    await characteristic.writeValue(cutCommand);
  };

  const printTestPage = async () => {
    if (!device || !connected) {
      toast.warning("Please connect to a printer first!");
      return;
    }
    try {
      const ESC = "\x1B";
      const alignCenter = ESC + "a" + "\x01";
      const boldOn = ESC + "E" + "\x01";
      const boldOff = ESC + "E" + "\x00";
      const testBill =
        alignCenter +
        boldOn +
        `${settings.storeName}\n` +
        boldOff +
        `${settings.storeSubtitle}\n` +
        "--------------------------------\n" +
        "Printer Test Successful!\n" +
        `Paper Width: ${settings.paperWidth}\n` +
        `${new Date().toLocaleString()}\n` +
        "--------------------------------\n" +
        `${settings.footerText}\n\n\n`;
      await sendEscPosText(testBill);
      toast.success("Test receipt printed!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to send test print");
    }
  };

  const printBill = async () => {
    if (!device || !connected) {
      toast.warning("Please connect to a printer first!");
      return;
    }
    if (alldata.length === 0) {
      toast.warning("Print queue is empty");
      return;
    }

    try {
      const ESC = "\x1B";
      const alignCenter = ESC + "a" + "\x01";
      const alignLeft = ESC + "a" + "\x00";
      const boldOn = ESC + "E" + "\x01";
      const boldOff = ESC + "E" + "\x00";
      const doubleHeight = ESC + "!" + "\x10";
      const doubleWidth = ESC + "!" + "\x20";
      const normal = ESC + "!" + "\x00";

      let bill = "";
      bill +=
        alignCenter +
        boldOn +
        doubleHeight +
        `${settings.storeName}\n` +
        normal +
        boldOff;
      if (settings.storeSubtitle) {
        bill += `${settings.storeSubtitle}\n`;
      }
      bill += "--------------------------------\n";
      bill += alignLeft + boldOn + "No Product     Qty  Price  Total\n" + boldOff;
      bill += "--------------------------------\n";

      let grandTotal = 0;
      alldata.forEach((item, index) => {
        const productName = (item.productName || "").substring(0, 10).padEnd(10, " ");
        const qty = (item.quantity || 1).toString().padStart(3, " ");
        const price = (item.actualPrice || 0).toString().padStart(5, " ");
        const total = ((item.actualPrice || 0) * (item.quantity || 1))
          .toString()
          .padStart(6, " ");

        grandTotal += (item.actualPrice || 0) * (item.quantity || 1);
        bill += `${(index + 1).toString().padEnd(2, " ")} ${productName} ${qty} ${price} ${total}\n`;
      });

      bill += "--------------------------------\n";
      bill += boldOn + doubleWidth + `Grand Total: Rs ${grandTotal}\n` + normal + boldOff;
      bill += "--------------------------------\n";
      bill += alignCenter + boldOn + `${settings.footerText}\n\n\n` + boldOff;

      await sendEscPosText(bill);

      await axios.delete(`${API_BASE_URL}/api/deletebillprint`, {
        headers: { Authorization: `Bearer ${userToken}` },
      });

      fetchData();
      toast.success("Bill printed & queue cleared!");
    } catch (error) {
      console.error("Error printing:", error);
      toast.error("Failed to print bill");
    }
  };

  const handleDelete = async () => {
    const ok = await confirmDialog({
      title: "Clear Bill Items",
      message: "Are you sure you want to remove all items from the print queue?",
      confirmText: "Clear All",
      cancelText: "Cancel",
      variant: "danger",
    });
    if (!ok) return;

    try {
      await axios.delete(`${API_BASE_URL}/api/deletebillitems`, {
        headers: { Authorization: `Bearer ${userToken}` },
      });
      toast.success("Print queue cleared");
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error("Failed to clear print queue");
    }
  };

  const queueTotal = alldata.reduce(
    (sum, item) => sum + (Number(item.actualPrice) || 0) * (Number(item.quantity) || 1),
    0
  );

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
          <Printer className="w-6 h-6 text-blue-600" />
          <span>Printer Setup &amp; Thermal Queue</span>
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Connect a Bluetooth ESC/POS thermal printer, customize your receipt header, and print queued bills.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Connection & Receipt Settings */}
        <div className="lg:col-span-6 space-y-6">
          {/* Connection Card */}
          <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <Bluetooth className="w-5 h-5 text-blue-600" />
                <span>Bluetooth Printer</span>
              </h2>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${
                  connected
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {connected ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Connected{device?.name ? `: ${device.name}` : ""}
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-3.5 h-3.5" />
                    Not Connected
                  </>
                )}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={connectPrinter}
                className={`flex-1 px-4 py-2.5 rounded-xl font-semibold text-sm shadow-sm transition ${
                  connected
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                    : "bg-blue-600 hover:bg-blue-700 text-white"
                }`}
              >
                {connected ? "Reconnect Printer" : "Connect Printer"}
              </button>
              <button
                type="button"
                onClick={printTestPage}
                disabled={!connected}
                className="px-4 py-2.5 rounded-xl font-semibold text-sm border border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-700 disabled:opacity-50 transition"
              >
                Test Print
              </button>
            </div>
          </div>

          {/* Receipt Settings */}
          <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm p-5 space-y-4">
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <Settings className="w-5 h-5 text-indigo-600" />
              <span>Receipt Format Settings</span>
            </h2>

            <div className="space-y-3 text-sm">
              <div>
                <label className="block font-medium text-gray-700 mb-1">Store Name</label>
                <input
                  type="text"
                  value={settings.storeName}
                  onChange={(e) => saveSettings({ ...settings, storeName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block font-medium text-gray-700 mb-1">
                  Tagline / Address
                </label>
                <input
                  type="text"
                  value={settings.storeSubtitle}
                  onChange={(e) => saveSettings({ ...settings, storeSubtitle: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block font-medium text-gray-700 mb-1">Footer Message</label>
                <input
                  type="text"
                  value={settings.footerText}
                  onChange={(e) => saveSettings({ ...settings, footerText: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block font-medium text-gray-700 mb-1">Paper Width</label>
                <div className="grid grid-cols-2 gap-2">
                  {["58mm", "80mm"].map((size) => (
                    <button
                      type="button"
                      key={size}
                      onClick={() => saveSettings({ ...settings, paperWidth: size })}
                      className={`py-2 rounded-xl text-xs font-semibold border transition ${
                        settings.paperWidth === size
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                      }`}
                    >
                      {size} Thermal Roll
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Print Queue & Receipt Preview */}
        <div className="lg:col-span-6 space-y-6">
          {/* Print Queue */}
          <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-gray-900">
                Print Queue ({alldata.length})
              </h2>
              {alldata.length > 0 && (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 bg-rose-50 px-3 py-1.5 rounded-lg border border-rose-200 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear Queue
                </button>
              )}
            </div>

            {alldata.length === 0 ? (
              <div className="text-center py-8 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                <p className="text-sm font-medium text-gray-500">No items in print queue</p>
                <p className="text-xs text-gray-400 mt-1">
                  Items added from POS Billing or Inventory quick-deduct appear here.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-gray-100 max-h-56 overflow-y-auto">
                {alldata.map((item, index) => (
                  <li
                    key={index}
                    className="py-2.5 flex items-center justify-between text-sm text-gray-700"
                  >
                    <span className="font-medium">{item.productName}</span>
                    <span className="text-gray-900 font-semibold">
                      Qty: {item.quantity || 1} × ₹{item.actualPrice}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <button
              type="button"
              onClick={printBill}
              disabled={!connected || alldata.length === 0}
              className="w-full py-2.5 px-4 rounded-xl font-semibold text-sm shadow-sm transition bg-indigo-600 hover:bg-indigo-700 text-white disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
            >
              Print Queued Bill {alldata.length > 0 ? `(₹${queueTotal})` : ""}
            </button>
          </div>

          {/* Live Receipt Preview */}
          <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
              Live Receipt Preview ({settings.paperWidth})
            </p>
            <div className="mx-auto max-w-[260px] bg-gray-50 border border-dashed border-gray-300 rounded-lg p-4 font-mono text-xs text-gray-800 space-y-1.5">
              <p className="text-center font-bold text-sm m-0">{settings.storeName}</p>
              {settings.storeSubtitle && (
                <p className="text-center text-[11px] text-gray-500 m-0">
                  {settings.storeSubtitle}
                </p>
              )}
              <div className="border-t border-dashed border-gray-300 my-2" />
              {alldata.length > 0 ? (
                alldata.slice(0, 4).map((item, i) => (
                  <div key={i} className="flex justify-between">
                    <span className="truncate max-w-[140px]">
                      {item.productName} ×{item.quantity || 1}
                    </span>
                    <span>₹{(item.actualPrice || 0) * (item.quantity || 1)}</span>
                  </div>
                ))
              ) : (
                <div className="flex justify-between text-gray-400">
                  <span>Sample Item ×1</span>
                  <span>₹50</span>
                </div>
              )}
              <div className="border-t border-dashed border-gray-300 my-2" />
              <div className="flex justify-between font-bold">
                <span>TOTAL</span>
                <span>₹{alldata.length > 0 ? queueTotal : 50}</span>
              </div>
              <p className="text-center text-[11px] text-gray-500 pt-2 m-0">
                {settings.footerText}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BluetoothPrinter;
