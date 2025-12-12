import React from 'react';
import { PredictionResult } from '../types';

interface ResultCardProps {
  result: PredictionResult;
  onReset: () => void;
  imageSrc: string;
}

export const ResultCard: React.FC<ResultCardProps> = ({ result, onReset, imageSrc }) => {
  
  const getRiskColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'low': return 'bg-green-100 text-green-700 border-green-200';
      case 'moderate': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'high': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'critical': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  const getProgressColor = (confidence: number) => {
    if (confidence > 80) return 'bg-green-500';
    if (confidence > 50) return 'bg-yellow-500';
    return 'bg-slate-400';
  };

  return (
    <div className="max-w-2xl mx-auto pb-12">
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
        
        {/* Header Image & Badge */}
        <div className="relative h-64 bg-slate-900">
          <img src={imageSrc} alt="Analyzed Skin" className="w-full h-full object-contain" />
          <div className="absolute top-4 right-4 bg-black/70 backdrop-blur-md text-white px-3 py-1 rounded-full text-xs font-mono border border-white/20">
            AI CONFIDENCE: {result.confidence}%
          </div>
        </div>

        <div className="p-6">
          {/* Main Diagnosis */}
          <div className="flex items-start justify-between mb-6">
            <div>
              <p className="text-sm text-slate-500 uppercase tracking-wider font-semibold mb-1">Prediction</p>
              <h2 className="text-3xl font-bold text-slate-900">{result.conditionName}</h2>
            </div>
            <div className={`px-4 py-2 rounded-lg border text-sm font-bold ${getRiskColor(result.riskLevel)}`}>
              {result.riskLevel} Risk
            </div>
          </div>

          {/* Confidence Bar */}
          <div className="mb-8">
            <div className="flex justify-between text-xs text-slate-500 mb-1">
              <span>Probability</span>
              <span>{result.confidence}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2.5">
              <div 
                className={`h-2.5 rounded-full ${getProgressColor(result.confidence)}`} 
                style={{ width: `${result.confidence}%` }}
              ></div>
            </div>
          </div>

          {/* Description */}
          <div className="mb-6 p-4 bg-slate-50 rounded-xl border border-slate-100">
            <h3 className="font-semibold text-slate-900 mb-2 flex items-center gap-2">
              <svg className="w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Clinical Analysis
            </h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              {result.description}
            </p>
          </div>

          {/* Features Grid */}
          <div className="mb-6">
            <h3 className="font-semibold text-slate-900 mb-3">Detected Features (CNN)</h3>
            <div className="flex flex-wrap gap-2">
              {result.visualFeatures.map((feature, idx) => (
                <span key={idx} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs border border-blue-100">
                  {feature}
                </span>
              ))}
            </div>
          </div>

          {/* Recommendations */}
          <div className="mb-8">
            <h3 className="font-semibold text-slate-900 mb-3">Recommendations</h3>
            <ul className="space-y-2">
              {result.recommendations.map((rec, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-slate-700">
                  <div className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  {rec}
                </li>
              ))}
            </ul>
          </div>

          {/* Disclaimer */}
          <div className="mt-8 pt-6 border-t border-slate-100">
             <div className="flex gap-3 bg-red-50 p-4 rounded-lg border border-red-100">
               <svg className="w-6 h-6 text-red-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
               </svg>
               <div className="text-xs text-red-800">
                 <p className="font-bold mb-1">Medical Disclaimer</p>
                 <p>{result.disclaimer}</p>
               </div>
             </div>
          </div>
        </div>

        {/* Action Footer */}
        <div className="bg-slate-50 p-4 border-t border-slate-200 flex justify-center">
           <button 
             onClick={onReset}
             className="w-full py-3 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition shadow-lg shadow-slate-300/50"
           >
             Analyze New Image
           </button>
        </div>
      </div>
    </div>
  );
};