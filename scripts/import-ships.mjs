#!/usr/bin/env node

/**
 * Script de Importação de Navios
 * Uso: node scripts/import-ships.mjs <arquivo.csv>
 * 
 * Formato do CSV:
 * mmsi,name,type,imo,country,port
 * 123456789,Navio A,cargueiro,1234567,Brasil,Santos
 */

import fs from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';

const importShips = async (filePath) => {
  try {
    // Validar arquivo
    if (!fs.existsSync(filePath)) {
      console.error(`❌ Arquivo não encontrado: ${filePath}`);
      process.exit(1);
    }

    // Conectar ao banco de dados
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'wrasse'
    });

    console.log('✅ Conectado ao banco de dados');

    // Ler arquivo CSV
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const lines = fileContent.trim().split('\n');
    const headers = lines[0].split(',');

    let imported = 0;
    let skipped = 0;

    // Processar cada linha
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',');
      const record = {};

      headers.forEach((header, index) => {
        record[header.trim()] = values[index]?.trim();
      });

      // Validar dados obrigatórios
      if (!record.mmsi || !record.name || !record.type) {
        console.warn(`⚠️  Linha ${i + 1} ignorada: dados incompletos`);
        skipped++;
        continue;
      }

      try {
        // Verificar se navio já existe
        const [existing] = await connection.execute(
          'SELECT id FROM ships WHERE mmsi = ?',
          [record.mmsi]
        );

        if (existing.length > 0) {
          console.log(`⏭️  Navio ${record.name} (MMSI: ${record.mmsi}) já existe`);
          skipped++;
          continue;
        }

        // Inserir novo navio
        await connection.execute(
          `INSERT INTO ships (mmsi, name, type, imo, country, port, createdAt, updatedAt) 
           VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())`,
          [
            record.mmsi,
            record.name,
            record.type,
            record.imo || null,
            record.country || null,
            record.port || 'Em Trânsito'
          ]
        );

        console.log(`✅ Navio importado: ${record.name} (MMSI: ${record.mmsi})`);
        imported++;
      } catch (error) {
        console.error(`❌ Erro ao importar linha ${i + 1}:`, error.message);
        skipped++;
      }
    }

    await connection.end();

    console.log('\n📊 Resumo da Importação:');
    console.log(`   ✅ Importados: ${imported}`);
    console.log(`   ⏭️  Ignorados: ${skipped}`);
    console.log(`   📈 Total: ${imported + skipped}`);

  } catch (error) {
    console.error('❌ Erro fatal:', error.message);
    process.exit(1);
  }
};

// Executar
const filePath = process.argv[2];
if (!filePath) {
  console.log('Uso: node scripts/import-ships.mjs <arquivo.csv>');
  console.log('\nExemplo de CSV:');
  console.log('mmsi,name,type,imo,country,port');
  console.log('123456789,Navio A,cargueiro,1234567,Brasil,Santos');
  process.exit(1);
}

importShips(filePath);
