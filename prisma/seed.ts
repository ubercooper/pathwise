/**
 * Pathwise MVP — Seed script
 * Requirements: 12.4 (task 12.4)
 *
 * Creates one test AssessmentSession with 10 AssessmentResponse records.
 * Run with: npx prisma db seed
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  const testSessionId = 'test-session-00000000-0000-0000-0000-000000000001';

  // Delete existing test session if present (idempotent seeding)
  await prisma.assessmentResponse.deleteMany({
    where: { sessionId: testSessionId },
  });
  await prisma.assessmentSession.deleteMany({
    where: { sessionId: testSessionId },
  });

  // Create test session assigned to "starting-out" persona
  const session = await prisma.assessmentSession.create({
    data: {
      sessionId: testSessionId,
      assignedPersonaId: 'starting-out',
      personalisedSummary:
        "You're at the exciting start of your career journey, eager to learn and build foundational skills. Your focus on growth and openness to guidance will serve you well as you navigate your first professional experiences.",
    },
  });

  console.log(`✓ Created test session: ${session.sessionId}`);

  // Create 10 test responses using valid question/option pairs from questions.json
  // Opener block: q002, q013, q023 (first 3)
  // Remaining 7 chosen from active questions
  const responses = [
    { questionId: 'q002', optionId: 'a' }, // Entry-level role (strong starting-out signal)
    { questionId: 'q013', optionId: 'a' }, // 0-3 years experience
    { questionId: 'q023', optionId: 'a' }, // No businesses led yet
    { questionId: 'q001', optionId: 'a' }, // Research and ask mentors
    { questionId: 'q003', optionId: 'a' }, // Seek guidance from supervisors
    { questionId: 'q005', optionId: 'a' }, // Prefer clear direction
    { questionId: 'q009', optionId: 'a' }, // Learn via courses and mentors
    { questionId: 'q010', optionId: 'a' }, // Energized by mastering skills
    { questionId: 'q018', optionId: 'a' }, // Mentorship critical
    { questionId: 'q022', optionId: 'a' }, // Anxiety: making mistakes
  ];

  for (const { questionId, optionId } of responses) {
    await prisma.assessmentResponse.create({
      data: {
        sessionId: testSessionId,
        questionId,
        optionId,
      },
    });
  }

  console.log(`✓ Created ${responses.length} test responses`);
  console.log(`\n🎉 Seed complete!`);
  console.log(`   View test results at: /results/${testSessionId}`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ Seed failed:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
