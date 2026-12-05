import { useEffect, useState } from "react";
import api from "../api";
import {
  FaUserCircle,
  FaBell,
  FaHome,
  FaListUl,
  FaHeart,
  FaCog,
  FaStore,
  FaPrint,
  FaCashRegister,
  FaReceipt,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";
import { TbFileReport } from "react-icons/tb";
import { Link, useLocation, useNavigate } from "react-router-dom";

const NAV_TABS = [
  { label: "Inventory", to: "/about", icon: FaListUl },
  { label: "POS Billing", to: "/billing", icon: FaCashRegister },
  { label: "Invoices", to: "/invoices", icon: FaReceipt },
  { label: "Expiry Alerts", to: "/Check-Expires", icon: FaHeart },
  { label: "Store Analytics", to: "/ourstore", icon: FaStore },
  { label: "Notifications", to: "/notifications", icon: FaBell, desktopOnly: true },
  { label: "Udhaar Ledger", to: "/UdhaarForm", icon: TbFileReport },
  { label: "Printer Setup", to: "/bluetoothprinter", icon: FaPrint },
  { label: "My Stores", to: "/addownstore", icon: FaHome },
  { label: "Profile", to: "/profile", icon: FaUserCircle },
];

export default function NavbarLayout({ collapsed = false, onToggleCollapse }) {
  const tokenFromLs = JSON.parse(localStorage.getItem("userToken"));
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [alertCount, setAlertCount] = useState(0);

  useEffect(() => {
    const token = tokenFromLs?.token;
    if (!token) {
      setAlertCount(0);
      return;
    }
    api
      .get("/api/getAll")
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : [];
        const today = new Date();
        const count = list.filter((item) => {
          const lowStock = Number(item.productQuantity) <= 10;
          const daysLeft = Math.floor(
            (new Date(item.ProductExpiry) - today) / (1000 * 60 * 60 * 24)
          );
          const expiringSoon = daysLeft >= 0 && daysLeft <= 7;
          return lowStock || expiringSoon;
        }).length;
        setAlertCount(count);
      })
      .catch(() => {});
  }, [pathname, tokenFromLs?.token]);

  const isActive = (path) => pathname.toLowerCase() === path.toLowerCase();

  return (
    <div className="relative bg-gray-100">
      {/* Top Navbar (Mobile & Tablet < 1024px) */}
      <nav
        aria-label="Mobile top bar"
        className="fixed top-0 left-0 w-full h-14 bg-white/95 backdrop-blur border-b border-gray-200 shadow-sm flex items-center justify-between px-4 z-50 lg:hidden"
      >
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-lg font-bold text-gray-900 tracking-tight no-underline"
        >
          <span className="w-8 h-8 rounded-lg bg-blue-600 text-white inline-flex items-center justify-center text-sm font-extrabold">
            D
          </span>
          <span>D-Tracker</span>
        </Link>

        <div className="flex items-center gap-3">
          {tokenFromLs ? (
            <>
              <button
                type="button"
                onClick={() => navigate("/notifications")}
                aria-label="Notifications"
                className={`relative p-1.5 rounded-full transition ${
                  isActive("/notifications") ? "bg-blue-50 text-blue-600" : "text-blue-500 hover:bg-gray-100"
                }`}
              >
                <FaBell className="text-xl" />
                {alertCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {alertCount > 99 ? "99+" : alertCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => navigate("/profile")}
                aria-label="Profile"
                className={`p-1.5 rounded-full transition ${
                  isActive("/profile") ? "bg-blue-50 text-blue-600" : "text-blue-500 hover:bg-gray-100"
                }`}
              >
                <FaUserCircle className="text-2xl" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => navigate("/Login")}
              className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition"
            >
              Login
            </button>
          )}
        </div>
      </nav>

      {/* Left Sidebar (Laptop & Desktop >= 1024px, only when logged in) */}
      {tokenFromLs && (
        <aside
          aria-label="Main navigation"
          className={`hidden lg:flex flex-col bg-white/95 backdrop-blur border-r border-gray-200 shadow-sm h-screen fixed top-0 left-0 z-40 transition-all duration-200 ${
            collapsed ? "w-16" : "w-60"
          }`}
        >
          <div className="px-3.5 h-16 flex items-center justify-between border-b border-gray-200 shrink-0">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 text-xl font-bold text-gray-900 whitespace-nowrap no-underline overflow-hidden"
            >
              <span className="w-8 h-8 rounded-lg bg-blue-600 text-white inline-flex items-center justify-center text-sm font-extrabold shadow-sm shrink-0">
                D
              </span>
              {!collapsed && <span>D-Tracker</span>}
            </Link>
            {onToggleCollapse && (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                className="p-1.5 rounded-lg text-gray-500 hover:text-blue-600 hover:bg-blue-50 transition"
              >
                {collapsed ? <FaChevronRight className="text-xs" /> : <FaChevronLeft className="text-xs" />}
              </button>
            )}
          </div>

          <nav className="flex-1 overflow-y-auto px-2.5 py-4">
            <ul className="flex flex-col m-0 p-0 list-none gap-1 text-sm font-medium text-gray-600">
              {NAV_TABS.map((tab) => {
                const Icon = tab.icon || FaCog;
                const active = isActive(tab.to);
                return (
                  <li key={tab.to}>
                    <Link
                      to={tab.to}
                      title={collapsed ? tab.label : undefined}
                      className={`flex items-center ${
                        collapsed ? "justify-center px-2" : "justify-between px-3.5"
                      } gap-2.5 py-2.5 rounded-xl whitespace-nowrap no-underline transition relative ${
                        active
                          ? "bg-blue-600 text-white font-semibold shadow-sm"
                          : "text-gray-600 hover:text-blue-600 hover:bg-blue-50/70"
                      }`}
                    >
                      <span className="inline-flex items-center gap-3">
                        <Icon className="text-base shrink-0" />
                        {!collapsed && <span>{tab.label}</span>}
                      </span>
                      {tab.to === "/notifications" && alertCount > 0 && (
                        <span
                          className={`${
                            collapsed ? "absolute top-1 right-1 px-1" : "px-2"
                          } py-0.5 rounded-full text-[10px] font-bold leading-none ${
                            active ? "bg-white text-blue-600" : "bg-rose-600 text-white"
                          }`}
                        >
                          {alertCount > 99 ? "99+" : alertCount}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>
      )}

      {/* Desktop Top Navbar (>= 1024px) */}
      <header
        aria-label="Top navigation bar"
        className={`hidden lg:flex items-center justify-between fixed top-0 right-0 h-16 bg-white/95 backdrop-blur border-b border-gray-200 shadow-sm px-6 z-30 transition-all duration-200 ${
          !tokenFromLs ? "left-0" : collapsed ? "left-16" : "left-60"
        }`}
      >
        <div className="flex items-center gap-3">
          {!tokenFromLs ? (
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 text-xl font-bold text-gray-900 whitespace-nowrap no-underline"
            >
              <span className="w-8 h-8 rounded-lg bg-blue-600 text-white inline-flex items-center justify-center text-sm font-extrabold shadow-sm">
                D
              </span>
              <span>D-Tracker</span>
            </Link>
          ) : (
            <h2 className="text-base font-bold text-gray-800 m-0">
              {NAV_TABS.find((t) => isActive(t.to))?.label || "D-Tracker"}
            </h2>
          )}
        </div>

        <div className="flex items-center gap-3">
          {tokenFromLs ? (
            <>
              <button
                type="button"
                onClick={() => navigate("/billing")}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition"
              >
                <FaCashRegister className="text-sm" />
                <span>New Bill</span>
              </button>
              <button
                type="button"
                onClick={() => navigate("/notifications")}
                aria-label="Notifications"
                className={`relative p-2 rounded-full transition ${
                  isActive("/notifications")
                    ? "bg-blue-50 text-blue-600"
                    : "text-gray-600 hover:bg-gray-100 hover:text-blue-600"
                }`}
              >
                <FaBell className="text-lg" />
                {alertCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {alertCount > 99 ? "99+" : alertCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => navigate("/profile")}
                aria-label="Profile"
                className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl transition ${
                  isActive("/profile")
                    ? "bg-blue-50 text-blue-600 font-semibold"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <FaUserCircle className="text-xl text-blue-600" />
                <span className="text-xs font-semibold">
                  {tokenFromLs?.user?.name || "Account"}
                </span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => navigate("/Login")}
              className="px-4 py-1.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition"
            >
              Login
            </button>
          )}
        </div>
      </header>

      {/* Bottom Tab Bar (Mobile & Tablet < 1024px) */}
      {tokenFromLs ? (
        <nav
          aria-label="Mobile bottom tabs"
          className="fixed bottom-0 left-0 w-full bg-white/95 backdrop-blur border-t border-gray-200 shadow-[0_-2px_10px_rgba(0,0,0,0.06)] px-2 py-2 overflow-x-auto lg:hidden z-50"
        >
          <div className="flex items-center justify-between sm:justify-around gap-2 min-w-max px-2">
            {NAV_TABS.filter((tab) => !tab.desktopOnly).map((tab) => {
              const Icon = tab.icon || FaCog;
              const active = isActive(tab.to);
              return (
                <button
                  type="button"
                  key={tab.to}
                  onClick={() => navigate(tab.to)}
                  className={`flex flex-col items-center justify-center px-3 py-1 rounded-xl transition min-w-[68px] ${
                    active
                      ? "text-blue-600 bg-blue-50 font-semibold"
                      : "text-gray-600 hover:text-blue-600"
                  }`}
                >
                  <Icon className="text-lg mb-0.5" />
                  <span className="text-[11px] whitespace-nowrap">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      ) : (
        <nav
          aria-label="Mobile login bar"
          className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 p-3 lg:hidden z-50 flex justify-center"
        >
          <button
            type="button"
            onClick={() => navigate("/Login")}
            className="w-full max-w-xs py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition"
          >
            Login
          </button>
        </nav>
      )}
    </div>
  );
}
