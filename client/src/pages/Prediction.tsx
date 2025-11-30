import React, { useState } from 'react';
import WrasseLayout from '@/components/WrasseLayout';
import FoulingPredictionChart from '@/components/FoulingPredictionChart';
import { mockShips, mockFouling, mockPositions } from '@/lib/mockData';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';

export default function Prediction() {
  const [selectedShipId, setSelectedShipId] = useState<number>(1);

  const selectedShip = mockShips.find(s => s.id === selectedShipId);
  const selectedFouling = mockFouling[selectedShipId as keyof typeof mockFouling];
  const selectedPosition = mockPositions.find(p => p.shipId === selectedShipId);

  const getFoulingTrend = (foulingIndex: number): 'increasing' | 'stable' | 'decreasing' => {
    if (foulingIndex > 60) return 'increasing';
    if (foulingIndex < 30) return 'stable';
    return 'increasing';
  };

  return (
    <WrasseLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Predição de Fouling</h1>
          <p className="text-slate-400">Análise de tendências e projeções para os próximos 30 dias</p>
        </div>

        {/* Ship Selector */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Selecione um Navio</CardTitle>
            <CardDescription>Escolha um navio para visualizar a predição de fouling</CardDescription>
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

        {/* Ship Info */}
        {selectedShip && selectedFouling && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-slate-400">Navio</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-bold text-white">{selectedShip.name}</p>
                <p className="text-xs text-slate-500 mt-1">{selectedShip.shipType}</p>
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-slate-700">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-slate-400">Localização</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-bold text-white">{selectedShip.city}</p>
                <p className="text-xs text-slate-500 mt-1">{selectedShip.country}</p>
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-slate-700">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-slate-400">Fouling Index</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-bold" style={{ color: selectedFouling.category === 'clean' ? '#22c55e' : selectedFouling.category === 'moderate' ? '#eab308' : '#ef4444' }}>
                  {selectedFouling.foulingIndex}
                </p>
                <p className="text-xs text-slate-500 mt-1 capitalize">{selectedFouling.category}</p>
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-slate-700">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-slate-400">Eficiência</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-bold text-orange-400">-{selectedFouling.efficiencyLoss.toFixed(1)}%</p>
                <p className="text-xs text-slate-500 mt-1">Perda atual</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Prediction Chart */}
        {selectedShip && selectedFouling && (
          <FoulingPredictionChart
            currentFoulingIndex={selectedFouling.foulingIndex}
            foulingTrend={getFoulingTrend(selectedFouling.foulingIndex)}
          />
        )}

        {/* Additional Metrics */}
        {selectedFouling && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-gradient-to-br from-blue-900/30 to-blue-800/20 border-blue-700">
              <CardHeader>
                <CardTitle className="text-sm text-blue-300 flex items-center gap-2">
                  <TrendingUp size={18} />
                  Consumo Extra
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-white">{selectedFouling.extraFuelConsumption.toFixed(0)} L/dia</p>
                <p className="text-xs text-blue-300 mt-2">
                  ~{(selectedFouling.extraFuelConsumption * 30).toFixed(0)} L/mês
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-900/30 to-green-800/20 border-green-700">
              <CardHeader>
                <CardTitle className="text-sm text-green-300 flex items-center gap-2">
                  <CheckCircle size={18} />
                  Emissões Extra
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-white">{selectedFouling.extraCO2Emissions.toFixed(2)} t/dia</p>
                <p className="text-xs text-green-300 mt-2">
                  ~{(selectedFouling.extraCO2Emissions * 365).toFixed(1)} t/ano
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-orange-900/30 to-orange-800/20 border-orange-700">
              <CardHeader>
                <CardTitle className="text-sm text-orange-300 flex items-center gap-2">
                  <AlertTriangle size={18} />
                  Impacto Operacional
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-white">{selectedFouling.efficiencyLoss.toFixed(1)}%</p>
                <p className="text-xs text-orange-300 mt-2">
                  Perda de eficiência
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Insights */}
        {selectedShip && selectedFouling && (
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">Insights e Recomendações</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {selectedFouling.category === 'critical' && (
                <div className="bg-red-900/20 border border-red-700 rounded-lg p-3">
                  <p className="text-red-300 text-sm">
                    ⚠️ <strong>Crítico:</strong> Fouling Index em nível crítico. Limpeza urgente recomendada para evitar maiores perdas operacionais e ambientais.
                  </p>
                </div>
              )}
              {selectedFouling.category === 'moderate' && (
                <div className="bg-yellow-900/20 border border-yellow-700 rounded-lg p-3">
                  <p className="text-yellow-300 text-sm">
                    ⚠️ <strong>Moderado:</strong> Fouling Index em crescimento. Recomenda-se agendar limpeza nos próximos 15-20 dias.
                  </p>
                </div>
              )}
              {selectedFouling.category === 'clean' && (
                <div className="bg-green-900/20 border border-green-700 rounded-lg p-3">
                  <p className="text-green-300 text-sm">
                    ✓ <strong>Limpo:</strong> Fouling Index em níveis normais. Continue monitorando regularmente.
                  </p>
                </div>
              )}
              <div className="bg-slate-700/50 rounded-lg p-3">
                <p className="text-slate-300 text-sm">
                  <strong>Economia Potencial:</strong> Uma limpeza estratégica economizaria aproximadamente {selectedFouling.extraFuelConsumption.toFixed(0)} L de combustível por dia e reduziria emissões de CO₂ em {selectedFouling.extraCO2Emissions.toFixed(2)} t/dia.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </WrasseLayout>
  );
}
