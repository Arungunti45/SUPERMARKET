import { useEffect, useState } from "react";
import axios from "axios";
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
} from "react-icons/fa";
import { TbFileReport } from "react-icons/tb";
import { Link, useLocation, useNavigate } from "react-router-dom";

const NAV_TABS = [
  { label: "Your-Items", to: "/about", icon: FaListUl },
  { label: "Billing", to: "/billing", icon: FaCashRegister },
  { label: "Check-Expires", to: "/Check-Expires", icon: FaHeart },
  { label: "Our-Store", to: "/ourstore", icon: FaStore },
  { label: "Notifications", to: "/notifications", icon: FaBell, desktopOnly: true },
  { label: "Add Udhaar", to: "/UdhaarForm", icon: TbFileReport },
  { label: "PrintSettings", to: "/bluetoothprinter", icon: FaPrint },
  { label: "AddStore", to: "/addownstore", icon: FaHome },
  { label: "Profile", to: "/profile", icon: FaUserCircle },
];

export default function NavbarLayout() {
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
    axios
      .get("https://supermarket-jn89.onrender.com/api/getAll", {
        headers: { Authorization: `Bearer ${token}` },
      })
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

      {/* Main Navbar (Laptop & Desktop >= 1024px) */}
      <nav
        aria-label="Main navigation"
        className="hidden lg:flex items-center bg-white/95 backdrop-blur border-b border-gray-200 shadow-sm px-6 xl:px-10 h-16 fixed top-0 left-0 w-full z-40"
      >
        <div className="w-full flex items-center justify-between gap-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-xl font-bold text-gray-900 whitespace-nowrap no-underline shrink-0"
          >
            <span className="w-8 h-8 rounded-lg bg-blue-600 text-white inline-flex items-center justify-center text-sm font-extrabold shadow-sm">
              D
            </span>
            <span>D-Tracker</span>
          </Link>
          <ul className="flex items-center m-0 p-0 list-none gap-1 xl:gap-2 text-sm font-medium text-gray-600">
            {tokenFromLs ? (
              NAV_TABS.map((tab) => (
                <li key={tab.to} className="flex items-center">
                  <Link
                    to={tab.to}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg whitespace-nowrap no-underline transition leading-none ${
                      isActive(tab.to)
                        ? "bg-blue-600 text-white font-semibold shadow-sm"
                        : "text-gray-600 hover:text-blue-600 hover:bg-blue-50/70"
                    }`}
                  >
                    {tab.label}
                    {tab.to === "/notifications" && alertCount > 0 && (
                      <span className="ml-1 px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold leading-none">
                        {alertCount > 99 ? "99+" : alertCount}
                      </span>
                    )}
                  </Link>
                </li>
              ))
            ) : (
              <li className="flex items-center">
                <Link
                  to="/Login"
                  className="inline-flex items-center px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold no-underline hover:bg-blue-700 transition leading-none"
                >
                  Login
                </Link>
              </li>
            )}
          </ul>
        </div>
      </nav>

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
