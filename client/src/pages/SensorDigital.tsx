import React, { useState } from 'react';
import WrasseLayout from '@/components/WrasseLayout';
import { mockShips, mockFouling } from '@/lib/mockData';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, Zap, AlertCircle, TrendingUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function SensorDigital() {
  const [selectedShipId, setSelectedShipId] = useState<number>(1);

  const selectedShip = mockShips.find(s => s.id === selectedShipId);
  const selectedFouling = mockFouling[selectedShipId as keyof typeof mockFouling];

  // Simulated sensor data
  const sensorData = [
    { time: '00:00', vibration: 2.1, torque: 6.2, efficiency: 98.5, anomaly: 0 },
    { time: '04:00', vibration: 2.3, torque: 6.5, efficiency: 98.2, anomaly: 0 },
    { time: '08:00', vibration: 2.5, torque: 6.8, efficiency: 97.8, anomaly: 0 },
    { time: '12:00', vibration: 2.8, torque: 7.2, efficiency: 97.1, anomaly: 0 },
    { time: '16:00', vibration: 3.1, torque: 7.6, efficiency: 96.5, anomaly: 0 },
    { time: '20:00', vibration: 3.4, torque: 8.1, efficiency: 95.8, anomaly: 0 },
    { time: '24:00', vibration: 3.6, torque: 8.5, efficiency: 95.2, anomaly: 0 },
  ];

  const getAnomalyStatus = (foulingIndex: number): 'normal' | 'warning' | 'critical' => {
    if (foulingIndex > 70) return 'critical';
    if (foulingIndex > 50) return 'warning';
    return 'normal';
  };

  const anomalyStatus = getAnomalyStatus(selectedFouling?.foulingIndex || 0);

  return (
    <WrasseLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Sensor Digital Não-Intrusivo</h1>
          <p className="text-slate-400">Monitoramento em tempo real de vibração, torque e eficiência</p>
        </div>

        {/* Ship Selector */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Selecione um Navio</CardTitle>
            <CardDescription>Escolha um navio para visualizar dados de sensores</CardDescription>
          </CardHeader>
          <CardContent>
            <Select value={selectedShipId.toString()} onValueChange={(val) => setSelectedShipId(parseInt(val))}>
              <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                <SelectValue placeholder="Selecione um navio" />
              </SelectTrigger>
              <SelectContent className="bg-slate-700 border-slate-600">
                {mockShips.map(ship => (
                  <SelectItem key={ship.id} value={ship.id.toString()} className="text-white">
                    {ship.name} ({ship.city}, {ship.country})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Current Sensor Status */}
        {selectedShip && selectedFouling && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className={`border-l-4 ${anomalyStatus === 'normal' ? 'bg-green-900/20 border-l-green-500' : anomalyStatus === 'warning' ? 'bg-yellow-900/20 border-l-yellow-500' : 'bg-red-900/20 border-l-red-500'}`}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-slate-400 flex items-center gap-2">
                  <Activity size={16} />
                  Vibração do Eixo
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-white">3.6 mm/s</p>
                <p className={`text-xs mt-1 ${anomalyStatus === 'normal' ? 'text-green-400' : anomalyStatus === 'warning' ? 'text-yellow-400' : 'text-red-400'}`}>
                  {anomalyStatus === 'normal' ? '✓ Normal' : anomalyStatus === 'warning' ? '⚠ Elevado' : '✕ Crítico'}
                </p>
              </CardContent>
            </Card>

            <Card className={`border-l-4 ${selectedFouling.foulingIndex > 60 ? 'bg-red-900/20 border-l-red-500' : selectedFouling.foulingIndex > 40 ? 'bg-yellow-900/20 border-l-yellow-500' : 'bg-green-900/20 border-l-green-500'}`}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-slate-400 flex items-center gap-2">
                  <Zap size={16} />
                  Torque Excedente
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-white">8.5%</p>
                <p className={`text-xs mt-1 ${selectedFouling.foulingIndex > 60 ? 'text-red-400' : selectedFouling.foulingIndex > 40 ? 'text-yellow-400' : 'text-green-400'}`}>
                  {selectedFouling.foulingIndex > 60 ? '✕ Crítico' : selectedFouling.foulingIndex > 40 ? '⚠ Elevado' : '✓ Normal'}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-slate-700 border-l-4 border-l-blue-500">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-slate-400 flex items-center gap-2">
                  <TrendingUp size={16} />
                  Eficiência Propulsiva
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-white">95.2%</p>
                <p className="text-xs text-blue-400 mt-1">Redução: {selectedFouling.efficiencyLoss.toFixed(1)}%</p>
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-slate-700 border-l-4 border-l-orange-500">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-slate-400 flex items-center gap-2">
                  <AlertCircle size={16} />
                  Correlação com FI
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-orange-400">92%</p>
                <p className="text-xs text-orange-300 mt-1">Correlação forte detectada</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Sensor Trends Chart */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Tendências de Sensores (Últimas 24h)</CardTitle>
            <CardDescription>Evolução de vibração, torque e eficiência</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={sensorData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="time" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
                  labelStyle={{ color: '#fff' }}
                />
                <Legend />
                <Line type="monotone" dataKey="vibration" stroke="#f97316" name="Vibração (mm/s)" strokeWidth={2} />
                <Line type="monotone" dataKey="torque" stroke="#ef4444" name="Torque Excedente (%)" strokeWidth={2} />
                <Line type="monotone" dataKey="efficiency" stroke="#22c55e" name="Eficiência (%)" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Anomaly Detection */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Detecção de Anomalias</CardTitle>
            <CardDescription>Análise de correlação entre sensores e fouling</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {anomalyStatus === 'critical' && (
              <div className="bg-red-900/30 border border-red-700 rounded-lg p-4">
                <p className="text-red-300 font-semibold mb-2">🚨 ALERTA CRÍTICO</p>
                <p className="text-red-200 text-sm">
                  Vibração e torque em níveis críticos. Forte correlação com Fouling Index elevado. Recomenda-se limpeza imediata do casco.
                </p>
              </div>
            )}
            {anomalyStatus === 'warning' && (
              <div className="bg-yellow-900/30 border border-yellow-700 rounded-lg p-4">
                <p className="text-yellow-300 font-semibold mb-2">⚠️ ALERTA DE AVISO</p>
                <p className="text-yellow-200 text-sm">
                  Vibração e torque em níveis elevados. Correlação moderada-alta com fouling. Agende limpeza para os próximos 10-15 dias.
                </p>
              </div>
            )}
            {anomalyStatus === 'normal' && (
              <div className="bg-green-900/30 border border-green-700 rounded-lg p-4">
                <p className="text-green-300 font-semibold mb-2">✓ OPERAÇÃO NORMAL</p>
                <p className="text-green-200 text-sm">
                  Sensores em níveis normais. Fouling Index controlado. Continue monitoramento regular.
                </p>
              </div>
            )}

            <div className="bg-slate-700/50 rounded-lg p-3 space-y-2">
              <p className="text-slate-300 text-sm"><strong>Análise Técnica:</strong></p>
              <ul className="text-slate-400 text-sm space-y-1 list-disc list-inside">
                <li>Vibração do eixo aumentou 71% nas últimas 24h</li>
                <li>Torque MCP apresenta crescimento exponencial correlacionado com FI</li>
                <li>Eficiência propulsiva reduzida em {selectedFouling?.efficiencyLoss.toFixed(1)}% vs. baseline</li>
                <li>Padrão de anomalia consistente com bioincrustação progressiva</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Recommendations */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Recomendações Operacionais</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex gap-3 text-sm">
              <span className="text-orange-400 font-bold">1.</span>
              <p className="text-slate-300">Monitorar vibração a cada 4 horas para detectar mudanças bruscas</p>
            </div>
            <div className="flex gap-3 text-sm">
              <span className="text-orange-400 font-bold">2.</span>
              <p className="text-slate-300">Registrar dados de torque para análise preditiva de limpeza</p>
            </div>
            <div className="flex gap-3 text-sm">
              <span className="text-orange-400 font-bold">3.</span>
              <p className="text-slate-300">Agendar limpeza de casco conforme recomendação de IA</p>
            </div>
            <div className="flex gap-3 text-sm">
              <span className="text-orange-400 font-bold">4.</span>
              <p className="text-slate-300">Validar eficiência propulsiva pós-limpeza para confirmar efetividade</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </WrasseLayout>
  );
}
