import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Mapa de nomes de navios para IDs (baseado nos dados carregados)
const shipNameToId = {
  'RAFAEL SANTOS': 30001,
  'HENRIQUE ALVES': 30002,
  'VICTOR OLIVEIRA': 30003,
  'FELIPE RIBEIRO': 30004,
  'GISELLE CARVALHO': 30005,
  'RAUL MARTINS': 30006,
  'PAULO MOURA': 30007,
  'MARCOS CAVALCANTI': 30008,
  'DANIEL PEREIRA': 30009,
  'CARLA SILVA': 30010,
  'RENATO GOMES': 30011,
  'GABRIELA MARTINS': 30012,
  'RODRIGO PINHEIRO': 30013,
  'EDUARDO COSTA': 30014,
  'THIAGO FERNANDES': 30015,
  'ROMARIO SILVA': 30016,
  'LUCAS MENDONÇA': 30017,
  'RICARDO BARBOSA': 30018,
  'BRUNO LIMA': 30019,
  'FÁBIO SANTOS': 30020,
  'MARIA VALENTINA': 30021,
};

async function loadRoutes() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'wrasse',
  });

  try {
    const csvDir = path.join(__dirname, '../upload');
    const files = fs.readdirSync(csvDir).filter(f => f.endsWith('.csv') && f !== 'wrasse_data.csv');

    console.log(`Encontrados ${files.length} arquivos CSV`);

    for (const file of files) {
      const filePath = path.join(csvDir, file);
      const content = fs.readFileSync(filePath, 'utf-8');
      const lines = content.trim().split('\n');

      if (lines.length < 2) continue;

      // Pular header
      const dataLines = lines.slice(1);
      
      // Extrair nome do navio da primeira linha
      const firstLine = dataLines[0].split(',');
      const shipName = firstLine[0].trim();
      const shipId = shipNameToId[shipName];

      if (!shipId) {
        console.warn(`⚠️ Navio não encontrado: ${shipName}`);
        continue;
      }

      console.log(`📍 Carregando rota de ${shipName} (ID: ${shipId}) - ${dataLines.length} pontos`);

      // Preparar dados para inserção
      const routes = dataLines.map(line => {
        const parts = line.split(',');
        return {
          shipId,
          timestamp: new Date(parts[1].trim()),
          foulingIndex: parseFloat(parts[2]),
          speed: parseFloat(parts[3]),
          latitude: parseFloat(parts[4]),
          longitude: parseFloat(parts[5]),
        };
      });

      // Inserir em lotes
      for (let i = 0; i < routes.length; i += 100) {
        const batch = routes.slice(i, i + 100);
        const values = batch.map(r => [
          r.shipId,
          r.latitude,
          r.longitude,
          r.speed,
          r.timestamp,
        ]);

        const query = `
          INSERT INTO route_history (shipId, latitude, longitude, speed, timestamp)
          VALUES ?
        `;

        try {
          await connection.query(query, [values]);
          console.log(`  ✓ Inseridos ${batch.length} pontos`);
        } catch (err) {
          console.error(`  ✗ Erro ao inserir: ${err.message}`);
        }
      }
    }

    console.log('✅ Rotas carregadas com sucesso!');
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await connection.end();
  }
}

loadRoutes();
