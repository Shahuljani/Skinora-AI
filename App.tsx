import React, { useState, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import { Header } from './components/Header';
import { CameraCapture } from './components/CameraCapture';
import { AnalysisView } from './components/AnalysisView';
import { ResultCard } from './components/ResultCard';
import { TrainingView } from './components/TrainingView';
import { Home } from './components/Home';
import { CoastalDataset } from './components/CoastalDataset';   // ✅ NEW PAGE IMPORT

import { AppState, DatasetMode, PredictionResult } from './types';
import { analyzeSkinImage } from './services/geminiService';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(AppState.IDLE);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [datasetMode, setDatasetMode] = useState<DatasetMode>(DatasetMode.GENERAL);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleStartCamera = () => {
    setState(AppState.CAMERA);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageSrc(reader.result as string);
        setState(AppState.PREVIEW);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCapture = useCallback((src: string) => {
    setImageSrc(src);
    setState(AppState.PREVIEW);
  }, []);

  const handleAnalyze = async () => {
    if (!imageSrc) return;

    setState(AppState.ANALYZING);
    setErrorMessage(null);

    try {
      const data = await analyzeSkinImage(imageSrc, datasetMode);
      setResult(data);
      setState(AppState.RESULT);
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected error occurred.");
      setState(AppState.ERROR);
    }
  };

  const handleReset = () => {
    setImageSrc(null);
    setResult(null);
    setState(AppState.IDLE);
    setErrorMessage(null);
  };

  const PretrainedPageUI = (
    <main className="flex-1 container mx-auto px-4 py-8">

      {/* IDLE STATE */}
      {state === AppState.IDLE && (
        <div className="max-w-xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* —————— your same idle UI —————— */}
          {/* NOTHING CHANGED */}
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold text-slate-900">
              Skin Health Check
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Upload a photo or use your camera to get an instant AI analysis of skin irregularities. 
              Our system checks against verified dermatological datasets.
            </p>
          </div>

          {/* Dataset Buttons */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              Select Analysis Model
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {(Object.values(DatasetMode) as string[]).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setDatasetMode(mode as DatasetMode)}
                  className={`px-4 py-3 rounded-lg text-sm font-medium transition-all text-left ${
                    datasetMode === mode
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-200 ring-2 ring-blue-600 ring-offset-2'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {/* Upload UI */}
          <div className="grid grid-cols-1 gap-4">
            <label className="relative flex flex-col items-center justify-center h-48 border-2 border-dashed border-slate-300 rounded-2xl bg-white hover:bg-slate-50 hover:border-blue-400 transition cursor-pointer group">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <svg className="w-10 h-10 mb-3 text-slate-400 group-hover:text-blue-500 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p className="mb-1 text-sm text-slate-700 font-semibold">Click to upload photo</p>
                <p className="text-xs text-slate-500">PNG, JPG (MAX. 10MB)</p>
              </div>
              <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
            </label>

            <div className="relative flex justify-center">
              <span className="px-2 bg-slate-50 text-sm text-slate-500">OR</span>
            </div>

            <button
              onClick={handleStartCamera}
              className="flex items-center justify-center w-full py-4 bg-blue-600 text-white rounded-2xl font-semibold shadow-lg shadow-blue-200 hover:bg-blue-700 transition active:scale-[0.98]"
            >
              Open Camera
            </button>
          </div>

        </div>
      )}

      {/* PREVIEW */}
      {state === AppState.PREVIEW && imageSrc && (
        <div className="max-w-md mx-auto">
          <div className="bg-white p-4 rounded-2xl shadow-lg border border-slate-200">
            <h3 className="font-semibold text-slate-800 mb-4 text-center">Review Image</h3>

            <div className="rounded-xl overflow-hidden mb-6 bg-slate-900 aspect-square">
              <img src={imageSrc} className="w-full h-full object-contain" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleReset}
                className="py-3 px-4 rounded-xl border border-slate-300 text-slate-600 font-medium hover:bg-slate-50 transition"
              >
                Retake
              </button>
              <button
                onClick={handleAnalyze}
                className="py-3 px-4 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 shadow-md shadow-blue-200 transition"
              >
                Analyze
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ANALYZING */}
      {state === AppState.ANALYZING && <AnalysisView />}

      {/* RESULT */}
      {state === AppState.RESULT && result && imageSrc && (
        <ResultCard result={result} imageSrc={imageSrc} onReset={handleReset} />
      )}

      {/* ERROR */}
      {state === AppState.ERROR && (
        <div className="max-w-md mx-auto text-center pt-12">
          <h3 className="text-xl font-bold">Analysis Failed</h3>
          <p className="text-slate-500 mb-8">{errorMessage}</p>
          <button onClick={handleReset} className="px-6 py-2 bg-slate-900 text-white rounded-lg">
            Try Again
          </button>
        </div>
      )}

      {/* CAMERA */}
      {state === AppState.CAMERA && (
        <CameraCapture onCapture={handleCapture} onCancel={() => setState(AppState.IDLE)} />
      )}

    </main>
  );

  return (
    <Router>
      <Header />

      <Routes>

        {/* HOME PAGE */}
        <Route path="/" element={<Home />} />

        {/* PREDEFINED MODEL / ANALYSIS PAGE */}
        <Route path="/pretrained" element={PretrainedPageUI} />

        {/* TRAIN YOUR OWN MODEL */}
        <Route path="/trained-models" element={<TrainingView />} />

        {/* ✅ NEW PAGE ADDED */}
        <Route path="/coastal-datasets" element={<CoastalDataset />} />

      </Routes>
    </Router>
  );
};

export default App;
