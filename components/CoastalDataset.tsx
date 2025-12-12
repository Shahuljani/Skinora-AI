import React from "react";

export const CoastalDataset: React.FC = () => {
  const datasets = [
    {
      name: "Actinic Keratosis (Coastal UV Exposure)",
      file: "https://drive.google.com/drive/folders/1RdGf8TRkI-4QwWoANmRZztUv6ZknAzPX?usp=drive_link",
      thumb: "/AK.jpg",
      desc: "Actinic keratosis caused due to high UV exposure — very common among fishermen.",
    },
    {
      name: "Eczema (Salt & Humidity Triggered)",
      file: "https://drive.google.com/drive/folders/1scOp9paLr9RZRpDKvZabjjATiFb3Z7pf?usp=drive_link",
      thumb: "/EZ.jpg",
      desc: "Eczema flare-ups caused by salt water, humidity, and prolonged wet skin.",
    },
    {
      name: "Tinea (Fungal Skin Infection)",
      file: "https://drive.google.com/drive/folders/1G-OU48TDG9JsydgeksFQKI8fmxWo2ZtL?usp=drive_link",
      thumb: "/tinea.jpg",
      desc: "Common fungal infections due to coastal moisture and unhygienic wet conditions.",
    },
    {
      name: "Sunburn (Harsh Coastal Sunlight)",
      file: "https://drive.google.com/drive/folders/1PzBuhkBh4chpzCLai3dteXXIt-jbcs2Z?usp=drive_link",
      thumb: "/sunburn.jpg",
      desc: "Severe sunburn cases observed in coastal communities with strong UV exposure.",
    },
  ];

  return (
    <div className="w-full min-h-screen bg-slate-50">

      {/* Hero Section */}
      <div className="relative w-full h-[300px] flex items-center justify-center text-center">
        <img
          src="/bg.png"
          alt="Coastal Background"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <h1 className="relative text-4xl font-bold text-slate-900">
          Coastal Area Skin Disease Datasets
        </h1>
      </div>

      {/* Wave Divider */}
      <svg
        className="w-full"
        viewBox="0 0 1440 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          fill="#FFFFFF"
          d="M0 0L80 12.5C160 25 320 50 480 62.5C640 75 800 75 960 62.5C1120 50 1280 25 1360 12.5L1440 0V100H1360C1280 100 1120 100 960 100C800 100 640 100 480 100C320 100 160 100 80 100H0V0Z"
        ></path>
      </svg>

      {/* Content Section */}
      <div className="max-w-6xl mx-auto px-6 py-10">
        <p className="text-slate-700 text-lg text-center leading-relaxed mb-10">
          These datasets represent skin conditions frequently found in{" "}
          <b>coastal regions</b> due to UV exposure, humidity, fungal activity, and salt-water reactions.
          You may freely download and use them for model training and research.
        </p>

        {/* Dataset Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {datasets.map((d, i) => (
            <div
              key={i}
              className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all"
            >
              <img
                src={d.thumb}
                alt={d.name}
                className="w-full h-40 object-cover"
              />

              <div className="p-5">
                <h2 className="text-lg font-bold text-slate-800 mb-2">{d.name}</h2>
                <p className="text-slate-600 text-sm mb-4">{d.desc}</p>

                <a
                  href={d.file}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  Download Dataset
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="py-6 text-center text-slate-500 text-sm">
        © {new Date().getFullYear()} Skinora — Coastal AI Research Initiative
      </div>
    </div>
  );
};

export default CoastalDataset;
