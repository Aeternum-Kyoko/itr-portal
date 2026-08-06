/*
  Warnings:

  - You are about to drop the `client_documents` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `client_profiles` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `notices` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `simulation_periods` table. If the table is not empty, all the data it contains will be lost.

*/
-- AlterEnum
ALTER TYPE "ChallengeType" ADD VALUE 'CASE_STUDY_MASTER';

-- DropForeignKey
ALTER TABLE "client_documents" DROP CONSTRAINT "client_documents_clientId_fkey";

-- DropForeignKey
ALTER TABLE "client_profiles" DROP CONSTRAINT "client_profiles_simulationId_fkey";

-- DropForeignKey
ALTER TABLE "client_profiles" DROP CONSTRAINT "client_profiles_userId_fkey";

-- DropForeignKey
ALTER TABLE "notices" DROP CONSTRAINT "notices_clientId_fkey";

-- DropForeignKey
ALTER TABLE "simulation_periods" DROP CONSTRAINT "simulation_periods_userId_fkey";

-- DropTable
DROP TABLE "client_documents";

-- DropTable
DROP TABLE "client_profiles";

-- DropTable
DROP TABLE "notices";

-- DropTable
DROP TABLE "simulation_periods";

-- DropEnum
DROP TYPE "NoticeStatus";

-- DropEnum
DROP TYPE "NoticeType";

-- DropEnum
DROP TYPE "SimulationStatus";
