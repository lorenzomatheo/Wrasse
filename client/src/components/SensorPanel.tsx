import React from 'react';
import { Gauge, AlertCircle, CheckCircle, AlertTriangle, Activity } from 'lucide-react';

interface SensorPanelProps {
  axisVibration: number;
  vibrationStatus: 'ok' | 'warning' | 'critical';
  excessTorque: number;
  mcpAnomalyStatus: 'ok' | 'warning' | 'critical';
  foulingCorrelation: 'low' | 'moderate' | 'high';
}

export default function SensorPanel({
  axisVibration,
  vibrationStatus,
  excessTorque,
  mcpAnomalyStatus,
  foulingCorrelation,
}: SensorPanelProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ok':
        return <CheckCircle className="text-green-400" size={20} />;
      case 'warning':
        return <AlertTriangle className="text-yellow-400" size={20} />;
      case 'critical':
        return <AlertCircle className="text-red-400" size={20} />;
      default:
        return <Activity className="text-slate-400" size={20} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ok':
        return { bg: 'bg-green-900/20', border: 'border-green-500', text: 'text-green-400', label: 'OK' };
      case 'warning':
        return { bg: 'bg-yellow-900/20', border: 'border-yellow-500', text: 'text-yellow-400', label: 'Atenção' };
      case 'critical':
        return { bg: 'bg-red-900/20', border: 'border-red-500', text: 'text-red-400', label: 'Crítico' };
      default:
        return { bg: 'bg-slate-900/20', border: 'border-slate-500', text: 'text-slate-400', label: 'Desconhecido' };
    }
  };

  const getCorrelationColor = (corr: string) => {
    switch (corr) {
      case 'low':
        return { bg: 'bg-blue-900/20', border: 'border-blue-500', text: 'text-blue-400', label: 'Baixa' };
      case 'moderate':
        return { bg: 'bg-cyan-900/20', border: 'border-cyan-500', text: 'text-cyan-400', label: 'Moderada' };
      case 'high':
        return { bg: 'bg-red-900/20', border: 'border-red-500', text: 'text-red-400', label: 'Alta' };
      default:
        return { bg: 'bg-slate-900/20', border: 'border-slate-500', text: 'text-slate-400', label: 'Desconhecida' };
    }
  };

  const vibrationColors = getStatusColor(vibrationStatus);
  const mcpColors = getStatusColor(mcpAnomalyStatus);
  const correlationColors = getCorrelationColor(foulingCorrelation);

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <Gauge className="text-cyan-400" size={24} />
        <h3 className="text-lg font-semibold text-white">Sensor Digital Não-Intrusivo</h3>
      </div>

      {/* Vibration Sensor */}
      <div className={`${vibrationColors.bg} border ${vibrationColors.border} rounded-lg p-4`}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {getStatusIcon(vibrationStatus)}
            <span className="font-semibold text-white">Vibração do Eixo</span>
          </div>
          <span className={`text-sm font-semibold px-2 py-1 rounded ${vibrationColors.text}`}>
            {vibrationColors.label}
          </span>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 text-sm">Amplitude</span>
            <span className="text-2xl font-bold text-white">{axisVibration.toFixed(2)} mm/s</span>
          </div>
          <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
            <div
              className={`h-full transition-all ${
                vibrationStatus === 'ok'
                  ? 'bg-green-500'
                  : vibrationStatus === 'warning'
                    ? 'bg-yellow-500'
                    : 'bg-red-500'
              }`}
              style={{ width: `${Math.min((axisVibration / 10) * 100, 100)}%` }}
            ></div>
          </div>
          <div className="flex justify-between text-xs text-slate-400">
            <span>Normal: 0-2 mm/s</span>
            <span>Limite: 5 mm/s</span>
          </div>
        </div>
      </div>

      {/* MCP Torque Sensor */}
      <div className={`${mcpColors.bg} border ${mcpColors.border} rounded-lg p-4`}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {getStatusIcon(mcpAnomalyStatus)}
            <span className="font-semibold text-white">Torque Excedente (MCP)</span>
          </div>
          <span className={`text-sm font-semibold px-2 py-1 rounded ${mcpColors.text}`}>
            {mcpColors.label}
          </span>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 text-sm">Aumento Percentual</span>
            <span className="text-2xl font-bold text-white">+{excessTorque.toFixed(1)}%</span>
          </div>
          <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
            <div
              className={`h-full transition-all ${
                mcpAnomalyStatus === 'ok'
                  ? 'bg-green-500'
                  : mcpAnomalyStatus === 'warning'
                    ? 'bg-yellow-500'
                    : 'bg-red-500'
              }`}
              style={{ width: `${Math.min((excessTorque / 20) * 100, 100)}%` }}
            ></div>
          </div>
          <div className="flex justify-between text-xs text-slate-400">
            <span>Nominal: 0%</span>
            <span>Crítico: &gt; 15%</span>
          </div>
        </div>
      </div>

      {/* Fouling Correlation */}
      <div className={`${correlationColors.bg} border ${correlationColors.border} rounded-lg p-4`}>
        <div className="flex items-center justify-between mb-3">
          <span className="font-semibold text-white">Correlação com Fouling Index</span>
          <span className={`text-sm font-semibold px-2 py-1 rounded ${correlationColors.text}`}>
            {correlationColors.label}
          </span>
        </div>
        <p className="text-sm text-slate-300">
          {foulingCorrelation === 'low'
            ? 'Baixa correlação entre dados de sensores e fouling. Possível anomalia operacional.'
            : foulingCorrelation === 'moderate'
              ? 'Correlação moderada. Sensores indicam fouling moderado em desenvolvimento.'
              : 'Alta correlação. Sensores confirmam fouling crítico. Limpeza urgente recomendada.'}
        </p>
      </div>

      {/* Summary */}
      <div className="bg-slate-700/50 rounded-lg p-4">
        <p className="text-sm text-slate-300 mb-2 font-semibold">Diagnóstico Geral</p>
        <p className="text-sm text-slate-400">
          {vibrationStatus === 'critical' || mcpAnomalyStatus === 'critical'
            ? '⚠️ Anomalias críticas detectadas. Intervenção imediata recomendada.'
            : vibrationStatus === 'warning' || mcpAnomalyStatus === 'warning'
              ? '⚠️ Anomalias moderadas detectadas. Monitoramento contínuo necessário.'
              : '✓ Sensores operando dentro dos parâmetros normais.'}
        </p>
      </div>
    </div>
  );
}
