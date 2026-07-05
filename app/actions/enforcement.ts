'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import {
  vehicles,
  drivers,
  violations,
  violationCategories,
  evidence,
  auditLogs,
} from '@/lib/db/schema'
import { and, eq, desc, like, or } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { randomUUID } from 'crypto'

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

async function logAuditAction(
  userId: string,
  action: string,
  entityType: string,
  entityId: string | null,
  changes: string | null
) {
  const headersList = await headers()
  const ipAddress = headersList.get('x-forwarded-for') || 'unknown'
  const userAgent = headersList.get('user-agent') || 'unknown'

  await db.insert(auditLogs).values({
    id: randomUUID(),
    userId,
    action,
    entityType,
    entityId,
    changes,
    ipAddress,
    userAgent,
  })
}

// Vehicle Actions
export async function createVehicle(data: {
  licensePlate: string
  vin?: string
  make: string
  model: string
  year?: number
  color?: string
  vehicleType?: string
  notes?: string
}) {
  const userId = await getUserId()

  const vehicleId = randomUUID()
  await db.insert(vehicles).values({
    id: vehicleId,
    userId,
    licensePlate: data.licensePlate,
    vin: data.vin,
    make: data.make,
    model: data.model,
    year: data.year,
    color: data.color,
    vehicleType: data.vehicleType,
    notes: data.notes,
  })

  await logAuditAction(userId, 'CREATE', 'vehicle', vehicleId, JSON.stringify(data))
  revalidatePath('/vehicles')
  return { id: vehicleId, ...data }
}

export async function getVehicles() {
  const userId = await getUserId()
  return db
    .select()
    .from(vehicles)
    .where(eq(vehicles.userId, userId))
    .orderBy(desc(vehicles.createdAt))
}

export async function searchVehicles(query: string) {
  const userId = await getUserId()
  return db
    .select()
    .from(vehicles)
    .where(
      and(
        eq(vehicles.userId, userId),
        or(
          like(vehicles.licensePlate, `%${query}%`),
          like(vehicles.make, `%${query}%`),
          like(vehicles.model, `%${query}%`)
        )
      )
    )
    .orderBy(desc(vehicles.createdAt))
}

export async function getVehicleById(vehicleId: string) {
  const userId = await getUserId()
  const result = await db
    .select()
    .from(vehicles)
    .where(and(eq(vehicles.id, vehicleId), eq(vehicles.userId, userId)))
  return result[0] || null
}

export async function updateVehicle(
  vehicleId: string,
  data: Partial<typeof vehicles.$inferInsert>
) {
  const userId = await getUserId()
  await db
    .update(vehicles)
    .set(data)
    .where(and(eq(vehicles.id, vehicleId), eq(vehicles.userId, userId)))

  await logAuditAction(userId, 'UPDATE', 'vehicle', vehicleId, JSON.stringify(data))
  revalidatePath('/vehicles')
}

// Driver Actions
export async function createDriver(data: {
  licenseNumber: string
  firstName: string
  lastName: string
  dateOfBirth?: string
  email?: string
  phone?: string
  address?: string
  licenseClass?: string
  licenseExpiryDate?: string
  notes?: string
}) {
  const userId = await getUserId()

  const driverId = randomUUID()
  await db.insert(drivers).values({
    id: driverId,
    userId,
    licenseNumber: data.licenseNumber,
    firstName: data.firstName,
    lastName: data.lastName,
    dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth).toISOString().split('T')[0] : null,
    email: data.email,
    phone: data.phone,
    address: data.address,
    licenseClass: data.licenseClass,
    licenseExpiryDate: data.licenseExpiryDate ? new Date(data.licenseExpiryDate).toISOString().split('T')[0] : null,
    notes: data.notes,
  })

  await logAuditAction(userId, 'CREATE', 'driver', driverId, JSON.stringify(data))
  revalidatePath('/drivers')
  return { id: driverId, ...data }
}

export async function getDrivers() {
  const userId = await getUserId()
  return db
    .select()
    .from(drivers)
    .where(eq(drivers.userId, userId))
    .orderBy(desc(drivers.createdAt))
}

export async function searchDrivers(query: string) {
  const userId = await getUserId()
  return db
    .select()
    .from(drivers)
    .where(
      and(
        eq(drivers.userId, userId),
        or(
          like(drivers.licenseNumber, `%${query}%`),
          like(drivers.firstName, `%${query}%`),
          like(drivers.lastName, `%${query}%`),
          like(drivers.email, `%${query}%`)
        )
      )
    )
    .orderBy(desc(drivers.createdAt))
}

export async function getDriverById(driverId: string) {
  const userId = await getUserId()
  const result = await db
    .select()
    .from(drivers)
    .where(and(eq(drivers.id, driverId), eq(drivers.userId, userId)))
  return result[0] || null
}

// Violation Category Actions
export async function createViolationCategory(data: {
  code: string
  name: string
  description?: string
  baseFineAmount?: number
  strikePoints?: number
  severity?: string
}) {
  const userId = await getUserId()

  const categoryId = randomUUID()
  await db.insert(violationCategories).values({
    id: categoryId,
    userId,
    code: data.code,
    name: data.name,
    description: data.description,
    baseFineAmount: data.baseFineAmount,
    strikePoints: data.strikePoints,
    severity: data.severity || 'medium',
  })

  await logAuditAction(userId, 'CREATE', 'violation_category', categoryId, JSON.stringify(data))
  revalidatePath('/violations')
  return { id: categoryId, ...data }
}

export async function getViolationCategories() {
  const userId = await getUserId()
  return db
    .select()
    .from(violationCategories)
    .where(and(eq(violationCategories.userId, userId), eq(violationCategories.isActive, true)))
    .orderBy(desc(violationCategories.createdAt))
}

// Violation Actions
export async function createViolation(data: {
  driverId: string
  vehicleId: string
  categoryId: string
  violationDate: string
  location?: string
  latitude?: number
  longitude?: number
  description?: string
  fineAmount?: number
  strikePoints?: number
  severity?: string
  officerNotes?: string
}) {
  const userId = await getUserId()

  // Verify driver and vehicle belong to user
  const driver = await getDriverById(data.driverId)
  const vehicle = await getVehicleById(data.vehicleId)

  if (!driver || !vehicle) {
    throw new Error('Invalid driver or vehicle')
  }

  const violationId = randomUUID()
  const violationDate = new Date(data.violationDate)

  // Generate QR code (simplified - in production use a QR library)
  const qrCode = `TRF-${Date.now()}-${Math.random().toString(36).substring(7).toUpperCase()}`

  await db.insert(violations).values({
    id: violationId,
    userId,
    driverId: data.driverId,
    vehicleId: data.vehicleId,
    categoryId: data.categoryId,
    violationDate,
    location: data.location,
    latitude: data.latitude,
    longitude: data.longitude,
    description: data.description,
    fineAmount: data.fineAmount,
    strikePoints: data.strikePoints,
    severity: data.severity || 'medium',
    qrCode,
    officerNotes: data.officerNotes,
  })

  // Update driver strike points and violation count
  const currentDriver = await getDriverById(data.driverId)
  if (currentDriver) {
    const newStrikePoints = (currentDriver.totalStrikePoints || 0) + (data.strikePoints || 0)
    const newViolationCount = (currentDriver.violationCount || 0) + 1
    const newRiskLevel = newStrikePoints > 20 ? 'high' : newStrikePoints > 10 ? 'medium' : 'low'

    await updateDriver(data.driverId, {
      totalStrikePoints: newStrikePoints,
      violationCount: newViolationCount,
      riskLevel: newRiskLevel,
    })
  }

  // Update vehicle strike points and violation count
  if (vehicle) {
    const newStrikePoints = (vehicle.totalStrikePoints || 0) + (data.strikePoints || 0)
    const newViolationCount = (vehicle.violationCount || 0) + 1
    const newRiskLevel = newStrikePoints > 20 ? 'high' : newStrikePoints > 10 ? 'medium' : 'low'

    await updateVehicle(data.vehicleId, {
      totalStrikePoints: newStrikePoints,
      violationCount: newViolationCount,
      riskLevel: newRiskLevel,
    })
  }

  await logAuditAction(userId, 'CREATE', 'violation', violationId, JSON.stringify(data))
  revalidatePath('/violations')
  return { id: violationId, qrCode, ...data }
}

export async function getViolations() {
  const userId = await getUserId()
  return db
    .select()
    .from(violations)
    .where(eq(violations.userId, userId))
    .orderBy(desc(violations.violationDate))
}

export async function getViolationById(violationId: string) {
  const userId = await getUserId()
  const result = await db
    .select()
    .from(violations)
    .where(and(eq(violations.id, violationId), eq(violations.userId, userId)))
  return result[0] || null
}

export async function updateViolationStatus(violationId: string, status: string) {
  const userId = await getUserId()
  await db
    .update(violations)
    .set({ status })
    .where(and(eq(violations.id, violationId), eq(violations.userId, userId)))

  await logAuditAction(userId, 'UPDATE', 'violation', violationId, JSON.stringify({ status }))
  revalidatePath('/violations')
}

// Evidence Actions
export async function addEvidence(data: {
  violationId: string
  fileUrl: string
  fileType?: string
  fileSize?: number
  description?: string
  capturedAt?: string
  gpsLatitude?: number
  gpsLongitude?: number
}) {
  const userId = await getUserId()

  const evidenceId = randomUUID()
  await db.insert(evidence).values({
    id: evidenceId,
    userId,
    violationId: data.violationId,
    fileUrl: data.fileUrl,
    fileType: data.fileType,
    fileSize: data.fileSize,
    description: data.description,
    capturedAt: data.capturedAt ? new Date(data.capturedAt) : null,
    gpsLatitude: data.gpsLatitude,
    gpsLongitude: data.gpsLongitude,
  })

  await logAuditAction(userId, 'CREATE', 'evidence', evidenceId, JSON.stringify(data))
  revalidatePath(`/violations/${data.violationId}`)
  return { id: evidenceId, ...data }
}

export async function getEvidenceByViolation(violationId: string) {
  const userId = await getUserId()
  return db
    .select()
    .from(evidence)
    .where(and(eq(evidence.userId, userId), eq(evidence.violationId, violationId)))
    .orderBy(desc(evidence.createdAt))
}

// Protected update and delete helpers
async function updateDriver(driverId: string, data: Partial<typeof drivers.$inferInsert>) {
  const userId = await getUserId()
  await db
    .update(drivers)
    .set(data)
    .where(and(eq(drivers.id, driverId), eq(drivers.userId, userId)))
}
