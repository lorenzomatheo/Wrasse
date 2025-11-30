import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "operation", "maintenance", "management"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Ships table - stores vessel information
 */
export const ships = mysqlTable("ships", {
  id: int("id").autoincrement().primaryKey(),
  mmsi: varchar("mmsi", { length: 20 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  country: varchar("country", { length: 100 }).notNull(),
  state: varchar("state", { length: 100 }),
  city: varchar("city", { length: 100 }),
  shipType: varchar("shipType", { length: 100 }),
  length: int("length"), // meters
  beam: int("beam"), // meters
  draft: int("draft"), // meters
  deadweight: int("deadweight"), // tons
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Ship = typeof ships.$inferSelect;
export type InsertShip = typeof ships.$inferInsert;

/**
 * Current positions and routes - stores real-time AIS data
 */
export const shipPositions = mysqlTable("ship_positions", {
  id: int("id").autoincrement().primaryKey(),
  shipId: int("shipId").notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 6 }).notNull(),
  longitude: decimal("longitude", { precision: 10, scale: 6 }).notNull(),
  speed: decimal("speed", { precision: 5, scale: 2 }), // knots
  heading: int("heading"), // degrees 0-359
  course: int("course"), // degrees 0-359
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export type ShipPosition = typeof shipPositions.$inferSelect;
export type InsertShipPosition = typeof shipPositions.$inferInsert;

/**
 * Fouling Index history - tracks biofouling progression
 */
export const foulingHistory = mysqlTable("fouling_history", {
  id: int("id").autoincrement().primaryKey(),
  shipId: int("shipId").notNull(),
  foulingIndex: int("foulingIndex").notNull(), // 0-100
  efficiencyLoss: decimal("efficiencyLoss", { precision: 5, scale: 2 }).notNull(), // percentage
  extraFuelConsumption: decimal("extraFuelConsumption", { precision: 10, scale: 2 }).notNull(), // L/day
  extraCO2Emissions: decimal("extraCO2Emissions", { precision: 10, scale: 4 }).notNull(), // t/day
  category: mysqlEnum("category", ["clean", "moderate", "critical"]).notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export type FoulingRecord = typeof foulingHistory.$inferSelect;
export type InsertFoulingRecord = typeof foulingHistory.$inferInsert;

/**
 * Cleaning records - tracks hull cleaning history
 */
export const cleaningRecords = mysqlTable("cleaning_records", {
  id: int("id").autoincrement().primaryKey(),
  shipId: int("shipId").notNull(),
  foulingIndexBefore: int("foulingIndexBefore").notNull(),
  foulingIndexAfter: int("foulingIndexAfter").notNull(),
  efficiencyRecovery: decimal("efficiencyRecovery", { precision: 5, scale: 2 }).notNull(), // percentage
  fuelSavings: decimal("fuelSavings", { precision: 10, scale: 2 }).notNull(), // L/day
  co2Reduction: decimal("co2Reduction", { precision: 10, scale: 4 }).notNull(), // t/day
  cleaningDate: timestamp("cleaningDate").notNull(),
  location: varchar("location", { length: 255 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type CleaningRecord = typeof cleaningRecords.$inferSelect;
export type InsertCleaningRecord = typeof cleaningRecords.$inferInsert;

/**
 * Sensor data - simulates non-intrusive digital sensors
 */
export const sensorData = mysqlTable("sensor_data", {
  id: int("id").autoincrement().primaryKey(),
  shipId: int("shipId").notNull(),
  axisVibration: decimal("axisVibration", { precision: 5, scale: 2 }), // mm/s
  vibrationStatus: mysqlEnum("vibrationStatus", ["ok", "warning", "critical"]).notNull(),
  excessTorque: decimal("excessTorque", { precision: 5, scale: 2 }), // percentage
  mcpAnomalyStatus: mysqlEnum("mcpAnomalyStatus", ["ok", "warning", "critical"]).notNull(),
  foulingCorrelation: mysqlEnum("foulingCorrelation", ["low", "moderate", "high"]).notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export type SensorData = typeof sensorData.$inferSelect;
export type InsertSensorData = typeof sensorData.$inferInsert;

/**
 * Cleaning recommendations - AI-generated recommendations
 */
export const cleaningRecommendations = mysqlTable("cleaning_recommendations", {
  id: int("id").autoincrement().primaryKey(),
  shipId: int("shipId").notNull(),
  recommendedDate: timestamp("recommendedDate").notNull(),
  foulingTrend: text("foulingTrend"), // description of FI trend
  oceanographicConditions: text("oceanographicConditions"), // favorable conditions
  torqueAnalysis: text("torqueAnalysis"), // MCP torque analysis
  estimatedFuelSavings: decimal("estimatedFuelSavings", { precision: 10, scale: 2 }), // L/day
  estimatedCO2Reduction: decimal("estimatedCO2Reduction", { precision: 10, scale: 4 }), // t/year
  efficiencyRecoveryEstimate: decimal("efficiencyRecoveryEstimate", { precision: 5, scale: 2 }), // percentage
  justification: text("justification"), // full AI-generated justification
  priority: mysqlEnum("priority", ["low", "medium", "high", "critical"]).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  expiresAt: timestamp("expiresAt"),
});

export type CleaningRecommendation = typeof cleaningRecommendations.$inferSelect;
export type InsertCleaningRecommendation = typeof cleaningRecommendations.$inferInsert;

/**
 * Route history - tracks ship routes over time
 */
export const routeHistory = mysqlTable("route_history", {
  id: int("id").autoincrement().primaryKey(),
  shipId: int("shipId").notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 6 }).notNull(),
  longitude: decimal("longitude", { precision: 10, scale: 6 }).notNull(),
  speed: decimal("speed", { precision: 5, scale: 2 }),
  timestamp: timestamp("timestamp").notNull(),
});

export type RouteHistory = typeof routeHistory.$inferSelect;
export type InsertRouteHistory = typeof routeHistory.$inferInsert;

/**
 * Operational events - tracks significant operational events
 */
export const operationalEvents = mysqlTable("operational_events", {
  id: int("id").autoincrement().primaryKey(),
  shipId: int("shipId").notNull(),
  eventType: mysqlEnum("eventType", ["anchoring", "low_speed", "maintenance", "cleaning", "port_call", "other"]).notNull(),
  description: text("description"),
  duration: int("duration"), // hours
  timestamp: timestamp("timestamp").notNull(),
});

export type OperationalEvent = typeof operationalEvents.$inferSelect;
export type InsertOperationalEvent = typeof operationalEvents.$inferInsert;
