from fastapi import FastAPI

app = FastAPI(title="DevRoute API")


@app.get("/health")
def health():
    return {"status": "ok"}