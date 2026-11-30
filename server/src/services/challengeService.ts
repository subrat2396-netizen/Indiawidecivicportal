import { prisma } from '../config/prisma';

export interface ChallengeData {
  id: string;
  problemId: string;
  workerId: string;
  challengeCode: string;
  challengePrompt: string;
  stage: 'before' | 'after';
  expiresAt: Date;
  isCompleted: boolean;
}

const CIVIC_CHALLENGE_PROMPTS = [
  'Display verification code {CODE} on screen or paper next to the repair site.',
  'Capture photo showing code {CODE} alongside your municipal worker ID or equipment kit.',
  'Capture wide-angle shot displaying code {CODE} with the surrounding curb and street context.',
  'Capture ground-level angle showing repair material surface with code {CODE}.',
  'Capture photo with 2 fingers visible next to the site displaying code {CODE}.',
];

export class ChallengeService {
  /**
   * Generates a new random live verification challenge for a worker session.
   * Challenges expire in 15 minutes to prevent replay and pre-recorded attacks.
   */
  static async createChallenge(
    problemId: string,
    workerId: string,
    stage: 'before' | 'after' = 'after'
  ): Promise<ChallengeData> {
    // Generate unique 4-digit code e.g. FMC-8291
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const challengeCode = `FMC-${randomDigits}`;

    const promptTemplate =
      CIVIC_CHALLENGE_PROMPTS[Math.floor(Math.random() * CIVIC_CHALLENGE_PROMPTS.length)];
    const challengePrompt = promptTemplate.replace('{CODE}', challengeCode);

    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes validity

    const challenge = await prisma.liveEvidenceChallenge.create({
      data: {
        problemId,
        workerId,
        challengeCode,
        challengePrompt,
        stage,
        expiresAt,
        isCompleted: false,
      },
    });

    return challenge as ChallengeData;
  }

  /**
   * Validates a challenge code against active challenges for a problem.
   */
  static async validateChallenge(
    problemId: string,
    challengeCode: string
  ): Promise<{ valid: boolean; reason?: string; challenge?: ChallengeData }> {
    if (!challengeCode) {
      return { valid: false, reason: 'No challenge code provided.' };
    }

    const cleanCode = challengeCode.trim().toUpperCase();

    const record = await prisma.liveEvidenceChallenge.findFirst({
      where: {
        problemId,
        challengeCode: cleanCode,
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!record) {
      return { valid: false, reason: `Verification code ${cleanCode} not found for this task.` };
    }

    if (new Date() > record.expiresAt) {
      return {
        valid: false,
        reason: 'Verification challenge has expired. Please request a fresh challenge.',
        challenge: record as ChallengeData,
      };
    }

    // Mark as completed
    const updated = await prisma.liveEvidenceChallenge.update({
      where: { id: record.id },
      data: {
        isCompleted: true,
        completedAt: new Date(),
      },
    });

    return { valid: true, challenge: updated as ChallengeData };
  }

  /**
   * Retrieves current active challenge for a problem if valid.
   */
  static async getActiveChallenge(problemId: string): Promise<ChallengeData | null> {
    const record = await prisma.liveEvidenceChallenge.findFirst({
      where: {
        problemId,
        expiresAt: { gt: new Date() },
        isCompleted: false,
      },
      orderBy: { createdAt: 'desc' },
    });

    return record as ChallengeData | null;
  }
}
