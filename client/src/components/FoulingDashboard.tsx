import { useMemo } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { AlertTriangle, Droplet, TrendingUp, Clock, DollarSign, Zap, CheckCircle, AlertCircle } from 'lucide-react';
import { mockFouling } from '../lib/mockData';

interface FoulingDashboardProps {
  shipId?: number;
  shipName?: string;
  foulingIndex?: number;
}

export default function FoulingDashboard({ shipId = 1, shipName = "Arabian Gulf", foulingIndex = 45 }: FoulingDashboardProps) {
  // Calcular métricas baseadas em Fouling Index
  const metrics = useMemo(() => {
    const fi = foulingIndex !== undefined && foulingIndex !== null ? foulingIndex : 45;
    
    // Obter dados reais do CSV
    const foulingData = mockFouling[shipId as keyof typeof mockFouling] || mockFouling[1];
    const extraConsumptionFromCSV = foulingData.extraFuelConsumption; // L/dia real do CSV
    
    // Determinar categoria de risco - APENAS CORES PETROBRAS
    // 0-30: Limpo (Verde), 31-60: Moderado (Amarelo), 61+: Crítico (Vermelho/Azul)
    let riskLevel = 'Limpo';
    let riskColor = 'bg-[#1B7F5E]';
    let riskTextColor = 'text-[#FFFFFF]';
    let riskBorder = 'border-[#1B7F5E]';
    
    if (fi <= 30) {
      riskLevel = 'Limpo';
      riskColor = 'bg-[#1B7F5E]';
      riskTextColor = 'text-[#FFFFFF]';
      riskBorder = 'border-[#1B7F5E]';
    } else if (fi <= 60) {
      riskLevel = 'Moderado';
      riskColor = 'bg-[#FFC72C]';
      riskTextColor = 'text-[#003D5C]';
      riskBorder = 'border-[#FFC72C]';
    } else {
      riskLevel = 'Crítico';
      riskColor = 'bg-[#003D5C]';
      riskTextColor = 'text-[#FFC72C]';
      riskBorder = 'border-[#003D5C]';
    }

    // Calcular dias até próximo nível (20 pontos por nível)
    const nextLevelThreshold = Math.ceil(fi / 20) * 20;
    const daysToNextLevel = Math.max(1, Math.ceil((nextLevelThreshold - fi) / 2));
    
    // Dias até crítico (60+)
    const daysToCritical = Math.max(1, Math.ceil((60 - fi) / 2));
    
    // USAR DADOS REAIS DO CSV em vez de fórmula
    const extraConsumption = extraConsumptionFromCSV; // L/dia real
    const extraConsumptionPerHour = extraConsumption / 24;
    
    // Diferença entre baixo risco e alto risco (usando dados reais do CSV)
    const lowRiskData = mockFouling[3] || mockFouling[1]; // FI 30 = Limpo
    const highRiskData = mockFouling[11] || mockFouling[1]; // FI 100 = Crítico
    const consumptionDifference = highRiskData.extraFuelConsumption - lowRiskData.extraFuelConsumption;
    
    // Custo (assumindo $0.50 por litro)
    const costPerLiter = 0.50;
    const dailyCost = extraConsumption * costPerLiter;
    const monthlyCost = dailyCost * 30;
    
    // Custo de limpeza (estimado em $15,000 - $25,000)
    const cleaningCost = 20000;
    const daysToPayback = dailyCost > 0 ? cleaningCost / dailyCost : 999;
    
    // Recomendação automática
    let recommendation = 'Continuar navegando';
    let recommendationColor = 'bg-[#1B7F5E]/20 border-[#1B7F5E]';
    let recommendationIcon = CheckCircle;
    
    if (fi >= 50 && daysToPayback < 7) {
      recommendation = 'Agendar limpeza';
      recommendationColor = 'bg-[#FFC72C]/20 border-[#FFC72C]';
      recommendationIcon = AlertCircle;
    }
    
    if (fi >= 60 || (daysToPayback > 0 && daysToPayback < 3)) {
      recommendation = 'Limpeza imediata';
      recommendationColor = 'bg-[#003D5C]/20 border-[#003D5C]';
      recommendationIcon = AlertTriangle;
    }

    return {
      riskLevel,
      riskColor,
      riskTextColor,
      riskBorder,
      daysToNextLevel,
      daysToCritical,
      extraConsumption,
      extraConsumptionPerHour,
      consumptionDifference,
      dailyCost,
      monthlyCost,
      cleaningCost,
      daysToPayback,
      recommendation,
      recommendationColor,
      recommendationIcon,
    };
  }, [foulingIndex, shipId]);

  // Dados para gráfico de consumo temporal
  const consumptionData = useMemo(() => {
    const foulingData = mockFouling[shipId as keyof typeof mockFouling] || mockFouling[1];
    const days = [];
    for (let i = 0; i <= 30; i++) {
      const idealConsumption = 280;
      const actualConsumption = idealConsumption + foulingData.extraFuelConsumption;
      days.push({
        day: `D${i}`,
        ideal: idealConsumption,
        actual: actualConsumption,
        extra: foulingData.extraFuelConsumption,
      });
    }
    return days;
  }, [foulingIndex, shipId]);

  // Dados para gráfico de fouling timeline
  const foulingTimeline = useMemo(() => {
    const timeline = [];
    const startFI = Math.max(0, foulingIndex - 30);
    
    for (let i = 0; i <= 30; i++) {
      const currentFI = startFI + (i * 1.5);
      timeline.push({
        day: `D-${30 - i}`,
        foulingIndex: Math.min(100, currentFI),
      });
    }
    
    // Adicionar previsão futura
    for (let i = 1; i <= 15; i++) {
      const futureFI = foulingIndex + (i * 1.5);
      timeline.push({
        day: `D+${i}`,
        foulingIndex: Math.min(100, futureFI),
      });
    }
    
    return timeline;
  }, [foulingIndex]);

  // Dados para gráfico de comparação de consumo por nível de risco
  const consumptionByRisk = useMemo(() => {
    const cleanData = mockFouling[3] || mockFouling[1]; // FI 30
    const moderateData = mockFouling[6] || mockFouling[1]; // FI 50
    const criticalData = mockFouling[11] || mockFouling[1]; // FI 100
    return [
      { risk: 'Limpo', consumption: 280 + cleanData.extraFuelConsumption, fill: '#1B7F5E' },
      { risk: 'Moderado', consumption: 280 + moderateData.extraFuelConsumption, fill: '#FFC72C' },
      { risk: 'Crítico', consumption: 280 + criticalData.extraFuelConsumption, fill: '#003D5C' },
    ];
  }, []);

  // Dados de resumo de impacto
  const impactSummary = useMemo(() => {
    const foulingData = mockFouling[shipId as keyof typeof mockFouling] || mockFouling[1];
    return [
      { label: 'Consumo Extra/Hora', value: Math.round(foulingData.extraFuelConsumption / 24), unit: 'L/h' },
      { label: 'Diferença Baixo→Alto', value: metrics.consumptionDifference, unit: 'L/dia' },
      { label: 'Custo Mensal Extra', value: Math.round(metrics.monthlyCost), unit: '$' },
      { label: 'Fator de Consumo', value: Math.round((280 + foulingData.extraFuelConsumption) / 280 * 100), unit: '%' },
    ];
  }, [shipId, metrics]);

  return (
    <div className="w-full bg-gradient-to-b from-[#0A3A3A] to-[#051F1F] border-t-4 border-[#FFC72C] p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#FFC72C]">
        <div className="flex items-center gap-3">
          <Droplet className="text-[#FFC72C]" size={28} />
          <div>
            <h2 className="text-2xl font-bold text-[#FFC72C]">Dashboard de Incrustação</h2>
            <p className="text-[#00A89D] text-sm">{shipName}</p>
          </div>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Situação Atual */}
        <div className={`${metrics.riskColor} border-2 ${metrics.riskBorder} rounded-xl p-4 text-center`}>
          <p className="text-sm text-slate-300 mb-2 flex items-center justify-center gap-1">
            <AlertCircle size={16} />
            Situação Atual
          </p>
          <p className={`text-3xl font-bold ${metrics.riskTextColor}`}>{metrics.riskLevel}</p>
          <p className="text-xs text-slate-400 mt-1">Fouling Index: {foulingIndex}</p>
        </div>

        {/* Próximo Nível */}
        <div className="bg-[#1B3A3A] border-2 border-[#00A89D] rounded-xl p-4 text-center">
          <p className="text-sm text-slate-300 mb-2 flex items-center justify-center gap-1">
            <Clock size={16} />
            Próximo Nível
          </p>
          <p className="text-3xl font-bold text-[#FFC72C]">{metrics.daysToNextLevel}</p>
          <p className="text-xs text-slate-400 mt-1">dias restantes</p>
        </div>

        {/* Nível Crítico */}
        <div className="bg-[#1B3A3A] border-2 border-[#00A89D] rounded-xl p-4 text-center">
          <p className="text-sm text-slate-300 mb-2 flex items-center justify-center gap-1">
            <TrendingUp size={16} />
            Nível Crítico
          </p>
          <p className="text-3xl font-bold text-[#FFC72C]">{metrics.daysToCritical}</p>
          <p className="text-xs text-slate-400 mt-1">dias até crítico</p>
        </div>

        {/* Consumo Extra */}
        <div className="bg-[#2A3A1A] border-2 border-[#FFC72C] rounded-xl p-4 text-center">
          <p className="text-sm text-slate-300 mb-2 flex items-center justify-center gap-1">
            <Zap size={16} />
            Consumo Extra
          </p>
          <p className="text-3xl font-bold text-[#FFC72C]">{Math.round(metrics.extraConsumption)}</p>
          <p className="text-xs text-slate-400 mt-1">L/dia adicional</p>
        </div>
      </div>

      {/* Recomendação */}
      <div className={`${metrics.recommendationColor} border-2 rounded-xl p-4 flex items-center gap-3`}>
        <metrics.recommendationIcon size={24} className="text-[#FFC72C]" />
        <div>
          <p className="text-sm text-slate-400">Recomendação</p>
          <p className="text-lg font-bold text-[#FFC72C]">{metrics.recommendation}</p>
        </div>
        {metrics.daysToPayback > 0 && (
          <div className="ml-auto text-right">
            <p className="text-xs text-slate-400">Payback</p>
            <p className="text-lg font-bold text-[#00A89D]">em {Math.round(metrics.daysToPayback)} dias</p>
          </div>
        )}
      </div>

      {/* Análise Financeira */}
      <div className="bg-[#1B3A3A] border-2 border-[#00A89D] rounded-xl p-4">
        <h3 className="text-[#FFC72C] font-bold mb-4 flex items-center gap-2">
          <DollarSign size={20} />
          Análise Financeira
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-xs text-slate-400">Custo Diário Extra</p>
            <p className="text-2xl font-bold text-[#FFC72C]">${Math.round(metrics.dailyCost)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Custo Limpeza</p>
            <p className="text-2xl font-bold text-[#00A89D]">${Math.round(metrics.cleaningCost).toLocaleString()}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Payback (dias)</p>
            <p className="text-2xl font-bold text-[#FFC72C]">{Math.round(metrics.daysToPayback)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Custo Mensal</p>
            <p className="text-2xl font-bold text-[#FFC72C]">${Math.round(metrics.monthlyCost)}</p>
          </div>
        </div>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Consumo Real vs Ideal */}
        <div className="bg-[#1B3A3A] border-2 border-[#00A89D] rounded-xl p-4">
          <h3 className="text-[#FFC72C] font-bold mb-4">Consumo: Real vs Ideal (30 dias)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={consumptionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#00A89D" />
              <XAxis dataKey="day" stroke="#00A89D" />
              <YAxis stroke="#00A89D" />
              <Tooltip contentStyle={{ backgroundColor: '#0A3A3A', border: '1px solid #00A89D' }} />
              <Legend />
              <Area type="monotone" dataKey="ideal" stroke="#1B7F5E" fill="#1B7F5E" fillOpacity={0.3} />
              <Area type="monotone" dataKey="actual" stroke="#FFC72C" fill="#FFC72C" fillOpacity={0.3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Consumo por Nível de Risco */}
        <div className="bg-[#1B3A3A] border-2 border-[#00A89D] rounded-xl p-4">
          <h3 className="text-[#FFC72C] font-bold mb-4">Consumo por Nível de Risco</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={consumptionByRisk}>
              <CartesianGrid strokeDasharray="3 3" stroke="#00A89D" />
              <XAxis dataKey="risk" stroke="#00A89D" />
              <YAxis stroke="#00A89D" />
              <Tooltip contentStyle={{ backgroundColor: '#0A3A3A', border: '1px solid #00A89D' }} />
              <Bar dataKey="consumption" fill="#00A89D" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Evolução do Fouling Index */}
        <div className="bg-[#1B3A3A] border-2 border-[#00A89D] rounded-xl p-4">
          <h3 className="text-[#FFC72C] font-bold mb-4">Evolução do Fouling Index</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={foulingTimeline}>
              <CartesianGrid strokeDasharray="3 3" stroke="#00A89D" />
              <XAxis dataKey="day" stroke="#00A89D" />
              <YAxis stroke="#00A89D" />
              <Tooltip contentStyle={{ backgroundColor: '#0A3A3A', border: '1px solid #00A89D' }} />
              <Line type="monotone" dataKey="foulingIndex" stroke="#FFC72C" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Resumo de Impacto */}
        <div className="bg-[#1B3A3A] border-2 border-[#00A89D] rounded-xl p-4">
          <h3 className="text-[#FFC72C] font-bold mb-4">Resumo de Impacto</h3>
          <div className="space-y-3">
            {impactSummary.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center pb-2 border-b border-[#00A89D]/20">
                <p className="text-slate-300 text-sm">{item.label}</p>
                <p className="text-[#FFC72C] font-bold">{item.value} {item.unit}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
