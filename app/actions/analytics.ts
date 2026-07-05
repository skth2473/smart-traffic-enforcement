'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { violations, drivers, vehicles, violationCategories } from '@/lib/db/schema'
import { eq, desc, gte, sql } from 'drizzle-orm'
import { headers } from 'next/headers'

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

export async function getDashboardStats() {
  const userId = await getUserId()

  // Total violations this month
  const startOfMonth = new Date()
  startOfMonth.setDate(1)

  const monthlyViolations = await db
    .select({ count: sql<number>`count(*)` })
    .from(violations)
    .where(eq(violations.userId, userId) && gte(violations.violationDate, startOfMonth))

  // Total drivers
  const totalDrivers = await db
    .select({ count: sql<number>`count(*)` })
    .from(drivers)
    .where(eq(drivers.userId, userId))

  // Total vehicles
  const totalVehicles = await db
    .select({ count: sql<number>`count(*)` })
    .from(vehicles)
    .where(eq(vehicles.userId, userId))

  // High risk drivers
  const highRiskDrivers = await db
    .select({ count: sql<number>`count(*)` })
    .from(drivers)
    .where(eq(drivers.userId, userId) && eq(drivers.riskLevel, 'high'))

  return {
    monthlyViolations: monthlyViolations[0]?.count || 0,
    totalDrivers: totalDrivers[0]?.count || 0,
    totalVehicles: totalVehicles[0]?.count || 0,
    highRiskDrivers: highRiskDrivers[0]?.count || 0,
  }
}

export async function getViolationTrendData(days: number = 30) {
  const userId = await getUserId()
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - days)

  const data = await db
    .select({
      date: sql<string>`DATE(violations.violation_date)`,
      count: sql<number>`count(*)`,
    })
    .from(violations)
    .where(eq(violations.userId, userId) && gte(violations.violationDate, startDate))
    .groupBy(sql`DATE(violations.violation_date)`)
    .orderBy(sql`DATE(violations.violation_date)`)

  return data
}

export async function getViolationByCategoryData() {
  const userId = await getUserId()

  const data = await db
    .select({
      category: violationCategories.name,
      count: sql<number>`count(violations.id)`,
    })
    .from(violations)
    .innerJoin(violationCategories, eq(violations.categoryId, violationCategories.id))
    .where(eq(violations.userId, userId))
    .groupBy(violationCategories.name)
    .orderBy(desc(sql`count(violations.id)`))

  return data
}

export async function getRiskDistributionData() {
  const userId = await getUserId()

  const driverRisks = await db
    .select({
      level: drivers.riskLevel,
      count: sql<number>`count(*)`,
    })
    .from(drivers)
    .where(eq(drivers.userId, userId))
    .groupBy(drivers.riskLevel)

  const vehicleRisks = await db
    .select({
      level: vehicles.riskLevel,
      count: sql<number>`count(*)`,
    })
    .from(vehicles)
    .where(eq(vehicles.userId, userId))
    .groupBy(vehicles.riskLevel)

  return {
    drivers: driverRisks,
    vehicles: vehicleRisks,
  }
}

export async function getTopViolationTypes() {
  const userId = await getUserId()

  return await db
    .select({
      category: violationCategories.name,
      code: violationCategories.code,
      count: sql<number>`count(violations.id)`,
      totalFines: sql<number>`sum(violations.fine_amount)`,
      avgStrikePoints: sql<number>`avg(violations.strike_points)`,
    })
    .from(violations)
    .innerJoin(violationCategories, eq(violations.categoryId, violationCategories.id))
    .where(eq(violations.userId, userId))
    .groupBy(violationCategories.id, violationCategories.name, violationCategories.code)
    .orderBy(desc(sql`count(violations.id)`))
    .limit(10)
}

export async function getHighRiskEntities() {
  const userId = await getUserId()

  const riskDrivers = await db
    .select({
      id: drivers.id,
      name: sql<string>`drivers.first_name || ' ' || drivers.last_name`,
      type: sql<string>`'driver'`,
      violationCount: drivers.violationCount,
      strikePoints: drivers.totalStrikePoints,
      riskLevel: drivers.riskLevel,
    })
    .from(drivers)
    .where(eq(drivers.userId, userId) && eq(drivers.riskLevel, 'high'))
    .orderBy(desc(drivers.totalStrikePoints))
    .limit(10)

  const riskVehicles = await db
    .select({
      id: vehicles.id,
      name: sql<string>`vehicles.make || ' ' || vehicles.model || ' (' || vehicles.license_plate || ')'`,
      type: sql<string>`'vehicle'`,
      violationCount: vehicles.violationCount,
      strikePoints: vehicles.totalStrikePoints,
      riskLevel: vehicles.riskLevel,
    })
    .from(vehicles)
    .where(eq(vehicles.userId, userId) && eq(vehicles.riskLevel, 'high'))
    .orderBy(desc(vehicles.totalStrikePoints))
    .limit(10)

  return { drivers: riskDrivers, vehicles: riskVehicles }
}

export async function getComplianceMetrics() {
  const userId = await getUserId()

  // Average violations per driver
  const avgViolationsPerDriver = await db
    .select({
      avg: sql<number>`avg(drivers.violation_count)`,
    })
    .from(drivers)
    .where(eq(drivers.userId, userId))

  // Average strike points per driver
  const avgStrikePointsPerDriver = await db
    .select({
      avg: sql<number>`avg(drivers.total_strike_points)`,
    })
    .from(drivers)
    .where(eq(drivers.userId, userId))

  // Violation status breakdown
  const statusBreakdown = await db
    .select({
      status: violations.status,
      count: sql<number>`count(*)`,
    })
    .from(violations)
    .where(eq(violations.userId, userId))
    .groupBy(violations.status)

  return {
    avgViolationsPerDriver: avgViolationsPerDriver[0]?.avg || 0,
    avgStrikePointsPerDriver: avgStrikePointsPerDriver[0]?.avg || 0,
    statusBreakdown,
  }
}

export async function getSeverityDistribution() {
  const userId = await getUserId()

  return await db
    .select({
      severity: violations.severity,
      count: sql<number>`count(*)`,
      totalFines: sql<number>`sum(violations.fine_amount)`,
    })
    .from(violations)
    .where(eq(violations.userId, userId))
    .groupBy(violations.severity)
    .orderBy(sql`count(*) DESC`)
}
