from fastapi import APIRouter, UploadFile, File, HTTPException, Header, Depends
from .schemas import RegisterRequest, LoginRequest, GenerateRequest, GenerateResponse
from .financials import build_financials
from .users_store import find_user_by_email, add_user, load_users, save_users
from .auth_utils import hash_password, verify_password, create_access_token, decode_token
import os, openai, json

router = APIRouter()
OPENAI_KEY = os.getenv('OPENAI_API_KEY')
openai.api_key = OPENAI_KEY

def get_current_user(authorization: str = Header(None)):
    if not authorization:
        raise HTTPException(status_code=401, detail='Missing authorization header')
    try:
        token = authorization.split(' ')[1]
    except:
        raise HTTPException(status_code=401, detail='Invalid authorization header')
    payload = decode_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail='Invalid or expired token')
    user = find_user_by_email(payload.get('email'))
    if not user:
        raise HTTPException(status_code=401, detail='User not found')
    return user

def require_role(role: str):
    def checker(user = Depends(get_current_user)):
        if user.get('role') != role and user.get('role') != 'admin':
            raise HTTPException(status_code=403, detail='Insufficient role')
        return user
    return checker

# Auth routes
@router.post('/auth/register')
def register(req: RegisterRequest):
    if find_user_by_email(req.email):
        raise HTTPException(status_code=400, detail='Email already registered')
    hashed = hash_password(req.password)
    user = {'email': req.email, 'password': hashed, 'role': req.role, 'name': req.name or req.email.split('@')[0]}
    add_user(user)
    token = create_access_token({'email': user['email'], 'role': user['role']})
    return {'token': token, 'user': {'email': user['email'], 'role': user['role'], 'name': user['name']}}

@router.post('/auth/login')
def login(req: LoginRequest):
    user = find_user_by_email(req.email)
    if not user or not verify_password(req.password, user.get('password','')):
        raise HTTPException(status_code=401, detail='Invalid credentials')
    token = create_access_token({'email': user['email'], 'role': user['role']})
    return {'token': token, 'user': {'email': user['email'], 'role': user['role'], 'name': user['name']}}

# Plan generation (entrepreneurs and above)
@router.post('/generate_plan', response_model=GenerateResponse)
def generate_plan(req: GenerateRequest, user = Depends(require_role('entrepreneur'))):
    # Load prompt template
    prompt_path = os.path.join(os.path.dirname(__file__), 'prompts', 'generate_plan.txt')
    if os.path.exists(prompt_path):
        with open(prompt_path, 'r') as f:
            template = f.read()
        data = {'business_type': req.business_name, 'sector': req.sector, 'funding_goal': req.funding_needed or '', 'location': 'The Gambia', 'production_cycle': '3 months', 'profit_growth': 'moderate'}
        prompt = template.format(**data)
    else:
        prompt = f"Create a professional business plan for {req.business_name} in {req.sector}. Description: {req.description}. Funding: {req.funding_needed} {req.currency}. Include Executive Summary, Market Analysis, Operations, Financials."
    ai_text = call_openai_generate(prompt)
    plan = {
        'title': f"{req.business_name} — Business Plan",
        'executive_summary': ai_text[:800],
        'market_analysis': ai_text[800:1600] if len(ai_text)>800 else 'See executive summary',
        'operations': 'Operations summary here.',
        'financials': build_financials(req.funding_needed or '0', req.currency or 'GMD'),
        'owner': user.get('email')
    }
    # Save plan to data store (simple json)
    plans = load_plans()
    import uuid
    pid = str(uuid.uuid4())
    plans.append({'id': pid, 'title': plan['title'], 'content': ai_text, 'owner': user.get('email'), 'sector': req.sector})
    save_plans(plans)
    return {'plan': plan}

# Simple OpenAI wrapper
def call_openai_generate(prompt, max_tokens=800):
    if not OPENAI_KEY:
        return "PROTOTYPE: " + prompt[:2000]
    resp = openai.ChatCompletion.create(
        model='gpt-5-thinking-mini',
        messages=[{'role':'user','content':prompt}],
        max_tokens=max_tokens,
        temperature=0.2
    )
    return resp['choices'][0]['message']['content']

# Plan storage
PLANS_FILE = os.path.join(os.path.dirname(__file__), '..', 'data', 'plans.json')
def ensure_plans():
    d = os.path.dirname(PLANS_FILE)
    if not os.path.exists(d):
        os.makedirs(d, exist_ok=True)
    if not os.path.exists(PLANS_FILE):
        with open(PLANS_FILE, 'w') as f:
            json.dump([], f)

def load_plans():
    ensure_plans()
    with open(PLANS_FILE, 'r') as f:
        return json.load(f)

def save_plans(plans):
    ensure_plans()
    with open(PLANS_FILE, 'w') as f:
        json.dump(plans, f, indent=2)

# Fetch plans (mentors/admin)
@router.get('/plans')
def get_plans(user = Depends(require_role('mentor'))):
    return load_plans()

@router.get('/my_plans')
def my_plans(user = Depends(get_current_user)):
    plans = load_plans()
    return [p for p in plans if p.get('owner')==user.get('email')]

# Review saving (mentor)
@router.post('/review/{plan_id}')
def save_review(plan_id: str, payload: dict, user = Depends(require_role('mentor'))):
    reviews_dir = os.path.join(os.path.dirname(__file__), '..', 'data', 'reviews')
    if not os.path.exists(reviews_dir):
        os.makedirs(reviews_dir, exist_ok=True)
    with open(os.path.join(reviews_dir, f"{plan_id}.json"), 'w') as f:
        json.dump({'reviewer': user.get('email'), 'payload': payload}, f, indent=2)
    return {'status':'ok'}
