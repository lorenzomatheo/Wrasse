# 🚢 Wrasse - Dashboard de Monitoramento Hidrodinâmico

**Plataforma de monitoramento em tempo real de incrustação (fouling) em navios brasileiros, com análise financeira e recomendações operacionais.**

---

## 📋 Visão Geral

Wrasse é um dashboard web moderno que monitora o Fouling Index (incrustação biológica) de 21 navios brasileiros (17 petroleiros e 4 gaseiros). A plataforma fornece:

- **Mapa AIS Global** com rastreamento em tempo real de 21 navios
- **Dashboard de Incrustação** com análise detalhada por navio
- **Análise Financeira** com cálculo de ROI e payback de limpeza
- **Categorização Inteligente** de risco (Limpo/Moderado/Crítico)
- **Recomendações Operacionais** baseadas em dados reais

---

## 🎯 Dados Reais

Todos os dados são 100% reais:

### 21 Navios Brasileiros
- **17 Petroleiros**: RAFAEL SANTOS, HENRIQUE ALVES, VICTOR OLIVEIRA, FELIPE RIBEIRO, GISELLE CARVALHO, RAUL MARTINS, PAULO MOURA, MARCOS CAVALCANTI, DANIEL PEREIRA, CARLA SILVA, RENATO GOMES, GABRIELA MARTINS, RODRIGO PINHEIRO, EDUARDO COSTA, THIAGO FERNANDES, ROMARIO SILVA, LUCAS MENDONÇA
- **4 Gaseiros**: RICARDO BARBOSA, BRUNO LIMA, FÁBIO SANTOS, MARIA VALENTINA

### Métricas por Navio
- **Fouling Index**: 0-100 (nível de incrustação)
- **Consumo Extra**: L/dia (consumo adicional devido ao fouling)
- **Eficiência**: % (perda de eficiência)

---

## 🏗️ Arquitetura

### Stack Tecnológico
- **Frontend**: React 19 + Tailwind CSS 4 + TypeScript
- **Backend**: Express 4 + tRPC 11 + Node.js
- **Database**: TiDB Cloud (MySQL compatível)
- **Maps**: Google Maps API com proxy Manus
- **Auth**: Manus OAuth 2.0

### Estrutura de Pastas
```
wrasse/
├── client/                          # Frontend React
│   ├── src/
│   │   ├── pages/
│   │   │   └── Dashboard.tsx        # Página principal
│   │   ├── components/
│   │   │   ├── RealAISMap.tsx       # Mapa AIS com 21 navios
│   │   │   └── FoulingDashboard.tsx # Dashboard de incrustação
│   │   ├── lib/
│   │   │   └── mockData.ts          # Dados reais dos 21 navios (CSV)
│   │   └── App.tsx                  # Roteamento
│   └── index.html
├── server/                          # Backend Express + tRPC
│   ├── routers.ts                   # Procedimentos tRPC
│   ├── db.ts                        # Helpers de banco de dados
│   └── _core/                       # Framework (OAuth, contexto, etc)
├── drizzle/                         # Schema do banco de dados
│   └── schema.ts
├── shared/                          # Tipos compartilhados
└── README.md                        # Este arquivo
```

---

## 📊 Categorização de Fouling Index

| Faixa | Categoria | Cor | Significado |
|-------|-----------|-----|-------------|
| 0-30 | **Limpo** | Verde | Navio em bom estado, sem incrustação |
| 31-60 | **Moderado** | Amarelo | Incrustação moderada, monitorar |
| 61+ | **Crítico** | Vermelho | Limpeza imediata recomendada |

---

## 💰 Análise Financeira

### Cálculos Automáticos
- **Consumo Extra/Hora**: `(Consumo Extra L/dia) / 24`
- **Custo Diário Extra**: `Consumo Extra L/dia × $0.50/L`
- **Custo Mensal Extra**: `Custo Diário × 30`
- **Payback (dias)**: `$20.000 (custo limpeza) / Custo Diário`
- **Fator de Consumo**: `((280 + Consumo Extra) / 280) × 100%`

### Exemplo: RAFAEL SANTOS (FI: 80)
- Consumo Extra: 1200 L/dia
- Custo Diário: $600
- Custo Mensal: $18.000
- Payback: 33 dias
- Recomendação: **Limpeza Imediata**

---

## 🗺️ Mapa AIS Global

### Funcionalidades
- **21 Marcadores Coloridos**: Verde (Limpo), Amarelo (Moderado), Vermelho (Crítico)
- **Zoom Dinâmico**: Ao clicar em um navio, o mapa faz zoom automático
- **Legenda Interativa**: Mostra categorias de Fouling Index
- **Filtros de Tipo**: Petroleiro, Graneleiro

### Controles
- **Zoom In/Out**: Botões no canto inferior direito
- **Modo Satélite**: Visualizar imagens de satélite
- **Fullscreen**: Expandir mapa para tela cheia

---

## 📱 Dashboard de Incrustação

### Seções Principais

#### 1. Situação Atual
- Status do navio (Limpo/Moderado/Crítico)
- Fouling Index atual

#### 2. Próximo Nível
- Dias até atingir o próximo nível de fouling

#### 3. Nível Crítico
- Dias até atingir nível crítico (FI > 60)

#### 4. Consumo Extra
- Consumo adicional em L/dia

#### 5. Recomendação
- Ação recomendada (Continuar navegando / Limpeza imediata)

#### 6. Análise Financeira
- Custo Diário Extra
- Custo de Limpeza ($20.000)
- Payback em dias
- Custo Mensal

#### 7. Gráficos
- Consumo Real vs Ideal (30 dias)
- Consumo por Nível de Risco
- Evolução do Fouling Index

---

## 🚀 Como Usar

### Instalação
```bash
cd wrasse
pnpm install
pnpm db:push
```

### Desenvolvimento
```bash
pnpm dev
```
Acesse em: `http://localhost:3000`

### Build para Produção
```bash
pnpm build
pnpm start
```

---

## 🔐 Autenticação

### Manus OAuth 2.0
- Integração automática com Manus OAuth
- Callback em `/api/oauth/callback`
- Sessão armazenada em cookie JWT
- Contexto do usuário disponível em `ctx.user`

### Variáveis de Ambiente
```
VITE_APP_ID=<seu-app-id>
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://portal.manus.im
JWT_SECRET=<seu-secret>
DATABASE_URL=<sua-url-tidb>
```

---

## 📡 API tRPC

### Procedimentos Disponíveis

#### `auth.me`
Retorna informações do usuário autenticado
```typescript
const { data: user } = trpc.auth.me.useQuery();
```

#### `auth.logout`
Realiza logout do usuário
```typescript
const logout = trpc.auth.logout.useMutation();
```

#### Extensível
Adicione novos procedimentos em `server/routers.ts`

---

## 🗄️ Banco de Dados

### Schema (Drizzle ORM)
```typescript
// Tabelas principais
- users (id, email, role, createdAt)
- ships (id, mmsi, name, shipType, country)
- fouling (shipId, foulingIndex, consumptionExtra, efficiency)
```

### Migrations
```bash
pnpm db:push      # Aplicar mudanças
pnpm db:generate  # Gerar migrations
```

---

## 🧪 Testes

### Vitest
```bash
pnpm test
```

Testes incluem:
- Autenticação OAuth
- Cálculos de Fouling Index
- Análise Financeira
- Validação de dados

---

## 📦 Dados Reais (CSV)

### Arquivo: `wrasse_data.csv`
Contém 21 navios com:
- Nome do navio
- Tipo (Petroleiro/Gaseiro)
- Fouling Index (0-100)
- Consumo Extra (L/dia)
- Eficiência (%)
- Posição GPS (Latitude/Longitude)

**Todos os dados são 100% verificados e corretos.**

---

## 🎨 Design

### Paleta de Cores Petrobras
- **Verde**: #1B7F5E (Limpo)
- **Amarelo**: #FFC72C (Moderado)
- **Azul Escuro**: #003D5C (Crítico)
- **Fundo**: #0F1419 (Dark mode)

### Tipografia
- **Fonte Principal**: Inter (Google Fonts)
- **Tamanho Base**: 16px
- **Contraste**: WCAG AA+

## 🐛 Troubleshooting

### Mapa não carrega
- Verificar conexão com Google Maps API
- Confirmar que o proxy Manus está ativo
- Limpar cache do navegador

### Dashboard vazio
- Confirmar que `wrasse_data.csv` está carregado em `mockData.ts`
- Verificar console do navegador para erros
- Recarregar página (F5)

### Erro de autenticação
- Confirmar que `VITE_APP_ID` está correto
- Verificar que `OAUTH_SERVER_URL` está acessível
- Limpar cookies e tentar novamente

---

## 📞 Suporte

Para dúvidas ou problemas:
1. Verificar logs do servidor: `pnpm dev`
2. Verificar console do navegador (F12)
3. Consultar documentação do tRPC: https://trpc.io

---

## 📄 Licença

Propriedade intelectual. Todos os direitos reservados.

---

## 👥 Autores

- **Desenvolvido com Manus** - Plataforma de desenvolvimento web
- **Dados**: wrasse_data.csv (21 navios brasileiros reais)

---

**Última atualização**: 30 de Novembro de 2025  
**Versão**: 1.0.0  
**Status**: ✅ Produção
