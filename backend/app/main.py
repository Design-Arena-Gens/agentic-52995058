from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from enum import Enum

app = FastAPI()

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

cakes_db = {}
users_db = {}
orders_db = {}
cart_db = {}
cake_id_counter = 1
user_id_counter = 1
order_id_counter = 1

class CakeSize(str, Enum):
    SMALL = "small"
    MEDIUM = "medium"
    LARGE = "large"

class OrderStatus(str, Enum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    PREPARING = "preparing"
    READY = "ready"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"

class UserRole(str, Enum):
    CUSTOMER = "customer"
    ADMIN = "admin"

class Cake(BaseModel):
    id: Optional[int] = None
    name: str
    description: str
    base_price: float
    image_url: str
    category: str
    available: bool = True

class CakeCustomization(BaseModel):
    size: CakeSize
    flavor: str
    message: Optional[str] = None
    special_instructions: Optional[str] = None

class CartItem(BaseModel):
    cake_id: int
    customization: CakeCustomization
    quantity: int

class Cart(BaseModel):
    user_id: int
    items: List[CartItem]

class OrderItem(BaseModel):
    cake_id: int
    cake_name: str
    customization: CakeCustomization
    quantity: int
    price: float

class Order(BaseModel):
    id: Optional[int] = None
    user_id: int
    items: List[OrderItem]
    total_price: float
    status: OrderStatus
    customer_name: str
    customer_email: str
    customer_phone: str
    delivery_address: str
    created_at: Optional[str] = None

class User(BaseModel):
    id: Optional[int] = None
    name: str
    email: str
    phone: str
    role: UserRole = UserRole.CUSTOMER

class CakeCreate(BaseModel):
    name: str
    description: str
    base_price: float
    image_url: str
    category: str
    available: bool = True

class OrderCreate(BaseModel):
    user_id: int
    items: List[OrderItem]
    customer_name: str
    customer_email: str
    customer_phone: str
    delivery_address: str

def initialize_data():
    global cake_id_counter, user_id_counter
    
    sample_cakes = [
        {
            "name": "Chocolate Delight",
            "description": "Rich chocolate cake with chocolate ganache",
            "base_price": 35.00,
            "image_url": "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400",
            "category": "Chocolate",
            "available": True
        },
        {
            "name": "Vanilla Dream",
            "description": "Classic vanilla cake with buttercream frosting",
            "base_price": 30.00,
            "image_url": "https://images.unsplash.com/photo-1588195538326-c5b1e5b80c7f?w=400",
            "category": "Vanilla",
            "available": True
        },
        {
            "name": "Red Velvet",
            "description": "Smooth red velvet with cream cheese frosting",
            "base_price": 40.00,
            "image_url": "https://images.unsplash.com/photo-1586985289688-ca3cf47d3e6e?w=400",
            "category": "Special",
            "available": True
        },
        {
            "name": "Strawberry Bliss",
            "description": "Fresh strawberry cake with whipped cream",
            "base_price": 38.00,
            "image_url": "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400",
            "category": "Fruit",
            "available": True
        },
        {
            "name": "Lemon Zest",
            "description": "Tangy lemon cake with lemon glaze",
            "base_price": 32.00,
            "image_url": "https://images.unsplash.com/photo-1519915212116-7cfef71f1d3e?w=400",
            "category": "Fruit",
            "available": True
        },
        {
            "name": "Carrot Cake",
            "description": "Moist carrot cake with cream cheese frosting",
            "base_price": 36.00,
            "image_url": "https://images.unsplash.com/photo-1621303837174-89787a7d4729?w=400",
            "category": "Special",
            "available": True
        }
    ]
    
    for cake_data in sample_cakes:
        cakes_db[cake_id_counter] = {**cake_data, "id": cake_id_counter}
        cake_id_counter += 1
    
    users_db[user_id_counter] = {
        "id": user_id_counter,
        "name": "Admin",
        "email": "admin@sweetbite.com",
        "phone": "555-0000",
        "role": "admin"
    }
    user_id_counter += 1

initialize_data()

@app.get("/healthz")
async def healthz():
    return {"status": "ok"}

@app.get("/api/cakes")
async def get_cakes(category: Optional[str] = None):
    cakes = list(cakes_db.values())
    if category:
        cakes = [c for c in cakes if c["category"] == category]
    return cakes

@app.get("/api/cakes/{cake_id}")
async def get_cake(cake_id: int):
    if cake_id not in cakes_db:
        raise HTTPException(status_code=404, detail="Cake not found")
    return cakes_db[cake_id]

@app.post("/api/cakes")
async def create_cake(cake: CakeCreate):
    global cake_id_counter
    new_cake = {
        "id": cake_id_counter,
        **cake.dict()
    }
    cakes_db[cake_id_counter] = new_cake
    cake_id_counter += 1
    return new_cake

@app.put("/api/cakes/{cake_id}")
async def update_cake(cake_id: int, cake: CakeCreate):
    if cake_id not in cakes_db:
        raise HTTPException(status_code=404, detail="Cake not found")
    cakes_db[cake_id] = {
        "id": cake_id,
        **cake.dict()
    }
    return cakes_db[cake_id]

@app.delete("/api/cakes/{cake_id}")
async def delete_cake(cake_id: int):
    if cake_id not in cakes_db:
        raise HTTPException(status_code=404, detail="Cake not found")
    del cakes_db[cake_id]
    return {"message": "Cake deleted successfully"}

@app.get("/api/cart/{user_id}")
async def get_cart(user_id: int):
    if user_id not in cart_db:
        return {"user_id": user_id, "items": []}
    return cart_db[user_id]

@app.post("/api/cart/{user_id}")
async def add_to_cart(user_id: int, item: CartItem):
    if item.cake_id not in cakes_db:
        raise HTTPException(status_code=404, detail="Cake not found")
    
    if user_id not in cart_db:
        cart_db[user_id] = {"user_id": user_id, "items": []}
    
    cart_db[user_id]["items"].append(item.dict())
    return cart_db[user_id]

@app.delete("/api/cart/{user_id}")
async def clear_cart(user_id: int):
    if user_id in cart_db:
        cart_db[user_id] = {"user_id": user_id, "items": []}
    return {"message": "Cart cleared"}

@app.delete("/api/cart/{user_id}/item/{item_index}")
async def remove_from_cart(user_id: int, item_index: int):
    if user_id not in cart_db:
        raise HTTPException(status_code=404, detail="Cart not found")
    
    if item_index >= len(cart_db[user_id]["items"]):
        raise HTTPException(status_code=404, detail="Item not found")
    
    cart_db[user_id]["items"].pop(item_index)
    return cart_db[user_id]

@app.get("/api/orders")
async def get_all_orders():
    return list(orders_db.values())

@app.get("/api/orders/user/{user_id}")
async def get_user_orders(user_id: int):
    user_orders = [o for o in orders_db.values() if o["user_id"] == user_id]
    return user_orders

@app.get("/api/orders/{order_id}")
async def get_order(order_id: int):
    if order_id not in orders_db:
        raise HTTPException(status_code=404, detail="Order not found")
    return orders_db[order_id]

@app.post("/api/orders")
async def create_order(order_data: OrderCreate):
    global order_id_counter
    
    total_price = sum(item.price * item.quantity for item in order_data.items)
    
    new_order = {
        "id": order_id_counter,
        "user_id": order_data.user_id,
        "items": [item.dict() for item in order_data.items],
        "total_price": total_price,
        "status": OrderStatus.PENDING,
        "customer_name": order_data.customer_name,
        "customer_email": order_data.customer_email,
        "customer_phone": order_data.customer_phone,
        "delivery_address": order_data.delivery_address,
        "created_at": datetime.now().isoformat()
    }
    
    orders_db[order_id_counter] = new_order
    order_id_counter += 1
    
    if order_data.user_id in cart_db:
        cart_db[order_data.user_id] = {"user_id": order_data.user_id, "items": []}
    
    return new_order

@app.put("/api/orders/{order_id}/status")
async def update_order_status(order_id: int, status: OrderStatus):
    if order_id not in orders_db:
        raise HTTPException(status_code=404, detail="Order not found")
    
    orders_db[order_id]["status"] = status
    return orders_db[order_id]

@app.delete("/api/orders/{order_id}")
async def delete_order(order_id: int):
    if order_id not in orders_db:
        raise HTTPException(status_code=404, detail="Order not found")
    del orders_db[order_id]
    return {"message": "Order deleted successfully"}

@app.get("/api/users")
async def get_users():
    return list(users_db.values())

@app.get("/api/users/{user_id}")
async def get_user(user_id: int):
    if user_id not in users_db:
        raise HTTPException(status_code=404, detail="User not found")
    return users_db[user_id]

@app.post("/api/users")
async def create_user(user: User):
    global user_id_counter
    new_user = {
        "id": user_id_counter,
        **user.dict(exclude={"id"})
    }
    users_db[user_id_counter] = new_user
    user_id_counter += 1
    return new_user

@app.put("/api/users/{user_id}")
async def update_user(user_id: int, user: User):
    if user_id not in users_db:
        raise HTTPException(status_code=404, detail="User not found")
    users_db[user_id] = {
        "id": user_id,
        **user.dict(exclude={"id"})
    }
    return users_db[user_id]

@app.delete("/api/users/{user_id}")
async def delete_user(user_id: int):
    if user_id not in users_db:
        raise HTTPException(status_code=404, detail="User not found")
    del users_db[user_id]
    return {"message": "User deleted successfully"}

@app.get("/api/categories")
async def get_categories():
    categories = list(set(cake["category"] for cake in cakes_db.values()))
    return categories

@app.post("/api/calculate-price")
async def calculate_price(cake_id: int, customization: CakeCustomization, quantity: int = 1):
    if cake_id not in cakes_db:
        raise HTTPException(status_code=404, detail="Cake not found")
    
    cake = cakes_db[cake_id]
    base_price = cake["base_price"]
    
    size_multipliers = {
        CakeSize.SMALL: 1.0,
        CakeSize.MEDIUM: 1.5,
        CakeSize.LARGE: 2.0
    }
    
    total_price = base_price * size_multipliers[customization.size] * quantity
    
    return {
        "cake_id": cake_id,
        "base_price": base_price,
        "size": customization.size,
        "quantity": quantity,
        "total_price": round(total_price, 2)
    }
