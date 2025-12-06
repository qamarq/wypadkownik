import { relations } from "drizzle-orm";
import type { InferSelectModel } from "drizzle-orm";
import {
  boolean,
  date,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
  role: text("role"),
  banned: boolean("banned").default(false),
  banReason: text("ban_reason"),
  banExpires: timestamp("ban_expires"),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    impersonatedBy: text("impersonated_by"),
  },
  (table) => [index("session_userId_idx").on(table.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("account_userId_idx").on(table.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
);

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}));

// ZUS Accident Report Table
export const zusAccidentReport = pgTable(
  "zus_accident_report",
  {
    // Primary key and metadata
    id: text("id").primaryKey(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
    status: text("status").notNull().default("draft"), // draft, submitted, reviewed, approved, rejected

    // Reportee (Victim) Personal Information
    reporteeFirstName: text("reportee_first_name").notNull(),
    reporteeLastName: text("reportee_last_name").notNull(),
    reporteeDateOfBirth: date("reportee_date_of_birth").notNull(),
    reporteePlaceOfBirth: text("reportee_place_of_birth").notNull(),
    reporteeIdDocumentType: text("reportee_id_document_type").notNull(), // passport, id_card, driver_license, etc.
    reporteeIdDocumentNumber: text("reportee_id_document_number").notNull(),
    reporteePhoneNumber: text("reportee_phone_number"),
    reporteeEmail: text("reportee_email"),

    // Reportee Address Information
    reporteeStreet: text("reportee_street").notNull(),
    reporteeCity: text("reportee_city").notNull(),
    reporteePostalCode: text("reportee_postal_code").notNull(),
    reporteeCountry: text("reportee_country").notNull(),
    reporteeApartmentNumber: text("reportee_apartment_number"),

    // Employment Information
    placeOfEmployment: text("place_of_employment").notNull(),
    employmentAddress: text("employment_address").notNull(),
    employmentCity: text("employment_city").notNull(),
    employmentPostalCode: text("employment_postal_code").notNull(),
    employmentCountry: text("employment_country").notNull(),
    employerName: text("employer_name").notNull(),
    employerNIP: text("employer_nip"), // Polish Tax ID
    jobPosition: text("job_position").notNull(),
    employmentStartDate: date("employment_start_date"),
    employmentType: text("employment_type"), // permanent, temporary, contract, etc.

    // Accident/Incident Information
    incidentDate: date("incident_date").notNull(),
    incidentTime: text("incident_time"), // HH:MM format
    incidentPlace: text("incident_place").notNull(),
    incidentCity: text("incident_city").notNull(),
    incidentPostalCode: text("incident_postal_code").notNull(),
    incidentCountry: text("incident_country").notNull(),

    // Detailed Descriptions
    situationDescription: text("situation_description").notNull(), // What was happening when accident occurred
    incidentDescription: text("incident_description").notNull(), // Detailed description of the accident itself
    causesDescription: text("causes_description").notNull(), // Root causes of the accident
    consequencesDescription: text("consequences_description"), // Injuries and damage

    // Witnesses Information
    witnessesCount: text("witnesses_count"),
    witnessesDetails: jsonb("witnesses_details"), // Array of witness objects with name, contact, statement

    // Medical/Injury Information
    injuriesDescription: text("injuries_description"),
    treatmentFacility: text("treatment_facility"), // Hospital/clinic name
    treatmentStartDate: date("treatment_start_date"),
    doctorName: text("doctor_name"),
    medicalCertificateNumber: text("medical_certificate_number"),

    // Chatbot Analysis and Suggestions
    chatbotAnalysis: text("chatbot_analysis"), // AI-generated analysis
    chatbotSuggestions: text("chatbot_suggestions"), // Recommendations for improvements

    // Reviewer Decision (for ZUS staff)
    reviewerNotes: text("reviewer_notes"),
    reviewerDecision: text("reviewer_decision"), // accepted, rejected, needs_clarification
    reviewedAt: timestamp("reviewed_at"),
    reviewerId: text("reviewer_id"),
    reviewerEmail: text("reviewer_email"),

    // Attachments metadata
    attachmentsCount: text("attachments_count").default("0"),
    attachmentsList: jsonb("attachments_list"), // Array of attachment objects with filename, type, url

    // Additional fields
    notes: text("notes"), // General notes
    referenceNumber: text("reference_number").unique(), // Generated reference number for the report
  },
  (table) => [
    index("zus_report_reportee_idx").on(table.reporteeIdDocumentNumber),
    index("zus_report_status_idx").on(table.status),
    index("zus_report_incident_date_idx").on(table.incidentDate),
    index("zus_report_created_at_idx").on(table.createdAt),
    index("zus_report_employer_idx").on(table.employerName),
  ],
);

export const zusAccidentReportRelations = relations(
  zusAccidentReport,
  ({ one }) => ({
    reviewer: one(user, {
      fields: [zusAccidentReport.reviewerId],
      references: [user.id],
    }),
  }),
);

export type ZusAccidentReport = InferSelectModel<typeof zusAccidentReport>;
