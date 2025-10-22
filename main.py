from fastapi import FastAPI
from .api import router as api_router

app = FastAPI(title='Startup Incubator Gambia AI')
app.include_router(api_router, prefix='/api')

@app.get('/')
async def root():
    return {'status':'ok'}
