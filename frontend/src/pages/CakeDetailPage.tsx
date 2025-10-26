import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ArrowLeft, Plus, Minus } from 'lucide-react'

interface Cake {
  id: number
  name: string
  description: string
  base_price: number
  image_url: string
  category: string
  available: boolean
}

export default function CakeDetailPage({ onAddToCart }: { onAddToCart: () => void }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [cake, setCake] = useState<Cake | null>(null)
  const [size, setSize] = useState('medium')
  const [flavor, setFlavor] = useState('chocolate')
  const [message, setMessage] = useState('')
  const [specialInstructions, setSpecialInstructions] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [calculatedPrice, setCalculatedPrice] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCake()
  }, [id])

  useEffect(() => {
    if (cake) {
      calculatePrice()
    }
  }, [cake, size, quantity])

  const fetchCake = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/cakes/${id}`)
      const data = await response.json()
      setCake(data)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching cake:', error)
      setLoading(false)
    }
  }

  const calculatePrice = async () => {
    if (!cake) return
    
    const sizeMultiplier = size === 'small' ? 1.0 : size === 'medium' ? 1.5 : 2.0
    const price = cake.base_price * sizeMultiplier * quantity
    setCalculatedPrice(price)
  }

  const handleAddToCart = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/cart/1`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          cake_id: parseInt(id!),
          customization: {
            size,
            flavor,
            message: message || null,
            special_instructions: specialInstructions || null,
          },
          quantity,
        }),
      })

      if (response.ok) {
        onAddToCart()
        navigate('/cart')
      }
    } catch (error) {
      console.error('Error adding to cart:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    )
  }

  if (!cake) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-xl">Cake not found</div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Button variant="ghost" onClick={() => navigate('/cakes')} className="mb-4">
        <ArrowLeft className="mr-2" /> Back to Cakes
      </Button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <img 
            src={cake.image_url} 
            alt={cake.name}
            className="w-full rounded-lg shadow-lg"
          />
        </div>

        <div>
          <h1 className="text-4xl font-bold mb-4">{cake.name}</h1>
          <p className="text-gray-600 mb-6">{cake.description}</p>
          <p className="text-3xl font-bold text-pink-600 mb-8">
            ${cake.base_price.toFixed(2)} <span className="text-lg text-gray-500">starting price</span>
          </p>

          <Card>
            <CardHeader>
              <CardTitle>Customize Your Cake</CardTitle>
              <CardDescription>Personalize your order</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="size">Size</Label>
                <Select value={size} onValueChange={setSize}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="small">Small (serves 6-8)</SelectItem>
                    <SelectItem value="medium">Medium (serves 10-12)</SelectItem>
                    <SelectItem value="large">Large (serves 15-20)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="flavor">Flavor</Label>
                <Select value={flavor} onValueChange={setFlavor}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="chocolate">Chocolate</SelectItem>
                    <SelectItem value="vanilla">Vanilla</SelectItem>
                    <SelectItem value="strawberry">Strawberry</SelectItem>
                    <SelectItem value="lemon">Lemon</SelectItem>
                    <SelectItem value="red-velvet">Red Velvet</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="message">Custom Message (Optional)</Label>
                <Input
                  id="message"
                  placeholder="e.g., Happy Birthday!"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="instructions">Special Instructions (Optional)</Label>
                <Textarea
                  id="instructions"
                  placeholder="Any special requests or dietary requirements"
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                />
              </div>

              <div>
                <Label>Quantity</Label>
                <div className="flex items-center gap-4 mt-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="text-xl font-semibold w-12 text-center">{quantity}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="pt-4 border-t">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-lg font-semibold">Total Price:</span>
                  <span className="text-2xl font-bold text-pink-600">
                    ${calculatedPrice.toFixed(2)}
                  </span>
                </div>
                <Button 
                  className="w-full bg-pink-600 hover:bg-pink-700"
                  onClick={handleAddToCart}
                >
                  Add to Cart
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
