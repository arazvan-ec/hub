import {
  pgTable,
  uuid,
  text,
  timestamp,
  jsonb,
  pgEnum,
} from "drizzle-orm/pg-core";

export const applicationStatusEnum = pgEnum("application_status", [
  "declared",
  "validated",
  "built",
  "piloted",
  "live",
]);

export const applications = pgTable("applications", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  status: applicationStatusEnum("status").notNull().default("declared"),
  ownerName: text("owner_name"),
  ownerEmail: text("owner_email"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const coverages = pgTable("coverages", {
  id: uuid("id").primaryKey().defaultRandom(),
  applicationId: uuid("application_id")
    .notNull()
    .references(() => applications.id),
  slug: text("slug").notNull(),
  name: text("name").notNull(),
  context: jsonb("context").notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const operations = pgTable("operations", {
  id: uuid("id").primaryKey().defaultRandom(),
  applicationId: uuid("application_id")
    .notNull()
    .references(() => applications.id),
  coverageId: uuid("coverage_id").references(() => coverages.id),
  trigger: text("trigger").notNull(),
  mode: text("mode").notNull(),
  railId: text("rail_id"),
  requesterId: uuid("requester_id"),
  payload: jsonb("payload").notNull().default({}),
  trace: jsonb("trace").notNull().default({}),
  warnings: jsonb("warnings").notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const operationEvents = pgTable("operation_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  eventType: text("event_type").notNull(),
  source: text("source").notNull(),
  payload: jsonb("payload").notNull().default({}),
  receivedAt: timestamp("received_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  processedAt: timestamp("processed_at", { withTimezone: true }),
});
