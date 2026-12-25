# FactoryIQ Python Backend

Run the API:

```powershell
& .\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
& .\.venv\Scripts\python.exe -m uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

The React development server proxies `/api` requests to this service.
