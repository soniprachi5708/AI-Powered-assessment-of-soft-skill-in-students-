from fastapi import FastAPI
from pydantic import BaseModel
from textblob import TextBlob

app = FastAPI()

class AudioRequest(BaseModel):
    filePath: str

@app.get("/")
def home():
    return {"message": "AI service running"}

@app.post("/analyze")
def analyze_audio(data: AudioRequest):
    print("🔥 Request received from backend")
    print("File path:", data.filePath)

    # Dummy text (since whisper not installed)
    text = "This is a sample speech for testing soft skills"

    # Sentiment analysis
    blob = TextBlob(text)
    sentiment = blob.sentiment.polarity

    print("✅ Sentiment:", sentiment)

    return {
        "transcript": text,
        "sentiment": sentiment,
        "confidence_score": round((sentiment + 1) * 50, 2),
        "final_score": round((sentiment + 1) * 50, 2)
    }