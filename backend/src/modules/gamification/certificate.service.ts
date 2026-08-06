import prisma from '../../config/database';
import { logger } from '../../utils/logger.utils';

const CERTIFICATE_TYPES = {
  CASES_50: { title: '50 ITR Cases Completed', threshold: 50 },
  GST_SPECIALIST: { title: 'GST Specialist', threshold: 10 },
  QUIZ_MASTER: { title: 'Quiz Master', threshold: 50 },
  SEASON_CHAMPION: { title: 'Season Champion', threshold: 1 },
  PERFECT_FILER: { title: 'Perfect Filer', threshold: 1 },
  CASE_STUDY_MASTER: { title: 'CA Case Study Master', threshold: 5 },
};

function generateCertNumber(): string {
  const prefix = 'ITR';
  const year = new Date().getFullYear();
  const random = Math.random().toString(36).substring(2, 10).toUpperCase();
  return `${prefix}-${year}-${random}`;
}

export class CertificateService {
  async checkAndIssue(userId: string): Promise<string[]> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        attempts: { where: { status: 'COMPLETED' } },
        gstAttempts: { where: { status: 'COMPLETED' } },
        quizAttempts: { where: { isCorrect: true } },
        caseStudyAttempts: { where: { status: 'SUBMITTED' } },
        certificates: true,
      },
    });

    if (!user) return [];

    const existingTypes = new Set(user.certificates.map(c => c.type));
    const newCerts: string[] = [];

    const checks: Array<{ type: string; condition: boolean }> = [
      { type: 'CASES_50', condition: user.attempts.length >= CERTIFICATE_TYPES.CASES_50.threshold },
      { type: 'GST_SPECIALIST', condition: user.gstAttempts.length >= CERTIFICATE_TYPES.GST_SPECIALIST.threshold },
      { type: 'QUIZ_MASTER', condition: user.quizAttempts.length >= CERTIFICATE_TYPES.QUIZ_MASTER.threshold },
      { type: 'PERFECT_FILER', condition: user.attempts.some(a => a.totalScore === 100) || user.gstAttempts.some(a => a.totalScore === 100) },
      { type: 'CASE_STUDY_MASTER', condition: user.caseStudyAttempts.length >= CERTIFICATE_TYPES.CASE_STUDY_MASTER.threshold },
    ];

    for (const check of checks) {
      if (check.condition && !existingTypes.has(check.type)) {
        const cert = await prisma.certificate.create({
          data: {
            userId,
            type: check.type,
            title: CERTIFICATE_TYPES[check.type as keyof typeof CERTIFICATE_TYPES].title,
            certificateNumber: generateCertNumber(),
          },
        });
        newCerts.push(cert.title);
        logger.info(`Certificate "${cert.title}" issued to user ${userId}`);
      }
    }

    return newCerts;
  }

  async getUserCertificates(userId: string) {
    return prisma.certificate.findMany({
      where: { userId },
      orderBy: { issuedAt: 'desc' },
    });
  }

  async verifyCertificate(certNumber: string) {
    const cert = await prisma.certificate.findUnique({
      where: { certificateNumber: certNumber },
      include: { user: { select: { name: true } } },
    });
    return cert;
  }
}

export const certificateService = new CertificateService();
