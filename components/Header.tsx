import React from 'react';
import { Link } from "react-router-dom";

export const Header: React.FC = () => {
  return (
    <header className="bg-white/90 backdrop-blur-md border-b border-slate-200 sticky top-0 z-30">
      <div className="w-full px-3 sm:px-4 h-14 sm:h-16 flex items-center justify-between">

        {/* LEFT SECTION (Logo + Title) */}
        <Link to="/" className="flex items-center gap-2 sm:gap-3 group">

          {/* LOGO */}
          <img 
            src="/logo.png"
            alt="Logo"
            className="w-9 h-9 sm:w-12 sm:h-12 object-cover group-hover:scale-105 transition"
          />

          {/* PROJECT TITLE */}
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-800 flex items-center gap-1">
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Skinora
            </span>
            <span className="text-black">AI</span>
          </h1>

        </Link>

        {/* RIGHT NAV */}
        <nav className="flex items-center gap-3 sm:gap-6">

          <Link 
            to="/about"
            className="text-xs sm:text-sm font-semibold text-slate-600 hover:text-blue-600 transition-all hover:scale-105"
          >
            About
          </Link>

          <Link 
            to="/coastal-datasets"
            className="text-xs sm:text-sm font-semibold text-slate-600 hover:text-blue-600 transition-all hover:scale-105"
          >
            Coastal Area Datasets
          </Link>

        </nav>

      </div>
    </header>
  );
};
