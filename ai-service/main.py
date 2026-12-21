from fastapi import FastAPI

app = FastAPI(
    title="StudySync AI Service",
    description="AI services for StudySync",
    version="0.1.0"
)


@app.get("/")
def root():
    return {
        "message": "Welcome to StudySync AI Service"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "studysync-ai"
    }
