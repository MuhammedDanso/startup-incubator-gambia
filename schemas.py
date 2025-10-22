from pydantic import BaseModel
from typing import Optional, Dict, Any

class RegisterRequest(BaseModel):
    email: str
    password: str
    role: str  # 'entrepreneur' | 'mentor' | 'admin'
    name: Optional[str]

class LoginRequest(BaseModel):
    email: str
    password: str

class GenerateRequest(BaseModel):
    business_name: str
    sector: str
    description: Optional[str]
    funding_needed: Optional[str]
    currency: Optional[str] = 'GMD'

class GenerateResponse(BaseModel):
    plan: Dict[str, Any]
