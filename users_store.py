import os, json
DATA_FILE = os.path.join(os.path.dirname(__file__), '..', 'data', 'users.json')

def ensure_store():
    d = os.path.dirname(DATA_FILE)
    if not os.path.exists(d):
        os.makedirs(d, exist_ok=True)
    if not os.path.exists(DATA_FILE):
        with open(DATA_FILE, 'w') as f:
            json.dump([], f)

def load_users():
    ensure_store()
    with open(DATA_FILE, 'r') as f:
        return json.load(f)

def save_users(users):
    ensure_store()
    with open(DATA_FILE, 'w') as f:
        json.dump(users, f, indent=2)

def find_user_by_email(email):
    users = load_users()
    for u in users:
        if u.get('email') == email:
            return u
    return None

def add_user(user_obj):
    users = load_users()
    users.append(user_obj)
    save_users(users)
    return user_obj
