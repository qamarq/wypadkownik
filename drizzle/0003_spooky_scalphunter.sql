ALTER TABLE "zus_accident_report" ALTER COLUMN "reportee_first_name" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "zus_accident_report" ALTER COLUMN "reportee_last_name" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "zus_accident_report" ALTER COLUMN "reportee_date_of_birth" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "zus_accident_report" ALTER COLUMN "reportee_place_of_birth" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "zus_accident_report" ALTER COLUMN "reportee_id_document_type" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "zus_accident_report" ALTER COLUMN "reportee_id_document_number" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "zus_accident_report" ALTER COLUMN "reportee_street" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "zus_accident_report" ALTER COLUMN "reportee_city" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "zus_accident_report" ALTER COLUMN "reportee_postal_code" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "zus_accident_report" ALTER COLUMN "reportee_country" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "zus_accident_report" ALTER COLUMN "place_of_employment" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "zus_accident_report" ALTER COLUMN "employment_address" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "zus_accident_report" ALTER COLUMN "employment_city" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "zus_accident_report" ALTER COLUMN "employment_postal_code" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "zus_accident_report" ALTER COLUMN "employment_country" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "zus_accident_report" ALTER COLUMN "employer_name" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "zus_accident_report" ALTER COLUMN "job_position" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "zus_accident_report" ALTER COLUMN "incident_date" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "zus_accident_report" ALTER COLUMN "incident_place" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "zus_accident_report" ALTER COLUMN "incident_city" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "zus_accident_report" ALTER COLUMN "incident_postal_code" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "zus_accident_report" ALTER COLUMN "incident_country" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "zus_accident_report" ALTER COLUMN "situation_description" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "zus_accident_report" ALTER COLUMN "incident_description" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "zus_accident_report" ALTER COLUMN "causes_description" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "zus_accident_report" ADD COLUMN "witness_presence" boolean;--> statement-breakpoint
ALTER TABLE "zus_accident_report" ADD COLUMN "ppe_used" text;