import React, { useState } from 'react';
import { mockShips, mockFouling, mockPositions } from '@/lib/mockData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { X, BarChart3 } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface ShipComparisonProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ShipComparison({ isOpen, onClose }: ShipComparisonProps) {
  const [selectedShips, setSelectedShips] = useState<Set<number>>(new Set());

  const toggleShipSelection = (shipId: number) => {
    const newSelected = new Set(selectedShips);
    if (newSelected.has(shipId)) {
      newSelected.delete(shipId);
    } else {
      newSelected.add(shipId);
    }
    setSelectedShips(newSelected);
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

  const getComparisonData = () => {
    return Array.from(selectedShips).map(shipId => {
      const ship = mockShips.find(s => s.id === shipId);
      const fouling = mockFouling[shipId as keyof typeof mockFouling];
      return {
        name: ship?.name || 'N/A',
        foulingIndex: fouling?.foulingIndex || 0,
        efficiencyLoss: fouling?.efficiencyLoss || 0,
        extraFuelConsumption: fouling?.extraFuelConsumption || 0,
        extraCO2: fouling?.extraCO2Emissions || 0,
      };
    });
  };

  if (!isOpen) return null;

  const comparisonData = getComparisonData();
  const selectedShipsArray = Array.from(selectedShips).map(id => mockShips.find(s => s.id === id)!);

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-6xl max-h-[90vh] overflow-y-auto bg-slate-900 border-cyan-500/50">
        <CardHeader className="flex flex-row items-center justify-between pb-4 border-b border-cyan-500/20">
          <div className="flex items-center gap-2">
            <BarChart3 className="text-cyan-400" size={24} />
            <CardTitle className="text-cyan-300">Comparação de Navios</CardTitle>
          </div>
          <Button
            onClick={onClose}
            variant="ghost"
            size="sm"
            className="text-cyan-400 hover:bg-slate-800"
          >
            <X size={20} />
          </Button>
        </CardHeader>

        <CardContent className="pt-6 space-y-6">
          {/* Seleção de Navios */}
          <div className="space-y-3">
            <h3 className="text-cyan-300 font-semibold">Selecione navios para comparar:</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {mockShips.map(ship => (
                <button
                  key={ship.id}
                  onClick={() => toggleShipSelection(ship.id)}
                  className={`p-3 rounded-lg border-2 transition-all text-left ${
                    selectedShips.has(ship.id)
                      ? 'border-cyan-500 bg-cyan-500/10'
                      : 'border-slate-600 bg-slate-800 hover:border-slate-500'
                  }`}
                >
                  <p className="font-semibold text-sm text-cyan-300 truncate">{ship.name}</p>
                  <p className="text-xs text-slate-400">{ship.shipType}</p>
                </button>
              ))}
            </div>
          </div>

          {selectedShipsArray.length > 0 && (
            <>
              {/* Gráfico de Fouling Index */}
              <div className="space-y-3">
                <h3 className="text-cyan-300 font-semibold">Fouling Index Comparativo</h3>
                <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={comparisonData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis dataKey="name" stroke="#94a3b8" />
                      <YAxis stroke="#94a3b8" />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #06b6d4' }}
                        labelStyle={{ color: '#06b6d4' }}
                      />
                      <Legend />
                      <Bar dataKey="foulingIndex" fill="#06b6d4" name="Fouling Index" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Gráfico de Perda de Eficiência */}
              <div className="space-y-3">
                <h3 className="text-cyan-300 font-semibold">Perda de Eficiência (%)</h3>
                <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={comparisonData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis dataKey="name" stroke="#94a3b8" />
                      <YAxis stroke="#94a3b8" />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #eab308' }}
                        labelStyle={{ color: '#eab308' }}
                      />
                      <Legend />
                      <Bar dataKey="efficiencyLoss" fill="#eab308" name="Perda de Eficiência %" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Tabela Comparativa */}
              <div className="space-y-3">
                <h3 className="text-cyan-300 font-semibold">Indicadores Detalhados</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-cyan-500/20">
                        <th className="text-left px-4 py-2 text-cyan-300">Navio</th>
                        <th className="text-center px-4 py-2 text-cyan-300">Fouling Index</th>
                        <th className="text-center px-4 py-2 text-cyan-300">Categoria</th>
                        <th className="text-center px-4 py-2 text-cyan-300">Eficiência</th>
                        <th className="text-center px-4 py-2 text-cyan-300">Consumo Extra (L/h)</th>
                        <th className="text-center px-4 py-2 text-cyan-300">CO2 Extra (t/dia)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedShipsArray.map(ship => {
                        const fouling = mockFouling[ship.id as keyof typeof mockFouling];
                        return (
                          <tr key={ship.id} className="border-b border-slate-700 hover:bg-slate-800/50">
                            <td className="px-4 py-3 text-cyan-200 font-semibold">{ship.name}</td>
                            <td className="px-4 py-3 text-center">
                              <span className="text-lg font-bold text-cyan-300">
                                {fouling?.foulingIndex}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <Badge
                                className={`${
                                  fouling?.category === 'clean'
                                    ? 'bg-green-600'
                                    : fouling?.category === 'moderate'
                                    ? 'bg-yellow-600'
                                    : 'bg-red-600'
                                }`}
                              >
                                {getFoulingCategory(fouling?.foulingIndex || 0)}
                              </Badge>
                            </td>
                            <td className="px-4 py-3 text-center text-orange-300 font-semibold">
                              {(100 - (fouling?.efficiencyLoss || 0)).toFixed(1)}%
                            </td>
                            <td className="px-4 py-3 text-center text-blue-300">
                              {fouling?.extraFuelConsumption}
                            </td>
                            <td className="px-4 py-3 text-center text-red-300">
                              {fouling?.extraCO2Emissions?.toFixed(2)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Cards Comparativos */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {selectedShipsArray.map(ship => {
                  const fouling = mockFouling[ship.id as keyof typeof mockFouling];
                  const position = mockPositions.find(p => p.shipId === ship.id);
                  return (
                    <Card key={ship.id} className="bg-slate-800 border-cyan-500/30">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm text-cyan-300 truncate">{ship.name}</CardTitle>
                        <p className="text-xs text-slate-400">{ship.shipType}</p>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <div className="bg-slate-900 rounded p-2">
                          <p className="text-xs text-slate-400">Fouling Index</p>
                          <p className="text-2xl font-bold text-cyan-300">{fouling?.foulingIndex}</p>
                          <Badge
                            className={`mt-1 text-xs ${
                              fouling?.category === 'clean'
                                ? 'bg-green-600'
                                : fouling?.category === 'moderate'
                                ? 'bg-yellow-600'
                                : 'bg-red-600'
                            }`}
                          >
                            {getFoulingCategory(fouling?.foulingIndex || 0)}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="bg-slate-900 rounded p-2">
                            <p className="text-slate-400">Eficiência</p>
                            <p className="font-bold text-orange-300">
                              {(100 - (fouling?.efficiencyLoss || 0)).toFixed(0)}%
                            </p>
                          </div>
                          <div className="bg-slate-900 rounded p-2">
                            <p className="text-slate-400">Velocidade</p>
                            <p className="font-bold text-blue-300">{position?.speed} kn</p>
                          </div>
                        </div>
                        <div className="bg-slate-900 rounded p-2 text-xs">
                          <p className="text-slate-400">Consumo Extra</p>
                          <p className="font-bold text-cyan-300">{fouling?.extraFuelConsumption} L/h</p>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </>
          )}

          {selectedShipsArray.length === 0 && (
            <div className="text-center py-8 text-slate-400">
              Selecione pelo menos um navio para começar a comparação
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
