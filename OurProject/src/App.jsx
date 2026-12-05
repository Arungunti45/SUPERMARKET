// 
import React, { Suspense, lazy, useState } from 'react'
import Navbar from './Components/Navbar'
import Hero from './Components/Hero'
import Home from './Pages/Home'
import { Route,Routes } from 'react-router-dom'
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




const App = () => {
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
        className={`flex-1 pt-14 lg:pt-16 pb-24 lg:pb-8 bg-gray-50 transition-all duration-200 ${
          sidebarCollapsed ? 'lg:pl-16' : 'lg:pl-60'
        }`}
      >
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
      </main>

      {/* <Hero></Hero> */}
    
     {/* <ExpiredProducts></ExpiredProducts> */}
    </div>
  )
}

export default App
// https://media.istockphoto.com/id/1347233834/photo/happy-smiling-groceries-or-kirana-merchant-small-business-owner-counting-money-by-looking-at.webp?a=1&b=1&s=612x612&w=0&k=20&c=hvYRLawatOtr6MXwY3dbZJDGAAox9fYuPOj6xfCaF0s=


// https://media.istockphoto.com/id/1347233774/photo/kirana-or-grocery-merchant-busy-measuring-weight-of-pigeon-pea-on-weighing-scale-before.webp?a=1&b=1&s=612x612&w=0&k=20&c=PJpZjIiPOZGhsUh5ccqsWS2Ti-Ee4cDhcqkC8sDgzro=

// https://media.istockphoto.com/id/1360178437/photo/indian-groceries-business-man-noting-orders-while-talking-with-customer-on-mobile-phone-at.webp?a=1&b=1&s=612x612&w=0&k=20&c=95uwiMlLDefTbuAOwWGPzhPH6urZeG_i8LpMkXMF51Y=

// https://media.istockphoto.com/id/1213542890/photo/woman-checking-product-details-online-using-mobile-phone-at-grocery-store.jpg?s=612x612&w=0&k=20&c=T7DZFgTO9DQqZI_ZTNEwm38dnkm-6lDnHFKH7cv_wkE=
