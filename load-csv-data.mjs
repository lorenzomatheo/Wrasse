import fs from 'fs';

// Parse CSV manualmente
function parseCSV(content) {
  const lines = content.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim());
  
  const records = [];
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim());
    const record = {};
    headers.forEach((header, index) => {
      record[header] = values[index];
    });
    records.push(record);
  }
  return records;
}

async function loadCSVData() {
  try {
    console.log('📥 Lendo CSV...');
    const csvPath = '/home/ubuntu/upload/wrasse_data.csv';
    const csvContent = fs.readFileSync(csvPath, 'utf-8');
    
    const records = parseCSV(csvContent);
    console.log(`✅ CSV lido com sucesso! ${records.length} navios encontrados`);

    // Gerar SQL para inserir dados
    let sql = '';
    
    // Limpar dados antigos
    sql += 'DELETE FROM route_history;\n';
    sql += 'DELETE FROM positions;\n';
    sql += 'DELETE FROM ships;\n\n';

    // Inserir navios
    for (const record of records) {
      const shipId = record.ID;
      const name = record.Nome.replace(/'/g, "''");
      const shipType = record['Tipo de Navio'];
      const country = record.País;
      const city = record.Cidade;
      
      sql += `INSERT INTO ships (id, mmsi, name, ship_type, country, city, length, width, draft, created_at, updated_at) VALUES (${shipId}, '${record.MMSI}', '${name}', '${shipType}', '${country}', '${city}', 0, 0, 0, NOW(), NOW());\n`;
    }

    sql += '\n';

    // Inserir posições
    for (const record of records) {
      const shipId = record.ID;
      const lat = parseFloat(record.Latitude);
      const lng = parseFloat(record.Longitude);
      
      if (lat !== 0 || lng !== 0) {
        sql += `INSERT INTO positions (ship_id, latitude, longitude, speed, timestamp) VALUES (${shipId}, '${lat}', '${lng}', '${record['Velocidade (nós)']}', NOW());\n`;
      }
    }

    // Salvar SQL em arquivo
    fs.writeFileSync('/tmp/load-data.sql', sql);
    console.log('✅ SQL gerado em /tmp/load-data.sql');
    console.log('\nPróximo passo: Execute o SQL no banco de dados');
    
  } catch (error) {
    console.error('❌ Erro:', error);
    process.exit(1);
  }
}

loadCSVData();
