-- AlterEnum
ALTER TYPE "DemandeStatut" ADD VALUE 'annulee';

-- AlterTable
ALTER TABLE "Demande" ADD COLUMN "motifAnnulation" TEXT;
