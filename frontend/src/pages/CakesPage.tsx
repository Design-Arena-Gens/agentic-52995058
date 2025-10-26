import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

interface Cake {
  id: number
  name: string
  description: string
  base_price: number
  image_url: string
  category: string
  available: boolean
}

export default function CakesPage() {
  const [cakes, setCakes] = useState<Cake[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCakes()
    fetchCategories()
  }, [])

  const fetchCakes = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/cakes`)
      const data = await response.json()
      setCakes(data)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching cakes:', error)
      setLoading(false)
    }
  }

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/categories`)
      const data = await response.json()
      setCategories(data)
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }

  const filteredCakes = selectedCategory === 'all' 
    ? cakes 
    : cakes.filter(cake => cake.category === selectedCategory)

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-xl">Loading cakes...</div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-4xl font-bold mb-8">Our Cakes</h1>

      <div className="mb-8 flex gap-2 flex-wrap">
        <Button
          variant={selectedCategory === 'all' ? 'default' : 'outline'}
          onClick={() => setSelectedCategory('all')}
        >
          All Cakes
        </Button>
        {categories.map(category => (
          <Button
            key={category}
            variant={selectedCategory === category ? 'default' : 'outline'}
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCakes.map(cake => (
          <Card key={cake.id} className="overflow-hidden">
            <img 
              src={cake.image_url} 
              alt={cake.name}
              className="w-full h-48 object-cover"
            />
            <CardHeader>
              <CardTitle>{cake.name}</CardTitle>
              <CardDescription>{cake.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-pink-600">
                ${cake.base_price.toFixed(2)}
              </p>
              <p className="text-sm text-gray-500 mt-1">Starting price</p>
            </CardContent>
            <CardFooter>
              <Link to={`/cakes/${cake.id}`} className="w-full">
                <Button className="w-full bg-pink-600 hover:bg-pink-700">
                  View Details & Customize
                </Button>
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>

      {filteredCakes.length === 0 && (
        <div className="text-center py-12">
          <p className="text-xl text-gray-500">No cakes found in this category</p>
        </div>
      )}
    </div>
  )
}
