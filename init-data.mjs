import fetch from 'node-fetch';

const API_URL = 'http://localhost:3000/api/trpc';

async function initData() {
  try {
    console.log('Inicializando dados de exemplo...');
    const response = await fetch(`${API_URL}/init.seedData`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
    });

    const result = await response.json();
    console.log('Resposta:', result);
    console.log('✅ Dados inicializados com sucesso!');
  } catch (error) {
    console.error('❌ Erro ao inicializar dados:', error);
  }
}

initData();
