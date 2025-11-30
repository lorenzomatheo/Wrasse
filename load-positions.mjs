import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Mapeamento de nomes de arquivo para IDs de navio
const shipNameMap = {
  'RAFAELSANTOS': 60001,
  'HENRIQUEALVES': 60002,
  'VICTOROLIVEIRA': 60003,
  'BRUNOFERREIRA': 60004,
  'BRUNOLIMA': 60005,
  'CARLASILVA': 60006,
  'DANIELPEREIRA': 60007,
  'EDUARDOCOSTA': 60008,
  'FABIOSANTOS': 60009,
  'FELIPERIBEIRO': 60010,
  'GABRIELAMARTINS': 60011,
  'GISELLECARVALHO': 60012,
  'HENRIQUEALVES': 60013,
  'LUCASMEDONCA': 60014,
  'MARIAFERREIRA': 60015,
  'PAULORODRIGUES': 60016,
  'RAFAELASANTOS': 60017,
  'RICARDOSILVA': 60018,
  'SANDRAALMEIDA': 60019,
  'TARCISIOTEIXEIRA': 60020,
  'VALENTINASOUZA': 60021,
};

const csvDir = '/home/ubuntu/upload';
const files = fs.readdirSync(csvDir).filter(f => f.endsWith('.csv'));

console.log(`Encontrados ${files.length} arquivos CSV`);

const positions = [];

for (const file of files) {
  const filePath = path.join(csvDir, file);
  const fileNameWithoutExt = path.basename(file, '.csv').toUpperCase();
  const shipId = shipNameMap[fileNameWithoutExt];
  
  if (!shipId) {
    console.log(`⚠️ Navio não encontrado para arquivo: ${file}`);
    continue;
  }
  
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.trim().split('\n');
    
    if (lines.length < 2) {
      console.log(`⚠️ Arquivo vazio: ${file}`);
      continue;
    }
    
    // Pegar apenas a primeira linha de dados (skip header)
    const dataLine = lines[1];
    const parts = dataLine.split(',');
    
    if (parts.length < 6) {
      console.log(`⚠️ Formato inválido: ${file}`);
      continue;
    }
    
    const latitude = parts[4].trim();
    const longitude = parts[5].trim();
    const speed = parts[3] ? parseFloat(parts[3].trim()) : 0;
    
    positions.push({
      shipId,
      latitude,
      longitude,
      speed,
      timestamp: new Date().toISOString(),
    });
    
    console.log(`✅ ${file}: ${latitude}, ${longitude}`);
  } catch (error) {
    console.error(`❌ Erro ao processar ${file}:`, error.message);
  }
}

console.log(`\n📊 Total de posições a carregar: ${positions.length}`);
console.log(JSON.stringify(positions.slice(0, 3), null, 2));
