import { pgTable, uniqueIndex, index, foreignKey, pgPolicy, uuid, text, jsonb, boolean, timestamp, varchar, unique, check, integer, primaryKey, date, pgEnum } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const userRoleEnum = pgEnum("user_role_enum", ['CUSTOMER', 'ADMIN'])


export const templateInstance = pgTable("template_instance", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	templateId: text("template_id").notNull(),
	data: jsonb(),
	paid: boolean().default(false).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	visitorId: text("visitor_id"),
	paymentId: text("payment_id"),
	razorpayOrderId: text("razorpay_order_id"),
	email: text(),
	userId: uuid("user_id"),
	legacyGuest: boolean("legacy_guest").default(false).notNull(),
	linkedAt: timestamp("linked_at", { withTimezone: true, mode: 'string' }),
	linkReason: text("link_reason"),
	checkoutKey: uuid("checkout_key"),
}, (table) => [
	uniqueIndex("instance_checkout_key").using("btree", table.userId.asc().nullsLast().op("uuid_ops"), table.checkoutKey.asc().nullsLast().op("uuid_ops")),
	index("instance_history").using("btree", table.userId.asc().nullsLast().op("uuid_ops"), table.createdAt.desc().nullsLast().op("timestamp_ops"), table.id.desc().nullsFirst().op("timestamp_ops")),
	uniqueIndex("instance_order").using("btree", table.razorpayOrderId.asc().nullsLast().op("text_ops")).where(sql`(NULLIF(btrim(razorpay_order_id), ''::text) IS NOT NULL)`),
	uniqueIndex("instance_payment").using("btree", table.paymentId.asc().nullsLast().op("text_ops")).where(sql`(NULLIF(btrim(payment_id), ''::text) IS NOT NULL)`),
	index("template_instance_created_at_idx").using("btree", table.createdAt.asc().nullsLast().op("timestamp_ops")),
	index("template_instance_paid_idx").using("btree", table.paid.asc().nullsLast().op("bool_ops")),
	index("template_instance_template_id_idx").using("btree", table.templateId.asc().nullsLast().op("text_ops")),
	index("template_instance_unowned_email_idx").using("btree", sql`lower(btrim(email))`).where(sql`((user_id IS NULL) AND paid)`),
	index("template_instance_user_id_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "template_instance_user_id_users_id_fkey"
		}).onDelete("restrict"),
	pgPolicy("Anyone can read templates", { as: "permissive", for: "select", to: ["anon"], using: sql`(paid IS TRUE)` }),
]);

export const sessions = pgTable("sessions", {
	id: varchar({ length: 64 }).primaryKey().notNull(),
	userId: uuid("user_id").notNull(),
	expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("sessions_expires_at_idx").using("btree", table.expiresAt.asc().nullsLast().op("timestamptz_ops")),
	index("sessions_user_id_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "sessions_user_id_users_id_fkey"
		}),
]);

export const authIdentities = pgTable("auth_identities", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	userId: uuid("user_id").notNull(),
	provider: varchar({ length: 50 }).notNull(),
	providerUserId: varchar("provider_user_id", { length: 255 }).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	lastLoginAt: timestamp("last_login_at", { withTimezone: true, mode: 'string' }),
	recoveryEmail: varchar("recovery_email", { length: 255 }),
}, (table) => [
	uniqueIndex("auth_identities_provider_user_id_unique_idx").using("btree", table.provider.asc().nullsLast().op("text_ops"), table.providerUserId.asc().nullsLast().op("text_ops")),
	index("auth_identities_user_id_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "auth_identities_user_id_users_id_fkey"
		}).onDelete("cascade"),
]);

export const users = pgTable("users", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	name: varchar({ length: 255 }),
	email: varchar({ length: 255 }).notNull(),
	avatar: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	deletedAt: timestamp("deleted_at", { withTimezone: true, mode: 'string' }),
	role: userRoleEnum().default('CUSTOMER').notNull(),
}, (table) => [
	unique("users_email_key").on(table.email),
]);

export const storeConfig = pgTable("store_config", {
	key: text().primaryKey().notNull(),
	value: jsonb().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
});

export const adminActivity = pgTable("admin_activity", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	actor: uuid().notNull(),
	action: text().notNull(),
	reference: text().notNull(),
	revision: jsonb(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.actor],
			foreignColumns: [users.id],
			name: "admin_activity_actor_fkey"
		}),
]);

export const giftDrafts = pgTable("gift_drafts", {
	id: uuid().primaryKey().notNull(),
	userId: uuid("user_id").notNull(),
	templateId: text("template_id").notNull(),
	data: jsonb().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("gift_draft_owner").using("btree", table.userId.asc().nullsLast().op("timestamptz_ops"), table.updatedAt.desc().nullsFirst().op("timestamptz_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "gift_drafts_user_id_fkey"
		}),
]);

export const paymentAttempts = pgTable("payment_attempts", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	instanceId: uuid("instance_id").notNull(),
	orderId: text("order_id"),
	amount: integer(),
	currency: text().default('INR').notNull(),
	state: text().notNull(),
	legacy: boolean().default(false).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	checkAfter: timestamp("check_after", { withTimezone: true, mode: 'string' }).default(sql`(now() + '00:02:00'::interval)`).notNull(),
}, (table) => [
	uniqueIndex("active_attempt").using("btree", table.instanceId.asc().nullsLast().op("uuid_ops")).where(sql`(state = ANY (ARRAY['creating'::text, 'pending'::text, 'captured'::text, 'review'::text]))`),
	index("due_attempt").using("btree", table.checkAfter.asc().nullsLast().op("timestamptz_ops")).where(sql`(state = ANY (ARRAY['creating'::text, 'pending'::text]))`),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [templateInstance.id],
			name: "payment_attempts_instance_id_fkey"
		}),
	unique("payment_attempts_order_id_key").on(table.orderId),
	check("payment_attempts_amount_check", sql`amount > 0`),
	check("payment_attempts_check", sql`legacy OR (amount IS NOT NULL)`),
	check("payment_attempts_currency_check", sql`currency = 'INR'::text`),
	check("payment_attempts_state_check", sql`state = ANY (ARRAY['creating'::text, 'pending'::text, 'captured'::text, 'failed'::text, 'review'::text])`),
]);

export const captureEvents = pgTable("capture_events", {
	eventId: text("event_id").primaryKey().notNull(),
	orderId: text("order_id").notNull(),
	paymentId: text("payment_id").notNull(),
	result: text().notNull(),
	receivedAt: timestamp("received_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
});

export const deliveryJobs = pgTable("delivery_jobs", {
	instanceId: uuid("instance_id").primaryKey().notNull(),
	attempts: integer().default(0).notNull(),
	nextTry: timestamp("next_try", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	deliveredAt: timestamp("delivered_at", { withTimezone: true, mode: 'string' }),
	lastError: text("last_error"),
}, (table) => [
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [templateInstance.id],
			name: "delivery_jobs_instance_id_fkey"
		}),
]);

export const storeVisits = pgTable("store_visits", {
	day: date().default(sql`((now() AT TIME ZONE 'Asia/Kolkata'`).notNull(),
	visit: uuid().notNull(),
	template: text().notNull(),
	source: text().notNull(),
}, (table) => [
	primaryKey({ columns: [table.day, table.visit, table.template], name: "store_visits_pkey"}),
]);
