import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Trash2, ShoppingBag } from 'lucide-react'

interface CartItem {
  cake_id: number
  customization: {
    size: string
    flavor: string
    message: string | null
    special_instructions: string | null
  }
  quantity: number
}

interface Cake {
  id: number
  name: string
  base_price: number
  image_url: string
}

export default function CartPage({ onUpdateCart }: { onUpdateCart: () => void }) {
  const navigate = useNavigate()
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [cakes, setCakes] = useState<{ [key: number]: Cake }>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCart()
    fetchCakes()
  }, [])

  const fetchCart = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/cart/1`)
      const data = await response.json()
      setCartItems(data.items || [])
      setLoading(false)
    } catch (error) {
      console.error('Error fetching cart:', error)
      setLoading(false)
    }
  }

  const fetchCakes = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/cakes`)
      const data = await response.json()
      const cakesMap: { [key: number]: Cake } = {}
      data.forEach((cake: Cake) => {
        cakesMap[cake.id] = cake
      })
      setCakes(cakesMap)
    } catch (error) {
      console.error('Error fetching cakes:', error)
    }
  }

  const calculateItemPrice = (item: CartItem) => {
    const cake = cakes[item.cake_id]
    if (!cake) return 0

    const sizeMultiplier = 
      item.customization.size === 'small' ? 1.0 :
      item.customization.size === 'medium' ? 1.5 : 2.0

    return cake.base_price * sizeMultiplier * item.quantity
  }

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => total + calculateItemPrice(item), 0)
  }

  const handleRemoveItem = async (index: number) => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/cart/1/item/${index}`,
        { method: 'DELETE' }
      )
      if (response.ok) {
        await fetchCart()
        onUpdateCart()
      }
    } catch (error) {
      console.error('Error removing item:', error)
    }
  }

  const handleClearCart = async () => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/cart/1`,
        { method: 'DELETE' }
      )
      if (response.ok) {
        await fetchCart()
        onUpdateCart()
      }
    } catch (error) {
      console.error('Error clearing cart:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-xl">Loading cart...</div>
      </div>
    )
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <ShoppingBag className="mx-auto h-16 w-16 text-gray-400 mb-4" />
          <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
          <p className="text-gray-600 mb-8">Add some delicious cakes to get started!</p>
          <Button onClick={() => navigate('/cakes')} className="bg-pink-600 hover:bg-pink-700">
            Browse Cakes
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">Shopping Cart</h1>
        <Button variant="outline" onClick={handleClearCart}>
          Clear Cart
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item, index) => {
            const cake = cakes[item.cake_id]
            if (!cake) return null

            return (
              <Card key={index}>
                <CardContent className="p-6">
                  <div className="flex gap-4">
                    <img
                      src={cake.image_url}
                      alt={cake.name}
                      className="w-24 h-24 object-cover rounded"
                    />
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold mb-2">{cake.name}</h3>
                      <div className="text-sm text-gray-600 space-y-1">
                        <p>Size: {item.customization.size}</p>
                        <p>Flavor: {item.customization.flavor}</p>
                        {item.customization.message && (
                          <p>Message: {item.customization.message}</p>
                        )}
                        {item.customization.special_instructions && (
                          <p>Instructions: {item.customization.special_instructions}</p>
                        )}
                        <p>Quantity: {item.quantity}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-pink-600 mb-4">
                        ${calculateItemPrice(item).toFixed(2)}
                      </p>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleRemoveItem(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-lg">
                <span>Subtotal:</span>
                <span>${calculateTotal().toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-lg">
                <span>Tax (10%):</span>
                <span>${(calculateTotal() * 0.1).toFixed(2)}</span>
              </div>
              <div className="border-t pt-4 flex justify-between text-xl font-bold">
                <span>Total:</span>
                <span className="text-pink-600">${(calculateTotal() * 1.1).toFixed(2)}</span>
              </div>
              <Button
                className="w-full bg-pink-600 hover:bg-pink-700"
                onClick={() => navigate('/checkout')}
              >
                Proceed to Checkout
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
