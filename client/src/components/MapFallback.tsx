import React, { useState, useRef } from 'react';

interface MapFallbackProps {
  onMapReady?: (map: any) => void;
  className?: string;
}

export function MapFallback({ onMapReady, className }: MapFallbackProps) {
  const [zoom, setZoom] = useState(2);
  const containerRef = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (onMapReady) {
      onMapReady({
        setZoom,
        getZoom: () => zoom,
      });
    }
  }, [onMapReady, zoom]);

  return (
    <div
      ref={containerRef}
      className={`w-full h-full bg-gradient-to-b from-slate-900 to-slate-950 relative overflow-hidden ${className || ''}`}
    >
      {/* Mapa SVG do Mundo */}
      <svg
        viewBox="0 0 1920 1080"
        className="w-full h-full"
        style={{ background: 'linear-gradient(to bottom, #0f172a, #020617)' }}
      >
        {/* Oceano */}
        <defs>
          <pattern id="water" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
            <circle cx="50" cy="50" r="2" fill="#00d9ff" opacity="0.1" />
          </pattern>
        </defs>
        <rect width="1920" height="1080" fill="url(#water)" />

        {/* Continentes simplificados */}
        <g fill="#1e293b" opacity="0.6">
          {/* América do Norte */}
          <polygon points="200,200 350,150 400,300 250,350" />
          {/* América do Sul */}
          <polygon points="300,400 380,350 420,700 280,650" />
          {/* Europa */}
          <polygon points="700,200 850,150 900,350 750,380" />
          {/* África */}
          <polygon points="800,350 950,300 1000,700 850,750" />
          {/* Ásia */}
          <polygon points="1000,150 1400,100 1500,400 1100,450" />
          {/* Oceania */}
          <polygon points="1400,600 1500,550 1550,750 1450,800" />
        </g>

        {/* Navios (marcadores) */}
        <g id="ships">
          {/* Navio 1 - Singapura */}
          <circle cx="1200" cy="550" r="12" fill="#22c55e" opacity="0.8" />
          <circle cx="1200" cy="550" r="8" fill="#22c55e" opacity="0.3" />

          {/* Navio 2 - Rotterdam */}
          <circle cx="750" cy="220" r="12" fill="#eab308" opacity="0.8" />
          <circle cx="750" cy="220" r="8" fill="#eab308" opacity="0.3" />

          {/* Navio 3 - Dubai */}
          <circle cx="950" cy="400" r="12" fill="#ef4444" opacity="0.8" />
          <circle cx="950" cy="400" r="8" fill="#ef4444" opacity="0.3" />

          {/* Navio 4 - Los Angeles */}
          <circle cx="250" cy="350" r="12" fill="#22c55e" opacity="0.8" />
          <circle cx="250" cy="350" r="8" fill="#22c55e" opacity="0.3" />

          {/* Navio 5 - Shanghai */}
          <circle cx="1350" cy="300" r="12" fill="#eab308" opacity="0.8" />
          <circle cx="1350" cy="300" r="8" fill="#eab308" opacity="0.3" />

          {/* Navio 6 - Hong Kong */}
          <circle cx="1300" cy="420" r="12" fill="#ef4444" opacity="0.8" />
          <circle cx="1300" cy="420" r="8" fill="#ef4444" opacity="0.3" />

          {/* Navio 7 - Santos */}
          <circle cx="380" cy="600" r="12" fill="#22c55e" opacity="0.8" />
          <circle cx="380" cy="600" r="8" fill="#22c55e" opacity="0.3" />

          {/* Navio 8 - Antuérpia */}
          <circle cx="760" cy="210" r="12" fill="#eab308" opacity="0.8" />
          <circle cx="760" cy="210" r="8" fill="#eab308" opacity="0.3" />

          {/* Navio 9 - Busan */}
          <circle cx="1420" cy="280" r="12" fill="#ef4444" opacity="0.8" />
          <circle cx="1420" cy="280" r="8" fill="#ef4444" opacity="0.3" />

          {/* Navio 10 - Port Said */}
          <circle cx="880" cy="330" r="12" fill="#22c55e" opacity="0.8" />
          <circle cx="880" cy="330" r="8" fill="#22c55e" opacity="0.3" />

          {/* Navio 11 - Jebel Ali */}
          <circle cx="1000" cy="420" r="12" fill="#eab308" opacity="0.8" />
          <circle cx="1000" cy="420" r="8" fill="#eab308" opacity="0.3" />
        </g>

        {/* Linhas de rota */}
        <g stroke="#00d9ff" strokeWidth="1" opacity="0.3" strokeDasharray="5,5">
          <line x1="250" y1="350" x2="1200" y2="550" />
          <line x1="750" y1="220" x2="1350" y2="300" />
          <line x1="950" y1="400" x2="380" y2="600" />
        </g>

        {/* Texto de informação */}
        <text x="960" y="50" textAnchor="middle" fill="#00d9ff" fontSize="24" fontWeight="bold">
          Mapa AIS Global - Wrasse
        </text>
      </svg>

      {/* Overlay de informação */}
      <div className="absolute bottom-4 left-4 bg-slate-900/80 border border-cyan-500/30 rounded-lg p-4 text-cyan-200 text-sm backdrop-blur">
        <div className="font-semibold">🗺️ Mapa AIS Global</div>
        <div>11 navios rastreados</div>
        <div className="text-xs text-cyan-400 mt-2">Clique em um marcador para detalhes</div>
      </div>

      {/* Legenda */}
      <div className="absolute bottom-4 right-4 bg-slate-900/80 border border-cyan-500/30 rounded-lg p-4 backdrop-blur">
        <div className="text-cyan-300 font-semibold text-sm mb-3">Legenda - Fouling Index</div>
        <div className="space-y-2 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="text-cyan-200">Limpo (0-30)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
            <span className="text-cyan-200">Moderado (31-60)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span className="text-cyan-200">Crítico ({'>'}60)</span>
          </div>
        </div>
      </div>

      {/* Zoom controls */}
      <div className="absolute top-4 right-4 flex flex-col gap-2">
        <button
          onClick={() => setZoom(Math.min(zoom + 1, 10))}
          className="bg-cyan-600 hover:bg-cyan-500 text-white px-3 py-2 rounded text-sm font-semibold"
        >
          +
        </button>
        <button
          onClick={() => setZoom(Math.max(zoom - 1, 1))}
          className="bg-cyan-600 hover:bg-cyan-500 text-white px-3 py-2 rounded text-sm font-semibold"
        >
          −
        </button>
      </div>
    </div>
  );
}
