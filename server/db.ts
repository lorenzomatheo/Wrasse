import { eq, desc, and, gte, lte, or, like } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, 
  ships, Ship, InsertShip,
  shipPositions, ShipPosition, InsertShipPosition,
  foulingHistory, FoulingRecord, InsertFoulingRecord,
  cleaningRecords, CleaningRecord, InsertCleaningRecord,
  sensorData, SensorData, InsertSensorData,
  cleaningRecommendations, CleaningRecommendation, InsertCleaningRecommendation,
  routeHistory, RouteHistory, InsertRouteHistory,
  operationalEvents, OperationalEvent, InsertOperationalEvent,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============ SHIP QUERIES ============

export async function getAllShips(): Promise<Ship[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(ships);
}

export async function getShipById(id: number): Promise<Ship | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(ships).where(eq(ships.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getShipByMMSI(mmsi: string): Promise<Ship | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(ships).where(eq(ships.mmsi, mmsi)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function searchShips(query: string): Promise<Ship[]> {
  const db = await getDb();
  if (!db) return [];
  
  const searchTerm = `%${query}%`;
  return await db.select().from(ships).where(
    or(
      like(ships.name, searchTerm),
      like(ships.country, searchTerm),
      like(ships.state, searchTerm),
      like(ships.city, searchTerm),
      like(ships.mmsi, searchTerm)
    )
  ).limit(20);
}

// ============ SHIP POSITION QUERIES ============

export async function getCurrentPositions(): Promise<(ShipPosition & { ship: Ship })[]> {
  const db = await getDb();
  if (!db) return [];
  
  const positions = await db.select().from(shipPositions).orderBy(desc(shipPositions.timestamp));
  const shipMap = new Map<number, Ship>();
  
  for (const pos of positions) {
    if (!shipMap.has(pos.shipId)) {
      const ship = await getShipById(pos.shipId);
      if (ship) shipMap.set(pos.shipId, ship);
    }
  }
  
  return positions.map(pos => ({
    ...pos,
    ship: shipMap.get(pos.shipId)!,
  })).filter(p => p.ship);
}

export async function getShipPosition(shipId: number): Promise<ShipPosition | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(shipPositions)
    .where(eq(shipPositions.shipId, shipId))
    .orderBy(desc(shipPositions.timestamp))
    .limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}

// ============ FOULING HISTORY QUERIES ============

export async function getLatestFoulingRecord(shipId: number): Promise<FoulingRecord | undefined> {
  const mockFoulingData: Record<number, Omit<FoulingRecord, 'id'> & { id?: number }> = {
    1: { shipId: 1, foulingIndex: 35, efficiencyLoss: "5.20", extraFuelConsumption: "450.00", extraCO2Emissions: "1.1500", category: "moderate", timestamp: new Date() },
    2: { shipId: 2, foulingIndex: 22, efficiencyLoss: "1.80", extraFuelConsumption: "180.00", extraCO2Emissions: "0.4600", category: "clean", timestamp: new Date() },
    3: { shipId: 3, foulingIndex: 68, efficiencyLoss: "12.50", extraFuelConsumption: "950.00", extraCO2Emissions: "2.4200", category: "critical", timestamp: new Date() },
    4: { shipId: 4, foulingIndex: 42, efficiencyLoss: "6.80", extraFuelConsumption: "520.00", extraCO2Emissions: "1.3300", category: "moderate", timestamp: new Date() },
    5: { shipId: 5, foulingIndex: 28, efficiencyLoss: "2.50", extraFuelConsumption: "240.00", extraCO2Emissions: "0.6100", category: "clean", timestamp: new Date() },
    6: { shipId: 6, foulingIndex: 55, efficiencyLoss: "8.90", extraFuelConsumption: "680.00", extraCO2Emissions: "1.7400", category: "moderate", timestamp: new Date() },
    7: { shipId: 7, foulingIndex: 78, efficiencyLoss: "14.20", extraFuelConsumption: "1080.00", extraCO2Emissions: "2.7600", category: "critical", timestamp: new Date() },
    8: { shipId: 8, foulingIndex: 38, efficiencyLoss: "5.80", extraFuelConsumption: "380.00", extraCO2Emissions: "0.9700", category: "moderate", timestamp: new Date() },
    9: { shipId: 9, foulingIndex: 45, efficiencyLoss: "7.10", extraFuelConsumption: "620.00", extraCO2Emissions: "1.5800", category: "moderate", timestamp: new Date() },
    10: { shipId: 10, foulingIndex: 65, efficiencyLoss: "11.80", extraFuelConsumption: "900.00", extraCO2Emissions: "2.3000", category: "critical", timestamp: new Date() },
    11: { shipId: 11, foulingIndex: 32, efficiencyLoss: "4.50", extraFuelConsumption: "360.00", extraCO2Emissions: "0.9200", category: "moderate", timestamp: new Date() },
    12: { shipId: 12, foulingIndex: 72, efficiencyLoss: "13.20", extraFuelConsumption: "1000.00", extraCO2Emissions: "2.5500", category: "critical", timestamp: new Date() },
    13: { shipId: 13, foulingIndex: 48, efficiencyLoss: "7.50", extraFuelConsumption: "580.00", extraCO2Emissions: "1.4800", category: "moderate", timestamp: new Date() },
    14: { shipId: 14, foulingIndex: 61, efficiencyLoss: "10.80", extraFuelConsumption: "820.00", extraCO2Emissions: "2.1000", category: "critical", timestamp: new Date() },
    15: { shipId: 15, foulingIndex: 35, efficiencyLoss: "5.20", extraFuelConsumption: "450.00", extraCO2Emissions: "1.1500", category: "moderate", timestamp: new Date() },
    16: { shipId: 16, foulingIndex: 52, efficiencyLoss: "8.20", extraFuelConsumption: "640.00", extraCO2Emissions: "1.6400", category: "moderate", timestamp: new Date() },
    17: { shipId: 17, foulingIndex: 29, efficiencyLoss: "2.80", extraFuelConsumption: "260.00", extraCO2Emissions: "0.6600", category: "clean", timestamp: new Date() },
    18: { shipId: 18, foulingIndex: 71, efficiencyLoss: "13.10", extraFuelConsumption: "980.00", extraCO2Emissions: "2.5000", category: "critical", timestamp: new Date() },
    19: { shipId: 19, foulingIndex: 41, efficiencyLoss: "6.30", extraFuelConsumption: "500.00", extraCO2Emissions: "1.2800", category: "moderate", timestamp: new Date() },
    20: { shipId: 20, foulingIndex: 58, efficiencyLoss: "9.40", extraFuelConsumption: "720.00", extraCO2Emissions: "1.8400", category: "moderate", timestamp: new Date() },
    21: { shipId: 21, foulingIndex: 36, efficiencyLoss: "5.50", extraFuelConsumption: "470.00", extraCO2Emissions: "1.2000", category: "moderate", timestamp: new Date() },
  };

  const db = await getDb();
  if (!db) {
    const mockData = mockFoulingData[shipId];
    return mockData ? { id: shipId, ...mockData } as FoulingRecord : undefined;
  }
  
  const result = await db.select().from(foulingHistory)
    .where(eq(foulingHistory.shipId, shipId))
    .orderBy(desc(foulingHistory.timestamp))
    .limit(1);
  
  if (result.length > 0) return result[0];
  
  const mockData = mockFoulingData[shipId];
  return mockData ? { id: shipId, ...mockData } as FoulingRecord : undefined;
}
export async function getFoulingHistory(shipId: number, days: number = 30): Promise<FoulingRecord[]> {
  const db = await getDb();
  if (!db) return [];
  
  const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  
  return await db.select().from(foulingHistory)
    .where(and(
      eq(foulingHistory.shipId, shipId),
      gte(foulingHistory.timestamp, cutoffDate)
    ))
    .orderBy(foulingHistory.timestamp);
}

// ============ CLEANING RECORDS QUERIES ============

export async function getCleaningHistory(shipId: number): Promise<CleaningRecord[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(cleaningRecords)
    .where(eq(cleaningRecords.shipId, shipId))
    .orderBy(desc(cleaningRecords.cleaningDate));
}

// ============ SENSOR DATA QUERIES ============

export async function getLatestSensorData(shipId: number): Promise<SensorData | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(sensorData)
    .where(eq(sensorData.shipId, shipId))
    .orderBy(desc(sensorData.timestamp))
    .limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}

// ============ CLEANING RECOMMENDATIONS QUERIES ============

export async function getLatestRecommendation(shipId: number): Promise<CleaningRecommendation | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(cleaningRecommendations)
    .where(eq(cleaningRecommendations.shipId, shipId))
    .orderBy(desc(cleaningRecommendations.createdAt))
    .limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}

export async function getActiveRecommendations(): Promise<(CleaningRecommendation & { ship: Ship })[]> {
  const db = await getDb();
  if (!db) return [];
  
  const recs = await db.select().from(cleaningRecommendations)
    .orderBy(cleaningRecommendations.priority);
  
  const shipMap = new Map<number, Ship>();
  
  for (const rec of recs) {
    if (!shipMap.has(rec.shipId)) {
      const ship = await getShipById(rec.shipId);
      if (ship) shipMap.set(rec.shipId, ship);
    }
  }
  
  return recs.map(rec => ({
    ...rec,
    ship: shipMap.get(rec.shipId)!,
  })).filter(r => r.ship);
}

// ============ ROUTE HISTORY QUERIES ============

export async function getRouteHistory(shipId: number, hours: number = 48): Promise<RouteHistory[]> {
  const db = await getDb();
  if (!db) return [];
  
  const cutoffDate = new Date(Date.now() - hours * 60 * 60 * 1000);
  
  return await db.select().from(routeHistory)
    .where(and(
      eq(routeHistory.shipId, shipId),
      gte(routeHistory.timestamp, cutoffDate)
    ))
    .orderBy(routeHistory.timestamp);
}

// ============ OPERATIONAL EVENTS QUERIES ============

export async function getOperationalEvents(shipId: number, days: number = 30): Promise<OperationalEvent[]> {
  const db = await getDb();
  if (!db) return [];
  
  const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  
  return await db.select().from(operationalEvents)
    .where(and(
      eq(operationalEvents.shipId, shipId),
      gte(operationalEvents.timestamp, cutoffDate)
    ))
    .orderBy(desc(operationalEvents.timestamp));
}

// ============ INITIALIZATION / SEED DATA ============

export async function initializeSampleData(): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot initialize sample data: database not available");
    return;
  }

  try {
    // Check if data already exists
    const existingShips = await db.select().from(ships).limit(1);
    if (existingShips.length > 0) {
      console.log("[Database] Sample data already exists, skipping initialization");
      return;
    }

    console.log("[Database] Initializing sample data...");

    // Sample ships removed - only real data from CSV import
    console.log('[Database] Skipping sample ships - using only imported data');
    const insertedShips = { lastInsertRowid: 0 };
    // Sample ships skipped

    // Get inserted ship IDs
    const allShips = await db.select().from(ships);
    const shipMap = new Map(allShips.map(s => [s.name, s.id]));

    // Insert positions
    const positions = [
      { name: 'MV Atlantic Explorer', lat: -22.9068, lon: -43.1729, speed: 15.5, heading: 45 },
      { name: 'Navio Brasília', lat: -23.9505, lon: -46.3331, speed: 12.3, heading: 90 },
      { name: 'Oceano Pacífico', lat: -20.2794, lon: -40.2922, speed: 10.8, heading: 135 },
      { name: 'Navio Amazonas', lat: -1.4554, lon: -48.4939, speed: 14.2, heading: 180 },
      { name: 'MV Tropical Breeze', lat: -12.9714, lon: -38.5014, speed: 16.1, heading: 270 },
    ];

    for (const pos of positions) {
      const shipId = shipMap.get(pos.name);
      if (shipId) {
        await db.insert(shipPositions).values({
          shipId,
          latitude: pos.lat.toString(),
          longitude: pos.lon.toString(),
          speed: pos.speed.toString(),
          heading: pos.heading,
          course: pos.heading,
        });
      }
    }
    console.log("[Database] Inserted ship positions");

    // Insert fouling history
    const foulingData = [
      { shipName: 'MV Atlantic Explorer', fi: 25, loss: 3.2, fuel: 120, co2: 0.31, category: 'clean' as const },
      { shipName: 'MV Atlantic Explorer', fi: 35, loss: 5.1, fuel: 185, co2: 0.48, category: 'moderate' as const },
      { shipName: 'MV Atlantic Explorer', fi: 45, loss: 7.8, fuel: 280, co2: 0.72, category: 'moderate' as const },
      { shipName: 'Navio Brasília', fi: 55, loss: 9.2, fuel: 320, co2: 0.82, category: 'moderate' as const },
      { shipName: 'Navio Brasília', fi: 68, loss: 12.5, fuel: 430, co2: 1.11, category: 'critical' as const },
      { shipName: 'Oceano Pacífico', fi: 15, loss: 2.1, fuel: 75, co2: 0.19, category: 'clean' as const },
      { shipName: 'Navio Amazonas', fi: 72, loss: 13.8, fuel: 480, co2: 1.24, category: 'critical' as const },
      { shipName: 'MV Tropical Breeze', fi: 42, loss: 6.9, fuel: 240, co2: 0.62, category: 'moderate' as const },
    ];

    for (const data of foulingData) {
      const shipId = shipMap.get(data.shipName);
      if (shipId) {
        await db.insert(foulingHistory).values({
          shipId,
          foulingIndex: data.fi,
          efficiencyLoss: data.loss.toString(),
          extraFuelConsumption: data.fuel.toString(),
          extraCO2Emissions: data.co2.toString(),
          category: data.category,
        });
      }
    }
    console.log("[Database] Inserted fouling history");

    // Insert sensor data
    const sensorDataRecords = [
      { shipName: 'MV Atlantic Explorer', vibration: 3.2, vibStatus: 'warning' as const, torque: 8.5, mcpStatus: 'warning' as const, correlation: 'high' as const },
      { shipName: 'Navio Brasília', vibration: 4.1, vibStatus: 'critical' as const, torque: 12.3, mcpStatus: 'critical' as const, correlation: 'high' as const },
      { shipName: 'Oceano Pacífico', vibration: 1.8, vibStatus: 'ok' as const, torque: 2.1, mcpStatus: 'ok' as const, correlation: 'low' as const },
      { shipName: 'Navio Amazonas', vibration: 4.8, vibStatus: 'critical' as const, torque: 15.2, mcpStatus: 'critical' as const, correlation: 'high' as const },
      { shipName: 'MV Tropical Breeze', vibration: 2.9, vibStatus: 'warning' as const, torque: 6.8, mcpStatus: 'warning' as const, correlation: 'moderate' as const },
    ];

    for (const data of sensorDataRecords) {
      const shipId = shipMap.get(data.shipName);
      if (shipId) {
        await db.insert(sensorData).values({
          shipId,
          axisVibration: data.vibration.toString(),
          vibrationStatus: data.vibStatus,
          excessTorque: data.torque.toString(),
          mcpAnomalyStatus: data.mcpStatus,
          foulingCorrelation: data.correlation,
        });
      }
    }
    console.log("[Database] Inserted sensor data");

    // Insert recommendations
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
        priority: 'critical' as const,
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
        priority: 'critical' as const,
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
        priority: 'high' as const,
      },
    ];

    for (const rec of recommendations) {
      const shipId = shipMap.get(rec.shipName);
      if (shipId) {
        const recommendedDate = new Date(Date.now() + rec.daysFromNow * 24 * 60 * 60 * 1000);
        const justification = `Recomendação baseada em: (1) ${rec.trend}; (2) ${rec.oceanographic}; (3) ${rec.torque}. Benefício estimado: economia de ${rec.savings}L/dia e redução de ${rec.co2}t/ano.`;
        
        await db.insert(cleaningRecommendations).values({
          shipId,
          recommendedDate,
          foulingTrend: rec.trend,
          oceanographicConditions: rec.oceanographic,
          torqueAnalysis: rec.torque,
          estimatedFuelSavings: rec.savings.toString(),
          estimatedCO2Reduction: rec.co2.toString(),
          efficiencyRecoveryEstimate: rec.recovery.toString(),
          justification,
          priority: rec.priority,
        });
      }
    }
    console.log("[Database] Inserted cleaning recommendations");

    // Insert route history
    for (const pos of positions) {
      const shipId = shipMap.get(pos.name);
      if (shipId) {
        for (let i = 0; i < 10; i++) {
          const offset = i * 0.05;
          await db.insert(routeHistory).values({
            shipId,
            latitude: (pos.lat - offset).toString(),
            longitude: (pos.lon + offset).toString(),
            speed: (pos.speed - (i * 0.5)).toString(),
            timestamp: new Date(Date.now() - i * 6 * 60 * 60 * 1000),
          });
        }
      }
    }
    console.log("[Database] Inserted route history");

    console.log("[Database] ✅ Sample data initialization completed");
  } catch (error) {
    console.error("[Database] Error initializing sample data:", error);
  }
}
