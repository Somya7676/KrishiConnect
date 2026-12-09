
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Leaf, LogOut, UserRound } from 'lucide-react'
import { getToken, TOKEN_KEY } from '../services/api'
import './Navbar.css'

export default function Navbar() {
  const navigate = useNavigate()
  const loggedIn = Boolean(getToken())

  function logout() {
    sessionStorage.removeItem(TOKEN_KEY)
    sessionStorage.removeItem('token')
    navigate('/login')
  }

  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Link to="/" className="brand">
          <span className="brand-mark"><Leaf size={23} /></span>
          <span>
            Krishi<span>Connect</span>
            <small>GROWING TOGETHER</small>
          </span>
        </Link>

        <nav className="main-nav">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/marketplace">Marketplace</NavLink>
          <NavLink to="/sell">Sell Product</NavLink>

          {loggedIn && (
            <NavLink to="/my-products">My Products</NavLink>
          )}
        </nav>

        <div className="nav-actions">
          {loggedIn ? (
            <>

              <Link className="nav-account" to="/profile">
                <UserRound size={17} /> My Profile
              </Link>

              <button className="nav-login" onClick={logout}>
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link className="nav-login" to="/login">Login</Link>
              <Link className="nav-cta" to="/register">Get Started</Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
