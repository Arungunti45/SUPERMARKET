import React from "react";
import { Link } from "react-router-dom";

const Footer = ({ collapsed = false, hasSidebar = true }) => {
  const year = new Date().getFullYear();

  if (hasSidebar) {
    return (
      <footer
        className={`bg-white border-t border-gray-200 text-gray-500 pb-20 lg:pb-0 transition-all duration-200 ${
          collapsed ? "lg:pl-16" : "lg:pl-60"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <p className="m-0 font-medium text-gray-600">
            © {year} D-Tracker (DukaanTrack). All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link to="/about" className="text-gray-500 hover:text-blue-600 no-underline transition">
              Inventory
            </Link>
            <Link to="/billing" className="text-gray-500 hover:text-blue-600 no-underline transition">
              POS Billing
            </Link>
            <Link to="/contact" className="text-gray-500 hover:text-blue-600 no-underline transition">
              Support
            </Link>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="bg-white border-t border-gray-200 text-gray-600 pb-20 lg:pb-0 transition-all duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          {/* Brand */}
          <div className="space-y-2.5">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 text-lg font-bold text-gray-900 no-underline"
            >
              <span className="w-8 h-8 rounded-lg bg-blue-600 text-white inline-flex items-center justify-center text-sm font-extrabold shadow-sm">
                D
              </span>
              <span>D-Tracker</span>
            </Link>
            <p className="text-sm text-gray-500 leading-relaxed max-w-xs">
              Smart supermarket inventory, POS billing, expiry alerts, and Udhaar management.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900 mb-3">
              Store Operations
            </h3>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm m-0 p-0 list-none">
              <li>
                <Link to="/about" className="text-gray-600 hover:text-blue-600 no-underline transition">
                  Inventory
                </Link>
              </li>
              <li>
                <Link to="/billing" className="text-gray-600 hover:text-blue-600 no-underline transition">
                  POS Billing
                </Link>
              </li>
              <li>
                <Link to="/invoices" className="text-gray-600 hover:text-blue-600 no-underline transition">
                  Invoices
                </Link>
              </li>
              <li>
                <Link to="/Check-Expires" className="text-gray-600 hover:text-blue-600 no-underline transition">
                  Expiry Alerts
                </Link>
              </li>
              <li>
                <Link to="/ourstore" className="text-gray-600 hover:text-blue-600 no-underline transition">
                  Store Analytics
                </Link>
              </li>
              <li>
                <Link to="/UdhaarForm" className="text-gray-600 hover:text-blue-600 no-underline transition">
                  Udhaar Ledger
                </Link>
              </li>
            </ul>
          </div>

          {/* Tools & Account */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900 mb-3">
              Settings & Support
            </h3>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm m-0 p-0 list-none">
              <li>
                <Link to="/bluetoothprinter" className="text-gray-600 hover:text-blue-600 no-underline transition">
                  Printer Setup
                </Link>
              </li>
              <li>
                <Link to="/addownstore" className="text-gray-600 hover:text-blue-600 no-underline transition">
                  My Stores
                </Link>
              </li>
              <li>
                <Link to="/notifications" className="text-gray-600 hover:text-blue-600 no-underline transition">
                  Notifications
                </Link>
              </li>
              <li>
                <Link to="/profile" className="text-gray-600 hover:text-blue-600 no-underline transition">
                  Profile
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-gray-600 hover:text-blue-600 no-underline transition">
                  Contact
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="mt-8 pt-5 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
          <p className="m-0">© {year} D-Tracker (DukaanTrack). All rights reserved.</p>
          <p className="m-0">Built for fast retail &amp; supermarket billing</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
