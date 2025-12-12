import React from 'react';

export const AnalysisView: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="relative w-64 h-64 bg-slate-100 rounded-xl overflow-hidden mb-8 shadow-inner border border-slate-200">
        <img 
          src="https://picsum.photos/seed/dermo/800/800" 
          alt="Analyzing" 
          className="w-full h-full object-cover opacity-50 blur-sm"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="scan-line"></div>
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin z-20"></div>
        </div>

        {/* CNN Visualization Decoration */}
        <div className="absolute bottom-2 left-2 right-2 flex justify-between gap-1">
          {[...Array(5)].map((_, i) => (
            <div 
              key={i} 
              className="h-1 bg-blue-400 rounded animate-pulse" 
              style={{width: '18%', animationDelay: `${i * 0.1}s`}}
            ></div>
          ))}
        </div>
      </div>

      <h2 className="text-2xl font-bold text-slate-800 mb-2">Analyzing Skin Lesion</h2>
      <p className="text-slate-500 max-w-sm mx-auto mb-6">
        Our AI is processing the image using deep learning models trained on dermatological datasets.
      </p>

      <div className="flex flex-col gap-2 w-full max-w-xs text-xs text-slate-400 font-mono text-left bg-slate-50 p-4 rounded-lg border border-slate-100">
        <div className="flex justify-between">
          <span>{">"} Loading Model...</span>
          <span className="text-green-500">OK</span>
        </div>
        <div className="flex justify-between">
          <span>{">"} Extracting Features...</span>
          <span className="text-green-500">OK</span>
        </div>
        <div className="flex justify-between">
          <span>{">"} Matching Patterns...</span>
          <span className="text-blue-500 animate-pulse">Processing</span>
        </div>
      </div>
    </div>
  );
};
