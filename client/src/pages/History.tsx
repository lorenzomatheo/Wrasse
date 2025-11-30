import React, { useState } from 'react';
import WrasseLayout from '@/components/WrasseLayout';
import { mockShips, mockCleaningHistory, mockFouling } from '@/lib/mockData';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, MapPin, TrendingDown, DollarSign } from 'lucide-react';

export default function History() {
  const [selectedShipId, setSelectedShipId] = useState<number>(1);

  const selectedShip = mockShips.find(s => s.id === selectedShipId);
  const shipHistory = mockCleaningHistory.filter(h => h.shipId === selectedShipId);
  const selectedFouling = mockFouling[selectedShipId as keyof typeof mockFouling];

  // Calculate statistics
  const totalCleanings = shipHistory.length;
  const totalSavings = shipHistory.reduce((sum, h) => sum + h.savings, 0);
  const avgReduction = shipHistory.length > 0 
    ? shipHistory.reduce((sum, h) => {
        const [before, after] = h.fiBeforeAfter.split('→').map(Number);
        return sum + (before - after);
      }, 0) / shipHistory.length
    : 0;

  return (
    <WrasseLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Histórico da Embarcação</h1>
          <p className="text-slate-400">Registro completo de limpezas, eventos operacionais e evolução do fouling</p>
        </div>

        {/* Ship Selector */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Selecione um Navio</CardTitle>
            <CardDescription>Escolha um navio para visualizar seu histórico</CardDescription>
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

        {/* Ship Info & Statistics */}
        {selectedShip && (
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

            <Card className="bg-gradient-to-br from-blue-900/30 to-blue-800/20 border-blue-700">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-blue-300">Total de Limpezas</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-white">{totalCleanings}</p>
                <p className="text-xs text-blue-300 mt-1">Registradas</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-900/30 to-green-800/20 border-green-700">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-green-300">Redução Média de FI</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-white">{avgReduction.toFixed(0)} pts</p>
                <p className="text-xs text-green-300 mt-1">Por limpeza</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-orange-900/30 to-orange-800/20 border-orange-700">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-orange-300">Economia Total</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-white">{totalSavings.toLocaleString()} L</p>
                <p className="text-xs text-orange-300 mt-1">Combustível economizado</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Timeline */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Timeline de Limpezas</CardTitle>
            <CardDescription>Histórico cronológico de intervenções e eventos</CardDescription>
          </CardHeader>
          <CardContent>
            {shipHistory.length > 0 ? (
              <div className="space-y-4">
                {shipHistory.map((record, index) => {
                  const [before, after] = record.fiBeforeAfter.split('→').map(Number);
                  const reduction = before - after;
                  const daysAgo = Math.floor((Date.now() - record.date.getTime()) / (1000 * 60 * 60 * 24));

                  return (
                    <div key={index} className="relative pl-8 pb-4 border-l-2 border-orange-500 last:pb-0">
                      {/* Timeline dot */}
                      <div className="absolute left-[-10px] top-0 w-4 h-4 bg-orange-500 rounded-full border-4 border-slate-800"></div>

                      {/* Content */}
                      <div className="bg-slate-700/50 rounded-lg p-4 space-y-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-semibold text-white">{record.date.toLocaleDateString('pt-BR')}</p>
                            <p className="text-xs text-slate-400 mt-1">{daysAgo} dias atrás</p>
                          </div>
                          <span className="bg-orange-900/50 text-orange-300 text-xs px-2 py-1 rounded">Limpeza Realizada</span>
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                          <div>
                            <p className="text-xs text-slate-400 mb-1">Fouling Index</p>
                            <div className="flex items-center gap-2">
                              <span className="text-red-400 font-semibold">{before}</span>
                              <span className="text-slate-500">→</span>
                              <span className="text-green-400 font-semibold">{after}</span>
                            </div>
                            <p className="text-xs text-green-400 mt-1">↓ {reduction} pts</p>
                          </div>

                          <div>
                            <p className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                              <MapPin size={12} /> Localização
                            </p>
                            <p className="text-sm font-semibold text-white">{record.location}</p>
                          </div>

                          <div>
                            <p className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                              <DollarSign size={12} /> Economia
                            </p>
                            <p className="text-sm font-semibold text-orange-400">{record.savings} L/dia</p>
                          </div>
                        </div>

                        {/* Impact */}
                        <div className="bg-slate-600/30 rounded p-2">
                          <p className="text-xs text-slate-300">
                            <strong>Impacto:</strong> Redução de {reduction} pontos no Fouling Index, economizando aproximadamente {record.savings} L de combustível diariamente.
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-slate-400">Nenhum registro de limpeza para este navio</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Operational Events */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Eventos Operacionais</CardTitle>
            <CardDescription>Registro de eventos e mudanças de status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), event: 'Mudança de rota', detail: 'Rota alterada para evitar condições oceanográficas desfavoráveis' },
                { date: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000), event: 'Inspeção de casco', detail: 'Inspeção visual realizada - fouling moderado detectado' },
                { date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), event: 'Limpeza de casco', detail: 'Limpeza profissional completada com sucesso' },
                { date: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000), event: 'Monitoramento iniciado', detail: 'Sistema de sensores digitais ativado' },
              ].map((item, idx) => (
                <div key={idx} className="flex gap-4 pb-3 border-b border-slate-700 last:border-0">
                  <div className="flex-shrink-0">
                    <Calendar size={16} className="text-orange-400 mt-1" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-white">{item.event}</p>
                    <p className="text-xs text-slate-400 mt-1">{item.detail}</p>
                    <p className="text-xs text-slate-500 mt-2">{item.date.toLocaleDateString('pt-BR')}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Performance Metrics */}
        {selectedFouling && (
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">Métricas de Performance</CardTitle>
              <CardDescription>Status atual e comparação com histórico</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-700/50 rounded-lg p-3">
                  <p className="text-xs text-slate-400 mb-2">FI Atual vs. Média Histórica</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold" style={{ color: selectedFouling.category === 'clean' ? '#22c55e' : selectedFouling.category === 'moderate' ? '#eab308' : '#ef4444' }}>
                      {selectedFouling.foulingIndex}
                    </span>
                    <span className="text-sm text-slate-400">vs. {(shipHistory.length > 0 ? 45 : 50).toFixed(0)} (média)</span>
                  </div>
                </div>

                <div className="bg-slate-700/50 rounded-lg p-3">
                  <p className="text-xs text-slate-400 mb-2">Eficiência Propulsiva</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-green-400">
                      {(100 - selectedFouling.efficiencyLoss).toFixed(1)}%
                    </span>
                    <span className="text-sm text-slate-400">Atual</span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-700/50 rounded-lg p-3">
                <p className="text-xs text-slate-400 mb-2">Tendência</p>
                <p className="text-sm text-orange-400">
                  {selectedFouling.foulingIndex > 60 
                    ? '📈 Fouling em crescimento - Limpeza recomendada' 
                    : selectedFouling.foulingIndex > 40 
                    ? '⚠️ Fouling em nível moderado - Monitorar' 
                    : '✓ Fouling controlado - Continuar monitoramento'}
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </WrasseLayout>
  );
}
