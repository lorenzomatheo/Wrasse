import mysql from 'mysql2/promise';
import { config } from 'dotenv';

config();

const pool = mysql.createPool({
  connectionLimit: 5,
  host: process.env.DATABASE_URL?.split('@')[1]?.split('/')[0] || 'localhost',
  user: process.env.DATABASE_URL?.split('://')[1]?.split(':')[0] || 'root',
  password: process.env.DATABASE_URL?.split(':')[2]?.split('@')[0] || '',
  database: process.env.DATABASE_URL?.split('/').pop() || 'wrasse',
  waitForConnections: true,
  enableKeepAlive: true,
  keepAliveInitialDelayMs: 0,
});

async function seedDatabase() {
  const connection = await pool.getConnection();
  
  try {
    console.log('🌱 Starting database seeding...');

    // Sample ships data
    const ships = [
      {
        mmsi: '215123456',
        name: 'MV Atlantic Explorer',
        country: 'Brazil',
        state: 'Rio de Janeiro',
        city: 'Rio de Janeiro',
        shipType: 'Container Ship',
        length: 300,
        beam: 40,
        draft: 12,
        deadweight: 65000,
      },
      {
        mmsi: '215234567',
        name: 'Navio Brasília',
        country: 'Brazil',
        state: 'São Paulo',
        city: 'Santos',
        shipType: 'Bulk Carrier',
        length: 250,
        beam: 38,
        draft: 11,
        deadweight: 55000,
      },
      {
        mmsi: '215345678',
        name: 'Oceano Pacífico',
        country: 'Brazil',
        state: 'Espírito Santo',
        city: 'Vitória',
        shipType: 'General Cargo',
        length: 180,
        beam: 30,
        draft: 9,
        deadweight: 25000,
      },
      {
        mmsi: '215456789',
        name: 'Navio Amazonas',
        country: 'Brazil',
        state: 'Pará',
        city: 'Belém',
        shipType: 'Tanker',
        length: 220,
        beam: 35,
        draft: 10,
        deadweight: 40000,
      },
      {
        mmsi: '215567890',
        name: 'MV Tropical Breeze',
        country: 'Brazil',
        state: 'Bahia',
        city: 'Salvador',
        shipType: 'Container Ship',
        length: 280,
        beam: 39,
        draft: 11,
        deadweight: 60000,
      },
    ];

    // Insert ships
    for (const ship of ships) {
      await connection.query(
        'INSERT INTO ships (mmsi, name, country, state, city, shipType, length, beam, draft, deadweight) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [ship.mmsi, ship.name, ship.country, ship.state, ship.city, ship.shipType, ship.length, ship.beam, ship.draft, ship.deadweight]
      );
    }
    console.log('✅ Ships inserted');

    // Get ship IDs for reference
    const [shipRows] = await connection.query('SELECT id, name FROM ships');
    const shipMap = Object.fromEntries(shipRows.map((s) => [s.name, s.id]));

    // Insert ship positions (current locations)
    const positions = [
      { name: 'MV Atlantic Explorer', lat: -22.9068, lon: -43.1729, speed: 15.5, heading: 45 },
      { name: 'Navio Brasília', lat: -23.9505, lon: -46.3331, speed: 12.3, heading: 90 },
      { name: 'Oceano Pacífico', lat: -20.2794, lon: -40.2922, speed: 10.8, heading: 135 },
      { name: 'Navio Amazonas', lat: -1.4554, lon: -48.4939, speed: 14.2, heading: 180 },
      { name: 'MV Tropical Breeze', lat: -12.9714, lon: -38.5014, speed: 16.1, heading: 270 },
    ];

    for (const pos of positions) {
      const shipId = shipMap[pos.name];
      if (shipId) {
        await connection.query(
          'INSERT INTO ship_positions (shipId, latitude, longitude, speed, heading, course) VALUES (?, ?, ?, ?, ?, ?)',
          [shipId, pos.lat, pos.lon, pos.speed, pos.heading, pos.heading]
        );
      }
    }
    console.log('✅ Ship positions inserted');

    // Insert fouling history (multiple records per ship for trend visualization)
    const foulingData = [
      { shipName: 'MV Atlantic Explorer', fi: 25, loss: 3.2, fuel: 120, co2: 0.31, category: 'clean' },
      { shipName: 'MV Atlantic Explorer', fi: 35, loss: 5.1, fuel: 185, co2: 0.48, category: 'moderate' },
      { shipName: 'MV Atlantic Explorer', fi: 45, loss: 7.8, fuel: 280, co2: 0.72, category: 'moderate' },
      { shipName: 'Navio Brasília', fi: 55, loss: 9.2, fuel: 320, co2: 0.82, category: 'moderate' },
      { shipName: 'Navio Brasília', fi: 68, loss: 12.5, fuel: 430, co2: 1.11, category: 'critical' },
      { shipName: 'Oceano Pacífico', fi: 15, loss: 2.1, fuel: 75, co2: 0.19, category: 'clean' },
      { shipName: 'Navio Amazonas', fi: 72, loss: 13.8, fuel: 480, co2: 1.24, category: 'critical' },
      { shipName: 'MV Tropical Breeze', fi: 42, loss: 6.9, fuel: 240, co2: 0.62, category: 'moderate' },
    ];

    for (const data of foulingData) {
      const shipId = shipMap[data.shipName];
      if (shipId) {
        await connection.query(
          'INSERT INTO fouling_history (shipId, foulingIndex, efficiencyLoss, extraFuelConsumption, extraCO2Emissions, category) VALUES (?, ?, ?, ?, ?, ?)',
          [shipId, data.fi, data.loss, data.fuel, data.co2, data.category]
        );
      }
    }
    console.log('✅ Fouling history inserted');

    // Insert cleaning records
    const cleaningRecords = [
      { shipName: 'MV Atlantic Explorer', fiBefore: 78, fiAfter: 12, recovery: 92.3, savings: 450, co2: 1.16, location: 'Singapore' },
      { shipName: 'Navio Brasília', fiBefore: 85, fiAfter: 18, recovery: 94.1, savings: 520, co2: 1.34, location: 'Rotterdam' },
      { shipName: 'Oceano Pacífico', fiBefore: 62, fiAfter: 8, recovery: 87.1, savings: 280, co2: 0.72, location: 'Santos' },
    ];

    for (const record of cleaningRecords) {
      const shipId = shipMap[record.shipName];
      if (shipId) {
        await connection.query(
          'INSERT INTO cleaning_records (shipId, foulingIndexBefore, foulingIndexAfter, efficiencyRecovery, fuelSavings, co2Reduction, cleaningDate, location) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          [shipId, record.fiBefore, record.fiAfter, record.recovery, record.savings, record.co2, new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), record.location]
        );
      }
    }
    console.log('✅ Cleaning records inserted');

    // Insert sensor data
    const sensorDataRecords = [
      { shipName: 'MV Atlantic Explorer', vibration: 3.2, vibStatus: 'warning', torque: 8.5, mcpStatus: 'warning', correlation: 'high' },
      { shipName: 'Navio Brasília', vibration: 4.1, vibStatus: 'critical', torque: 12.3, mcpStatus: 'critical', correlation: 'high' },
      { shipName: 'Oceano Pacífico', vibration: 1.8, vibStatus: 'ok', torque: 2.1, mcpStatus: 'ok', correlation: 'low' },
      { shipName: 'Navio Amazonas', vibration: 4.8, vibStatus: 'critical', torque: 15.2, mcpStatus: 'critical', correlation: 'high' },
      { shipName: 'MV Tropical Breeze', vibration: 2.9, vibStatus: 'warning', torque: 6.8, mcpStatus: 'warning', correlation: 'moderate' },
    ];

    for (const data of sensorDataRecords) {
      const shipId = shipMap[data.shipName];
      if (shipId) {
        await connection.query(
          'INSERT INTO sensor_data (shipId, axisVibration, vibrationStatus, excessTorque, mcpAnomalyStatus, foulingCorrelation) VALUES (?, ?, ?, ?, ?, ?)',
          [shipId, data.vibration, data.vibStatus, data.torque, data.mcpStatus, data.correlation]
        );
      }
    }
    console.log('✅ Sensor data inserted');

    // Insert cleaning recommendations
    const recommendations = [
      {
        shipName: 'Navio Brasília',
        daysFromNow: 12,
        trend: 'FI crescendo aceleradamente acima de 70, indicando risco crítico',
        oceanographic: 'Condições oceanográficas favoráveis no porto de Rotterdam em 12 dias',
        torque: 'Torque MCP aumentou 12.3%, correlação forte com FI',
        savings: 520,
        co2: 1.34,
        recovery: 94.1,
        priority: 'critical',
      },
      {
        shipName: 'Navio Amazonas',
        daysFromNow: 8,
        trend: 'FI crítico em 72, tendência de crescimento contínuo',
        oceanographic: 'Condições oceanográficas favoráveis em Belém em 8 dias',
        torque: 'Torque MCP em 15.2%, situação crítica',
        savings: 480,
        co2: 1.24,
        recovery: 93.5,
        priority: 'critical',
      },
      {
        shipName: 'MV Atlantic Explorer',
        daysFromNow: 18,
        trend: 'FI em 45, tendência moderada de crescimento',
        oceanographic: 'Condições oceanográficas favoráveis em Singapore em 18 dias',
        torque: 'Torque MCP em 8.5%, correlação moderada',
        savings: 280,
        co2: 0.72,
        recovery: 87.1,
        priority: 'high',
      },
    ];

    for (const rec of recommendations) {
      const shipId = shipMap[rec.shipName];
      if (shipId) {
        const recommendedDate = new Date(Date.now() + rec.daysFromNow * 24 * 60 * 60 * 1000);
        const justification = `Recomendação baseada em: (1) ${rec.trend}; (2) ${rec.oceanographic}; (3) ${rec.torque}. Benefício estimado: economia de ${rec.savings}L/dia e redução de ${rec.co2}t/ano.`;
        
        await connection.query(
          'INSERT INTO cleaning_recommendations (shipId, recommendedDate, foulingTrend, oceanographicConditions, torqueAnalysis, estimatedFuelSavings, estimatedCO2Reduction, efficiencyRecoveryEstimate, justification, priority) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [shipId, recommendedDate, rec.trend, rec.oceanographic, rec.torque, rec.savings, rec.co2, rec.recovery, justification, rec.priority]
        );
      }
    }
    console.log('✅ Cleaning recommendations inserted');

    // Insert route history (last 10 positions for each ship)
    for (const pos of positions) {
      const shipId = shipMap[pos.name];
      if (shipId) {
        for (let i = 0; i < 10; i++) {
          const offset = i * 0.05;
          await connection.query(
            'INSERT INTO route_history (shipId, latitude, longitude, speed, timestamp) VALUES (?, ?, ?, ?, ?)',
            [shipId, parseFloat((pos.lat - offset).toFixed(6)), parseFloat((pos.lon + offset).toFixed(6)), pos.speed - (i * 0.5), new Date(Date.now() - i * 6 * 60 * 60 * 1000)]
          );
        }
      }
    }
    console.log('✅ Route history inserted');

    // Insert operational events
    const events = [
      { shipName: 'MV Atlantic Explorer', type: 'anchoring', desc: 'Ancoragem prolongada em Santos', duration: 48 },
      { shipName: 'Navio Brasília', type: 'low_speed', desc: 'Operação em baixa velocidade', duration: 24 },
      { shipName: 'Oceano Pacífico', type: 'port_call', desc: 'Escala em Rio de Janeiro', duration: 36 },
      { shipName: 'Navio Amazonas', type: 'maintenance', desc: 'Manutenção de motor', duration: 12 },
    ];

    for (const event of events) {
      const shipId = shipMap[event.shipName];
      if (shipId) {
        await connection.query(
          'INSERT INTO operational_events (shipId, eventType, description, duration, timestamp) VALUES (?, ?, ?, ?, ?)',
          [shipId, event.type, event.desc, event.duration, new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)]
        );
      }
    }
    console.log('✅ Operational events inserted');

    console.log('🎉 Database seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  } finally {
    await connection.release();
    await pool.end();
  }
}

seedDatabase().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
