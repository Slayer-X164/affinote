import { relations } from "drizzle-orm";
import { users } from "./users";
import { authIdentities } from "./auth-identities";
import { sessions } from "./sessions";
import { templateInstance } from "./template-instance";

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
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));

export const templateInstanceRelations = relations(
  templateInstance,
  ({ one }) => ({
    user: one(users, {
      fields: [templateInstance.userId],
      references: [users.id],
    }),
  }),
);
