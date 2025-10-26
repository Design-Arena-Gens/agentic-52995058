import { useState, useEffect } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Pencil, Trash2, Plus } from 'lucide-react'

interface Cake {
  id: number
  name: string
  description: string
  base_price: number
  image_url: string
  category: string
  available: boolean
}

interface Order {
  id: number
  user_id: number
  items: any[]
  total_price: number
  status: string
  customer_name: string
  customer_email: string
  customer_phone: string
  delivery_address: string
  created_at: string
}

interface User {
  id: number
  name: string
  email: string
  phone: string
  role: string
}

export default function AdminPage() {
  const [cakes, setCakes] = useState<Cake[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [editingCake, setEditingCake] = useState<Cake | null>(null)
  const [isAddingCake, setIsAddingCake] = useState(false)
  const [newCake, setNewCake] = useState({
    name: '',
    description: '',
    base_price: 0,
    image_url: '',
    category: '',
    available: true
  })

  useEffect(() => {
    fetchCakes()
    fetchOrders()
    fetchUsers()
  }, [])

  const fetchCakes = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/cakes`)
      const data = await response.json()
      setCakes(data)
    } catch (error) {
      console.error('Error fetching cakes:', error)
    }
  }

  const fetchOrders = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/orders`)
      const data = await response.json()
      setOrders(data.sort((a: Order, b: Order) => b.id - a.id))
    } catch (error) {
      console.error('Error fetching orders:', error)
    }
  }

  const fetchUsers = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/users`)
      const data = await response.json()
      setUsers(data)
    } catch (error) {
      console.error('Error fetching users:', error)
    }
  }

  const handleAddCake = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/cakes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCake)
      })
      if (response.ok) {
        setIsAddingCake(false)
        setNewCake({
          name: '',
          description: '',
          base_price: 0,
          image_url: '',
          category: '',
          available: true
        })
        fetchCakes()
      }
    } catch (error) {
      console.error('Error adding cake:', error)
    }
  }

  const handleUpdateCake = async (cake: Cake) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/cakes/${cake.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cake.name,
          description: cake.description,
          base_price: cake.base_price,
          image_url: cake.image_url,
          category: cake.category,
          available: cake.available
        })
      })
      if (response.ok) {
        setEditingCake(null)
        fetchCakes()
      }
    } catch (error) {
      console.error('Error updating cake:', error)
    }
  }

  const handleDeleteCake = async (id: number) => {
    if (!confirm('Are you sure you want to delete this cake?')) return
    
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/cakes/${id}`, {
        method: 'DELETE'
      })
      if (response.ok) {
        fetchCakes()
      }
    } catch (error) {
      console.error('Error deleting cake:', error)
    }
  }

  const handleUpdateOrderStatus = async (orderId: number, status: string) => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/orders/${orderId}/status?status=${status}`,
        { method: 'PUT' }
      )
      if (response.ok) {
        fetchOrders()
      }
    } catch (error) {
      console.error('Error updating order status:', error)
    }
  }

  const handleDeleteOrder = async (id: number) => {
    if (!confirm('Are you sure you want to delete this order?')) return
    
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/orders/${id}`, {
        method: 'DELETE'
      })
      if (response.ok) {
        fetchOrders()
      }
    } catch (error) {
      console.error('Error deleting order:', error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500'
      case 'confirmed': return 'bg-blue-500'
      case 'preparing': return 'bg-purple-500'
      case 'ready': return 'bg-green-500'
      case 'delivered': return 'bg-gray-500'
      case 'cancelled': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-4xl font-bold mb-8">Admin Dashboard</h1>

      <Tabs defaultValue="cakes" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="cakes">Cakes Management</TabsTrigger>
          <TabsTrigger value="orders">Orders Management</TabsTrigger>
          <TabsTrigger value="users">Users Management</TabsTrigger>
        </TabsList>

        <TabsContent value="cakes" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold">Manage Cakes</h2>
            <Dialog open={isAddingCake} onOpenChange={setIsAddingCake}>
              <DialogTrigger asChild>
                <Button className="bg-pink-600 hover:bg-pink-700">
                  <Plus className="mr-2 h-4 w-4" /> Add New Cake
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add New Cake</DialogTitle>
                  <DialogDescription>Create a new cake for the menu</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>Name</Label>
                    <Input
                      value={newCake.name}
                      onChange={(e) => setNewCake({...newCake, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label>Description</Label>
                    <Textarea
                      value={newCake.description}
                      onChange={(e) => setNewCake({...newCake, description: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label>Base Price</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={newCake.base_price}
                      onChange={(e) => setNewCake({...newCake, base_price: parseFloat(e.target.value)})}
                    />
                  </div>
                  <div>
                    <Label>Image URL</Label>
                    <Input
                      value={newCake.image_url}
                      onChange={(e) => setNewCake({...newCake, image_url: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label>Category</Label>
                    <Input
                      value={newCake.category}
                      onChange={(e) => setNewCake({...newCake, category: e.target.value})}
                    />
                  </div>
                  <Button onClick={handleAddCake} className="w-full">Add Cake</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {cakes.map(cake => (
              <Card key={cake.id}>
                <img src={cake.image_url} alt={cake.name} className="w-full h-32 object-cover" />
                <CardHeader>
                  <CardTitle className="text-lg">{cake.name}</CardTitle>
                  <CardDescription className="text-sm">{cake.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-xl font-bold text-pink-600 mb-2">${cake.base_price.toFixed(2)}</p>
                  <p className="text-sm text-gray-600 mb-2">Category: {cake.category}</p>
                  <Badge className={cake.available ? 'bg-green-500' : 'bg-red-500'}>
                    {cake.available ? 'Available' : 'Unavailable'}
                  </Badge>
                  <div className="flex gap-2 mt-4">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" onClick={() => setEditingCake(cake)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Edit Cake</DialogTitle>
                        </DialogHeader>
                        {editingCake && editingCake.id === cake.id && (
                          <div className="space-y-4">
                            <div>
                              <Label>Name</Label>
                              <Input
                                value={editingCake.name}
                                onChange={(e) => setEditingCake({...editingCake, name: e.target.value})}
                              />
                            </div>
                            <div>
                              <Label>Description</Label>
                              <Textarea
                                value={editingCake.description}
                                onChange={(e) => setEditingCake({...editingCake, description: e.target.value})}
                              />
                            </div>
                            <div>
                              <Label>Base Price</Label>
                              <Input
                                type="number"
                                step="0.01"
                                value={editingCake.base_price}
                                onChange={(e) => setEditingCake({...editingCake, base_price: parseFloat(e.target.value)})}
                              />
                            </div>
                            <div>
                              <Label>Image URL</Label>
                              <Input
                                value={editingCake.image_url}
                                onChange={(e) => setEditingCake({...editingCake, image_url: e.target.value})}
                              />
                            </div>
                            <div>
                              <Label>Category</Label>
                              <Input
                                value={editingCake.category}
                                onChange={(e) => setEditingCake({...editingCake, category: e.target.value})}
                              />
                            </div>
                            <div className="flex items-center space-x-2">
                              <input
                                type="checkbox"
                                checked={editingCake.available}
                                onChange={(e) => setEditingCake({...editingCake, available: e.target.checked})}
                              />
                              <Label>Available</Label>
                            </div>
                            <Button onClick={() => handleUpdateCake(editingCake)} className="w-full">
                              Update Cake
                            </Button>
                          </div>
                        )}
                      </DialogContent>
                    </Dialog>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteCake(cake.id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="orders" className="space-y-4">
          <h2 className="text-2xl font-semibold">Manage Orders</h2>
          <div className="space-y-4">
            {orders.map(order => (
              <Card key={order.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle>Order #{order.id}</CardTitle>
                      <p className="text-sm text-gray-500 mt-1">
                        {new Date(order.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge className={getStatusColor(order.status)}>
                      {order.status.toUpperCase()}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <p className="font-semibold">Customer: {order.customer_name}</p>
                      <p className="text-sm text-gray-600">{order.customer_email}</p>
                      <p className="text-sm text-gray-600">{order.customer_phone}</p>
                      <p className="text-sm text-gray-600">{order.delivery_address}</p>
                    </div>
                    <div>
                      <p className="font-semibold">Items: {order.items.length}</p>
                      <p className="text-xl font-bold text-pink-600">
                        Total: ${order.total_price.toFixed(2)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Select
                        value={order.status}
                        onValueChange={(value) => handleUpdateOrderStatus(order.id, value)}
                      >
                        <SelectTrigger className="w-48">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="confirmed">Confirmed</SelectItem>
                          <SelectItem value="preparing">Preparing</SelectItem>
                          <SelectItem value="ready">Ready</SelectItem>
                          <SelectItem value="delivered">Delivered</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button
                        variant="outline"
                        onClick={() => handleDeleteOrder(order.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="users" className="space-y-4">
          <h2 className="text-2xl font-semibold">Manage Users</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {users.map(user => (
              <Card key={user.id}>
                <CardHeader>
                  <CardTitle>{user.name}</CardTitle>
                  <CardDescription>{user.email}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-2">Phone: {user.phone}</p>
                  <Badge className={user.role === 'admin' ? 'bg-purple-500' : 'bg-blue-500'}>
                    {user.role.toUpperCase()}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
