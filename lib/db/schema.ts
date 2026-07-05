import { pgTable, text, timestamp, boolean, integer, numeric, date } from 'drizzle-orm/pg-core'

// --- Better Auth required tables -------------------------------------------
// Column names are camelCase to match Better Auth's defaults. Do not rename.

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  image: text('image'),
  role: text('role').notNull().default('officer'),
  department: text('department'),
  badgeNumber: text('badge_number'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expiresAt').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
})

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt'),
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

// --- App tables ------------------------------------------------------------
// Add your app tables below. Always include a plain `userId` column so queries
// can be scoped per user — the security model depends on this column existing,
// not on a foreign key. Do NOT add a foreign key constraint
// (`.references(() => user.id, ...)`) unless the user explicitly asks for
// foreign keys or referential integrity; FK constraints make iterating on the
// schema harder.
//
// Example:
//
// import { serial } from "drizzle-orm/pg-core"
//
// export const todos = pgTable("todos", {
//   id: serial("id").primaryKey(),
//   userId: text("userId").notNull(),
//   title: text("title").notNull(),
//   completed: boolean("completed").notNull().default(false),
//   createdAt: timestamp("createdAt").notNull().defaultNow(),
// })
//
// If the user asks for foreign keys, add the reference back in:
//   userId: text("userId")
//     .notNull()
//     .references(() => user.id, { onDelete: "cascade" }),

export const vehicles = pgTable('vehicles', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  licensePlate: text('license_plate').notNull(),
  vin: text('vin'),
  make: text('make').notNull(),
  model: text('model').notNull(),
  year: integer('year'),
  color: text('color'),
  vehicleType: text('vehicle_type'),
  registrationStatus: text('registration_status'),
  lastInspectionDate: timestamp('last_inspection_date'),
  violationCount: integer('violation_count').default(0),
  totalStrikePoints: integer('total_strike_points').default(0),
  riskLevel: text('risk_level').default('low'),
  notes: text('notes'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const drivers = pgTable('drivers', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  licenseNumber: text('license_number').notNull().unique(),
  firstName: text('first_name').notNull(),
  lastName: text('last_name').notNull(),
  dateOfBirth: date('date_of_birth'),
  email: text('email'),
  phone: text('phone'),
  address: text('address'),
  licenseClass: text('license_class'),
  licenseExpiryDate: date('license_expiry_date'),
  violationCount: integer('violation_count').default(0),
  totalStrikePoints: integer('total_strike_points').default(0),
  riskLevel: text('risk_level').default('low'),
  status: text('status').default('active'),
  notes: text('notes'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const violationCategories = pgTable('violation_categories', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  code: text('code').notNull().unique(),
  name: text('name').notNull(),
  description: text('description'),
  baseFineAmount: integer('base_fine_amount'),
  strikePoints: integer('strike_points').default(0),
  severity: text('severity').default('medium'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const violations = pgTable('violations', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  driverId: text('driver_id').notNull(),
  vehicleId: text('vehicle_id').notNull(),
  categoryId: text('category_id').notNull(),
  violationDate: timestamp('violation_date').notNull(),
  location: text('location'),
  latitude: numeric('latitude'),
  longitude: numeric('longitude'),
  description: text('description'),
  fineAmount: integer('fine_amount'),
  strikePoints: integer('strike_points').default(0),
  severity: text('severity').default('medium'),
  status: text('status').default('pending'),
  officerNotes: text('officer_notes'),
  qrCode: text('qr_code'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const evidence = pgTable('evidence', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  violationId: text('violation_id').notNull(),
  fileUrl: text('file_url').notNull(),
  fileType: text('file_type'),
  fileSize: integer('file_size'),
  description: text('description'),
  capturedAt: timestamp('captured_at'),
  gpsLatitude: numeric('gps_latitude'),
  gpsLongitude: numeric('gps_longitude'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const aiAssessments = pgTable('ai_assessments', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  violationId: text('violation_id').notNull(),
  severityScore: numeric('severity_score'),
  riskAssessment: text('risk_assessment'),
  recommendedAction: text('recommended_action'),
  aiConfidence: numeric('ai_confidence'),
  analysisDetails: text('analysis_details'),
  modelUsed: text('model_used'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const auditLogs = pgTable('audit_logs', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  action: text('action').notNull(),
  entityType: text('entity_type').notNull(),
  entityId: text('entity_id'),
  changes: text('changes'),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})
