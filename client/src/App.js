import React, { useState, useRef } from "react";
import "./App.css";

function App() {
  const [result, setResult] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [loading, setLoading] = useState(false);

  const mediaRecorderRef = useRef(null);
  const audioChunks = useRef([]);

  // 🎤 Start Recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      audioChunks.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunks.current.push(event.data);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      alert("❌ Microphone access denied");
    }
  };

  // 🛑 Stop Recording
  const stopRecording = async () => {
    return new Promise((resolve) => {
      if (!mediaRecorderRef.current) return;

      mediaRecorderRef.current.stop();
      setIsRecording(false);

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunks.current, {
          type: "audio/wav",
        });
        resolve(audioBlob);
      };
    });
  };

  // 🚀 Upload Audio
  const uploadAudio = async () => {
    try {
      setLoading(true);

      const audioBlob = await stopRecording();

      const formData = new FormData();
      formData.append("audio", audioBlob, "recording.wav");

      const res = await fetch("http://localhost:5000/analyze", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      console.log("🔥 FRONTEND RECEIVED:", data);

      setResult(data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
      alert("❌ Failed to connect to backend");
    }
  };

  // 😊 Sentiment UI
  const getSentimentEmoji = (value) => {
    if (value > 0.2) return "😊 Positive";
    if (value < -0.2) return "😞 Negative";
    return "😐 Neutral";
  };

  // 🏆 Score Label
  const getScoreLabel = (score) => {
    if (score >= 80) return "🔥 Excellent";
    if (score >= 50) return "👍 Good";
    return "⚠️ Needs Improvement";
  };

  return (
    <div className="container">
      <h1>🎤 AI Soft Skill Analyzer</h1>

      <div className="buttons">
        <button
          className="btn record"
          onClick={startRecording}
          disabled={isRecording}
        >
          {isRecording ? "🎙 Recording..." : "Start Recording"}
        </button>

        <button
          className="btn analyze"
          onClick={uploadAudio}
          disabled={!isRecording && !audioChunks.current.length}
        >
          Analyze
        </button>
      </div>

      {/* ⏳ Loading */}
      {loading && <p className="loading">⏳ Analyzing your speech...</p>}

      {/* 📊 Result */}
      {result && !loading && (
        <div className="card">
          <h2>📊 Result</h2>

          <p>
            <strong>📝 Text:</strong>{" "}
            {result?.transcript || "No text received"}
          </p>

          <p>
            <strong>💬 Sentiment:</strong>{" "}
            {getSentimentEmoji(result?.sentiment || 0)}
          </p>

          <p>
            <strong>🎯 Confidence:</strong>{" "}
            {result?.confidence_score || 0}
          </p>

          <p>
            <strong>🏆 Final Score:</strong>{" "}
            {result?.final_score || 0} (
            {getScoreLabel(result?.final_score || 0)})
          </p>

          <div className="progress-bar">
            <div
              className="progress"
              style={{
                width: `${result?.final_score || 0}%`,
              }}
            ></div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;