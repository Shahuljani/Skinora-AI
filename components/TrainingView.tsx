import React, { useState, useRef, useEffect } from "react";

export const TrainingView: React.FC = () => {
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraOpen, setCameraOpen] = useState(false);

  // 🔥 GEMINI REVIEW STATE
  const [geminiReview, setGeminiReview] = useState<string>("");
  const [loadingGemini, setLoadingGemini] = useState(false);

  // ---------------------------
  // Upload Image
  // ---------------------------
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setPreview(URL.createObjectURL(file));
      sendToBackend(file);
    }
  };

  // ---------------------------
  // Camera Functions
  // ---------------------------
  const openCamera = async () => {
    setCameraOpen(true);
    setResult(null);
    setError(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err) {
      setError("Unable to access camera.");
    }
  };

  const captureImage = () => {
    if (!videoRef.current) return;

    const canvas = document.createElement("canvas");
    canvas.width = 300;
    canvas.height = 300;
    const ctx = canvas.getContext("2d");

    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(async (blob) => {
        if (blob) {
          const file = new File([blob], "capture.jpg", { type: "image/jpeg" });
          setPreview(canvas.toDataURL("image/jpeg"));
          sendToBackend(file);
        }
      }, "image/jpeg");
    }
  };

  const closeCamera = () => {
    if (videoRef.current?.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach((track) => track.stop());
    }
    setCameraOpen(false);
  };

  // ---------------------------
  // Send to Backend
  // ---------------------------
  const sendToBackend = async (file: File) => {
    setLoading(true);
    setError(null);
    setResult(null);
    setGeminiReview("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("http://127.0.0.1:5000/predict", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Prediction failed");

      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError("Something went wrong during prediction.");
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------------------------------
  // 🔥 GEMINI REVIEW GENERATOR (Runs after prediction)
  // -----------------------------------------------------
  useEffect(() => {
    if (!result) return;

    const generateGeminiReview = async () => {
      setLoadingGemini(true);

      try {
        const apiKey = "AIzaSyBcOEFYnA1itp6L10zw5qgdD0qD6lEv5n0"; // 🔥 YOUR GEMINI API KEY

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `
Explain in simple words what this skin condition might be.

Prediction: ${result.predicted_class}
Confidence: ${result.confidence.toFixed(2)}%

Give:
- What this condition is usually
- Common symptoms
- Possible causes
- Safe home remedies
- When they should consult a doctor

Keep it simple and helpful.
                      `,
                    },
                  ],
                },
              ],
            }),
          }
        );

        const data = await response.json();
        const text =
          data?.candidates?.[0]?.content?.parts?.[0]?.text ||
          "No explanation available.";

        setGeminiReview(text);
      } catch (err) {
        setGeminiReview("Unable to generate detailed explanation.");
      } finally {
        setLoadingGemini(false);
      }
    };

    generateGeminiReview();
  }, [result]);

  // ---------------------------
  // UI
  // ---------------------------
  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] flex justify-center p-8">
      <div className="bg-white shadow-xl rounded-3xl p-10 w-full max-w-3xl border border-gray-100">
        
        <h1 className="text-4xl font-bold text-center text-slate-900">
          Skin Health Check
        </h1>
        <p className="text-center mt-2 text-gray-600">
          Upload a photo or capture using your camera for instant AI analysis.
        </p>

        {/* Upload Box */}
        <div className="mt-10 border-2 border-dashed border-gray-300 rounded-2xl p-6 flex flex-col items-center hover:border-blue-500 transition">
          <label className="cursor-pointer flex flex-col items-center">
            <svg
              className="w-12 h-12 text-blue-500"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              viewBox="0 0 24 24"
            >
              <path d="M3 15l4-4a3 3 0 014 0l4 4m-2-2l2 2m-6 6h9a2 2 0 002-2v-5" />
            </svg>

            <span className="mt-2 text-lg font-medium text-slate-700">
              Click to upload photo
            </span>
            <span className="text-sm text-gray-500">PNG, JPG (Max 10MB)</span>

            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileSelect}
            />
          </label>
        </div>

        {/* OR Text */}
        <div className="text-center text-gray-500 mt-5 mb-3">OR</div>

        {!cameraOpen && (
          <button
            onClick={openCamera}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl text-lg font-semibold shadow-md transition"
          >
            Open Camera
          </button>
        )}

        {cameraOpen && (
          <div className="mt-6 flex flex-col items-center">
            <video
              ref={videoRef}
              className="rounded-2xl shadow-lg w-80 h-80 bg-black"
            />

            <div className="flex gap-4 mt-4">
              <button
                onClick={captureImage}
                className="px-6 py-2 bg-blue-600 text-white rounded-xl font-semibold shadow"
              >
                Capture Photo
              </button>

              <button
                onClick={closeCamera}
                className="px-6 py-2 bg-red-600 text-white rounded-xl font-semibold shadow"
              >
                Close Camera
              </button>
            </div>
          </div>
        )}

        {preview && (
          <img
            src={preview}
            alt="preview"
            className="mt-8 w-72 h-72 object-cover rounded-2xl shadow-lg mx-auto"
          />
        )}

        {loading && (
          <p className="mt-4 text-blue-600 text-lg font-semibold text-center">
            Predicting...
          </p>
        )}

        {error && (
          <p className="mt-4 text-red-600 font-semibold text-center">
            {error}
          </p>
        )}

        {result && (
          <div className="mt-8 bg-slate-50 p-6 rounded-2xl shadow-inner border border-gray-200">
            <h3 className="text-2xl font-bold text-green-700">
              Prediction: {result.predicted_class}
            </h3>

            <p className="mt-2 text-lg">
              <strong>Confidence:</strong> {result.confidence.toFixed(2)}%
            </p>

            <h4 className="mt-4 font-semibold text-lg">Probabilities:</h4>
            <ul className="mt-2 space-y-1">
              {result.probabilities.map((p: any, idx: number) => (
                <li key={idx} className="text-gray-700">
                  {p.label}: {p.probability.toFixed(2)}%
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* 🔥 GEMINI OUTPUT SECTION */}
        {loadingGemini && (
          <p className="mt-6 text-blue-600 text-center text-lg font-semibold">
            Generating detailed report...
          </p>
        )}

        {geminiReview && (
          <div className="mt-6 bg-white p-6 rounded-2xl border shadow">
            <h2 className="text-xl font-bold text-indigo-700 mb-3">
              Detailed AI Review
            </h2>
            <p className="whitespace-pre-line text-gray-700 leading-relaxed">
              {geminiReview}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
