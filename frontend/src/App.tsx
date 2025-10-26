import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import { ShoppingCart, User, Package } from 'lucide-react'
import HomePage from './pages/HomePage'
import CakesPage from './pages/CakesPage'
import CakeDetailPage from './pages/CakeDetailPage'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import OrdersPage from './pages/OrdersPage'
import AdminPage from './pages/AdminPage'

function App() {
  const [cartCount, setCartCount] = useState(0)
  const [userId] = useState(1)

  useEffect(() => {
    fetchCartCount()
  }, [])

  const fetchCartCount = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/cart/${userId}`)
      const data = await response.json()
      setCartCount(data.items?.length || 0)
    } catch (error) {
      console.error('Error fetching cart:', error)
    }
  }

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex space-x-8">
                <Link to="/" className="flex items-center text-xl font-bold text-pink-600">
                  <Package className="mr-2" />
                  SweetBite
                </Link>
                <Link to="/cakes" className="flex items-center text-gray-700 hover:text-pink-600">
                  Browse Cakes
                </Link>
                <Link to="/orders" className="flex items-center text-gray-700 hover:text-pink-600">
                  My Orders
                </Link>
                <Link to="/admin" className="flex items-center text-gray-700 hover:text-pink-600">
                  Admin
                </Link>
              </div>
              <div className="flex items-center space-x-4">
                <Link to="/cart" className="relative flex items-center text-gray-700 hover:text-pink-600">
                  <ShoppingCart />
                  {cartCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-pink-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
                      {cartCount}
                    </span>
                  )}
                </Link>
                <div className="flex items-center text-gray-700">
                  <User />
                </div>
              </div>
            </div>
          </div>
        </nav>

        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/cakes" element={<CakesPage />} />
          <Route path="/cakes/:id" element={<CakeDetailPage onAddToCart={fetchCartCount} />} />
          <Route path="/cart" element={<CartPage onUpdateCart={fetchCartCount} />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App
