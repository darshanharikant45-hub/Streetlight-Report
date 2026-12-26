ALTER TYPE "Role" ADD VALUE 'TECHNICIAN';
ALTER TABLE "FaultReport" ADD COLUMN "technicianId" TEXT;
ALTER TABLE "FaultReport" ADD CONSTRAINT "FaultReport_technicianId_fkey" FOREIGN KEY ("technicianId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
CREATE INDEX "FaultReport_technicianId_status_idx" ON "FaultReport"("technicianId", "status");
