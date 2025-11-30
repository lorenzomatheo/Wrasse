import React, { useState } from 'react';
import { Cloud, Droplets, Wind, Thermometer, Waves, MapPin } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// Dados simulados de clima por região
const climateData = {
  'Atlântico Norte': {
    temperature: 18,
    salinity: 35.2,
    windSpeed: 12,
    waveHeight: 2.5,
    currentSpeed: 0.8,
    biofoulingRisk: 'Moderado',
    trend: 'Aumentando'
  },
  'Atlântico Sul': {
    temperature: 22,
    salinity: 34.8,
    windSpeed: 8,
    waveHeight: 1.8,
    currentSpeed: 0.6,
    biofoulingRisk: 'Alto',
    trend: 'Estável'
  },
  'Pacífico Norte': {
    temperature: 16,
    salinity: 34.5,
    windSpeed: 15,
    waveHeight: 3.2,
    currentSpeed: 1.2,
    biofoulingRisk: 'Baixo',
    trend: 'Diminuindo'
  },
  'Pacífico Sul': {
    temperature: 24,
    salinity: 35.0,
    windSpeed: 10,
    waveHeight: 2.0,
    currentSpeed: 0.7,
    biofoulingRisk: 'Alto',
    trend: 'Aumentando'
  },
  'Índico': {
    temperature: 28,
    salinity: 35.5,
    windSpeed: 6,
    waveHeight: 1.5,
    currentSpeed: 0.5,
    biofoulingRisk: 'Crítico',
    trend: 'Aumentando'
  }
};

// Dados históricos de temperatura por mês
const temperatureHistory = [
  { month: 'Jan', temp: 16, salinity: 34.8 },
  { month: 'Fev', temp: 17, salinity: 34.9 },
  { month: 'Mar', temp: 18, salinity: 35.0 },
  { month: 'Abr', temp: 19, salinity: 35.1 },
  { month: 'Mai', temp: 20, salinity: 35.2 },
  { month: 'Jun', temp: 21, salinity: 35.3 },
  { month: 'Jul', temp: 22, salinity: 35.4 },
  { month: 'Ago', temp: 23, salinity: 35.5 },
  { month: 'Set', temp: 22, salinity: 35.4 },
  { month: 'Out', temp: 21, salinity: 35.3 },
  { month: 'Nov', temp: 19, salinity: 35.1 },
  { month: 'Dez', temp: 17, salinity: 34.9 }
];

// Dados de risco de bioincrustação por temperatura
const biofoulingRiskData = [
  { temp: 5, risk: 10 },
  { temp: 10, risk: 25 },
  { temp: 15, risk: 45 },
  { temp: 20, risk: 75 },
  { temp: 25, risk: 90 },
  { temp: 30, risk: 95 },
  { temp: 35, risk: 85 }
];

export default function Climate() {
  const [selectedRegion, setSelectedRegion] = useState('Atlântico Norte');
  const region = climateData[selectedRegion as keyof typeof climateData];

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'Baixo':
        return 'text-green-400';
      case 'Moderado':
        return 'text-yellow-400';
      case 'Alto':
        return 'text-orange-400';
      case 'Crítico':
        return 'text-red-400';
      default:
        return 'text-cyan-400';
    }
  };

  const getRiskBgColor = (risk: string) => {
    switch (risk) {
      case 'Baixo':
        return 'bg-green-500/10 border-green-500/30';
      case 'Moderado':
        return 'bg-yellow-500/10 border-yellow-500/30';
      case 'Alto':
        return 'bg-orange-500/10 border-orange-500/30';
      case 'Crítico':
        return 'bg-red-500/10 border-red-500/30';
      default:
        return 'bg-cyan-500/10 border-cyan-500/30';
    }
  };

  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-slate-950 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
            <Cloud className="text-cyan-400" size={40} />
            Monitoramento de Clima & Oceanografia
          </h1>
          <p className="text-slate-400">Dados meteorológicos e oceanográficos para análise de bioincrustação</p>
        </div>

        {/* Seletor de Região */}
        <div className="mb-6 flex gap-2 flex-wrap">
          {Object.keys(climateData).map(region => (
            <button
              key={region}
              onClick={() => setSelectedRegion(region)}
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                selectedRegion === region
                  ? 'bg-gradient-to-r from-cyan-500 to-cyan-600 text-white shadow-lg shadow-cyan-500/50'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
              }`}
            >
              {region}
            </button>
          ))}
        </div>

        {/* Cards de Dados Climáticos */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          {/* Temperatura */}
          <Card className="bg-slate-900/50 border-red-500/30 hover:border-red-500/60 transition-all">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Thermometer className="text-red-400" size={20} />
                Temperatura
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-400">{region.temperature}°C</div>
              <p className="text-xs text-slate-400 mt-1">Temperatura da água</p>
            </CardContent>
          </Card>

          {/* Salinidade */}
          <Card className="bg-slate-900/50 border-blue-500/30 hover:border-blue-500/60 transition-all">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Droplets className="text-blue-400" size={20} />
                Salinidade
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-400">{region.salinity}</div>
              <p className="text-xs text-slate-400 mt-1">PSU (Practical Salinity Unit)</p>
            </CardContent>
          </Card>

          {/* Velocidade do Vento */}
          <Card className="bg-slate-900/50 border-cyan-500/30 hover:border-cyan-500/60 transition-all">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Wind className="text-cyan-400" size={20} />
                Vento
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-cyan-400">{region.windSpeed} kt</div>
              <p className="text-xs text-slate-400 mt-1">Velocidade do vento</p>
            </CardContent>
          </Card>

          {/* Altura de Onda */}
          <Card className="bg-slate-900/50 border-teal-500/30 hover:border-teal-500/60 transition-all">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Waves className="text-teal-400" size={20} />
                Ondas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-teal-400">{region.waveHeight} m</div>
              <p className="text-xs text-slate-400 mt-1">Altura significativa</p>
            </CardContent>
          </Card>

          {/* Risco de Bioincrustação */}
          <Card className={`bg-slate-900/50 border transition-all ${getRiskBgColor(region.biofoulingRisk)}`}>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <MapPin className="text-orange-400" size={20} />
                Risco FI
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-3xl font-bold ${getRiskColor(region.biofoulingRisk)}`}>
                {region.biofoulingRisk}
              </div>
              <p className="text-xs text-slate-400 mt-1">{region.trend}</p>
            </CardContent>
          </Card>
        </div>

        {/* Gráficos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Histórico de Temperatura e Salinidade */}
          <Card className="bg-slate-900/50 border-cyan-500/20">
            <CardHeader>
              <CardTitle className="text-cyan-400">Histórico Anual - Temperatura & Salinidade</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={temperatureHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="month" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #0891b2' }} />
                  <Legend />
                  <Line type="monotone" dataKey="temp" stroke="#ef4444" name="Temperatura (°C)" strokeWidth={2} />
                  <Line type="monotone" dataKey="salinity" stroke="#0891b2" name="Salinidade (PSU)" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Risco de Bioincrustação vs Temperatura */}
          <Card className="bg-slate-900/50 border-orange-500/20">
            <CardHeader>
              <CardTitle className="text-orange-400">Risco de Bioincrustação vs Temperatura</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={biofoulingRiskData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="temp" stroke="#94a3b8" label={{ value: 'Temperatura (°C)', position: 'insideBottomRight', offset: -5 }} />
                  <YAxis stroke="#94a3b8" label={{ value: 'Risco (%)', angle: -90, position: 'insideLeft' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #f97316' }} />
                  <Area type="monotone" dataKey="risk" stroke="#f97316" fill="#f97316" fillOpacity={0.3} name="Risco de Bioincrustação" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Informações Adicionais */}
        <Card className="bg-slate-900/50 border-cyan-500/20">
          <CardHeader>
            <CardTitle className="text-cyan-400">Análise de Bioincrustação por Região</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                <h3 className="text-cyan-400 font-semibold mb-2">Fatores Favoráveis à Incrustação</h3>
                <ul className="text-sm text-slate-300 space-y-1">
                  <li>✓ Temperatura da água: {region.temperature > 20 ? 'Alta (favorável)' : 'Moderada'}</li>
                  <li>✓ Salinidade: {region.salinity > 35 ? 'Alta (favorável)' : 'Moderada'}</li>
                  <li>✓ Correntes: {region.currentSpeed > 0.8 ? 'Fortes (desfavorável)' : 'Fracas (favorável)'}</li>
                  <li>✓ Risco atual: <span className={getRiskColor(region.biofoulingRisk)}>{region.biofoulingRisk}</span></li>
                </ul>
              </div>
              <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                <h3 className="text-orange-400 font-semibold mb-2">Recomendações</h3>
                <ul className="text-sm text-slate-300 space-y-1">
                  <li>• Monitorar Fouling Index com frequência aumentada</li>
                  <li>• Considerar limpeza preventiva se FI &gt; 60</li>
                  <li>• Ajustar rotas para evitar zonas de alto risco</li>
                  <li>• Aplicar biocida se necessário</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
