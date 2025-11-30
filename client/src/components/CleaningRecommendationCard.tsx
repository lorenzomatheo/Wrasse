import React from 'react';
import { Calendar, Lightbulb, TrendingDown, Leaf, Zap } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface CleaningRecommendationCardProps {
  recommendedDate: Date;
  foulingTrend: string;
  oceanographicConditions: string;
  torqueAnalysis: string;
  estimatedFuelSavings: number;
  estimatedCO2Reduction: number;
  efficiencyRecoveryEstimate: number;
  priority: 'low' | 'medium' | 'high' | 'critical';
}

export default function CleaningRecommendationCard({
  recommendedDate,
  foulingTrend,
  oceanographicConditions,
  torqueAnalysis,
  estimatedFuelSavings,
  estimatedCO2Reduction,
  efficiencyRecoveryEstimate,
  priority,
}: CleaningRecommendationCardProps) {
  const getPriorityColor = (pri: string) => {
    switch (pri) {
      case 'low':
        return { bg: 'bg-blue-900/30', border: 'border-blue-500', text: 'text-blue-400', label: 'Baixa' };
      case 'medium':
        return { bg: 'bg-cyan-900/30', border: 'border-cyan-500', text: 'text-cyan-400', label: 'Média' };
      case 'high':
        return { bg: 'bg-yellow-900/30', border: 'border-yellow-500', text: 'text-yellow-400', label: 'Alta' };
      case 'critical':
        return { bg: 'bg-red-900/30', border: 'border-red-500', text: 'text-red-400', label: 'Crítica' };
      default:
        return { bg: 'bg-slate-900/30', border: 'border-slate-500', text: 'text-slate-400', label: 'Desconhecida' };
    }
  };

  const colors = getPriorityColor(priority);
  const daysUntil = Math.ceil(
    (recommendedDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <div className={`${colors.bg} border ${colors.border} rounded-lg p-6 space-y-4`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">Recomendação Inteligente de Limpeza</h3>
        <div className={`px-3 py-1 rounded-full text-sm font-semibold ${colors.text}`}>
          Prioridade {colors.label}
        </div>
      </div>

      {/* Recommended Date */}
      <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
        <div className="flex items-center gap-3 mb-2">
          <Calendar className={colors.text} size={20} />
          <span className="text-slate-300 font-semibold">
            Limpeza recomendada em {daysUntil} dias
          </span>
        </div>
        <p className="text-xs text-slate-400 ml-8">
          {recommendedDate.toLocaleDateString('pt-BR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </p>
      </div>

      {/* Justification */}
      <div className="space-y-3">
        <div className="flex gap-3">
          <Lightbulb className="text-yellow-400 flex-shrink-0 mt-1" size={18} />
          <div className="flex-1">
            <p className="text-sm font-semibold text-slate-300 mb-1">Tendência de Fouling</p>
            <p className="text-sm text-slate-400">{foulingTrend}</p>
          </div>
        </div>

        <div className="flex gap-3">
          <Zap className="text-cyan-400 flex-shrink-0 mt-1" size={18} />
          <div className="flex-1">
            <p className="text-sm font-semibold text-slate-300 mb-1">Condições Oceanográficas</p>
            <p className="text-sm text-slate-400">{oceanographicConditions}</p>
          </div>
        </div>

        <div className="flex gap-3">
          <TrendingDown className="text-orange-400 flex-shrink-0 mt-1" size={18} />
          <div className="flex-1">
            <p className="text-sm font-semibold text-slate-300 mb-1">Análise de Torque MCP</p>
            <p className="text-sm text-slate-400">{torqueAnalysis}</p>
          </div>
        </div>
      </div>

      {/* Benefits */}
      <div className="bg-slate-800/50 rounded-lg p-4 space-y-3">
        <p className="text-sm font-semibold text-slate-300">Benefícios Estimados</p>

        <div className="grid grid-cols-3 gap-3">
          <div className="bg-slate-700/50 rounded p-3">
            <div className="flex items-center gap-2 mb-1">
              <TrendingDown size={14} className="text-green-400" />
              <span className="text-xs text-slate-400">Economia de Combustível</span>
            </div>
            <p className="text-lg font-bold text-green-400">{estimatedFuelSavings.toFixed(0)} L/dia</p>
            <p className="text-xs text-slate-500 mt-1">
              ~R$ {(estimatedFuelSavings * 5 * 30).toFixed(0)}/mês
            </p>
          </div>

          <div className="bg-slate-700/50 rounded p-3">
            <div className="flex items-center gap-2 mb-1">
              <Leaf size={14} className="text-green-400" />
              <span className="text-xs text-slate-400">Redução de CO₂</span>
            </div>
            <p className="text-lg font-bold text-green-400">{estimatedCO2Reduction.toFixed(2)} t/ano</p>
            <p className="text-xs text-slate-500 mt-1">
              {(estimatedCO2Reduction * 365).toFixed(0)} kg/dia
            </p>
          </div>

          <div className="bg-slate-700/50 rounded p-3">
            <div className="flex items-center gap-2 mb-1">
              <Zap size={14} className="text-blue-400" />
              <span className="text-xs text-slate-400">Recuperação de Eficiência</span>
            </div>
            <p className="text-lg font-bold text-blue-400">+{efficiencyRecoveryEstimate.toFixed(1)}%</p>
            <p className="text-xs text-slate-500 mt-1">Retorno ao desempenho nominal</p>
          </div>
        </div>
      </div>

      {/* Action Button */}
      <button className={`w-full py-2 rounded-lg font-semibold transition-colors ${colors.text} hover:opacity-80`}>
        Agendar Limpeza
      </button>
    </div>
  );
}
