import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1782955991832 implements MigrationInterface {
    name = 'InitialSchema1782955991832'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "payments" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "amount" numeric(10,2) NOT NULL, "payment_method" character varying NOT NULL, "paid_at" TIMESTAMP NOT NULL, "membership_id" uuid, "parking_session_id" uuid, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "REL_a3a19c5ae34d259228bbf77497" UNIQUE ("membership_id"), CONSTRAINT "REL_174d355edd9161d0e428f8fae2" UNIQUE ("parking_session_id"), CONSTRAINT "CHK_PAYMENT_TARGET" CHECK ((membership_id IS NOT NULL) != (parking_session_id IS NOT NULL)), CONSTRAINT "PK_197ab7af18c93fbb0c9b28b4a59" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."parking_sessions_status_enum" AS ENUM('open', 'closed')`);
        await queryRunner.query(`CREATE TABLE "parking_sessions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "plate" character varying NOT NULL, "parking_lot_id" uuid NOT NULL, "entry_at" TIMESTAMP NOT NULL, "exit_at" TIMESTAMP, "status" "public"."parking_sessions_status_enum" NOT NULL, "amount_charged" numeric(10,2), "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_3e965188d8b19a33232c3972b22" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_UNIQUE_OPEN_SESSION" ON "parking_sessions"  ("plate") WHERE status = 'open'`);
        await queryRunner.query(`CREATE TABLE "parking_lots" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "city" character varying NOT NULL, "address" character varying NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_27af37fbf2f9f525c1db6c20a48" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."memberships_status_enum" AS ENUM('active', 'expired', 'cancelled')`);
        await queryRunner.query(`CREATE TABLE "memberships" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "client_id" uuid NOT NULL, "parking_lot_id" uuid NOT NULL, "start_date" date NOT NULL, "end_date" date NOT NULL, "amount" numeric(10,2) NOT NULL, "status" "public"."memberships_status_enum" NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_25d28bd932097a9e90495ede7b4" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "membership_vehicles" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "membership_id" uuid NOT NULL, "vehicle_id" uuid NOT NULL, "added_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_MEMBERSHIP_VEHICLE" UNIQUE ("membership_id", "vehicle_id"), CONSTRAINT "PK_538aad08db721e17c3ee4aaae55" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "vehicles" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "plate" character varying NOT NULL, "client_id" uuid, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_ec7181ebdab798d97070122a5bf" UNIQUE ("plate"), CONSTRAINT "PK_18d8646b59304dce4af3a9e35b6" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "clients" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "document_id" character varying NOT NULL, "name" character varying NOT NULL, "email" character varying NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_6af6d88d20b5f2a5704fe5edc45" UNIQUE ("document_id"), CONSTRAINT "PK_f1ab7cf3a5714dbc6bb4e1c28a4" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "payments" ADD CONSTRAINT "FK_a3a19c5ae34d259228bbf774977" FOREIGN KEY ("membership_id") REFERENCES "memberships"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "payments" ADD CONSTRAINT "FK_174d355edd9161d0e428f8fae25" FOREIGN KEY ("parking_session_id") REFERENCES "parking_sessions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "parking_sessions" ADD CONSTRAINT "FK_261eab8e127579ec82ab6efb6ac" FOREIGN KEY ("parking_lot_id") REFERENCES "parking_lots"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "memberships" ADD CONSTRAINT "FK_e46119bc0fa8cf0e8987312a9cd" FOREIGN KEY ("client_id") REFERENCES "clients"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "memberships" ADD CONSTRAINT "FK_80b958f71019ccda195ea688d3d" FOREIGN KEY ("parking_lot_id") REFERENCES "parking_lots"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "membership_vehicles" ADD CONSTRAINT "FK_e2574194a607b5f47e2b93c043b" FOREIGN KEY ("membership_id") REFERENCES "memberships"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "membership_vehicles" ADD CONSTRAINT "FK_1d19092d2e7074d00ccaa8a96c6" FOREIGN KEY ("vehicle_id") REFERENCES "vehicles"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "vehicles" ADD CONSTRAINT "FK_4253172b7fcc8d1d90a6774502e" FOREIGN KEY ("client_id") REFERENCES "clients"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "vehicles" DROP CONSTRAINT "FK_4253172b7fcc8d1d90a6774502e"`);
        await queryRunner.query(`ALTER TABLE "membership_vehicles" DROP CONSTRAINT "FK_1d19092d2e7074d00ccaa8a96c6"`);
        await queryRunner.query(`ALTER TABLE "membership_vehicles" DROP CONSTRAINT "FK_e2574194a607b5f47e2b93c043b"`);
        await queryRunner.query(`ALTER TABLE "memberships" DROP CONSTRAINT "FK_80b958f71019ccda195ea688d3d"`);
        await queryRunner.query(`ALTER TABLE "memberships" DROP CONSTRAINT "FK_e46119bc0fa8cf0e8987312a9cd"`);
        await queryRunner.query(`ALTER TABLE "parking_sessions" DROP CONSTRAINT "FK_261eab8e127579ec82ab6efb6ac"`);
        await queryRunner.query(`ALTER TABLE "payments" DROP CONSTRAINT "FK_174d355edd9161d0e428f8fae25"`);
        await queryRunner.query(`ALTER TABLE "payments" DROP CONSTRAINT "FK_a3a19c5ae34d259228bbf774977"`);
        await queryRunner.query(`DROP TABLE "clients"`);
        await queryRunner.query(`DROP TABLE "vehicles"`);
        await queryRunner.query(`DROP TABLE "membership_vehicles"`);
        await queryRunner.query(`DROP TABLE "memberships"`);
        await queryRunner.query(`DROP TYPE "public"."memberships_status_enum"`);
        await queryRunner.query(`DROP TABLE "parking_lots"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_UNIQUE_OPEN_SESSION"`);
        await queryRunner.query(`DROP TABLE "parking_sessions"`);
        await queryRunner.query(`DROP TYPE "public"."parking_sessions_status_enum"`);
        await queryRunner.query(`DROP TABLE "payments"`);
    }

}
