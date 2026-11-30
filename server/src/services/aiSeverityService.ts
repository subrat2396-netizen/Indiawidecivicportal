export interface SeverityEvaluationInput {
  title: string;
  description: string;
  category: string;
  approxPeopleAffected?: number;
  locality?: string;
  landmark?: string;
  userReportedSeverity?: string;
}

export interface SeverityEvaluationResult {
  severity: 'low' | 'medium' | 'high' | 'critical';
  score: number; // 0-100
  isSafetyRisk: boolean;
  confidence: number; // 0-100
  reason: string;
  factors: string[];
  ruleFallbackApplied: boolean;
}

export class AiSeverityService {
  /**
   * High-risk keywords indicating immediate life-safety or public hazard.
   */
  private static readonly CRITICAL_SAFETY_KEYWORDS = [
    'live wire',
    'open manhole',
    'manhole cover missing',
    'transformer spark',
    'sparking',
    'electric shock',
    'gas leak',
    'building collapse',
    'cave in',
    'deep crater',
    'road cave',
    'pipe burst flood',
    'chemical spill',
    'fire hazard',
    'drowning',
    'submerged road',
    'sewage overflow into house',
    'fallen tree on road',
    'fallen pole',
    'bridge crack',
    'cylinder blast',
    'accident spot',
  ];

  /**
   * High-priority civic keywords indicating widespread disruption or hazard.
   */
  private static readonly HIGH_PRIORITY_KEYWORDS = [
    'deep pothole',
    'water logging',
    'dark stretch',
    'street lights not working',
    'school zone',
    'hospital road',
    'garbage dump burning',
    'foul smell toxic',
    'drinking water contaminated',
    'dirty water tap',
    'yellow water',
    'blocked drain',
    'arterial road',
    'heavy traffic blockage',
    'bus stop hazard',
    'pedestrians falling',
    'senior citizen hurt',
    'broken footpath',
    'stray cattle hazard',
  ];

  /**
   * Sensitive location triggers that elevate civic priority.
   */
  private static readonly SENSITIVE_LOCATIONS = [
    'hospital',
    'clinic',
    'school',
    'college',
    'kindergarten',
    'railway station',
    'bus terminal',
    'metro station',
    'market',
    'temple',
    'mosque',
    'gurudwara',
    'crematorium',
    'junction',
    'highway',
  ];

  /**
   * Evaluates problem severity using rule-based civic AI heuristics with deterministic fallback.
   */
  static evaluateSeverity(input: SeverityEvaluationInput): SeverityEvaluationResult {
    const combinedText = `${input.title} ${input.description} ${input.landmark || ''} ${input.locality || ''}`.toLowerCase();
    const factors: string[] = [];
    let score = 25; // Baseline: medium severity
    let isSafetyRisk = false;

    // 1. Check for immediate life-safety critical triggers
    const matchedCritical = this.CRITICAL_SAFETY_KEYWORDS.filter((k) => combinedText.includes(k));
    if (matchedCritical.length > 0) {
      isSafetyRisk = true;
      score += 55;
      factors.push(`Critical life-safety hazard identified: "${matchedCritical.join(', ')}"`);
    }

    // 2. Check for high-priority civic hazards
    const matchedHigh = this.HIGH_PRIORITY_KEYWORDS.filter((k) => combinedText.includes(k));
    if (matchedHigh.length > 0) {
      score += 25;
      factors.push(`High priority municipal disruption marker: "${matchedHigh.slice(0, 3).join(', ')}"`);
    }

    // 3. Category baseline risks
    switch (input.category) {
      case 'drainage':
      case 'water_supply':
      case 'streetlights':
        score += 15;
        factors.push(`Category '${input.category.replace('_', ' ')}' carries elevated public health/safety baseline.`);
        break;
      case 'roads':
        score += 10;
        break;
      case 'garbage':
      case 'sanitation':
        score += 8;
        break;
      default:
        score += 5;
    }

    // 4. Affected citizens scale
    const people = input.approxPeopleAffected || 10;
    if (people >= 1000) {
      score += 25;
      factors.push(`High impact: ~${people.toLocaleString()} citizens affected daily.`);
    } else if (people >= 200) {
      score += 15;
      factors.push(`Moderate-high community impact: ~${people} citizens affected.`);
    } else if (people >= 50) {
      score += 8;
    }

    // 5. Sensitive civic location proximity
    const matchedLocs = this.SENSITIVE_LOCATIONS.filter((l) => combinedText.includes(l));
    if (matchedLocs.length > 0) {
      score += 12;
      factors.push(`Proximity to sensitive public zone: ${matchedLocs.join(', ')}.`);
    }

    // 6. User reported severity signal
    if (input.userReportedSeverity === 'critical') {
      score += 10;
    } else if (input.userReportedSeverity === 'low' && !isSafetyRisk) {
      score = Math.max(10, score - 15);
    }

    // Normalize score
    score = Math.min(100, Math.max(5, score));

    // Determine final severity tier
    let severity: 'low' | 'medium' | 'high' | 'critical';
    if (score >= 75 || isSafetyRisk) {
      severity = 'critical';
    } else if (score >= 50) {
      severity = 'high';
    } else if (score >= 25) {
      severity = 'medium';
    } else {
      severity = 'low';
    }

    const confidence = isSafetyRisk ? 95 : Math.min(90, Math.max(70, score));

    let reason = `Classified as ${severity.toUpperCase()} (Impact Score: ${score}/100).`;
    if (isSafetyRisk) {
      reason += ' Immediate public safety hazard prioritized automatically.';
    } else if (severity === 'high') {
      reason += ' High civic disruption requiring priority field response.';
    } else {
      reason += ' Standard scheduled municipal repair tier.';
    }

    return {
      severity,
      score,
      isSafetyRisk,
      confidence,
      reason,
      factors,
      ruleFallbackApplied: true,
    };
  }
}
