import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { Ship, TrendingUp, Zap, AlertTriangle } from "lucide-react";

export default function Home() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return null; // Redirect will be handled by App.tsx
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(0deg, transparent 24%, rgba(6, 182, 212, 0.05) 25%, rgba(6, 182, 212, 0.05) 26%, transparent 27%, transparent 74%, rgba(6, 182, 212, 0.05) 75%, rgba(6, 182, 212, 0.05) 76%, transparent 77%, transparent), linear-gradient(90deg, transparent 24%, rgba(6, 182, 212, 0.05) 25%, rgba(6, 182, 212, 0.05) 26%, transparent 27%, transparent 74%, rgba(6, 182, 212, 0.05) 75%, rgba(6, 182, 212, 0.05) 76%, transparent 77%, transparent)',
          backgroundSize: '50px 50px'
        }} />
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* Navigation */}
        <nav className="border-b border-slate-700/50 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-lg flex items-center justify-center font-bold text-white text-lg">
                W
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                WRASSE
              </span>
            </div>
            <div className="text-sm text-slate-400">
              Dashboard Operacional de Monitoramento Hidrodinâmico
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <div className="max-w-7xl mx-auto px-6 py-20">
          <div className="grid grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-8">
              <div>
                <h1 className="text-5xl font-bold mb-4 leading-tight">
                  Monitore e Otimize a
                  <span className="block bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                    Eficiência Hidrodinâmica
                  </span>
                </h1>
                <p className="text-xl text-slate-300 leading-relaxed">
                  Wrasse transforma dados brutos em decisões operacionais, prevendo incrustação, perdas energéticas e recomendando o momento ideal para limpeza do casco.
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex gap-4 items-start">
                  <Ship className="text-cyan-400 flex-shrink-0 mt-1" size={24} />
                  <div>
                    <h3 className="font-semibold text-lg mb-1">Rastreamento em Tempo Real</h3>
                    <p className="text-slate-400">Mapa AIS interativo mostrando posições, rotas e estado de todos os navios</p>
                  </div>
                </div>

                <div className="flex gap-4 items-start">
                  <TrendingUp className="text-green-400 flex-shrink-0 mt-1" size={24} />
                  <div>
                    <h3 className="font-semibold text-lg mb-1">Predição Inteligente</h3>
                    <p className="text-slate-400">Previsão de bioincrustação com análise de tendências e cenários</p>
                  </div>
                </div>

                <div className="flex gap-4 items-start">
                  <Zap className="text-yellow-400 flex-shrink-0 mt-1" size={24} />
                  <div>
                    <h3 className="font-semibold text-lg mb-1">Otimização Operacional</h3>
                    <p className="text-slate-400">Recomendações baseadas em dados oceanográficos e sensores digitais</p>
                  </div>
                </div>

                <div className="flex gap-4 items-start">
                  <AlertTriangle className="text-orange-400 flex-shrink-0 mt-1" size={24} />
                  <div>
                    <h3 className="font-semibold text-lg mb-1">Impacto Ambiental</h3>
                    <p className="text-slate-400">Redução de CO₂ e combustível através de limpeza estratégica</p>
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <a href={getLoginUrl()}>
                  <Button
                    size="lg"
                    className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold px-8 py-6 text-lg rounded-lg"
                  >
                    Entrar no Dashboard
                  </Button>
                </a>
              </div>
            </div>

            {/* Right Visual */}
            <div className="relative h-96">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 to-blue-600/20 rounded-2xl blur-3xl"></div>
              <div className="absolute inset-0 border border-cyan-500/30 rounded-2xl backdrop-blur-sm p-8 flex flex-col justify-center space-y-6">
                <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-slate-400">Fouling Index</span>
                    <span className="text-2xl font-bold text-yellow-400">45</span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                    <div className="bg-yellow-500 h-full w-1/2"></div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-3">
                    <p className="text-xs text-slate-400 mb-1">Eficiência</p>
                    <p className="text-lg font-bold text-orange-400">-7.8%</p>
                  </div>
                  <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-3">
                    <p className="text-xs text-slate-400 mb-1">Combustível</p>
                    <p className="text-lg font-bold text-blue-400">+280 L/d</p>
                  </div>
                </div>

                <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
                  <p className="text-xs text-slate-400 mb-2">Recomendação</p>
                  <p className="text-sm text-cyan-400 font-semibold">Limpeza recomendada em 18 dias</p>
                  <p className="text-xs text-slate-400 mt-2">Economia estimada: 520 L/dia</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="border-t border-slate-700/50 bg-slate-900/50 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-6 py-16">
            <h2 className="text-3xl font-bold mb-12 text-center">Funcionalidades Principais</h2>
            <div className="grid grid-cols-3 gap-8">
              <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 hover:border-cyan-500/50 transition-colors">
                <div className="w-12 h-12 bg-cyan-500/20 rounded-lg flex items-center justify-center mb-4">
                  <Ship className="text-cyan-400" size={24} />
                </div>
                <h3 className="font-semibold text-lg mb-2">Mapa AIS Interativo</h3>
                <p className="text-slate-400 text-sm">Visualize posições, rotas e estado de fouling de todos os navios em tempo real</p>
              </div>

              <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 hover:border-cyan-500/50 transition-colors">
                <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mb-4">
                  <TrendingUp className="text-green-400" size={24} />
                </div>
                <h3 className="font-semibold text-lg mb-2">Predição de 30 Dias</h3>
                <p className="text-slate-400 text-sm">Gráficos com projeção de fouling e comparação de cenários com/sem limpeza</p>
              </div>

              <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 hover:border-cyan-500/50 transition-colors">
                <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center mb-4">
                  <Zap className="text-yellow-400" size={24} />
                </div>
                <h3 className="font-semibold text-lg mb-2">Recomendações Inteligentes</h3>
                <p className="text-slate-400 text-sm">IA gera recomendações com justificativas baseadas em dados operacionais</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-700/50 bg-slate-900/30 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-6 py-8 text-center text-slate-400 text-sm">
            <p>© 2025 Wrasse - Dashboard de Monitoramento Hidrodinâmico. Todos os direitos reservados.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
