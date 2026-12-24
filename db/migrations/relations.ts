import { relations } from "drizzle-orm/relations";
import { users, templateInstance, sessions, authIdentities, adminActivity, giftDrafts, paymentAttempts, deliveryJobs } from "./schema";

export const templateInstanceRelations = relations(templateInstance, ({one, many}) => ({
	user: one(users, {
		fields: [templateInstance.userId],
		references: [users.id]
	}),
	paymentAttempts: many(paymentAttempts),
	deliveryJobs: many(deliveryJobs),
}));

export const usersRelations = relations(users, ({many}) => ({
	templateInstances: many(templateInstance),
	sessions: many(sessions),
	authIdentities: many(authIdentities),
	adminActivities: many(adminActivity),
	giftDrafts: many(giftDrafts),
}));

export const sessionsRelations = relations(sessions, ({one}) => ({
	user: one(users, {
		fields: [sessions.userId],
		references: [users.id]
	}),
}));

export const authIdentitiesRelations = relations(authIdentities, ({one}) => ({
	user: one(users, {
		fields: [authIdentities.userId],
		references: [users.id]
	}),
}));

export const adminActivityRelations = relations(adminActivity, ({one}) => ({
	user: one(users, {
		fields: [adminActivity.actor],
		references: [users.id]
	}),
}));

export const giftDraftsRelations = relations(giftDrafts, ({one}) => ({
	user: one(users, {
		fields: [giftDrafts.userId],
		references: [users.id]
	}),
}));

export const paymentAttemptsRelations = relations(paymentAttempts, ({one}) => ({
	templateInstance: one(templateInstance, {
		fields: [paymentAttempts.instanceId],
		references: [templateInstance.id]
	}),
}));

export const deliveryJobsRelations = relations(deliveryJobs, ({one}) => ({
	templateInstance: one(templateInstance, {
		fields: [deliveryJobs.instanceId],
		references: [templateInstance.id]
	}),
}));