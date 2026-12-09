import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import Marketplace from './pages/Marketplace'
import SellProduct from './pages/SellProduct'
import ProductDetails from './pages/ProductDetails'
import MyProducts from './pages/MyProducts'
import { getToken } from './services/api'
import Profile from './pages/Profile'

function Guard({ children }) {
  return getToken() ? children : <Navigate to="/login" replace />
}
export default function App() {
  return <div className="app-shell">
    <Navbar />
    <main className="page-main">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/marketplace" element={<Marketplace />} />
        <Route path="/category/:category" element={<Marketplace />} />
        <Route path="/sell" element={<Guard><SellProduct /></Guard>} />
        <Route path="/my-products" element={<Guard><MyProducts /></Guard>} />
        <Route path="/profile" element={<Guard><Profile /></Guard>} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </main>
    <Footer />
  </div>
}
