import React, { useState } from 'react';
import WrasseLayout from '@/components/WrasseLayout';
import { mockShips, mockRecommendations, mockFouling } from '@/lib/mockData';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Calendar, TrendingUp, Wind, Zap, DollarSign } from 'lucide-react';

export default function Recommendations() {
  const [expandedId, setExpandedId] = useState<number | null>(0);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'bg-red-900/30 border-red-700 text-red-300';
      case 'high':
        return 'bg-orange-900/30 border-orange-700 text-orange-300';
      default:
        return 'bg-yellow-900/30 border-yellow-700 text-yellow-300';
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'critical':
        return '🚨 CRÍTICO';
      case 'high':
        return '⚠️ ALTO';
      default:
        return '⚡ MÉDIO';
    }
  };

  const getDaysUntil = (date: Date): number => {
    return Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  };

  return (
    <WrasseLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Recomendações Inteligentes de Limpeza</h1>
          <p className="text-slate-400">Análise baseada em IA de tendências de fouling, condições oceanográficas e dados de sensores</p>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-red-900/20 border-red-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-red-300">Críticas</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-white">
                {mockRecommendations.filter(r => r.priority === 'critical').length}
              </p>
              <p className="text-xs text-red-300 mt-1">Ação imediata necessária</p>
            </CardContent>
          </Card>

          <Card className="bg-orange-900/20 border-orange-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-orange-300">Altas</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-white">
                {mockRecommendations.filter(r => r.priority === 'high').length}
              </p>
              <p className="text-xs text-orange-300 mt-1">Próximas 2 semanas</p>
            </CardContent>
          </Card>

          <Card className="bg-yellow-900/20 border-yellow-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-yellow-300">Médias</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-white">
                {mockRecommendations.filter(r => r.priority === 'medium').length}
              </p>
              <p className="text-xs text-yellow-300 mt-1">Próximas 3 semanas</p>
            </CardContent>
          </Card>

          <Card className="bg-blue-900/20 border-blue-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-blue-300">Economia Potencial</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-white">
                {mockRecommendations.reduce((sum: number, r: any) => sum + r.estimatedSavings, 0).toLocaleString()} L
              </p>
              <p className="text-xs text-blue-300 mt-1">Combustível/dia</p>
            </CardContent>
          </Card>
        </div>

        {/* Recommendations List */}
        <div className="space-y-4">
          {mockRecommendations.map((rec: any, idx: number) => {
            const ship = mockShips.find(s => s.id === rec.shipId);
            const fouling = mockFouling[rec.shipId as keyof typeof mockFouling];
            const daysUntil = getDaysUntil(rec.date);
            const isExpanded = expandedId === idx;

            return (
              <Card 
                key={idx}
                className={`border-l-4 cursor-pointer transition-all ${getPriorityColor(rec.priority)}`}
                onClick={() => setExpandedId(isExpanded ? null : idx)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Badge variant="outline" className={`${rec.priority === 'critical' ? 'bg-red-900 text-red-300 border-red-700' : rec.priority === 'high' ? 'bg-orange-900 text-orange-300 border-orange-700' : 'bg-yellow-900 text-yellow-300 border-yellow-700'}`}>
                          {getPriorityLabel(rec.priority)}
                        </Badge>
                        <span className="text-sm font-semibold text-white">{ship?.name}</span>
                      </div>
                      <p className="text-sm text-slate-300">{ship?.city}, {ship?.country}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-white">{daysUntil} dias</p>
                      <p className="text-xs text-slate-400">{rec.date.toLocaleDateString('pt-BR')}</p>
                    </div>
                  </div>
                </CardHeader>

                {isExpanded && (
                  <CardContent className="space-y-4 border-t border-current/20 pt-4">
                    {/* Key Metrics */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="bg-slate-700/50 rounded p-3">
                        <p className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                          <TrendingUp size={14} /> FI Atual
                        </p>
                        <p className="text-lg font-bold text-white">{fouling?.foulingIndex}</p>
                      </div>

                      <div className="bg-slate-700/50 rounded p-3">
                        <p className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                          <Zap size={14} /> Eficiência
                        </p>
                        <p className="text-lg font-bold text-orange-400">-{fouling?.efficiencyLoss.toFixed(1)}%</p>
                      </div>

                      <div className="bg-slate-700/50 rounded p-3">
                        <p className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                          <Calendar size={14} /> Data Ideal
                        </p>
                        <p className="text-sm font-bold text-white">{rec.date.toLocaleDateString('pt-BR')}</p>
                      </div>

                      <div className="bg-slate-700/50 rounded p-3">
                        <p className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                          <DollarSign size={14} /> Economia
                        </p>
                        <p className="text-lg font-bold text-green-400">{rec.estimatedSavings} L/dia</p>
                      </div>
                    </div>

                    {/* Justification */}
                    <div className="space-y-3">
                      <div className="bg-slate-700/30 rounded-lg p-3">
                        <p className="text-xs text-slate-400 mb-1 font-semibold flex items-center gap-2">
                          <TrendingUp size={14} /> Tendência do Fouling Index
                        </p>
                        <p className="text-sm text-slate-300">{rec.foulingTrend}</p>
                      </div>

                      <div className="bg-slate-700/30 rounded-lg p-3">
                        <p className="text-xs text-slate-400 mb-1 font-semibold flex items-center gap-2">
                          <Wind size={14} /> Condições Oceanográficas
                        </p>
                        <p className="text-sm text-slate-300">{rec.oceanographicConditions}</p>
                      </div>

                      <div className="bg-slate-700/30 rounded-lg p-3">
                        <p className="text-xs text-slate-400 mb-1 font-semibold flex items-center gap-2">
                          <Zap size={14} /> Análise de Torque MCP
                        </p>
                        <p className="text-sm text-slate-300">{rec.torqueAnalysis}</p>
                      </div>
                    </div>

                    {/* Benefits */}
                    <div className="bg-green-900/20 border border-green-700 rounded-lg p-3">
                      <p className="text-sm font-semibold text-green-300 mb-2">✓ Benefícios Esperados</p>
                      <ul className="text-sm text-green-200 space-y-1 list-disc list-inside">
                        <li>Economia de ~{rec.estimatedSavings} L de combustível por dia</li>
                        <li>Redução de emissões de CO₂ em ~{(rec.estimatedSavings * 0.00256).toFixed(2)} t/dia</li>
                        <li>Recuperação de ~8-12% de eficiência propulsiva</li>
                        <li>Redução de vibração e torque MCP</li>
                      </ul>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 pt-2">
                      <button className="flex-1 bg-orange-600 hover:bg-orange-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors">
                        Agendar Limpeza
                      </button>
                      <button className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors">
                        Mais Detalhes
                      </button>
                    </div>
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>

        {/* Information Box */}
        <Card className="bg-blue-900/20 border-blue-700">
          <CardHeader>
            <CardTitle className="text-blue-300 flex items-center gap-2">
              <AlertTriangle size={20} />
              Como Funciona o Sistema de Recomendações
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-blue-200">
            <p>
              O sistema de recomendações inteligentes analisa múltiplos fatores para determinar o momento ideal de limpeza:
            </p>
            <ul className="list-disc list-inside space-y-1">
              <li><strong>Fouling Index:</strong> Nível atual de bioincrustação e tendência de crescimento</li>
              <li><strong>Dados de Sensores:</strong> Vibração do eixo, torque MCP e eficiência propulsiva</li>
              <li><strong>Condições Oceanográficas:</strong> Temperatura, salinidade e correntes marinhas</li>
              <li><strong>Rotas e Portos:</strong> Disponibilidade de serviços de limpeza em portos próximos</li>
              <li><strong>Análise Econômica:</strong> Custo-benefício da limpeza vs. consumo extra de combustível</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </WrasseLayout>
  );
}
