import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import {
  getAllShips,
  getShipById,
  searchShips,
  getCurrentPositions,
  getShipPosition,
  getLatestFoulingRecord,
  getFoulingHistory,
  getCleaningHistory,
  getLatestSensorData,
  getLatestRecommendation,
  getActiveRecommendations,
  getRouteHistory,
  getOperationalEvents,
  initializeSampleData,
} from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // ============ INITIALIZATION ============
  init: router({
    seedData: publicProcedure.mutation(async () => {
      await initializeSampleData();
      return { success: true };
    }),
  }),

  // ============ SHIPS ============
  ships: router({
    list: publicProcedure.query(async () => {
      return await getAllShips();
    }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await getShipById(input.id);
      }),

    search: publicProcedure
      .input(z.object({ query: z.string() }))
      .query(async ({ input }) => {
        return await searchShips(input.query);
      }),
  }),

  // ============ POSITIONS & MAP ============
  positions: router({
    current: publicProcedure.query(async () => {
      return await getCurrentPositions();
    }),

    getShipPosition: publicProcedure
      .input(z.object({ shipId: z.number() }))
      .query(async ({ input }) => {
        return await getShipPosition(input.shipId);
      }),
  }),

  // ============ FOULING DATA ============
  fouling: router({
    latest: publicProcedure
      .input(z.object({ shipId: z.number() }))
      .query(async ({ input }) => {
        return await getLatestFoulingRecord(input.shipId);
      }),

    history: publicProcedure
      .input(z.object({ shipId: z.number(), days: z.number().optional() }))
      .query(async ({ input }) => {
        return await getFoulingHistory(input.shipId, input.days);
      }),
  }),

  // ============ CLEANING DATA ============
  cleaning: router({
    history: publicProcedure
      .input(z.object({ shipId: z.number() }))
      .query(async ({ input }) => {
        return await getCleaningHistory(input.shipId);
      }),
  }),

  // ============ SENSOR DATA ============
  sensors: router({
    latest: publicProcedure
      .input(z.object({ shipId: z.number() }))
      .query(async ({ input }) => {
        return await getLatestSensorData(input.shipId);
      }),
  }),

  // ============ RECOMMENDATIONS ============
  recommendations: router({
    latest: publicProcedure
      .input(z.object({ shipId: z.number() }))
      .query(async ({ input }) => {
        return await getLatestRecommendation(input.shipId);
      }),

    active: publicProcedure.query(async () => {
      return await getActiveRecommendations();
    }),
  }),

  // ============ ROUTES ============
  routes: router({
    history: publicProcedure
      .input(z.object({ shipId: z.number(), hours: z.number().optional() }))
      .query(async ({ input }) => {
        return await getRouteHistory(input.shipId, input.hours);
      }),
  }),

  // ============ OPERATIONAL EVENTS ============
  events: router({
    history: publicProcedure
      .input(z.object({ shipId: z.number(), days: z.number().optional() }))
      .query(async ({ input }) => {
        return await getOperationalEvents(input.shipId, input.days);
      }),
  }),

  // ============ DASHBOARD ============
  dashboard: router({
    summary: publicProcedure.query(async () => {
      const ships = await getAllShips();
      const positions = await getCurrentPositions();
      const recommendations = await getActiveRecommendations();

      // Calculate summary statistics
      let criticalCount = 0;
      let moderateCount = 0;
      let cleanCount = 0;

      for (const pos of positions) {
        const fouling = await getLatestFoulingRecord(pos.shipId);
        if (fouling) {
          if (fouling.category === 'critical') criticalCount++;
          else if (fouling.category === 'moderate') moderateCount++;
          else cleanCount++;
        }
      }

      return {
        totalShips: ships.length,
        shipsTracked: positions.length,
        criticalFouling: criticalCount,
        moderateFouling: moderateCount,
        cleanHulls: cleanCount,
        activeRecommendations: recommendations.length,
      };
    }),
  }),
});

export type AppRouter = typeof appRouter;
