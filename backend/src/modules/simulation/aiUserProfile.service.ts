/**
 * AI User Profile Service
 * Aggregates user performance across case studies, practice attempts, quizzes,
 * and GST attempts to build a comprehensive understanding of the user.
 * Generates personalized insights, weak areas, learning style, and recommendations.
 */

import { prisma } from '../../config/database';
import { logger } from '../../utils/logger.utils';

export interface AIUserProfile {
  userId: string;
  overallProfile: {
    totalCaseStudies: number;
    completedCaseStudies: number;
    inProgressCaseStudies: number;
    averageScore: number;
    bestScore: number;
    averageTimeMinutes: number;
    currentStreak: number;
    xp: number;
    level: number;
  };
  skillBreakdown: Array<{
    skill: string;
    level: number;
    trend: 'improving' | 'declining' | 'stable';
    attempts: number;
  }>;
  tierProgress: Array<{
    tier: number;
    label: string;
    totalCases: number;
    completedCases: number;
    averageScore: number;
  }>;
  learningStyle: {
    preferredContentType: 'practice-cases' | 'quizzes' | 'balanced' | 'reading';
    paceStyle: 'fast' | 'moderate' | 'thorough';
    difficultyPreference: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
    engagementLevel: 'high' | 'medium' | 'low';
  };
  weakAreas: Array<{
    area: string;
    currentLevel: number;
    recommendedAction: string;
    relatedCases: string[];
  }>;
  strengths: string[];
  personalizedRecommendations: Array<{
    type: 'CASE_STUDY' | 'PRACTICE_CASE' | 'QUIZ' | 'ARTICLE';
    title: string;
    reason: string;
    priority: 'high' | 'medium' | 'low';
  }>;
  behavioralInsights: {
    timeManagementScore: number;
    accuracyScore: number;
    consistencyScore: number;
    improvementTrend: number;
    riskOfChurn: boolean;
    riskFactors: string[];
  };
  aiSummary: string;
}

const SKILL_AREAS = [
  'income_classification',
  'deduction_accuracy',
  'tax_computation',
  'compliance',
  'regime_optimization',
  'gst_supplies',
  'gst_itc',
  'notice_handling',
] as const;

const TIER_LABELS: Record<number, string> = {
  1: 'Beginner',
  2: 'Easy',
  3: 'Medium',
  4: 'Hard',
  5: 'Expert',
};

export class AIUserProfileService {
  /**
   * Build a comprehensive AI profile for a user
   */
  async buildProfile(userId: string): Promise<AIUserProfile> {
    logger.info(`Building AI profile for user: ${userId}`);

    const [
      user,
      caseStudyAttempts,
      practiceAttempts,
      gstAttempts,
      quizAttempts,
    ] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId } }),
      prisma.caseStudyAttempt.findMany({
        where: { userId },
        include: { caseStudy: true },
        orderBy: { createdAt: 'asc' },
      }),
      prisma.practiceAttempt.findMany({
        where: { userId },
        include: { practiceCase: true },
        orderBy: { createdAt: 'asc' },
      }),
      prisma.gstAttempt.findMany({
        where: { userId },
        include: { gstPracticeCase: true },
        orderBy: { createdAt: 'asc' },
      }),
      prisma.quizAttempt.findMany({
        where: { userId },
        orderBy: { createdAt: 'asc' },
      }),
    ]);

    if (!user) throw new Error('User not found');

    // ─── Overall Profile ───────────────────────────────────────────────
    const completedCS = caseStudyAttempts.filter(a => a.status === 'SUBMITTED');
    const inProgressCS = caseStudyAttempts.filter(a => a.status === 'IN_PROGRESS');
    const csScores = completedCS.map(a => a.score || 0);
    const practiceScores = practiceAttempts
      .filter(a => a.status === 'COMPLETED')
      .map(a => a.totalScore || 0);
    const gstScores = gstAttempts
      .filter(a => a.status === 'COMPLETED')
      .map(a => a.totalScore || 0);
    const allScores = [...csScores, ...practiceScores, ...gstScores];

    const avgScore = allScores.length > 0
      ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length)
      : 0;
    const bestScore = allScores.length > 0 ? Math.max(...allScores) : 0;

    const allTimes = [
      ...completedCS.map(a => a.timeTaken || 0),
      ...practiceAttempts.filter(a => a.status === 'COMPLETED').map(a => a.timeTakenSeconds || 0),
      ...gstAttempts.filter(a => a.status === 'COMPLETED').map(a => a.timeTakenSeconds || 0),
    ].filter(t => t > 0);
    const avgTimeMinutes = allTimes.length > 0
      ? Math.round(allTimes.reduce((a, b) => a + b, 0) / allTimes.length / 60)
      : 0;

    // ─── Skill Breakdown ───────────────────────────────────────────────
    const skillBreakdown = this.computeSkillBreakdown(
      caseStudyAttempts,
      practiceAttempts,
      gstAttempts,
      quizAttempts,
    );

    // ─── Tier Progress ─────────────────────────────────────────────────
    const tierProgress = this.computeTierProgress(caseStudyAttempts);

    // ─── Learning Style ────────────────────────────────────────────────
    const learningStyle = this.computeLearningStyle(
      caseStudyAttempts,
      practiceAttempts,
      quizAttempts,
      allTimes,
    );

    // ─── Weak Areas ────────────────────────────────────────────────────
    const weakAreas = this.identifyWeakAreas(skillBreakdown, caseStudyAttempts);

    // ─── Strengths ─────────────────────────────────────────────────────
    const strengths = this.identifyStrengths(skillBreakdown);

    // ─── Personalized Recommendations ──────────────────────────────────
    const personalizedRecommendations = await this.generateRecommendations(
      userId,
      skillBreakdown,
      tierProgress,
      learningStyle,
      caseStudyAttempts,
    );

    // ─── Behavioral Insights ───────────────────────────────────────────
    const behavioralInsights = this.computeBehavioralInsights(
      allScores,
      allTimes,
      caseStudyAttempts,
      practiceAttempts,
      user,
    );

    // ─── AI Summary ────────────────────────────────────────────────────
    const aiSummary = this.generateAISummary(
      user.name || 'User',
      avgScore,
      completedCS.length,
      skillBreakdown,
      learningStyle,
      behavioralInsights,
    );

    return {
      userId,
      overallProfile: {
        totalCaseStudies: caseStudyAttempts.length,
        completedCaseStudies: completedCS.length,
        inProgressCaseStudies: inProgressCS.length,
        averageScore: avgScore,
        bestScore,
        averageTimeMinutes: avgTimeMinutes,
        currentStreak: user.streak || 0,
        xp: user.xp || 0,
        level: user.level || 1,
      },
      skillBreakdown,
      tierProgress,
      learningStyle,
      weakAreas,
      strengths,
      personalizedRecommendations,
      behavioralInsights,
      aiSummary,
    };
  }

  /**
   * Compute skill breakdown from all attempt types
   */
  private computeSkillBreakdown(
    caseStudyAttempts: any[],
    practiceAttempts: any[],
    gstAttempts: any[],
    quizAttempts: any[],
  ): AIUserProfile['skillBreakdown'] {
    const skills: Record<string, { total: number; count: number; scores: number[] }> = {};

    for (const area of SKILL_AREAS) {
      skills[area] = { total: 0, count: 0, scores: [] };
    }

    // From case study rubric scores
    for (const attempt of caseStudyAttempts) {
      if (attempt.status !== 'SUBMITTED' || !attempt.rubricScores) continue;
      const rubric = attempt.rubricScores as Record<string, { score: number; maxMarks: number }>;
      for (const [stepName, stepScore] of Object.entries(rubric)) {
        const normalized = stepScore.maxMarks > 0 ? (stepScore.score / stepScore.maxMarks) * 100 : 0;
        const skillKey = this.mapStepToSkill(stepName);
        if (skills[skillKey]) {
          skills[skillKey].total += normalized;
          skills[skillKey].count += 1;
          skills[skillKey].scores.push(normalized);
        }
      }
    }

    // From practice attempt scoring breakdown
    for (const attempt of practiceAttempts) {
      if (attempt.status !== 'COMPLETED' || !attempt.scoring) continue;
      const scoring = attempt.scoring as Record<string, { score: number; max: number }>;
      for (const [key, val] of Object.entries(scoring)) {
        const normalized = val.max > 0 ? (val.score / val.max) * 100 : 0;
        const skillKey = this.mapScoringKeyToSkill(key);
        if (skills[skillKey]) {
          skills[skillKey].total += normalized;
          skills[skillKey].count += 1;
          skills[skillKey].scores.push(normalized);
        }
      }
    }

    // From quiz attempts — map to income_classification and deduction_accuracy
    const quizCorrect = quizAttempts.filter(q => q.isCorrect).length;
    const quizTotal = quizAttempts.length;
    if (quizTotal > 0) {
      const quizScore = (quizCorrect / quizTotal) * 100;
      skills['income_classification'].total += quizScore;
      skills['income_classification'].count += 1;
      skills['income_classification'].scores.push(quizScore);
    }

    // Compute trend and level for each skill
    return SKILL_AREAS.map(area => {
      const data = skills[area];
      const level = data.count > 0 ? Math.round(data.total / data.count) : 0;
      const trend = this.computeTrend(data.scores);
      return {
        skill: area.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
        level,
        trend,
        attempts: data.count,
      };
    });
  }

  private mapStepToSkill(stepName: string): string {
    const name = stepName.toLowerCase();
    if (name.includes('income') && name.includes('head')) return 'income_classification';
    if (name.includes('deduction')) return 'deduction_accuracy';
    if (name.includes('tax') && name.includes('comp')) return 'tax_computation';
    if (name.includes('compliance') || name.includes('filing') || name.includes('penalty')) return 'compliance';
    if (name.includes('regime')) return 'regime_optimization';
    if (name.includes('supply') || name.includes('gstr-1')) return 'gst_supplies';
    if (name.includes('itc') || name.includes('input tax')) return 'gst_itc';
    if (name.includes('notice') || name.includes('scrutiny') || name.includes('intimation')) return 'notice_handling';
    if (name.includes('gst')) return 'gst_supplies';
    if (name.includes('salary')) return 'income_classification';
    if (name.includes('capital gains') || name.includes('vda') || name.includes('crypto')) return 'income_classification';
    if (name.includes('house property') || name.includes('rental')) return 'income_classification';
    if (name.includes('presumptive') || name.includes('44ad') || name.includes('44ada')) return 'tax_computation';
    if (name.includes('partner') || name.includes('firm') || name.includes('book profit')) return 'tax_computation';
    if (name.includes('mat') || name.includes('115jb')) return 'tax_computation';
    if (name.includes('esop') || name.includes('startup') || name.includes('80-iac')) return 'compliance';
    if (name.includes('loss') && name.includes('carry')) return 'tax_computation';
    if (name.includes('depreciation')) return 'tax_computation';
    if (name.includes('tcs') || name.includes('marketplace')) return 'gst_supplies';
    if (name.includes('tds')) return 'compliance';
    if (name.includes('dtaa') || name.includes('nri') || name.includes('resident')) return 'compliance';
    return 'tax_computation';
  }

  private mapScoringKeyToSkill(key: string): string {
    const k = key.toLowerCase();
    if (k.includes('income') || k.includes('salary')) return 'income_classification';
    if (k.includes('deduction')) return 'deduction_accuracy';
    if (k.includes('tax') || k.includes('regime')) return 'tax_computation';
    if (k.includes('compliance') || k.includes('filing')) return 'compliance';
    if (k.includes('gst') || k.includes('supply')) return 'gst_supplies';
    if (k.includes('itc')) return 'gst_itc';
    return 'tax_computation';
  }

  private computeTrend(scores: number[]): 'improving' | 'declining' | 'stable' {
    if (scores.length < 2) return 'stable';
    const recent = scores.slice(-3);
    const earlier = scores.slice(0, Math.max(1, scores.length - 3));
    const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
    const earlierAvg = earlier.reduce((a, b) => a + b, 0) / earlier.length;
    const diff = recentAvg - earlierAvg;
    if (diff > 5) return 'improving';
    if (diff < -5) return 'declining';
    return 'stable';
  }

  /**
   * Compute tier progress from case study attempts
   */
  private computeTierProgress(caseStudyAttempts: any[]): AIUserProfile['tierProgress'] {
    const tierData: Record<number, { total: number; completed: number; scores: number[] }> = {};

    for (const attempt of caseStudyAttempts) {
      const tier = attempt.caseStudy?.tier || 1;
      if (!tierData[tier]) tierData[tier] = { total: 0, completed: 0, scores: [] };
      tierData[tier].total += 1;
      if (attempt.status === 'SUBMITTED') {
        tierData[tier].completed += 1;
        tierData[tier].scores.push(attempt.score || 0);
      }
    }

    return Object.entries(tierData)
      .map(([tier, data]) => ({
        tier: parseInt(tier),
        label: TIER_LABELS[parseInt(tier)] || `Tier ${tier}`,
        totalCases: data.total,
        completedCases: data.completed,
        averageScore: data.scores.length > 0
          ? Math.round(data.scores.reduce((a, b) => a + b, 0) / data.scores.length)
          : 0,
      }))
      .sort((a, b) => a.tier - b.tier);
  }

  /**
   * Determine learning style from user behavior
   */
  private computeLearningStyle(
    caseStudyAttempts: any[],
    practiceAttempts: any[],
    quizAttempts: any[],
    allTimes: number[],
  ): AIUserProfile['learningStyle'] {
    const csCount = caseStudyAttempts.filter(a => a.status === 'SUBMITTED').length;
    const practiceCount = practiceAttempts.filter(a => a.status === 'COMPLETED').length;
    const quizCount = quizAttempts.length;

    // Preferred content type
    let preferredContentType: AIUserProfile['learningStyle']['preferredContentType'] = 'balanced';
    if (csCount + practiceCount > quizCount * 2) preferredContentType = 'practice-cases';
    else if (quizCount > (csCount + practiceCount) * 2) preferredContentType = 'quizzes';
    else if (csCount + practiceCount + quizCount === 0) preferredContentType = 'reading';

    // Pace style
    let paceStyle: AIUserProfile['learningStyle']['paceStyle'] = 'moderate';
    if (allTimes.length > 0) {
      const avgTime = allTimes.reduce((a, b) => a + b, 0) / allTimes.length;
      if (avgTime < 600) paceStyle = 'fast';
      else if (avgTime > 1800) paceStyle = 'thorough';
    }

    // Difficulty preference
    const tierScores = caseStudyAttempts
      .filter(a => a.status === 'SUBMITTED')
      .map(a => ({ tier: a.caseStudy?.tier || 1, score: a.score || 0 }));
    const avgTier = tierScores.length > 0
      ? tierScores.reduce((a, b) => a + b.tier, 0) / tierScores.length
      : 1;
    let difficultyPreference: AIUserProfile['learningStyle']['difficultyPreference'] = 'BEGINNER';
    if (avgTier >= 3.5) difficultyPreference = 'ADVANCED';
    else if (avgTier >= 2) difficultyPreference = 'INTERMEDIATE';

    // Engagement level
    const totalActivity = csCount + practiceCount + quizCount;
    let engagementLevel: AIUserProfile['learningStyle']['engagementLevel'] = 'low';
    if (totalActivity >= 15) engagementLevel = 'high';
    else if (totalActivity >= 5) engagementLevel = 'medium';

    return { preferredContentType, paceStyle, difficultyPreference, engagementLevel };
  }

  /**
   * Identify weak areas with recommended actions
   */
  private identifyWeakAreas(
    skillBreakdown: AIUserProfile['skillBreakdown'],
    caseStudyAttempts: any[],
  ): AIUserProfile['weakAreas'] {
    const sorted = [...skillBreakdown].sort((a, b) => a.level - b.level);
    const weak = sorted.filter(s => s.attempts > 0).slice(0, 3);

    return weak.map(skill => {
      const areaName = skill.skill.toLowerCase().replace(/\s+/g, '_');
      const relatedCases = caseStudyAttempts
        .filter(a => {
          if (!a.caseStudy) return false;
          const rubric = a.rubricScores as Record<string, any> | null;
          if (!rubric) return false;
          return Object.keys(rubric).some(step =>
            this.mapStepToSkill(step) === areaName,
          );
        })
        .map(a => a.caseStudy.title)
        .slice(0, 3);

      const actions: Record<string, string> = {
        income_classification: 'Review income head identification rules and practice 3 cases with diverse income sources',
        deduction_accuracy: 'Study Section 80C-80U deductions guide and practice deduction classification cases',
        tax_computation: 'Review tax slab calculations, surcharge, cess and practice computation-heavy cases',
        compliance: 'Read filing due dates, penalty sections (234A/B/C/F) and practice compliance-focused cases',
        regime_optimization: 'Compare old vs new regime for various income levels and practice regime selection cases',
        gst_supplies: 'Review GSTR-1 filing process, B2B vs B2C classification and practice GST supply cases',
        gst_itc: 'Study ITC rules, Section 17(5) blocked credits and practice ITC reconciliation cases',
        notice_handling: 'Read notice types (143(1), 156, 143(2)) and practice responding to notices in case studies',
      };

      return {
        area: skill.skill,
        currentLevel: skill.level,
        recommendedAction: actions[areaName] || `Focus on practicing ${skill.skill.toLowerCase()} cases`,
        relatedCases,
      };
    });
  }

  /**
   * Identify strengths
   */
  private identifyStrengths(skillBreakdown: AIUserProfile['skillBreakdown']): string[] {
    return skillBreakdown
      .filter(s => s.level >= 70 && s.attempts > 0)
      .sort((a, b) => b.level - a.level)
      .slice(0, 3)
      .map(s => s.skill);
  }

  /**
   * Generate personalized recommendations
   */
  private async generateRecommendations(
    userId: string,
    skillBreakdown: AIUserProfile['skillBreakdown'],
    tierProgress: AIUserProfile['tierProgress'],
    learningStyle: AIUserProfile['learningStyle'],
    caseStudyAttempts: any[],
  ): Promise<AIUserProfile['personalizedRecommendations']> {
    const recommendations: AIUserProfile['personalizedRecommendations'] = [];
    const completedCaseIds = new Set(caseStudyAttempts.map(a => a.caseStudyId));

    // Recommend next case study based on tier progress
    const highestCompletedTier = tierProgress
      .filter(t => t.completedCases > 0)
      .reduce((max, t) => Math.max(max, t.tier), 0);
    const targetTier = highestCompletedTier === 0 ? 1 : Math.min(highestCompletedTier + 1, 5);

    const nextCases = await prisma.caseStudy.findMany({
      where: {
        isPublished: true,
        tier: targetTier,
        id: { notIn: Array.from(completedCaseIds) },
      },
      take: 3,
      orderBy: { tier: 'asc' },
    });

    for (const cs of nextCases.slice(0, 2)) {
      recommendations.push({
        type: 'CASE_STUDY',
        title: cs.title,
        reason: `Next step in your learning journey — Tier ${cs.tier} case to advance your skills`,
        priority: 'high',
      });
    }

    // Recommend based on weakest skill
    const weakest = [...skillBreakdown]
      .filter(s => s.attempts > 0)
      .sort((a, b) => a.level - b.level)[0];
    if (weakest && weakest.level < 60) {
      const articles = await prisma.article.findMany({
        where: {
          isPublished: true,
          tags: { has: weakest.skill.toLowerCase().split(' ')[0] },
        },
        take: 1,
      });
      if (articles.length > 0) {
        recommendations.push({
          type: 'ARTICLE',
          title: articles[0].title,
          reason: `Strengthen your weak area: ${weakest.skill} (current level: ${weakest.level}%)`,
          priority: 'high',
        });
      }

      // Recommend a practice case for the weak area
      const practiceCases = await prisma.practiceCase.findMany({
        where: {
          isPublished: true,
          difficulty: learningStyle.difficultyPreference,
        },
        take: 2,
        orderBy: { createdAt: 'desc' },
      });
      if (practiceCases.length > 0) {
        recommendations.push({
          type: 'PRACTICE_CASE',
          title: practiceCases[0].title,
          reason: `Practice case targeting your weak area: ${weakest.skill}`,
          priority: 'medium',
        });
      }
    }

    // Recommend quiz if quiz accuracy is low
    const quizSkill = skillBreakdown.find(s => s.skill === 'Income Classification');
    if (quizSkill && quizSkill.attempts < 3) {
      recommendations.push({
        type: 'QUIZ',
        title: 'Income Tax Basics Quiz',
        reason: 'Build foundational knowledge with targeted quiz questions',
        priority: 'low',
      });
    }

    return recommendations.slice(0, 5);
  }

  /**
   * Compute behavioral insights
   */
  private computeBehavioralInsights(
    allScores: number[],
    allTimes: number[],
    caseStudyAttempts: any[],
    practiceAttempts: any[],
    user: any,
  ): AIUserProfile['behavioralInsights'] {
    // Time management — lower time with higher scores = better
    const timeManagementScore = allTimes.length > 0 && allScores.length > 0
      ? Math.round(Math.min(100, (allScores.reduce((a, b) => a + b, 0) / allScores.length) * 0.7 + Math.max(0, 100 - (allTimes.reduce((a, b) => a + b, 0) / allTimes.length / 30)) * 0.3))
      : 0;

    // Accuracy
    const accuracyScore = allScores.length > 0
      ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length)
      : 0;

    // Consistency — standard deviation of scores
    let consistencyScore = 0;
    if (allScores.length >= 2) {
      const avg = allScores.reduce((a, b) => a + b, 0) / allScores.length;
      const variance = allScores.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / allScores.length;
      const stdDev = Math.sqrt(variance);
      consistencyScore = Math.round(Math.max(0, 100 - stdDev * 2));
    } else if (allScores.length === 1) {
      consistencyScore = 50;
    }

    // Improvement trend
    let improvementTrend = 0;
    if (allScores.length >= 4) {
      const half = Math.floor(allScores.length / 2);
      const firstHalf = allScores.slice(0, half);
      const secondHalf = allScores.slice(half);
      const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
      const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;
      improvementTrend = Math.round(secondAvg - firstAvg);
    }

    // Risk of churn
    const lastActive = user.lastActiveAt;
    const daysSinceActive = lastActive
      ? Math.floor((Date.now() - new Date(lastActive).getTime()) / (1000 * 60 * 60 * 24))
      : 999;
    const totalAttempts = caseStudyAttempts.length + practiceAttempts.length;
    const riskFactors: string[] = [];
    let riskOfChurn = false;

    if (daysSinceActive > 14) {
      riskFactors.push(`Inactive for ${daysSinceActive} days`);
      riskOfChurn = true;
    }
    if (totalAttempts > 3 && improvementTrend < -10) {
      riskFactors.push('Scores declining significantly');
      riskOfChurn = true;
    }
    const abandonedCS = caseStudyAttempts.filter(a => a.status === 'IN_PROGRESS').length;
    if (totalAttempts > 3 && abandonedCS / totalAttempts > 0.5) {
      riskFactors.push('High abandonment rate');
      riskOfChurn = true;
    }

    return {
      timeManagementScore,
      accuracyScore,
      consistencyScore,
      improvementTrend,
      riskOfChurn,
      riskFactors: riskFactors.length > 0 ? riskFactors : ['No risk factors identified'],
    };
  }

  /**
   * Generate a natural language AI summary
   */
  private generateAISummary(
    name: string,
    avgScore: number,
    completedCS: number,
    skillBreakdown: AIUserProfile['skillBreakdown'],
    learningStyle: AIUserProfile['learningStyle'],
    behavioral: AIUserProfile['behavioralInsights'],
  ): string {
    const parts: string[] = [];

    // Opening
    if (completedCS === 0) {
      parts.push(`${name} is a new learner who hasn't completed any case studies yet. Recommend starting with Tier 1 beginner cases to build foundational knowledge.`);
    } else {
      parts.push(`${name} has completed ${completedCS} case stud${completedCS === 1 ? 'y' : 'ies'} with an average score of ${avgScore}%.`);
    }

    // Skill assessment
    const strong = skillBreakdown.filter(s => s.level >= 70 && s.attempts > 0);
    const weak = skillBreakdown.filter(s => s.level < 50 && s.attempts > 0);
    if (strong.length > 0) {
      parts.push(`Strong in ${strong.map(s => s.skill.toLowerCase()).join(', ')}.`);
    }
    if (weak.length > 0) {
      parts.push(`Needs improvement in ${weak.map(s => s.skill.toLowerCase()).join(', ')}.`);
    }

    // Learning style
    parts.push(`${name} prefers ${learningStyle.preferredContentType.replace(/-/g, ' ')} and works at a ${learningStyle.paceStyle} pace.`);
    parts.push(`Currently operating at ${learningStyle.difficultyPreference.toLowerCase()} difficulty level with ${learningStyle.engagementLevel} engagement.`);

    // Behavioral insights
    if (behavioral.improvementTrend > 5) {
      parts.push(`Showing positive improvement trend (+${behavioral.improvementTrend} points).`);
    } else if (behavioral.improvementTrend < -5) {
      parts.push(`Scores are declining (${behavioral.improvementTrend} points) — consider easier cases to rebuild confidence.`);
    }
    if (behavioral.consistencyScore >= 75) {
      parts.push(`Highly consistent performer (${behavioral.consistencyScore}% consistency).`);
    } else if (behavioral.consistencyScore < 40 && completedCS > 2) {
      parts.push(`Performance is inconsistent (${behavioral.consistencyScore}% consistency) — focus on understanding core concepts.`);
    }
    if (behavioral.riskOfChurn) {
      parts.push(`⚠️ At risk of disengagement: ${behavioral.riskFactors.join(', ')}.`);
    }

    return parts.join(' ');
  }
}

export const aiUserProfileService = new AIUserProfileService();
