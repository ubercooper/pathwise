-- CreateTable
CREATE TABLE "AssessmentSession" (
    "sessionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "assignedPersonaId" TEXT NOT NULL,
    "personalisedSummary" TEXT NOT NULL,

    CONSTRAINT "AssessmentSession_pkey" PRIMARY KEY ("sessionId")
);

-- CreateTable
CREATE TABLE "AssessmentResponse" (
    "id" SERIAL NOT NULL,
    "sessionId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "optionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AssessmentResponse_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "AssessmentResponse" ADD CONSTRAINT "AssessmentResponse_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "AssessmentSession"("sessionId") ON DELETE RESTRICT ON UPDATE CASCADE;
