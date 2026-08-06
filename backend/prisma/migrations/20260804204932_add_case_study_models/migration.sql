-- CreateTable
CREATE TABLE "case_studies" (
    "id" TEXT NOT NULL,
    "tier" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "narrative" TEXT NOT NULL,
    "clientDetails" JSONB NOT NULL,
    "financialData" JSONB NOT NULL,
    "correctAnswers" JSONB NOT NULL,
    "assessmentRubric" JSONB NOT NULL,
    "notices" JSONB NOT NULL,
    "estimatedTime" INTEGER NOT NULL DEFAULT 30,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "case_studies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "case_study_attempts" (
    "id" TEXT NOT NULL,
    "caseStudyId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'IN_PROGRESS',
    "userAnswers" JSONB,
    "stepProgress" JSONB,
    "score" DOUBLE PRECISION,
    "rubricScores" JSONB,
    "mistakes" JSONB,
    "examinerComments" TEXT,
    "strengths" TEXT[],
    "improvements" TEXT[],
    "timeTaken" INTEGER NOT NULL DEFAULT 0,
    "submittedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "case_study_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "case_studies_tier_isPublished_idx" ON "case_studies"("tier", "isPublished");

-- CreateIndex
CREATE INDEX "case_study_attempts_userId_status_idx" ON "case_study_attempts"("userId", "status");

-- CreateIndex
CREATE INDEX "case_study_attempts_caseStudyId_idx" ON "case_study_attempts"("caseStudyId");

-- AddForeignKey
ALTER TABLE "case_study_attempts" ADD CONSTRAINT "case_study_attempts_caseStudyId_fkey" FOREIGN KEY ("caseStudyId") REFERENCES "case_studies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "case_study_attempts" ADD CONSTRAINT "case_study_attempts_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
