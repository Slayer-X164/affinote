import { relations } from "drizzle-orm";
import { users } from "./users";
import { reviews } from "./reviews";
import { authIdentities } from "./auth-identities";
import { sessions } from "./sessions";
import { templateInstance } from "./template-instance";
import { adminActivity } from "./admin-activity";
import { giftDrafts } from "./gift-drafts";
import { paymentAttempts } from "./payment-attempts";
import { deliveryJobs } from "./delivery-jobs";

export const authIdentitiesRelations = relations(authIdentities, ({ one }) => ({
  user: one(users, {
    fields: [authIdentities.userId],
    references: [users.id],
  }),
}));

export const usersRelations = relations(users, ({ many }) => ({
  authIdentities: many(authIdentities),
  sessions: many(sessions),
  templateInstances: many(templateInstance),
  reviews: many(reviews),
  adminActivities: many(adminActivity),
  giftDrafts: many(giftDrafts),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  user: one(users, {
    fields: [reviews.userId],
    references: [users.id],
  }),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));

export const templateInstanceRelations = relations(
  templateInstance,
  ({ one, many }) => ({
    user: one(users, {
      fields: [templateInstance.userId],
      references: [users.id],
    }),
    paymentAttempts: many(paymentAttempts),
    deliveryJobs: many(deliveryJobs),
  }),
);

export const adminActivityRelations = relations(adminActivity, ({ one }) => ({
  user: one(users, {
    fields: [adminActivity.actor],
    references: [users.id],
  }),
}));

export const giftDraftsRelations = relations(giftDrafts, ({ one }) => ({
  user: one(users, {
    fields: [giftDrafts.userId],
    references: [users.id],
  }),
}));

export const paymentAttemptsRelations = relations(
  paymentAttempts,
  ({ one }) => ({
    templateInstance: one(templateInstance, {
      fields: [paymentAttempts.instanceId],
      references: [templateInstance.id],
    }),
  }),
);

export const deliveryJobsRelations = relations(deliveryJobs, ({ one }) => ({
  templateInstance: one(templateInstance, {
    fields: [deliveryJobs.instanceId],
    references: [templateInstance.id],
  }),
}));
