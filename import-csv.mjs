import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import csv from 'csv-parser';
import mysql from 'mysql2/promise';
import https from 'https';
import { createSecureContext } from 'tls';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Get database URL from environment
const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('❌ DATABASE_URL not set in environment variables');
  process.exit(1);
}

async function importCSV() {
  let connection;
  
  try {
    // Parse connection string
    const url = new URL(DATABASE_URL);
    const config = {
      host: url.hostname,
      user: url.username,
      password: url.password,
      database: url.pathname.slice(1),
      port: url.port || 3306,
      ssl: 'amazon', // Enable SSL for TiDB Cloud
    };

    console.log(`📡 Connecting to database: ${config.host}:${config.port}/${config.database}`);
    try {
      connection = await mysql.createConnection(config);
      console.log('✅ Connected to database');
    } catch (sslError) {
      // Fallback: try with SSL object
      console.log('⚠️ SSL connection failed, trying with SSL object...');
      config.ssl = {}; // Empty object for default SSL
      connection = await mysql.createConnection(config);
      console.log('✅ Connected to database (with SSL object)');
    }

    const csvFile = path.join(__dirname, 'wrasse_data.csv');
    
    if (!fs.existsSync(csvFile)) {
      console.error(`❌ File not found: ${csvFile}`);
      process.exit(1);
    }

    const ships = [];
    const foulingRecords = [];

    // Read CSV file
    console.log('📖 Reading CSV file...');
    await new Promise((resolve, reject) => {
      fs.createReadStream(csvFile)
        .pipe(csv())
        .on('data', (row) => {
          // Parse numeric values
          const ship = {
            mmsi: row.mmsi,
            name: row.name,
            country: row.country,
            state: row.state,
            city: row.city,
            shipType: row.shipType,
            length: parseInt(row.length) || 0,
            beam: parseInt(row.beam) || 0,
            draft: parseInt(row.draft) || 0,
            deadweight: parseInt(row.deadweight) || 0,
          };

          const fouling = {
            mmsi: row.mmsi,
            foulingIndex: parseInt(row.foulingIndex) || 0,
            category: row.category || 'clean',
            efficiencyLoss: parseFloat(row.efficiencyLoss) || 0,
            extraFuelConsumption: parseFloat(row.extraFuelConsumption) || 0,
            extraCO2Emissions: parseFloat(row.extraCO2Emissions) || 0,
          };

          ships.push(ship);
          foulingRecords.push(fouling);
        })
        .on('end', resolve)
        .on('error', reject);
    });

    console.log(`✅ Read ${ships.length} ships from CSV`);

    // Insert ships
    console.log('🚢 Inserting ships...');
    let insertedCount = 0;
    for (const ship of ships) {
      try {
        await connection.execute(
          `INSERT INTO ships (mmsi, name, country, state, city, shipType, length, beam, draft, deadweight, createdAt, updatedAt)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
           ON DUPLICATE KEY UPDATE name=?, country=?, state=?, city=?, shipType=?, length=?, beam=?, draft=?, deadweight=?, updatedAt=NOW()`,
          [
            ship.mmsi, ship.name, ship.country, ship.state, ship.city, ship.shipType,
            ship.length, ship.beam, ship.draft, ship.deadweight,
            ship.name, ship.country, ship.state, ship.city, ship.shipType,
            ship.length, ship.beam, ship.draft, ship.deadweight
          ]
        );
        insertedCount++;
      } catch (error) {
        console.error(`❌ Error inserting ship ${ship.name}:`, error.message);
      }
    }
    console.log(`✅ Inserted/Updated ${insertedCount} ships`);

    // Get ship IDs and insert fouling records
    console.log('📊 Inserting fouling records...');
    let foulingCount = 0;
    for (const fouling of foulingRecords) {
      try {
        // Get ship ID by MMSI
        const [shipRows] = await connection.execute(
          'SELECT id FROM ships WHERE mmsi = ?',
          [fouling.mmsi]
        );

        if (shipRows.length > 0) {
          const shipId = shipRows[0].id;
          await connection.execute(
            `INSERT INTO fouling_history (shipId, foulingIndex, category, efficiencyLoss, extraFuelConsumption, extraCO2Emissions, timestamp)
             VALUES (?, ?, ?, ?, ?, ?, NOW())`,
            [
              shipId,
              fouling.foulingIndex,
              fouling.category,
              fouling.efficiencyLoss,
              fouling.extraFuelConsumption,
              fouling.extraCO2Emissions
            ]
          );
          foulingCount++;
        }
      } catch (error) {
        console.error(`❌ Error inserting fouling for MMSI ${fouling.mmsi}:`, error.message);
      }
    }
    console.log(`✅ Inserted ${foulingCount} fouling records`);

    console.log('✅ CSV import completed successfully!');
    process.exit(0);

  } catch (error) {
    console.error('❌ Error during import:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

importCSV();
