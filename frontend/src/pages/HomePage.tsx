import { Link } from 'react-router-dom'
import { ArrowRight, Cake, ShoppingBag, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <div className="bg-gradient-to-r from-pink-500 to-purple-600 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-5xl font-bold mb-6">Welcome to SweetBite</h1>
            <p className="text-xl mb-8">Your favorite online cake ordering system</p>
            <Link to="/cakes">
              <Button size="lg" className="bg-white text-pink-600 hover:bg-gray-100">
                Browse Our Cakes <ArrowRight className="ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Why Choose SweetBite?</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center p-6 bg-white rounded-lg shadow-md">
            <div className="flex justify-center mb-4">
              <Cake className="w-12 h-12 text-pink-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Custom Cakes</h3>
            <p className="text-gray-600">Personalize your cake with custom messages and flavors</p>
          </div>
          <div className="text-center p-6 bg-white rounded-lg shadow-md">
            <div className="flex justify-center mb-4">
              <ShoppingBag className="w-12 h-12 text-pink-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Easy Ordering</h3>
            <p className="text-gray-600">Simple and convenient online ordering process</p>
          </div>
          <div className="text-center p-6 bg-white rounded-lg shadow-md">
            <div className="flex justify-center mb-4">
              <Clock className="w-12 h-12 text-pink-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Fast Delivery</h3>
            <p className="text-gray-600">Quick delivery to your doorstep</p>
          </div>
        </div>
      </div>

      <div className="bg-pink-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Order?</h2>
          <p className="text-xl text-gray-600 mb-8">Browse our delicious selection of cakes</p>
          <Link to="/cakes">
            <Button size="lg" className="bg-pink-600 hover:bg-pink-700">
              View All Cakes
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
