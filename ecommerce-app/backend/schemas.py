from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime


# ---- User ----
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: int
    name: str
    email: str
    created_at: datetime
    model_config = {"from_attributes": True}


# ---- Auth ----
class Token(BaseModel):
    access_token: str
    token_type: str


# ---- Product ----
class ProductCreate(BaseModel):
    name: str
    description: Optional[str] = None
    price: float
    stock: int = 0
    image_url: Optional[str] = None

class ProductOut(BaseModel):
    id: int
    name: str
    description: Optional[str]
    price: float
    stock: int
    image_url: Optional[str]
    model_config = {"from_attributes": True}


# ---- Cart ----
class CartAddItem(BaseModel):
    product_id: int
    quantity: int = 1

class CartItemOut(BaseModel):
    id: int
    quantity: int
    product: ProductOut
    model_config = {"from_attributes": True}


# ---- Order ----
class OrderItemOut(BaseModel):
    id: int
    product_id: int
    quantity: int
    price: float
    model_config = {"from_attributes": True}

class OrderOut(BaseModel):
    id: int
    total: float
    status: str
    created_at: datetime
    items: List[OrderItemOut] = []
    model_config = {"from_attributes": True}
