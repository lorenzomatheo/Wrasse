import React from 'react';
import { AlertCircle, TrendingDown, Fuel, Wind } from 'lucide-react';

interface HullStatusCardProps {
  foulingIndex: number;
  category: 'clean' | 'moderate' | 'critical';
  efficiencyLoss: number;
  extraFuelConsumption: number;
  extraCO2Emissions: number;
}

export default function HullStatusCard({
  foulingIndex,
  category,
  efficiencyLoss,
  extraFuelConsumption,
  extraCO2Emissions,
}: HullStatusCardProps) {
  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'clean':
        return { bg: 'bg-green-900/30', border: 'border-green-500', text: 'text-green-400', label: 'Limpo' };
      case 'moderate':
        return { bg: 'bg-yellow-900/30', border: 'border-yellow-500', text: 'text-yellow-400', label: 'Moderado' };
      case 'critical':
        return { bg: 'bg-red-900/30', border: 'border-red-500', text: 'text-red-400', label: 'Crítico' };
      default:
        return { bg: 'bg-slate-900/30', border: 'border-slate-500', text: 'text-slate-400', label: 'Desconhecido' };
    }
  };

  const colors = getCategoryColor(category);
  const fiPercentage = (foulingIndex / 100) * 100;

  return (
    <div className={`${colors.bg} border ${colors.border} rounded-lg p-6 space-y-4`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">Estado Atual do Casco</h3>
        <div className={`px-3 py-1 rounded-full text-sm font-semibold ${colors.text}`}>
          {colors.label}
        </div>
      </div>

      {/* Fouling Index Display */}
      <div className="space-y-2">
        <div className="flex items-end justify-between">
          <span className="text-slate-300 text-sm">Fouling Index</span>
          <span className={`text-3xl font-bold ${colors.text}`}>{foulingIndex}</span>
        </div>
        <div className="w-full bg-slate-700 rounded-full h-3 overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              category === 'clean'
                ? 'bg-green-500'
                : category === 'moderate'
                  ? 'bg-yellow-500'
                  : 'bg-red-500'
            }`}
            style={{ width: `${fiPercentage}%` }}
          ></div>
        </div>
        <div className="flex justify-between text-xs text-slate-400">
          <span>0</span>
          <span>50</span>
          <span>100</span>
        </div>
      </div>

      {/* Efficiency Loss */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-800/50 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <TrendingDown size={16} className="text-orange-400" />
            <span className="text-xs text-slate-400">Perda de Eficiência</span>
          </div>
          <p className="text-2xl font-bold text-orange-400">{efficiencyLoss.toFixed(1)}%</p>
        </div>

        {/* Extra Fuel Consumption */}
        <div className="bg-slate-800/50 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <Fuel size={16} className="text-blue-400" />
            <span className="text-xs text-slate-400">Combustível Extra</span>
          </div>
          <p className="text-2xl font-bold text-blue-400">{extraFuelConsumption.toFixed(0)} L/dia</p>
        </div>
      </div>

      {/* CO2 Emissions */}
      <div className="bg-slate-800/50 rounded-lg p-3">
        <div className="flex items-center gap-2 mb-1">
          <Wind size={16} className="text-cyan-400" />
          <span className="text-xs text-slate-400">CO₂ Excedente</span>
        </div>
        <p className="text-2xl font-bold text-cyan-400">{extraCO2Emissions.toFixed(3)} t/dia</p>
      </div>

      {/* Warning Message */}
      {category === 'critical' && (
        <div className="bg-red-900/30 border border-red-500 rounded-lg p-3 flex gap-2">
          <AlertCircle size={18} className="text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-300">
            Fouling Index crítico. Limpeza urgente recomendada para evitar maiores perdas operacionais.
          </p>
        </div>
      )}
    </div>
  );
}
