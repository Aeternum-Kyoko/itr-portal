/**
 * Demo Student Enrichment Seed
 * Populates the demo student account with completed practice attempts,
 * quiz history, badges, learning progress, case study attempts, and streaks
 * to showcase the full user experience.
 */

import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Running demo student enrichment seed...');

  const student = await prisma.user.findUnique({ where: { email: 'student@caos.edu' } });
  if (!student) {
    console.log('❌ Demo student not found. Run main seed first.');
    return;
  }
  const userId = student.id;

  // Update student profile to be more realistic
  await prisma.user.update({
    where: { id: userId },
    data: {
      xp: 3200,
      level: 5,
      streak: 12,
      lastActiveAt: new Date(),
    },
  });

  // ─── Mock Competitor Users (for leaderboard) ───────────────────────────
  const competitors = [
    { name: 'Arjun Sharma', email: 'arjun.demo@caos.edu', xp: 8500, level: 8, streak: 45 },
    { name: 'Priya Patel', email: 'priya.demo@caos.edu', xp: 7200, level: 7, streak: 30 },
    { name: 'Rohan Gupta', email: 'rohan.demo@caos.edu', xp: 5400, level: 6, streak: 18 },
    { name: 'Sneha Reddy', email: 'sneha.demo@caos.edu', xp: 4100, level: 6, streak: 7 },
    { name: 'Vikram Singh', email: 'vikram.demo@caos.edu', xp: 3800, level: 5, streak: 15 },
    { name: 'Ananya Iyer', email: 'ananya.demo@caos.edu', xp: 2900, level: 4, streak: 9 },
    { name: 'Karthik Nair', email: 'karthik.demo@caos.edu', xp: 2100, level: 4, streak: 3 },
    { name: 'Divya Joshi', email: 'divya.demo@caos.edu', xp: 1500, level: 3, streak: 6 },
    { name: 'Aditya Verma', email: 'aditya.demo@caos.edu', xp: 800, level: 2, streak: 2 },
    { name: 'Meera Krishnan', email: 'meera.demo@caos.edu', xp: 500, level: 2, streak: 1 },
  ];

  for (const c of competitors) {
    const existing = await prisma.user.findUnique({ where: { email: c.email } });
    if (existing) {
      await prisma.user.update({ where: { id: existing.id }, data: { xp: c.xp, level: c.level, streak: c.streak } });
      continue;
    }
    await prisma.user.create({
      data: {
        name: c.name,
        email: c.email,
        password: '$2b$10$dummyhashfordemousersonly1234567890123456',
        role: 'STUDENT',
        xp: c.xp,
        level: c.level,
        streak: c.streak,
        lastActiveAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
      },
    });
  }
  console.log(`✅ ${competitors.length} competitor users created for leaderboard`);

  // ─── Award Badges ──────────────────────────────────────────────────────
  const badgeNames = ['Tax Beginner', 'Tax Learner', 'Quiz Master', 'Week Warrior', 'Case Crusher', 'GST Beginner', 'Speed Filer'];
  for (const name of badgeNames) {
    const badge = await prisma.badge.findUnique({ where: { name } });
    if (badge) {
      await prisma.userBadge.upsert({
        where: { userId_badgeId: { userId, badgeId: badge.id } },
        update: {},
        create: {
          userId,
          badgeId: badge.id,
          earnedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
        },
      }).catch(() => {});
    }
  }
  console.log('✅ Badges awarded to demo student');

  // ─── Practice Attempts (ITR) ───────────────────────────────────────────
  const itrCases = await prisma.practiceCase.findMany({
    where: { category: 'ITR', isPublished: true },
    take: 6,
  });

  const itrScores = [85, 72, 90, 65, 78, 88];
  const itrTimes = [720, 950, 680, 1200, 880, 750];

  for (let i = 0; i < itrCases.length; i++) {
    const existing = await prisma.practiceAttempt.findFirst({
      where: { userId, caseId: itrCases[i].id, status: 'COMPLETED' },
    });
    if (existing) continue;

    await prisma.practiceAttempt.create({
      data: {
        userId,
        caseId: itrCases[i].id,
        status: 'COMPLETED',
        userAnswers: { regime: 'OLD', deductions: [] },
        scoring: {
          incomeClassification: { score: itrScores[i] * 0.9, max: 100 },
          deductionAccuracy: { score: itrScores[i] * 0.85, max: 100 },
          taxComputation: { score: itrScores[i] * 0.8, max: 100 },
          compliance: { score: itrScores[i] * 0.95, max: 100 },
          regimeOptimization: { score: itrScores[i] * 0.75, max: 100 },
        },
        totalScore: itrScores[i],
        timeTakenSeconds: itrTimes[i],
        selectedRegime: 'OLD',
        completedAt: new Date(Date.now() - (i + 1) * 3 * 24 * 60 * 60 * 1000),
      },
    });
  }
  console.log(`✅ ${itrCases.length} ITR practice attempts created`);

  // ─── GST Practice Attempts ─────────────────────────────────────────────
  const gstCases = await prisma.gstPracticeCase.findMany({
    where: { isPublished: true },
    take: 3,
  });

  const gstScores = [75, 82, 68];
  const gstTimes = [900, 750, 1100];

  for (let i = 0; i < gstCases.length; i++) {
    const existing = await prisma.gstAttempt.findFirst({
      where: { userId, caseId: gstCases[i].id, status: 'COMPLETED' },
    });
    if (existing) continue;

    await prisma.gstAttempt.create({
      data: {
        userId,
        caseId: gstCases[i].id,
        status: 'COMPLETED',
        returnType: gstCases[i].returnType,
        userAnswers: { supplies: [], itc: [] },
        scoring: {
          supplyClassification: { score: gstScores[i] * 0.9, max: 100 },
          taxCalculation: { score: gstScores[i] * 0.8, max: 100 },
          itcReconciliation: { score: gstScores[i] * 0.7, max: 100 },
        },
        totalScore: gstScores[i],
        timeTakenSeconds: gstTimes[i],
        completedAt: new Date(Date.now() - (i + 1) * 5 * 24 * 60 * 60 * 1000),
      },
    });
  }
  console.log(`✅ ${gstCases.length} GST practice attempts created`);

  // ─── Quiz Attempts ─────────────────────────────────────────────────────
  const quizQuestions = await prisma.quizQuestion.findMany({ take: 20 });
  let quizCorrect = 0;
  for (let i = 0; i < quizQuestions.length; i++) {
    const q = quizQuestions[i];
    const isCorrect = i % 3 !== 2; // ~67% correct rate
    if (isCorrect) quizCorrect++;

    const existing = await prisma.quizAttempt.findFirst({
      where: { userId, questionId: q.id },
    });
    if (existing) continue;

    await prisma.quizAttempt.create({
      data: {
        userId,
        questionId: q.id,
        selectedAnswer: isCorrect ? q.correctAnswer : (q.correctAnswer + 1) % 4,
        isCorrect,
        timeTakenSec: 15 + Math.floor(Math.random() * 30),
        createdAt: new Date(Date.now() - (i + 1) * 2 * 24 * 60 * 60 * 1000),
      },
    });
  }
  console.log(`✅ ${quizQuestions.length} quiz attempts created (${quizCorrect} correct)`);

  // ─── Learning Progress ─────────────────────────────────────────────────
  await prisma.userLearningProgress.upsert({
    where: { userId_module: { userId, module: 'ITR' } },
    update: {},
    create: {
      userId,
      module: 'ITR',
      totalAttempts: 6,
      completedCount: 6,
      avgScore: 79.7,
      lastAttemptAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.userLearningProgress.upsert({
    where: { userId_module: { userId, module: 'GST' } },
    update: {},
    create: {
      userId,
      module: 'GST',
      totalAttempts: 3,
      completedCount: 3,
      avgScore: 75.0,
      lastAttemptAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    },
  });
  console.log('✅ Learning progress records created');

  // ─── Case Study Attempts (CA Simulation) ───────────────────────────────
  // Seed case studies first if not present
  const caseCount = await prisma.caseStudy.count();
  if (caseCount === 0) {
    const { CASE_STUDIES } = await import('../src/modules/simulation/caseStudyData');
    for (const cs of CASE_STUDIES) {
      await prisma.caseStudy.create({
        data: {
          tier: cs.tier,
          title: cs.title,
          category: cs.category,
          narrative: cs.narrative,
          clientDetails: cs.clientDetails as any,
          financialData: cs.financialData as any,
          correctAnswers: cs.correctAnswers as any,
          assessmentRubric: cs.assessmentRubric as any,
          notices: (cs.notices || []) as any,
          estimatedTime: cs.estimatedTime,
          isPublished: true,
        },
      });
    }
    console.log(`✅ ${CASE_STUDIES.length} case studies seeded`);
  }

  const caseStudies = await prisma.caseStudy.findMany({
    where: { isPublished: true },
    orderBy: { tier: 'asc' },
    take: 5,
  });

  const csScores = [82, 75, 68, 0, 0]; // First 3 completed, last 2 in progress
  const csTimes = [1800, 2100, 2400, 0, 0];

  for (let i = 0; i < caseStudies.length; i++) {
    const cs = caseStudies[i];
    const existing = await prisma.caseStudyAttempt.findFirst({
      where: { userId, caseStudyId: cs.id },
    });
    if (existing) continue;

    const isCompleted = i < 3;
    const rubricScores: Record<string, { score: number; maxMarks: number }> = {};
    const rubric = cs.assessmentRubric as any;
    if (rubric?.steps) {
      for (const step of rubric.steps) {
        const ratio = isCompleted ? (0.6 + Math.random() * 0.35) : 0;
        rubricScores[step.name] = {
          score: Math.round(step.maxMarks * ratio),
          maxMarks: step.maxMarks,
        };
      }
    }

    await prisma.caseStudyAttempt.create({
      data: {
        userId,
        caseStudyId: cs.id,
        status: isCompleted ? 'SUBMITTED' : 'IN_PROGRESS',
        userAnswers: isCompleted ? { regime: 'NEW', incomeHeads: [] } : { step_1: { started: true } },
        stepProgress: isCompleted ? {} : { step_1: { started: true } },
        score: isCompleted ? csScores[i] : null,
        rubricScores: isCompleted ? rubricScores : undefined,
        mistakes: isCompleted ? [{ field: 'tax_computation', severity: 'MEDIUM', explanation: 'Minor error in cess calculation' }] : undefined,
        examinerComments: isCompleted ? 'Good attempt. Tax computation needs more attention.' : null,
        strengths: isCompleted ? ['Income classification', 'Deduction identification'] : [],
        improvements: isCompleted ? ['Tax computation accuracy', 'Regime comparison'] : [],
        timeTaken: csTimes[i],
        submittedAt: isCompleted ? new Date(Date.now() - (i + 1) * 4 * 24 * 60 * 60 * 1000) : null,
      },
    });
  }
  console.log(`✅ ${caseStudies.length} case study attempts created`);

  // ─── Past Daily Challenges (for history tab) ──────────────────────────
  const challengeTemplates = [
    { type: 'ITR_SPEED' as const, title: 'ITR Speed Round', description: 'File 3 simple ITR-1 cases in under 15 minutes.', xpReward: 150, difficulty: 'BEGINNER' as const },
    { type: 'GST_MARATHON' as const, title: 'GST Marathon', description: 'File GSTR-1 and GSTR-3B for a business.', xpReward: 200, difficulty: 'INTERMEDIATE' as const },
    { type: 'QUIZ_SPRINT' as const, title: 'Quiz Sprint', description: 'Answer 20 tax questions in 5 minutes.', xpReward: 120, difficulty: 'BEGINNER' as const },
    { type: 'DEDUCTION_DETECTIVE' as const, title: 'Deduction Detective', description: 'Classify 20 deductions correctly.', xpReward: 100, difficulty: 'INTERMEDIATE' as const },
    { type: 'NOTICE_NINJA' as const, title: 'Notice Ninja', description: 'Handle 3 tax notices correctly.', xpReward: 180, difficulty: 'ADVANCED' as const },
    { type: 'CASE_STUDY_MASTER' as const, title: 'Case Study Master', description: 'Complete a Tier 3+ case study with 80%+ score.', xpReward: 250, difficulty: 'ADVANCED' as const },
  ];

  const existingChallenges = await prisma.dailyChallenge.count();
  if (existingChallenges < 7) {
    for (let i = 0; i < 6; i++) {
      const tpl = challengeTemplates[i];
      const date = new Date();
      date.setDate(date.getDate() - (i + 1));
      date.setHours(0, 0, 0, 0);

      const exists = await prisma.dailyChallenge.findFirst({ where: { date } });
      if (exists) continue;

      await prisma.dailyChallenge.create({
        data: {
          date,
          type: tpl.type,
          title: tpl.title,
          description: tpl.description,
          xpReward: tpl.xpReward,
          difficulty: tpl.difficulty,
          caseIds: [],
          questionIds: [],
          participants: 3 + Math.floor(Math.random() * 10),
          avgScore: 60 + Math.floor(Math.random() * 30),
        },
      });
    }
    console.log('✅ Past daily challenges created');
  }

  // ─── Challenge Participation ───────────────────────────────────────────
  const allChallenges = await prisma.dailyChallenge.findMany({ orderBy: { date: 'desc' }, take: 5 });
  let challengeAttemptsCreated = 0;
  for (let i = 0; i < allChallenges.length; i++) {
    const existing = await prisma.challengeAttempt.findFirst({
      where: { userId, challengeId: allChallenges[i].id },
    });
    if (existing) continue;

    await prisma.challengeAttempt.create({
      data: {
        userId,
        challengeId: allChallenges[i].id,
        score: 65 + Math.floor(Math.random() * 30),
        timeTakenSec: 400 + Math.floor(Math.random() * 600),
      },
      });
      challengeAttemptsCreated++;
    }
  console.log(`✅ ${challengeAttemptsCreated} challenge attempts created`);

  // ─── Learning Path Progress ────────────────────────────────────────────
  const paths = await prisma.learningPath.findMany({ take: 2, include: { lessons: true } });
  for (let i = 0; i < paths.length; i++) {
    const path = paths[i];
    const existing = await prisma.userPathProgress.findFirst({
      where: { userId, pathId: path.id },
    });
    if (existing) continue;

    const completedLessons = path.lessons.slice(0, Math.floor(path.lessons.length * (i === 0 ? 0.7 : 0.3))).map(l => l.id);
    const progressPercent = Math.round((completedLessons.length / path.lessons.length) * 100);

    await prisma.userPathProgress.create({
      data: {
        userId,
        pathId: path.id,
        completedLessons,
        currentLessonId: path.lessons[completedLessons.length]?.id || null,
        progressPercent,
      },
    });
  }
  console.log(`✅ ${paths.length} learning path progress records created`);

  // ─── Certificate ───────────────────────────────────────────────────────
  const existingCert = await prisma.certificate.findFirst({ where: { userId } });
  if (!existingCert) {
    await prisma.certificate.create({
      data: {
        userId,
        type: 'MILESTONE',
        title: 'ITR Filing Fundamentals — Completed 5 Practice Cases',
        score: 79.7,
        certificateNumber: `CAOS-${userId.slice(0, 8).toUpperCase()}-001`,
      },
    });
    console.log('✅ Certificate issued');
  }

  // ─── Reports (for My Reports page) ─────────────────────────────────────
  const completedAttempts = await prisma.practiceAttempt.findMany({
    where: { userId, status: 'COMPLETED' },
    take: 3,
    orderBy: { completedAt: 'desc' },
  });

  let reportsCreated = 0;
  for (const attempt of completedAttempts) {
    const existingReport = await prisma.report.findFirst({ where: { attemptId: attempt.id } });
    if (existingReport) continue;

    const fileName = `report-${attempt.id}.pdf`;
    const filePath = `reports/${fileName}`;
    await prisma.report.create({
      data: {
        userId,
        attemptId: attempt.id,
        module: 'ITR',
        fileName,
        filePath,
      },
    });
    reportsCreated++;
  }
  if (reportsCreated > 0) console.log(`✅ ${reportsCreated} reports created`);

  // ─── Additional Quiz Attempts (for richer quiz history) ────────────────
  const allQuizQuestions = await prisma.quizQuestion.findMany();
  const existingQuizAttempts = await prisma.quizAttempt.count({ where: { userId } });
  if (existingQuizAttempts < allQuizQuestions.length) {
    const remainingQuestions = allQuizQuestions.slice(existingQuizAttempts);
    let extraCorrect = 0;
    for (let i = 0; i < remainingQuestions.length; i++) {
      const q = remainingQuestions[i];
      const isCorrect = i % 3 !== 2;
      if (isCorrect) extraCorrect++;

      await prisma.quizAttempt.create({
        data: {
          userId,
          questionId: q.id,
          selectedAnswer: isCorrect ? q.correctAnswer : (q.correctAnswer + 1) % 4,
          isCorrect,
          timeTakenSec: 10 + Math.floor(Math.random() * 25),
          createdAt: new Date(Date.now() - (existingQuizAttempts + i) * 2 * 24 * 60 * 60 * 1000),
        },
      });
    }
    console.log(`✅ ${remainingQuestions.length} additional quiz attempts created (${extraCorrect} correct)`);
  }

  // ─── GST Reports ────────────────────────────────────────────────────────
  const completedGstAttempts = await prisma.gstAttempt.findMany({
    where: { userId, status: 'COMPLETED' },
    take: 2,
    orderBy: { completedAt: 'desc' },
  });

  let gstReportsCreated = 0;
  for (const attempt of completedGstAttempts) {
    const existingReport = await prisma.report.findFirst({ where: { gstAttemptId: attempt.id } });
    if (existingReport) continue;

    const fileName = `gst-report-${attempt.id}.pdf`;
    const filePath = `reports/${fileName}`;
    await prisma.report.create({
      data: {
        userId,
        gstAttemptId: attempt.id,
        module: 'GST',
        fileName,
        filePath,
      },
    });
    gstReportsCreated++;
  }
  if (gstReportsCreated > 0) console.log(`✅ ${gstReportsCreated} GST reports created`);

  console.log('\n📋 Demo student enrichment complete!');
  console.log('📧 Login: student@caos.edu / Student@1234');
  console.log('📊 Profile: Level 5, 3200 XP, 12-day streak');
  console.log('📝 ITR Practice: 6 completed (avg 79.7%)');
  console.log('📝 GST Practice: 3 completed (avg 75%)');
  console.log(`❓ Quiz: ${allQuizQuestions.length} attempts (~67% accuracy)`);
  console.log('🎓 Case Studies: 3 completed, 2 in progress');
  console.log('🏅 Badges: 7 earned');
  console.log('🛣️ Learning Paths: 2 in progress');
  console.log('🏆 Certificate: 1 issued');
  console.log(`📄 Reports: ${reportsCreated + gstReportsCreated} generated`);
  console.log('🎯 Daily Challenges: 5+ attempts with history');
}

main()
  .catch((e) => { console.error('❌ Demo enrichment seed failed:', e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
