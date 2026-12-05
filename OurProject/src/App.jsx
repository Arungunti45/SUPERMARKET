// 
import React, { Suspense, lazy, useEffect, useState } from 'react'
import Navbar from './Components/Navbar'
import Footer from './Components/Footer'
import Hero from './Components/Hero'
import Home from './Pages/Home'
import { Route, Routes, useLocation } from 'react-router-dom'
import Contact from './Pages/Contact'
import Landing from './Components/Landing'
import MoreDetails from './Components/MoreDetails'
import Profile from './Pages/Profile'
import Notifications from './Pages/Notifications'
import Signup from './Pages/Signup'
import Login from './Pages/Login'
import PaymentComponent from './Pages/PaymentComponent'
import UdhaarForm from './Pages/UdhaarForm'
import UdhaarCheckForm from './Pages/UdhaarCheckForm'
import PrinterDiscovery from './Pages/PrinterDiscovery'
import AddPersnolStore from './Pages/AddPersnolStore'
import AddOwnStore from './Pages/AddOwnStore'

const About = lazy(() => import('./Pages/About'))
const CheckExpires = lazy(() => import('./Pages/CheckExpires'))
const OurStore = lazy(() => import('./Pages/OurStore'))
const UdhaarList = lazy(() => import('./Pages/UdhaarList'))
const BluetoothPrinter = lazy(() => import('./Pages/BluetoothPrinter'))
const YourPostedProducts = lazy(() => import('./Pages/YourPostedProducts'))
const Billing = lazy(() => import('./Pages/Billing'))
const InvoiceHistory = lazy(() => import('./Pages/InvoiceHistory'))
// import ExpiredProducts from './Components/ExpiredProducts'

// YourPostedProducts




const PAGE_TITLES = {
  '/': 'D-Tracker | Smart Supermarket & POS',
  '/home': 'Home | D-Tracker',
  '/about': 'Inventory | D-Tracker',
  '/billing': 'POS Billing | D-Tracker',
  '/invoices': 'Invoices | D-Tracker',
  '/Check-Expires': 'Expiry Alerts | D-Tracker',
  '/ourstore': 'Store Analytics | D-Tracker',
  '/notifications': 'Notifications | D-Tracker',
  '/UdhaarForm': 'Udhaar Ledger | D-Tracker',
  '/udhaarcheckform': 'Add Udhaar | D-Tracker',
  '/udhaarlist': 'Udhaar List | D-Tracker',
  '/bluetoothprinter': 'Printer Setup | D-Tracker',
  '/printerdiscovery': 'Printer Discovery | D-Tracker',
  '/addownstore': 'My Stores | D-Tracker',
  '/yourpostedproducts': 'Posted Products | D-Tracker',
  '/profile': 'Profile | D-Tracker',
  '/Login': 'Login | D-Tracker',
  '/login': 'Login | D-Tracker',
  '/signup': 'Sign Up | D-Tracker',
  '/contact': 'Contact | D-Tracker',
  '/payment': 'Premium | D-Tracker',
};

class RouteErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, errorMsg: error?.message || '' };
  }
  componentDidUpdate(prevProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, errorMsg: '' });
    }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 text-center space-y-3">
          <p className="text-sm font-medium text-gray-700">
            This page failed to load{this.state.errorMsg ? `: ${this.state.errorMsg}` : ' (updated app bundle).'}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition"
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const App = () => {
  const location = useLocation();
  const hasSidebar = Boolean(localStorage.getItem('userToken'));

  useEffect(() => {
    const matched = PAGE_TITLES[location.pathname];
    document.title = matched || 'D-Tracker | Smart Supermarket & POS';
  }, [location.pathname]);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => localStorage.getItem('sidebarCollapsed') === 'true'
  );

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('sidebarCollapsed', String(next));
      return next;
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header>
        <Navbar collapsed={sidebarCollapsed} onToggleCollapse={toggleSidebar} />
      </header>
      <main
        key={location.pathname}
        className={`flex-1 pt-14 lg:pt-16 pb-6 lg:pb-8 bg-gray-50 transition-all duration-200 ${
          !hasSidebar ? '' : sidebarCollapsed ? 'lg:pl-16' : 'lg:pl-60'
        }`}
      >
        <RouteErrorBoundary resetKey={location.pathname}>
        <Suspense fallback={<div className="p-8 text-center text-sm text-gray-500">Loading...</div>}>
        <Routes>
        <Route path="/home" element={<Home/>}></Route>
           <Route path="/about" element={<About/>}></Route>
           {/* <Route path='/products/:id' element={<MoreDetails ProductsData={AllData}/>}></Route> */}
              <Route path="/contact" element={<Contact/>}></Route>
<Route path='/hero' element={<Hero/>}></Route>
<Route path='/' element={<Landing/>}></Route>
<Route path='/MoreDetails/:id' element={<MoreDetails/>}></Route>
<Route path='/Check-Expires' element={<CheckExpires/>}></Route>
<Route path='/ourstore' element={<OurStore/>}></Route>
<Route path='/notifications' element={<Notifications/>}></Route>
<Route path='/profile' element={<Profile/>}></Route>
<Route path='/signup' element={<Signup/>}></Route>
<Route path='/Login' element={<Login/>}></Route>
<Route path='/payment' element={<PaymentComponent/>}></Route>

<Route path='/UdhaarForm' element={<UdhaarForm/>}></Route>
<Route path='/udhaarcheckform' element={<UdhaarCheckForm/>}></Route>
<Route path='/udhaarlist' element={<UdhaarList/>}></Route>
<Route path='/bluetoothprinter' element={<BluetoothPrinter/>}></Route>
<Route path='/printerdiscovery' element={<PrinterDiscovery/>}></Route>
<Route path='/addstore' element={<AddPersnolStore/>}></Route>
<Route path='/addownstore' element={<AddOwnStore/>}></Route>
<Route path='/yourpostedproducts' element={<YourPostedProducts/>}></Route>
<Route path='/billing' element={<Billing/>}></Route>
<Route path='/invoices' element={<InvoiceHistory/>}></Route>





{/* <Route path='/' element={<Features/>}></Route> */}



      </Routes>
      </Suspense>
      </RouteErrorBoundary>
      </main>
      <Footer collapsed={sidebarCollapsed} hasSidebar={hasSidebar} />
    </div>
  )
}

export default App
// https://media.istockphoto.com/id/1347233834/photo/happy-smiling-groceries-or-kirana-merchant-small-business-owner-counting-money-by-looking-at.webp?a=1&b=1&s=612x612&w=0&k=20&c=hvYRLawatOtr6MXwY3dbZJDGAAox9fYuPOj6xfCaF0s=


// https://media.istockphoto.com/id/1347233774/photo/kirana-or-grocery-merchant-busy-measuring-weight-of-pigeon-pea-on-weighing-scale-before.webp?a=1&b=1&s=612x612&w=0&k=20&c=PJpZjIiPOZGhsUh5ccqsWS2Ti-Ee4cDhcqkC8sDgzro=

// https://media.istockphoto.com/id/1360178437/photo/indian-groceries-business-man-noting-orders-while-talking-with-customer-on-mobile-phone-at.webp?a=1&b=1&s=612x612&w=0&k=20&c=95uwiMlLDefTbuAOwWGPzhPH6urZeG_i8LpMkXMF51Y=

// https://media.istockphoto.com/id/1213542890/photo/woman-checking-product-details-online-using-mobile-phone-at-grocery-store.jpg?s=612x612&w=0&k=20&c=T7DZFgTO9DQqZI_ZTNEwm38dnkm-6lDnHFKH7cv_wkE=
