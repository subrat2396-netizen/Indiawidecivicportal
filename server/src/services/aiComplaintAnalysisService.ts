import { AiSeverityService } from './aiSeverityService';

export interface ComplaintAnalysisRequest {
  title?: string;
  description: string;
  locality?: string;
  landmark?: string;
  city?: string;
  categoryHint?: string;
}

export interface ComplaintAnalysisResult {
  suggestedCategory: string;
  suggestedCategoryLabel: string;
  suggestedDepartment: string;
  suggestedTitle: string;
  structuredSummary: string;
  suggestedSeverity: 'low' | 'medium' | 'high' | 'critical';
  severityReason: string;
  missingInformationTips: string[];
  keyCivicFactors: string[];
  confidence: number;
}

export class AiComplaintAnalysisService {
  private static readonly CATEGORY_DEPARTMENT_MAP: Record<
    string,
    { label: string; department: string; keywords: string[]; hindiKeywords: string[] }
  > = {
    roads: {
      label: 'Potholes & Road Damage',
      department: 'Public Works Department (Roads & Infrastructure)',
      keywords: ['pothole', 'road', 'crater', 'asphalt', 'tar', 'divider', 'footpath', 'curb', 'pavement', 'speedbreaker', 'cave in', 'trench'],
      hindiKeywords: ['sadak', 'gaddha', 'rasta', 'gaddhe', 'footpath', 'tooti sadak', 'road kharab', 'सड़क', 'गड्ढा', 'रास्ता'],
    },
    streetlights: {
      label: 'Streetlights & Electrical',
      department: 'Electrical & Public Lighting Division',
      keywords: ['streetlight', 'street light', 'lamp', 'dark', 'bulb', 'pole', 'electric', 'wire', 'spark', 'transformer', 'power cut', 'cable'],
      hindiKeywords: ['light', 'batti', 'bijli', 'khamba', 'taar', 'andhera', 'tube light', 'लाइट', 'बत्ती', 'बिजली', 'खंभा', 'तार', 'अंधेरा'],
    },
    water_supply: {
      label: 'Water Supply & Pipelines',
      department: 'Jal Sansthan / Water Supply & Sewerage Board',
      keywords: ['water', 'pipe', 'pipeline', 'tap', 'leak', 'leakage', 'contamination', 'dirty water', 'pressure', 'no water', 'burst', 'tanker'],
      hindiKeywords: ['paani', 'pani', 'nal', 'pipe', 'ganda pani', 'pani nahi aa raha', 'jal', 'पानी', 'नल', 'पाइप', 'गंदा पानी', 'जल'],
    },
    drainage: {
      label: 'Drainage & Sewage Overflow',
      department: 'Underground Drainage & Sewerage Maintenance',
      keywords: ['drain', 'drainage', 'gutter', 'sewage', 'manhole', 'overflow', 'blockage', 'clogged', 'stinking drain', 'foul smell', 'chamber'],
      hindiKeywords: ['nala', 'naali', 'nali', 'gutter', 'manhole', 'gandagi', 'sewer', 'chamber', 'नाली', 'नाला', 'गटर', 'सीवर'],
    },
    garbage: {
      label: 'Garbage & Waste Management',
      department: 'Municipal Solid Waste & Sanitation Department',
      keywords: ['garbage', 'trash', 'waste', 'dump', 'dustbin', 'refuse', 'litter', 'smell', 'stench', 'debris', 'collection'],
      hindiKeywords: ['kachra', 'koora', 'kura', 'dustbin', 'safai nahi', 'badbu', 'kachrewala', 'कचरा', 'कूड़ा', 'सफाई'],
    },
    sanitation: {
      label: 'Public Health & Sanitation',
      department: 'Health & Public Hygiene Department',
      keywords: ['public toilet', 'urinal', 'sanitary', 'hygiene', 'mosquitoes', 'stagnant water', 'pest', 'disease', 'fumigation'],
      hindiKeywords: ['shauchalaya', 'toilet', 'machhar', 'dawai', 'safai', 'बीमारी', 'मच्छर', 'शौचालय'],
    },
    traffic_signals: {
      label: 'Traffic Signals & Signage',
      department: 'Traffic Management & Municipal Signals Cell',
      keywords: ['traffic signal', 'signal not working', 'red light', 'signboard', 'zebra crossing', 'blinkers', 'junction'],
      hindiKeywords: ['signal', 'batti', 'traffic light', 'chauraha', 'सिग्नल', 'चौराहा'],
    },
    parks: {
      label: 'Parks & Public Grounds',
      department: 'Horticulture & Public Parks Department',
      keywords: ['park', 'garden', 'playground', 'bench', 'grass', 'fallen branch', 'boundary wall', 'jogging track'],
      hindiKeywords: ['park', 'bagicha', 'ped', 'ghas', 'jhula', 'पार्क', 'बगीचा', 'पेड़', 'झूला'],
    },
    public_infrastructure: {
      label: 'Public Facilities & Infrastructure',
      department: 'City Engineering & Public Infrastructure Wing',
      keywords: ['bus stop', 'shelter', 'bridge', 'culvert', 'railing', 'community hall', 'government building', 'encroachment'],
      hindiKeywords: ['bus stop', 'pul', 'bridge', 'railing', 'imarat', 'पुल', 'इमारत'],
    },
  };

  /**
   * Analyzes complaint text to extract intelligent classification, title, summary,
   * suggested department, severity evaluation, and helpful tips for missing details.
   */
  static analyze(input: ComplaintAnalysisRequest): ComplaintAnalysisResult {
    const rawText = `${input.title || ''} ${input.description}`.trim();
    const lowerText = rawText.toLowerCase();

    // 1. Category Classification
    let bestCategory = 'roads';
    let bestScore = 0;

    for (const [catKey, meta] of Object.entries(this.CATEGORY_DEPARTMENT_MAP)) {
      let score = 0;
      for (const kw of meta.keywords) {
        if (lowerText.includes(kw)) score += 3;
      }
      for (const hkw of meta.hindiKeywords) {
        if (lowerText.includes(hkw)) score += 3;
      }
      if (input.categoryHint === catKey) score += 4;

      if (score > bestScore) {
        bestScore = score;
        bestCategory = catKey;
      }
    }

    const catMeta = this.CATEGORY_DEPARTMENT_MAP[bestCategory] || {
      label: 'General Civic Issue',
      department: 'Municipal Grievance Redressal Cell',
    };

    // 2. Generate Clear, Concise Title
    const suggestedTitle = this.generateTitle(input.title, input.description, bestCategory, input.locality);

    // 3. Generate Structured Summary
    const structuredSummary = this.generateSummary(input.description, bestCategory, input.locality, input.landmark);

    // 4. Severity Evaluation using AiSeverityService
    const severityEval = AiSeverityService.evaluateSeverity({
      title: suggestedTitle,
      description: input.description,
      category: bestCategory,
      locality: input.locality,
      landmark: input.landmark,
    });

    // 5. Missing Information Tips
    const missingInformationTips: string[] = [];

    if (!input.landmark || input.landmark.trim().length < 3) {
      if (!lowerText.includes('near') && !lowerText.includes('opposite') && !lowerText.includes('opp') && !lowerText.includes('pillar') && !lowerText.includes('ke pass')) {
        missingInformationTips.push('Tip: Mention a prominent landmark (e.g. "Opposite Bank of Baroda", "Near Metro Pillar 42") to help field crews locate the spot quickly.');
      }
    }

    if (bestCategory === 'streetlights') {
      if (!lowerText.includes('pole') && !lowerText.includes('khamba') && !lowerText.includes('number')) {
        missingInformationTips.push('Tip: If visible, add the electric pole number painted on the mast so wiremen can dispatch directly to the damaged unit.');
      }
    } else if (bestCategory === 'water_supply') {
      if (!lowerText.includes('hours') && !lowerText.includes('days') && !lowerText.includes('since') && !lowerText.includes('din')) {
        missingInformationTips.push('Tip: Specify how many days or hours the water supply interruption or leakage has been ongoing.');
      }
    } else if (bestCategory === 'roads') {
      if (!lowerText.includes('deep') && !lowerText.includes('meter') && !lowerText.includes('huge') && !lowerText.includes('bada') && !lowerText.includes('crater')) {
        missingInformationTips.push('Tip: Mention approximate dimensions of the pothole (e.g. "approx 2 feet wide, 6 inches deep") for road repair material estimation.');
      }
    } else if (bestCategory === 'drainage') {
      if (!lowerText.includes('house') && !lowerText.includes('road') && !lowerText.includes('overflow')) {
        missingInformationTips.push('Tip: Clarify whether sewage is entering private residential premises or overflowing onto the main public carriageway.');
      }
    }

    if (input.description.trim().length < 40) {
      missingInformationTips.push('Tip: Adding 1-2 more sentences describing whether two-wheelers or pedestrians are at risk improves prioritization speed.');
    }

    return {
      suggestedCategory: bestCategory,
      suggestedCategoryLabel: catMeta.label,
      suggestedDepartment: catMeta.department,
      suggestedTitle,
      structuredSummary,
      suggestedSeverity: severityEval.severity,
      severityReason: severityEval.reason,
      missingInformationTips,
      keyCivicFactors: severityEval.factors,
      confidence: Math.min(95, Math.max(50, bestScore > 0 ? 65 + bestScore * 4 : 50)),
    };
  }

  private static generateTitle(existingTitle: string | undefined, description: string, category: string, locality?: string): string {
    if (existingTitle && existingTitle.trim().length >= 10 && existingTitle.trim().length <= 90) {
      return existingTitle.trim();
    }

    const locPrefix = locality ? ` in ${locality}` : '';
    const cleanDesc = description.replace(/[\n\r]+/g, ' ').trim();

    // Check for common specific patterns
    const lower = cleanDesc.toLowerCase();
    if (lower.includes('live wire') || lower.includes('sparking')) {
      return `Dangerous Live Wire / Sparking Electric Hazard${locPrefix}`;
    }
    if (lower.includes('manhole') && (lower.includes('open') || lower.includes('cover') || lower.includes('broken'))) {
      return `Uncovered / Damaged Manhole Creating Severe Fall Risk${locPrefix}`;
    }
    if (lower.includes('pothole') || lower.includes('gaddha')) {
      return `Deep Potholes and Road Surface Damage${locPrefix}`;
    }
    if (lower.includes('street light') || lower.includes('streetlight') || lower.includes('dark stretch')) {
      return `Non-functional Streetlights Causing Dark Stretch${locPrefix}`;
    }
    if (lower.includes('pipe burst') || lower.includes('water leak') || lower.includes('drinking water')) {
      return `Severe Pipeline Water Leakage & Waste${locPrefix}`;
    }
    if (lower.includes('sewage') || lower.includes('drainage') || lower.includes('overflow')) {
      return `Overflowing Sewage and Blocked Drainage${locPrefix}`;
    }
    if (lower.includes('garbage') || lower.includes('kachra') || lower.includes('dump')) {
      return `Accumulated Garbage Dump Requiring Immediate Clearance${locPrefix}`;
    }

    // Fallback: extract first sentence up to 70 chars
    const firstSentence = cleanDesc.split(/[.!?\n]/)[0].trim();
    if (firstSentence.length > 8 && firstSentence.length <= 70) {
      return firstSentence.charAt(0).toUpperCase() + firstSentence.slice(1);
    }

    const fallbackTitles: Record<string, string> = {
      roads: `Damaged Road Carriageway & Surface Defect${locPrefix}`,
      streetlights: `Faulty Streetlight Illuminations${locPrefix}`,
      water_supply: `Disrupted Water Supply Line${locPrefix}`,
      drainage: `Blocked Gutter & Drainage Chamber${locPrefix}`,
      garbage: `Uncollected Solid Waste Dump${locPrefix}`,
      sanitation: `Public Hygiene & Sanitation Concern${locPrefix}`,
      traffic_signals: `Non-operational Traffic Signal Control${locPrefix}`,
      parks: `Park Maintenance & Public Ground Hazard${locPrefix}`,
      public_infrastructure: `Damaged Public Civic Facility${locPrefix}`,
    };

    return fallbackTitles[category] || `Civic Grievance Report${locPrefix}`;
  }

  private static generateSummary(description: string, category: string, locality?: string, landmark?: string): string {
    const locPart = locality ? ` Located in ${locality}.` : '';
    const lmPart = landmark ? ` Near landmark: ${landmark}.` : '';
    const cleanDesc = description.replace(/[\n\r]+/g, ' ').trim();
    const shortDesc = cleanDesc.length > 180 ? `${cleanDesc.substring(0, 177)}...` : cleanDesc;

    return `Reported issue concerning ${category.replace('_', ' ')}.${locPart}${lmPart} Citizen summary: "${shortDesc}"`;
  }
}
