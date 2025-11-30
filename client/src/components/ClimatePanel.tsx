import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Cloud, Wind, Waves, Droplets, Eye, Thermometer, Lock, Unlock, X } from 'lucide-react';

interface ClimateLayer {
  id: string;
  name: string;
  icon: React.ReactNode;
  locked: boolean;
  description?: string;
}

interface ClimatePanelProps {
  onLayerToggle?: (layerId: string, active: boolean) => void;
  onClose?: () => void;
}

const CLIMATE_LAYERS: ClimateLayer[] = [
  { id: 'wind-barbs', name: 'Farpas de vento', icon: <Wind size={18} />, locked: false },
  { id: 'wind', name: 'Vento', icon: <Wind size={18} />, locked: false },
  { id: 'wind-gust', name: 'Rajada de vento', icon: <Wind size={18} />, locked: true },
  { id: 'tropical-storms', name: 'Tempestades tropicais', icon: <Cloud size={18} />, locked: true },
  { id: 'wave-height-direction', name: 'Altura-direção da onda', icon: <Waves size={18} />, locked: false },
  { id: 'wind-wave-height', name: 'Altura da onda de vento', icon: <Waves size={18} />, locked: false },
  { id: 'wind-wave-period', name: 'Período de onda de vento', icon: <Waves size={18} />, locked: true },
  { id: 'currents', name: 'Correntes', icon: <Droplets size={18} />, locked: false },
  { id: 'swell-height', name: 'Altura da ondulação', icon: <Waves size={18} />, locked: false },
  { id: 'swell-period', name: 'Período de inchaço', icon: <Waves size={18} />, locked: true },
  { id: 'visibility', name: 'Visibilidade', icon: <Eye size={18} />, locked: false },
  { id: 'temperature', name: 'Temperatura', icon: <Thermometer size={18} />, locked: false },
  { id: 'sea-temperature', name: 'Temperatura do mar', icon: <Thermometer size={18} />, locked: false },
  { id: 'salinity', name: 'Salinidade do mar', icon: <Droplets size={18} />, locked: true },
  { id: 'ice-coverage', name: 'Cobertura de gelo', icon: <Cloud size={18} />, locked: true },
  { id: 'temp-max', name: 'Temperatura máxima', icon: <Thermometer size={18} />, locked: false },
  { id: 'temp-min', name: 'Temperatura mínima', icon: <Thermometer size={18} />, locked: false },
  { id: 'precipitation-clouds', name: 'Céu nublado e precipitação (3h)', icon: <Cloud size={18} />, locked: true },
  { id: 'cloud-coverage', name: 'Cobertura de nuvens (densidade)', icon: <Cloud size={18} />, locked: false },
  { id: 'precipitation', name: 'Precipitação (3h)', icon: <Droplets size={18} />, locked: false },
];

export default function ClimatePanel({ onLayerToggle, onClose }: ClimatePanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeLayer, setActiveLayer] = useState<string | null>(null);
  const [isEnabled, setIsEnabled] = useState(false);

  const handleLayerToggle = (layer: ClimateLayer) => {
    if (layer.locked) return;

    if (activeLayer === layer.id) {
      setActiveLayer(null);
      onLayerToggle?.(layer.id, false);
    } else {
      setActiveLayer(layer.id);
      onLayerToggle?.(layer.id, true);
    }
  };

  const handleTogglePanel = () => {
    setIsOpen(!isOpen);
  };

  const handleEnableClimate = () => {
    setIsEnabled(!isEnabled);
    if (!isEnabled) {
      setActiveLayer(null);
    }
  };

  return (
    <>
      {/* Botão de Toggle - Sempre Visível */}
      <button
        onClick={handleTogglePanel}
        className="fixed right-4 bottom-32 z-40 bg-slate-800 border border-cyan-500/30 rounded-lg p-3 hover:bg-slate-700 transition-all hover:border-cyan-500/60 shadow-lg"
        title={isOpen ? 'Fechar painel de clima' : 'Abrir painel de clima'}
      >
        {isOpen ? (
          <ChevronRight className="text-cyan-400" size={24} />
        ) : (
          <ChevronLeft className="text-cyan-400" size={24} />
        )}
      </button>

      {/* Sidebar - Clima */}
      <div
        className={`fixed right-0 top-0 h-screen bg-slate-900 border-l border-cyan-500/20 shadow-2xl transition-all duration-300 z-50 flex flex-col ${
          isOpen ? 'w-72' : 'w-0'
        } overflow-hidden`}
      >
        {/* Header */}
        <div className="bg-gradient-to-b from-slate-800 to-slate-900 border-b border-cyan-500/20 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Cloud className="text-cyan-400" size={24} />
            <h2 className="text-lg font-bold text-white">Clima</h2>
          </div>
          <button
            onClick={handleTogglePanel}
            className="hover:bg-slate-700 p-1 rounded transition-colors"
          >
            <X className="text-slate-400 hover:text-white" size={20} />
          </button>
        </div>

        {/* Enable Button */}
        <div className="p-4 border-b border-cyan-500/20">
          <button
            onClick={handleEnableClimate}
            className={`w-full py-2 px-4 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${
              isEnabled
                ? 'bg-cyan-500/20 border border-cyan-500/50 text-cyan-300 hover:bg-cyan-500/30'
                : 'bg-slate-700 border border-slate-600 text-slate-300 hover:bg-slate-600'
            }`}
          >
            {isEnabled ? (
              <>
                <Unlock size={16} />
                Camadas Ativas
              </>
            ) : (
              <>
                <Lock size={16} />
                Desbloquear Mapas
              </>
            )}
          </button>
          <p className="text-xs text-slate-400 mt-2 text-center">
            {isEnabled ? 'Selecione uma camada abaixo' : 'Ative para ver camadas climáticas'}
          </p>
        </div>

        {/* Layers List */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-2 space-y-1">
            {CLIMATE_LAYERS.map((layer) => (
              <button
                key={layer.id}
                onClick={() => handleLayerToggle(layer)}
                disabled={layer.locked || !isEnabled}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all text-left group ${
                  activeLayer === layer.id
                    ? 'bg-cyan-500/20 border border-cyan-500/50 text-cyan-300'
                    : layer.locked || !isEnabled
                    ? 'text-slate-500 cursor-not-allowed opacity-60'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {/* Lock/Unlock Icon */}
                <div className="flex-shrink-0">
                  {layer.locked ? (
                    <Lock className="text-red-500/70" size={16} />
                  ) : (
                    <div className="w-4 h-4 flex items-center justify-center">
                      {activeLayer === layer.id ? (
                        <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
                      ) : (
                        <div className="w-2 h-2 bg-slate-600 rounded-full group-hover:bg-slate-400"></div>
                      )}
                    </div>
                  )}
                </div>

                {/* Layer Icon */}
                <div className="flex-shrink-0 text-slate-400 group-hover:text-cyan-400">
                  {layer.icon}
                </div>

                {/* Layer Name */}
                <span className="flex-1 text-sm font-medium">{layer.name}</span>

                {/* Premium Badge */}
                {layer.locked && (
                  <span className="text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded">
                    Premium
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Footer Info */}
        <div className="border-t border-cyan-500/20 p-4 bg-slate-800/50">
          <p className="text-xs text-slate-400 text-center">
            {activeLayer
              ? `Camada: ${CLIMATE_LAYERS.find((l) => l.id === activeLayer)?.name}`
              : 'Nenhuma camada selecionada'}
          </p>
          <p className="text-xs text-slate-500 mt-2 text-center">
            Atualizado em tempo real
          </p>
        </div>
      </div>

      {/* Overlay quando sidebar está aberta */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
