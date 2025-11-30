'use client';

import React, { useState, useRef, useEffect } from 'react';
import { MapView } from '@/components/Map';
import { mockShips, mockFouling, mockPositions } from '@/lib/mockData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Anchor, Waves, Download, BarChart3, Eye, EyeOff } from 'lucide-react';
import ShipComparison from './ShipComparison';

const SHIP_TYPES = {
  'Tanker': 'Petroleiro',
  'Bulk Carrier': 'Graneleiro',
};

interface RealAISMapProps {
  onShipSelect?: (ship: any) => void;
  ships?: any[];
}

export default function RealAISMap({ onShipSelect, ships: propsShips }: RealAISMapProps = {}) {
  const [selectedShip, setSelectedShip] = useState<any | null>(null);
  const [hoveredShipId, setHoveredShipId] = useState<number | null>(null);
  const [selectedTypes, setSelectedTypes] = useState<Set<string>>(new Set(Object.keys(SHIP_TYPES)));
  const [mapZoom, setMapZoom] = useState(2);
  const [showRoutes, setShowRoutes] = useState(false);
  const [showRiskZones, setShowRiskZones] = useState(false);
  const [showOceanData, setShowOceanData] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const mapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<Record<number, any>>({});

  // Usar navios reais se disponíveis, senão mock
  const shipsToUse = (propsShips && propsShips.length > 0) ? propsShips : mockShips;
  const filteredShips = shipsToUse.filter(ship => selectedTypes.has(ship.shipType));

  const getShipPosition = (shipId: number) => {
    return mockPositions.find(p => p.shipId === shipId);
  };

  const toggleShipType = (type: string) => {
    const newTypes = new Set(selectedTypes);
    if (newTypes.has(type)) {
      newTypes.delete(type);
    } else {
      newTypes.add(type);
    }
    setSelectedTypes(newTypes);
  };

  const getFoulingColor = (foulingIndex: number) => {
    if (foulingIndex <= 30) return '#22c55e';
    if (foulingIndex <= 60) return '#eab308';
    return '#ef4444';
  };

  const getFoulingCategory = (foulingIndex: number) => {
    if (foulingIndex <= 30) return 'Limpo';
    if (foulingIndex <= 60) return 'Moderado';
    return 'Crítico';
  };

  const handleMapReady = (map: google.maps.Map) => {
    mapRef.current = map;
    map.setCenter({ lat: 20, lng: 0 });
    map.setZoom(2);

    const addMarkers = () => {
      Object.values(markersRef.current).forEach((m: any) => m.marker?.setMap(null));
      markersRef.current = {};

      filteredShips.forEach((ship) => {
        const fouling = mockFouling[ship.id as keyof typeof mockFouling];
        const position = getShipPosition(ship.id);
        if (!position) return;
        const color = getFoulingColor(fouling?.foulingIndex || 0);

        const marker = new google.maps.Marker({
          position: { lat: parseFloat(position.latitude), lng: parseFloat(position.longitude) },
          map: map,
          title: ship.name,
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 8 + (mapZoom - 2) * 1.5,
            fillColor: color,
            fillOpacity: 0.85,
            strokeColor: '#ffffff',
            strokeWeight: 2,
          },
        });

        // Usar InfoWindow para detectar clique no marcador
        const infoWindow = new google.maps.InfoWindow({
          content: `<div style="color: #000; padding: 8px; font-weight: bold;">${ship.name}</div>`,
        });

        marker.addListener('click', () => {
          console.log('🎯 Clique no marcador:', ship.name);
          infoWindow.open(map, marker);
          setSelectedShip(ship);
          if (onShipSelect) {
            onShipSelect(ship);
          }
          map.setCenter({ lat: parseFloat(position.latitude), lng: parseFloat(position.longitude) });
          map.setZoom(8);
        });

        marker.addListener('mouseover', () => {
          setHoveredShipId(ship.id);
          marker.setIcon({
            path: google.maps.SymbolPath.CIRCLE,
            scale: 12 + (mapZoom - 2) * 1.5,
            fillColor: color,
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 3,
          });
        });

        marker.addListener('mouseout', () => {
          setHoveredShipId(null);
          marker.setIcon({
            path: google.maps.SymbolPath.CIRCLE,
            scale: 8 + (mapZoom - 2) * 1.5,
            fillColor: color,
            fillOpacity: 0.85,
            strokeColor: '#ffffff',
            strokeWeight: 2,
          });
        });

        markersRef.current[ship.id] = { marker };
      });
    };

    addMarkers();

    map.addListener('zoom_changed', () => {
      const newZoom = map.getZoom() || 2;
      setMapZoom(newZoom);
      addMarkers();
    });
  };

  useEffect(() => {
    if (mapRef.current) {
      const addMarkers = () => {
        Object.values(markersRef.current).forEach((m: any) => m.marker?.setMap(null));
        markersRef.current = {};

        filteredShips.forEach((ship) => {
          const fouling = mockFouling[ship.id as keyof typeof mockFouling];
          const position = getShipPosition(ship.id);
          if (!position) return;
          const color = getFoulingColor(fouling?.foulingIndex || 0);

          const marker = new google.maps.Marker({
            position: { lat: parseFloat(position.latitude), lng: parseFloat(position.longitude) },
            map: mapRef.current,
            title: ship.name,
            icon: {
              path: google.maps.SymbolPath.CIRCLE,
              scale: 8 + (mapZoom - 2) * 1.5,
              fillColor: color,
              fillOpacity: 0.85,
              strokeColor: '#ffffff',
              strokeWeight: 2,
            },
          });

        // Usar InfoWindow para detectar clique no marcador
        const infoWindow = new google.maps.InfoWindow({
          content: `<div style="color: #000; padding: 8px; font-weight: bold;">${ship.name}</div>`,
        });

        marker.addListener('click', () => {
          console.log('🎯 Clique no marcador:', ship.name);
          infoWindow.open(mapRef.current, marker);
          setSelectedShip(ship);
          if (onShipSelect) {
            onShipSelect(ship);
          }
          mapRef.current?.setCenter({ lat: parseFloat(position.latitude), lng: parseFloat(position.longitude) });
          mapRef.current?.setZoom(8);
        });

          marker.addListener('mouseover', () => {
            setHoveredShipId(ship.id);
            marker.setIcon({
              path: google.maps.SymbolPath.CIRCLE,
              scale: 12 + (mapZoom - 2) * 1.5,
              fillColor: color,
              fillOpacity: 1,
              strokeColor: '#ffffff',
              strokeWeight: 3,
            });
          });

          marker.addListener('mouseout', () => {
            setHoveredShipId(null);
            marker.setIcon({
              path: google.maps.SymbolPath.CIRCLE,
              scale: 8 + (mapZoom - 2) * 1.5,
              fillColor: color,
              fillOpacity: 0.85,
              strokeColor: '#ffffff',
              strokeWeight: 2,
            });
          });

          markersRef.current[ship.id] = { marker };
        });
      };

      addMarkers();
    }
  }, [selectedTypes, mapZoom, filteredShips]);

  const handleExportCSV = () => {
    const headers = ['Nome', 'Tipo', 'País', 'Cidade', 'Fouling Index', 'Categoria', 'Perda Eficiência', 'Consumo Extra', 'CO2 Extra', 'Posição', 'Velocidade'];
    const rows = filteredShips.map(ship => {
      const fouling = mockFouling[ship.id as keyof typeof mockFouling];
      const position = getShipPosition(ship.id);
      const category = getFoulingCategory(fouling?.foulingIndex || 0);
      
      return [
        ship.name,
        SHIP_TYPES[ship.shipType as keyof typeof SHIP_TYPES] || ship.shipType,
        ship.country,
        ship.city,
        fouling?.foulingIndex || 0,
        category,
        `${Math.round((fouling?.foulingIndex || 0) * 0.5)}%`,
        `${Math.round((fouling?.foulingIndex || 0) * 10)} L/h`,
        `${((fouling?.foulingIndex || 0) * 0.1).toFixed(2)} t/dia`,
        position ? `${position.latitude}, ${position.longitude}` : 'N/A',
        position?.speed || 'N/A',
      ];
    });

    const csv = [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `navios_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleLayerToggle = (layer: string) => {
    if (layer === 'routes') setShowRoutes(!showRoutes);
    if (layer === 'risk') setShowRiskZones(!showRiskZones);
    if (layer === 'ocean') setShowOceanData(!showOceanData);
  };

  useEffect(() => {
    if (!mapRef.current) return;

    if (showRiskZones) {
      filteredShips.forEach((ship) => {
        const fouling = mockFouling[ship.id as keyof typeof mockFouling];
        if ((fouling?.foulingIndex || 0) > 60) {
          const position = getShipPosition(ship.id);
          if (!position) return;
          new google.maps.Circle({
            center: { lat: parseFloat(position.latitude), lng: parseFloat(position.longitude) },
            radius: 200000,
            strokeColor: '#ef4444',
            strokeOpacity: 0.5,
            strokeWeight: 2,
            fillColor: '#ef4444',
            fillOpacity: 0.1,
            map: mapRef.current,
          });
        }
      });
    }
  }, [showRoutes, showRiskZones, filteredShips]);


  return (
    <div className="w-full h-full relative bg-slate-950">
      <MapView onMapReady={handleMapReady} />

      <div className="absolute top-4 left-4 z-20 bg-background/95 border border-cyan-500/40 rounded-xl p-4 flex items-center gap-3 flex-wrap max-w-sm shadow-2xl backdrop-blur-sm">
        <span className="text-[#FFC72C] font-bold text-sm whitespace-nowrap">FILTRO DE NAVIOS:</span>
        {Object.entries(SHIP_TYPES).map(([type, label]) => (
          <button
            key={type}
            onClick={() => toggleShipType(type)}
            className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all duration-200 ${
              selectedTypes.has(type)
                ? 'bg-gradient-to-r from-cyan-500 to-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/50'
                : 'bg-slate-700 text-slate-300 border border-slate-600'
            }`}
          >
            {label}
          </button>
        ))}
        <span className="text-[#00A89D] text-sm font-semibold ml-auto">
          {filteredShips.length} navios • Zoom {mapZoom}x
        </span>
      </div>

      <div className="absolute top-4 right-4 z-20 flex gap-3">
        <button
          onClick={handleExportCSV}
          className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 text-white px-4 py-2 rounded-lg font-semibold transition-all duration-200 shadow-lg hover:shadow-xl"
        >
          <Download size={18} />
          Exportar CSV
        </button>
        <button
          onClick={() => setShowComparison(!showComparison)}
          className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 text-white px-4 py-2 rounded-lg font-semibold transition-all duration-200 shadow-lg hover:shadow-xl"
        >
          <BarChart3 size={18} />
          Comparar
        </button>
      </div>



      <div className="absolute bottom-4 right-4 z-20 bg-background/95 border border-cyan-500/40 rounded-xl p-4 shadow-2xl backdrop-blur-sm max-w-xs">
        <h3 className="text-[#FFC72C] font-bold text-sm mb-3">Legenda - Fouling Index</h3>
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-green-500"></div>
            <span className="text-slate-300 text-sm">Limpo (0-30)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-yellow-400"></div>
            <span className="text-slate-300 text-sm">Moderado (31-60)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-red-500"></div>
            <span className="text-slate-300 text-sm">Crítico (&gt;60)</span>
          </div>
        </div>
      </div>

      <div className="absolute bottom-4 left-4 z-20 bg-background/95 border border-cyan-500/40 rounded-xl p-4 shadow-2xl backdrop-blur-sm max-w-xs">
        <h3 className="text-[#FFC72C] font-bold text-sm mb-2 flex items-center gap-2">
          <Anchor size={16} />
          Mapa AIS Global
        </h3>
        <p className="text-slate-300 text-xs mb-2">{filteredShips.length} navios rastreados</p>
        <p className="text-slate-400 text-xs">Clique em um marcador para detalhes | Passe o mouse para preview</p>
      </div>



      {showComparison && (
        <ShipComparison
          isOpen={showComparison}
          onClose={() => setShowComparison(false)}
        />
      )}
    </div>
  );
}
