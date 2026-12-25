# Nexgile FactoryIQ

React and FastAPI application for the Nexgile FactoryIQ manufacturing portal.

## Local development

```powershell
npm install
npm run dev:all
```

The frontend runs on `http://127.0.0.1:5173` and the API runs on `http://127.0.0.1:8000`.

Demo login:

- Name: `Pogaku Prudhvi`
- Password: `Prudhvi@123`

## Production deployment

### Backend on Render

1. Push this repository to GitHub.
2. In Render, create a new Blueprint using `render.yaml`, or create a Web Service with:
   - Root directory: repository root
   - Build command: `pip install -r backend/requirements.txt`
   - Start command: `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`
3. Set `CORS_ORIGINS` to the Vercel production URL, for example:
   `https://factoryiq.vercel.app`

### Frontend on Vercel

1. Import the GitHub repository in Vercel.
2. Use the Vite defaults:
   - Build command: `npm run build`
   - Output directory: `dist`
3. Set `VITE_API_BASE_URL` to the Render service URL.
4. Redeploy after setting the environment variable.
