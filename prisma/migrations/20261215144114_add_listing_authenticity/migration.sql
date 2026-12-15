-- CreateEnum
CREATE TYPE "Authenticity" AS ENUM ('ORIGINAL', 'REPLICA');

-- AlterTable
ALTER TABLE "Listing" ADD COLUMN     "authenticity" "Authenticity" NOT NULL DEFAULT 'ORIGINAL';
