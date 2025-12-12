import React from "react";
import { Link } from "react-router-dom";

export const Home: React.FC = () => {
  return (
    <div className="w-full">
      {/* ----------------------- HERO SECTION ----------------------- */}
      <div
        className="relative min-h-screen flex flex-col items-center justify-center px-6
                 bg-[url('/bg.png')] bg-cover bg-center bg-no-repeat"
      >
        {/* Fade Overlay */}
        <div className="absolute inset-0 bg-white/60 backdrop-blur-sm"></div>

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center">
          <h1 className="text-4xl font-bold text-slate-900 mb-6">
            Welcome to Skinora
          </h1>

          <p className="text-slate-600 max-w-md text-center mb-10">
            Choose how you want to analyze your skin images.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Link
              to="/pretrained"
              className="px-10 py-6 bg-blue-600 text-white rounded-2xl shadow-lg hover:bg-blue-700 transition text-center font-semibold"
            >
              Dermatology Scan
            </Link>

            <Link
              to="/trained-models"
              className="px-10 py-6 bg-slate-900 text-white rounded-2xl shadow-lg hover:bg-slate-800 transition text-center font-semibold"
            >
              Coastal Area
            </Link>
          </div>
        </div>

        {/* Wave Bottom */}
        <svg
          className="absolute bottom-0 w-full"
          viewBox="0 0 1440 320"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            fill="#ffffff"
            fillOpacity="1"
            d="M0,224L48,197.3C96,171,192,117,288,96C384,75,480,85,576,122.7C672,160,768,224,864,229.3C960,235,1056,181,1152,165.3C1248,149,1344,171,1392,181.3L1440,192L1440,320L0,320Z"
          />
        </svg>
      </div>

      {/* ----------------------- WHY SKINORA SECTION ----------------------- */}
      <section className="bg-white py-20 text-center px-6">
        <h2 className="text-3xl font-bold text-slate-900 mb-4">Why Skinora?</h2>
        <p className="text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Skinora was created to bring <b>AI-powered dermatology</b> to both
          everyday users and <b>coastal communities</b> who face unique skin risks.
          Our vision is to provide accessible and accurate skin-health analysis
          anywhere, anytime.
        </p>

        {/* Wave Bottom */}
        <svg
          className="mt-20 w-full"
          viewBox="0 0 1440 320"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            fill="#f8fafc"
            d="M0,64L60,101.3C120,139,240,213,360,234.7C480,256,600,224,720,176C840,128,960,64,1080,64C1200,64,1320,128,1380,160L1440,192L1440,320L0,320Z"
          />
        </svg>
      </section>

      {/* ----------------------- HOW IT WORKS SECTION ----------------------- */}
      <section className="bg-slate-50 py-20 text-center px-6">
        <h2 className="text-3xl font-bold text-slate-900 mb-8">
          How Skinora Works
        </h2>

        <div className="grid md:grid-cols-2 gap-10 max-w-5xl mx-auto">
          <div className="bg-white shadow-lg rounded-2xl p-6 border border-slate-200">
            <h3 className="text-xl font-semibold mb-2">
              1️⃣ Predefined Model (General Users)
            </h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              A fast CNN (MobileNet/EfficientNet) trained on common diseases:
              Acne, Eczema, Psoriasis, Melanoma, Rosacea, Dermatitis.  
              Simple, lightweight, works great on mobile captures.
            </p>
          </div>

          <div className="bg-white shadow-lg rounded-2xl p-6 border border-slate-200">
            <h3 className="text-xl font-semibold mb-2">
              2️⃣ Coastal Area Model (Fishermen)
            </h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Fine-tuned CNN focusing on sunburn, fungal infections, 
              actinic keratosis, saltwater eczema, hyperpigmentation and UV
              diseases.  
              Users can even upload their own dataset for training.
            </p>
          </div>
        </div>

        {/* Wave Bottom */}
        <svg
          className="mt-20 w-full"
          viewBox="0 0 1440 320"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            fill="#ffffff"
            d="M0,288L48,245.3C96,203,192,117,288,96C384,75,480,117,576,154.7C672,192,768,224,864,240C960,256,1056,256,1152,218.7C1248,181,1344,107,1392,69.3L1440,32L1440,0L0,0Z"
          />
        </svg>
      </section>

      {/* ----------------------- HEART TOUCHING HACKATHON MESSAGE ----------------------- */}
      <section className="bg-white py-20 text-center px-6">
        <h2 className="text-3xl font-bold text-slate-900 mb-6">
          Built With Heart for Coastal Communities
        </h2>

        <p className="text-slate-600 max-w-3xl mx-auto leading-relaxed">
          Growing up in a coastal area, I witnessed how fishermen work under
          harsh sun, saltwater exposure, and extreme humidity. Many suffer from
          skin problems but cannot access dermatologists easily.  
          <br />
          <br />
          Skinora is not just a project — it is a responsibility, a tribute,
          and a real-world solution for people who protect and feed our coastal
          economy.
        </p>

        {/* Wave Bottom */}
        <svg
          className="mt-20 w-full"
          viewBox="0 0 1440 320"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            fill="#f8fafc"
            d="M0,256L48,245.3C96,235,192,213,288,176C384,139,480,85,576,64C672,43,768,53,864,101.3C960,149,1056,235,1152,229.3C1248,224,1344,128,1392,80L1440,32L1440,0L0,0Z"
          />
        </svg>
      </section>

      {/* ----------------------- TELUGU FEEDBACK SECTION ----------------------- */}
      <section className="bg-slate-50 py-20 text-center px-6">
        <h2 className="text-3xl font-bold text-slate-900 mb-6">Coastal Telugu Feedback</h2>

        <div className="max-w-3xl mx-auto text-slate-700 leading-relaxed text-lg">
          <p className="mb-4">
            చాలా ఉపయోగకరమైన యాప్ ఇది. మా బీచ్ ప్రాంతంలో సన్ బర్న్, అలర్జీ
            సమస్యలు ఎక్కువగా ఉంటాయి. ఫోటో తీసి డైరెక్ట్‌గా డిజీజ్ చెబుతుండటం
            సూపర్.
          </p>
          <p className="mb-4">
            ఫిషర్‌మెన్‌కి ప్రత్యేకంగా మోడల్ పెట్టడం చాలా మంచి ఆలోచన. మా
            కమ్యూనిటీకి ఇది అవసరం.
          </p>
          <p>
            స్కిన్ డిజీజ్ కోసం డాక్టర్‌ దగ్గరకు వెళ్లడం కష్టమే. ఇలా AI తో
            చెక్ చేసుకోవడం చాలా హెల్ప్ అవుతుంది.
          </p>
        </div>

        {/* Wave Bottom */}
        <svg
          className="mt-20 w-full"
          viewBox="0 0 1440 320"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            fill="#ffffff"
            d="M0,32L40,48C80,64,160,96,240,101.3C320,107,400,85,480,90.7C560,96,640,128,720,144C800,160,880,160,960,154.7C1040,149,1120,139,1200,149.3C1280,160,1360,192,1400,208L1440,224L1440,320L0,320Z"
          />
        </svg>
      </section>

      {/* ----------------------- FOOTER ----------------------- */}
      <footer className="bg-white text-center py-10 text-slate-600 text-sm">
        © {new Date().getFullYear()} Skinora — AI-Powered Dermatology for All.
      </footer>
    </div>
  );
};
