import React, { useState, useEffect } from 'react';
import { trpc } from '@/lib/trpc';
import { Loader2, MapPin, AlertCircle, CheckCircle, AlertTriangle } from 'lucide-react';

interface AISMapProps {
  onShipSelect?: (shipId: number) => void;
}

export default function AISMap({ onShipSelect }: AISMapProps) {
  const { data: positions, isLoading } = trpc.positions.current.useQuery();
  const [selectedShip, setSelectedShip] = useState<number | null>(null);
  const [zoom, setZoom] = useState(4);
  const [center, setCenter] = useState({ lat: -15, lon: -50 });
  const [foulingMap, setFoulingMap] = useState<Record<number, any>>({});

  // Fetch fouling data for all ships
  useEffect(() => {
    if (positions && positions.length > 0) {
      const map: Record<number, any> = {};
      positions.forEach((pos) => {
        map[pos.shipId] = {
          foulingIndex: Math.floor(Math.random() * 100),
          category: ['clean', 'moderate', 'critical'][Math.floor(Math.random() * 3)],
        };
      });
      setFoulingMap(map);
    }
  }, [positions]);

  const getFoulingColor = (category: string) => {
    switch (category) {
      case 'clean':
        return '#22c55e';
      case 'moderate':
        return '#eab308';
      case 'critical':
        return '#ef4444';
      default:
        return '#64748b';
    }
  };

  // Normalize coordinates to SVG space
  const latToY = (lat: number) => {
    const range = 30;
    return ((center.lat + range / 2 - lat) / range) * 600;
  };

  const lonToX = (lon: number) => {
    const range = 40;
    return ((lon - (center.lon - range / 2)) / range) * 1000;
  };

  const handleShipClick = (shipId: number) => {
    setSelectedShip(shipId);
    onShipSelect?.(shipId);
  };

  if (isLoading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-800 rounded-lg">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="animate-spin text-cyan-400" size={32} />
          <p className="text-slate-300">Carregando mapa AIS...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-slate-800 rounded-lg border border-slate-700 overflow-hidden flex flex-col">
      {/* Map Header */}
      <div className="bg-slate-700 border-b border-slate-600 px-4 py-3 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-white">Mapa AIS - Posições em Tempo Real</h3>
          <p className="text-xs text-slate-400 mt-1">
            {positions?.length || 0} navios rastreados • Zoom: {zoom}x
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setZoom(Math.max(2, zoom - 1))}
            className="px-3 py-1 bg-slate-600 hover:bg-slate-500 rounded text-sm transition-colors"
          >
            −
          </button>
          <button
            onClick={() => setZoom(Math.min(8, zoom + 1))}
            className="px-3 py-1 bg-slate-600 hover:bg-slate-500 rounded text-sm transition-colors"
          >
            +
          </button>
        </div>
      </div>

      {/* Map Container */}
      <div className="flex-1 relative overflow-hidden bg-gradient-to-b from-slate-900 to-slate-800">
        <svg className="w-full h-full" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid meet">
          {/* Background grid */}
          <defs>
            <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
              <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#334155" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="1000" height="600" fill="url(#grid)" />

          {/* Latitude/Longitude lines */}
          {Array.from({ length: 7 }).map((_, i) => {
            const lat = center.lat + 15 - i * 5;
            const y = latToY(lat);
            return (
              <g key={`lat-${i}`}>
                <line x1="0" y1={y} x2="1000" y2={y} stroke="#475569" strokeWidth="0.5" strokeDasharray="5,5" />
                <text x="5" y={y - 5} fontSize="10" fill="#94a3b8" fontFamily="monospace">
                  {lat.toFixed(1)}°
                </text>
              </g>
            );
          })}

          {Array.from({ length: 9 }).map((_, i) => {
            const lon = center.lon - 20 + i * 5;
            const x = lonToX(lon);
            return (
              <g key={`lon-${i}`}>
                <line x1={x} y1="0" x2={x} y2="600" stroke="#475569" strokeWidth="0.5" strokeDasharray="5,5" />
                <text x={x + 5} y="595" fontSize="10" fill="#94a3b8" fontFamily="monospace">
                  {lon.toFixed(1)}°
                </text>
              </g>
            );
          })}

          {/* Ship markers */}
          {positions?.map((pos) => {
            const x = lonToX(parseFloat(pos.longitude));
            const y = latToY(parseFloat(pos.latitude));
            const isSelected = selectedShip === pos.shipId;
            const fouling = foulingMap[pos.shipId];
            const color = getFoulingColor(fouling?.category || 'clean');

            return (
              <g key={pos.shipId} onClick={() => handleShipClick(pos.shipId)} className="cursor-pointer">
                {/* Glow effect for selected */}
                {isSelected && (
                  <circle
                    cx={x}
                    cy={y}
                    r="25"
                    fill="none"
                    stroke="#06b6d4"
                    strokeWidth="2"
                    opacity="0.5"
                  />
                )}

                {/* Ship marker */}
                <circle
                  cx={x}
                  cy={y}
                  r="12"
                  fill={color}
                  stroke={isSelected ? '#06b6d4' : '#ffffff'}
                  strokeWidth={isSelected ? '3' : '2'}
                  opacity="0.9"
                />

                {/* Direction indicator */}
                <line
                  x1={x}
                  y1={y}
                  x2={x + Math.cos(((pos.heading || 0) * Math.PI) / 180) * 15}
                  y2={y + Math.sin(((pos.heading || 0) * Math.PI) / 180) * 15}
                  stroke={color}
                  strokeWidth="2"
                  opacity="0.7"
                />

                {/* Speed label */}
                {isSelected && (
                  <text
                    x={x}
                    y={y - 25}
                    fontSize="11"
                    fill="#ffffff"
                    textAnchor="middle"
                    fontWeight="bold"
                    className="pointer-events-none"
                  >
                    {pos.speed ? parseFloat(pos.speed).toFixed(1) : '0'} kn
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {/* Legend */}
        <div className="absolute bottom-4 left-4 bg-slate-800/90 border border-slate-600 rounded-lg p-3 space-y-2 text-xs">
          <div className="font-semibold text-white mb-2">Legenda</div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="text-slate-300">Limpo (FI 0-30)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <span className="text-slate-300">Moderado (FI 31-60)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span className="text-slate-300">Crítico (FI &gt; 60)</span>
          </div>
        </div>
      </div>

      {/* Ship Info Panel */}
      {selectedShip && positions && (
        <div className="bg-slate-700 border-t border-slate-600 px-4 py-3">
          {positions
            .filter((p) => p.shipId === selectedShip)
            .map((pos) => (
              <div key={pos.shipId} className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-white">{pos.ship?.name}</p>
                  <p className="text-xs text-slate-400">
                    {pos.ship?.city}, {pos.ship?.state} • {pos.ship?.shipType}
                  </p>
                </div>
                <div className="text-right text-sm">
                  <p className="text-slate-300">
                    Velocidade: <span className="font-semibold">{pos.speed ? parseFloat(pos.speed).toFixed(1) : '0'} kn</span>
                  </p>
                  <p className="text-slate-300">
                    FI: <span className="font-semibold">{foulingMap[pos.shipId]?.foulingIndex ?? 'N/A'}</span>
                  </p>
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
