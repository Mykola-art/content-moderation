-- CreateTable
CREATE TABLE "public"."ModerationResult" (
    "id" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "flagged" BOOLEAN NOT NULL,
    "categories" JSONB NOT NULL,
    "scores" JSONB NOT NULL,
    "severity" TEXT NOT NULL,
    "reviewStatus" TEXT NOT NULL DEFAULT 'pending',
    "analyzedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedAt" TIMESTAMP(3),

    CONSTRAINT "ModerationResult_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ModerationResult_severity_reviewStatus_idx" ON "public"."ModerationResult"("severity", "reviewStatus");

-- CreateIndex
CREATE INDEX "ModerationResult_analyzedAt_idx" ON "public"."ModerationResult"("analyzedAt");
