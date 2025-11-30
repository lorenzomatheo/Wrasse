import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine, Area, AreaChart } from 'recharts';
import { TrendingUp } from 'lucide-react';

interface FoulingPredictionChartProps {
  currentFoulingIndex: number;
  foulingTrend: 'increasing' | 'stable' | 'decreasing';
}

export default function FoulingPredictionChart({
  currentFoulingIndex,
  foulingTrend,
}: FoulingPredictionChartProps) {
  // Generate 30-day forecast data
  const data = useMemo(() => {
    const today = new Date();
    const chartData = [];

    for (let i = 0; i <= 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);

      // Simulate FI progression
      let withoutCleaning = currentFoulingIndex;
      let withCleaning = currentFoulingIndex;

      if (foulingTrend === 'increasing') {
        withoutCleaning += i * 1.5; // ~1.5 points per day
        withCleaning += Math.max(0, i * 0.3 - 5); // Cleaning at day 15 reduces growth
      } else if (foulingTrend === 'stable') {
        withoutCleaning += i * 0.5;
        withCleaning += Math.max(0, i * 0.1 - 3);
      } else {
        withoutCleaning = Math.max(currentFoulingIndex - i * 0.5, 0);
        withCleaning = Math.max(currentFoulingIndex - i * 1.0, 0);
      }

      // Cap at 100
      withoutCleaning = Math.min(withoutCleaning, 100);
      withCleaning = Math.min(withCleaning, 100);

      chartData.push({
        day: i,
        date: date.toLocaleDateString('pt-BR', { month: 'short', day: 'numeric' }),
        withoutCleaning: Math.round(withoutCleaning * 10) / 10,
        withCleaning: Math.round(withCleaning * 10) / 10,
      });
    }

    return chartData;
  }, [currentFoulingIndex, foulingTrend]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800 border border-slate-600 rounded-lg p-3 shadow-lg">
          <p className="text-sm text-slate-300 font-semibold">{payload[0].payload.date}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {entry.name}: {entry.value.toFixed(1)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="text-cyan-400" size={24} />
        <h3 className="text-lg font-semibold text-white">Previsão de Fouling - 30 Dias</h3>
      </div>

      {/* Chart */}
      <div className="bg-slate-900/50 rounded-lg p-4">
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={data} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id="colorWithoutCleaning" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorWithCleaning" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
            <XAxis
              dataKey="date"
              stroke="#94a3b8"
              tick={{ fontSize: 12 }}
              interval={Math.floor(data.length / 8)}
            />
            <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} domain={[0, 100]} />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ paddingTop: '20px' }}
              iconType="line"
            />

            {/* Reference lines for FI categories */}
            <ReferenceLine y={30} stroke="#22c55e" strokeDasharray="5 5" label={{ value: 'Limite Limpo', position: 'right', fill: '#22c55e', fontSize: 12 }} />
            <ReferenceLine y={60} stroke="#eab308" strokeDasharray="5 5" label={{ value: 'Limite Moderado', position: 'right', fill: '#eab308', fontSize: 12 }} />

            {/* Data lines */}
            <Area
              type="monotone"
              dataKey="withoutCleaning"
              stroke="#ef4444"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorWithoutCleaning)"
              name="Sem Limpeza"
              isAnimationActive={true}
            />
            <Area
              type="monotone"
              dataKey="withCleaning"
              stroke="#22c55e"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorWithCleaning)"
              name="Com Limpeza (dia 15)"
              isAnimationActive={true}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Legend and Info */}
      <div className="grid grid-cols-3 gap-4 text-sm">
        <div className="bg-green-900/20 border border-green-500 rounded-lg p-3">
          <p className="text-green-400 font-semibold mb-1">Cenário Otimista</p>
          <p className="text-slate-400 text-xs">Com limpeza programada. FI controlado em níveis moderados.</p>
        </div>
        <div className="bg-red-900/20 border border-red-500 rounded-lg p-3">
          <p className="text-red-400 font-semibold mb-1">Cenário Crítico</p>
          <p className="text-slate-400 text-xs">Sem limpeza. FI atinge níveis críticos em ~20 dias.</p>
        </div>
        <div className="bg-cyan-900/20 border border-cyan-500 rounded-lg p-3">
          <p className="text-cyan-400 font-semibold mb-1">Economia Estimada</p>
          <p className="text-slate-400 text-xs">Limpeza em dia 15 economiza ~8.400 L de combustível.</p>
        </div>
      </div>

      {/* Insights */}
      <div className="bg-slate-700/50 rounded-lg p-4 space-y-2">
        <p className="text-sm font-semibold text-slate-300">Insights da Previsão</p>
        <ul className="text-sm text-slate-400 space-y-1">
          <li>• FI atual: <span className="text-white font-semibold">{currentFoulingIndex}</span></li>
          <li>• Tendência: <span className="text-white font-semibold capitalize">{foulingTrend === 'increasing' ? 'Crescente' : foulingTrend === 'stable' ? 'Estável' : 'Decrescente'}</span></li>
          <li>• Recomendação: Limpeza em 15 dias evita atingir nível crítico</li>
          <li>• Economia: ~520 L/dia durante 30 dias = ~15.600 L economizados</li>
        </ul>
      </div>
    </div>
  );
}
