import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Parse DATABASE_URL
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error('DATABASE_URL not set');
  process.exit(1);
}

const url = new URL(databaseUrl);
const config = {
  host: url.hostname,
  user: url.username,
  password: url.password,
  database: url.pathname.slice(1),
};

function removeAccents(str) {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

async function extractLastPosition(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.trim().split('\n');
    
    if (lines.length < 2) return null;
    
    // Get last line (most recent position)
    const lastLine = lines[lines.length - 1];
    const [nome, datahora, rumo, velocidade, latitude, longitude] = lastLine.split(',');
    
    return {
      nome: nome.trim(),
      datahora: datahora.trim(),
      rumo: parseFloat(rumo),
      velocidade: parseFloat(velocidade),
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
    };
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error.message);
    return null;
  }
}

async function importPositions() {
  const connection = await mysql.createConnection({
    host: config.host,
    user: config.user,
    password: config.password,
    database: config.database,
    ssl: {
      rejectUnauthorized: false,
    },
  });
  
  try {
    const positionsDir = path.join(__dirname, 'ship-positions');
    const files = fs.readdirSync(positionsDir).filter(f => f.endsWith('.csv'));
    
    console.log(`[Positions] Found ${files.length} CSV files`);
    
    let imported = 0;
    
    for (const file of files) {
      const filePath = path.join(positionsDir, file);
      const position = await extractLastPosition(filePath);
      
      if (!position) {
        console.log(`[Positions] Skipped ${file} - no valid data`);
        continue;
      }
      
      // Find ship by name (case-insensitive, accent-insensitive)
      const normalizedName = removeAccents(position.nome.toUpperCase());
      const [allShips] = await connection.execute('SELECT id, name FROM ships');
      const ship = allShips.find(s => 
        removeAccents(s.name.toUpperCase()) === normalizedName
      );
      
      if (!ship) {
        console.log(`[Positions] Ship not found: ${position.nome}`);
        continue;
      }
      
      const shipId = ship.id;
      

      
      // Delete old positions and insert new one
      await connection.execute(
        `DELETE FROM ship_positions WHERE shipId = ?`,
        [shipId]
      );
      
      await connection.execute(
        `INSERT INTO ship_positions (shipId, latitude, longitude, speed, heading, timestamp)
         VALUES (?, ?, ?, ?, ?, NOW())`,
        [shipId, position.latitude, position.longitude, position.velocidade, position.rumo]
      );
      
      imported++;
      console.log(`[Positions] ${position.nome}: ${position.latitude}, ${position.longitude}`);
    }
    
    console.log(`[Positions] Successfully imported ${imported} positions`);
    
  } catch (error) {
    console.error('[Positions] Error:', error);
  } finally {
    await connection.end();
  }
}

importPositions();
