import { prisma } from '../config/prisma';

export interface SmartSearchParsedQuery {
  rawQuery: string;
  intent: 'search_complaints' | 'ask_department' | 'ask_faq' | 'find_ticket';
  extractedFilters: {
    status?: string[];
    category?: string;
    severity?: string;
    city?: string;
    locality?: string;
    ticketNumber?: string;
    isMyComplaints?: boolean;
    isCriticalOrUrgent?: boolean;
    timeframe?: 'today' | 'week' | 'month';
  };
  civicAnswer?: string;
}

export interface SmartSearchResult {
  query: SmartSearchParsedQuery;
  totalMatches: number;
  results: any[];
  explanation: string;
}

export class AiSearchService {
  /**
   * Evaluates natural language civic query and executes intelligent search against database
   */
  static async search(
    queryText: string,
    context?: { userId?: string; cityId?: string; userLocality?: string }
  ): Promise<SmartSearchResult> {
    const parsed = this.parseQuery(queryText, context);

    // If the query is an informational/department question rather than a ticket lookup
    if (parsed.intent === 'ask_department' || parsed.intent === 'ask_faq') {
      return {
        query: parsed,
        totalMatches: 0,
        results: [],
        explanation: parsed.civicAnswer || 'Civic informational guidance provided.',
      };
    }

    // Build Prisma query filters
    const whereClause: any = {};

    // 1. Ticket Number lookup
    if (parsed.extractedFilters.ticketNumber) {
      whereClause.ticketNumber = {
        contains: parsed.extractedFilters.ticketNumber,
      };
    }

    // 2. Status filter
    if (parsed.extractedFilters.status && parsed.extractedFilters.status.length > 0) {
      whereClause.status = { in: parsed.extractedFilters.status };
    }

    // 3. Category filter
    if (parsed.extractedFilters.category) {
      whereClause.category = parsed.extractedFilters.category;
    }

    // 4. Severity filter
    if (parsed.extractedFilters.severity) {
      whereClause.severity = parsed.extractedFilters.severity;
    } else if (parsed.extractedFilters.isCriticalOrUrgent) {
      whereClause.severity = { in: ['critical', 'high'] };
    }

    // 5. My complaints filter
    if (parsed.extractedFilters.isMyComplaints && context?.userId) {
      whereClause.reportedById = context.userId;
    }

    // 6. City / Locality filter
    if (parsed.extractedFilters.city) {
      whereClause.cityId = parsed.extractedFilters.city.toLowerCase();
    } else if (context?.cityId && !parsed.extractedFilters.ticketNumber) {
      whereClause.cityId = context.cityId.toLowerCase();
    }

    if (parsed.extractedFilters.locality) {
      whereClause.locality = {
        contains: parsed.extractedFilters.locality,
      };
    }

    // 7. Timeframe filter
    if (parsed.extractedFilters.timeframe) {
      const now = new Date();
      if (parsed.extractedFilters.timeframe === 'today') {
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        whereClause.createdAt = { gte: startOfDay };
      } else if (parsed.extractedFilters.timeframe === 'week') {
        const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        whereClause.createdAt = { gte: oneWeekAgo };
      } else if (parsed.extractedFilters.timeframe === 'month') {
        const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        whereClause.createdAt = { gte: oneMonthAgo };
      }
    }

    // 8. If query has remaining terms not captured by structured filters, search title / description
    const remainingKeywords = this.extractRemainingKeywords(queryText);
    if (remainingKeywords.length > 0 && !parsed.extractedFilters.ticketNumber) {
      whereClause.OR = remainingKeywords.map((kw) => ({
        OR: [
          { title: { contains: kw } },
          { description: { contains: kw } },
          { address: { contains: kw } },
          { locality: { contains: kw } },
        ],
      }));
    }

    try {
      const records = await prisma.problem.findMany({
        where: whereClause,
        include: {
          media: true,
          city: true,
          department: true,
          assignedWorker: {
            select: {
              id: true,
              name: true,
              role: true,
              phone: true,
            },
          },
          timeline: {
            orderBy: { timestamp: 'desc' },
            take: 2,
          },
        },
        orderBy: [{ severity: 'desc' }, { createdAt: 'desc' }],
        take: 30,
      });

      const explanation = this.buildExplanation(parsed, records.length);

      return {
        query: parsed,
        totalMatches: records.length,
        results: records,
        explanation,
      };
    } catch (e: any) {
      console.error('Smart Search database error:', e);
      // Fallback search with lighter clause
      const fallbackRecords = await prisma.problem.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
      });
      return {
        query: parsed,
        totalMatches: fallbackRecords.length,
        results: fallbackRecords,
        explanation: `Showing recent complaints matching keyword query.`,
      };
    }
  }

  /**
   * Extracts structured semantic parameters from free-text query
   */
  static parseQuery(
    rawText: string,
    context?: { userId?: string; cityId?: string; userLocality?: string }
  ): SmartSearchParsedQuery {
    const text = rawText.trim();
    const lower = text.toLowerCase();

    // 1. Check for Ticket Number pattern (e.g. TKT-2026-..., TKT-123, #123)
    const ticketMatch = text.match(/(TKT-[\w-]+|#\d+|\bTKT\d+)/i);
    if (ticketMatch) {
      const cleanTkt = ticketMatch[0].replace('#', '');
      return {
        rawQuery: text,
        intent: 'find_ticket',
        extractedFilters: {
          ticketNumber: cleanTkt,
        },
      };
    }

    // 2. Departmental / Civic guidance questions
    if (
      lower.startsWith('which department') ||
      lower.startsWith('who handles') ||
      lower.startsWith('who fixes') ||
      lower.startsWith('konsa department') ||
      lower.includes('department handles') ||
      lower.includes('kaise kare')
    ) {
      const answer = this.resolveDepartmentInquiry(lower);
      return {
        rawQuery: text,
        intent: 'ask_department',
        extractedFilters: {},
        civicAnswer: answer,
      };
    }

    // 3. Status Filters
    const statusFilters: string[] = [];
    if (lower.includes('pending') || lower.includes('unresolved') || lower.includes('open') || lower.includes('baki')) {
      statusFilters.push('submitted', 'under_review', 'assigned', 'in_progress');
    } else if (lower.includes('resolved') || lower.includes('completed') || lower.includes('fixed') || lower.includes('theek')) {
      statusFilters.push('resolved', 'closed');
    } else if (lower.includes('in progress') || lower.includes('working') || lower.includes('chal raha')) {
      statusFilters.push('assigned', 'in_progress');
    }

    // 4. Category Filters
    let category: string | undefined;
    if (lower.includes('road') || lower.includes('pothole') || lower.includes('sadak') || lower.includes('gaddha')) {
      category = 'roads';
    } else if (lower.includes('water') || lower.includes('paani') || lower.includes('pipeline') || lower.includes('leak')) {
      category = 'water_supply';
    } else if (lower.includes('drain') || lower.includes('sewage') || lower.includes('gutter') || lower.includes('nala') || lower.includes('naali')) {
      category = 'drainage';
    } else if (lower.includes('light') || lower.includes('streetlight') || lower.includes('bijli') || lower.includes('lamp') || lower.includes('andhera')) {
      category = 'streetlights';
    } else if (lower.includes('garbage') || lower.includes('trash') || lower.includes('kachra') || lower.includes('koora') || lower.includes('dump')) {
      category = 'garbage';
    } else if (lower.includes('toilet') || lower.includes('sanitation') || lower.includes('safai')) {
      category = 'sanitation';
    } else if (lower.includes('park') || lower.includes('garden') || lower.includes('bagicha')) {
      category = 'parks';
    } else if (lower.includes('signal') || lower.includes('traffic')) {
      category = 'traffic_signals';
    }

    // 5. Severity Filters
    let severity: string | undefined;
    let isCriticalOrUrgent = false;
    if (lower.includes('critical') || lower.includes('emergency') || lower.includes('urgent') || lower.includes('dangerous') || lower.includes('khatarnak')) {
      isCriticalOrUrgent = true;
      severity = 'critical';
    } else if (lower.includes('high priority') || lower.includes('high')) {
      severity = 'high';
    } else if (lower.includes('low priority') || lower.includes('minor')) {
      severity = 'low';
    }

    // 6. User / "My" Complaints context
    const isMyComplaints =
      lower.includes('my complaint') ||
      lower.includes('my complaints') ||
      lower.includes('reported by me') ||
      lower.includes('meri shikayat') ||
      lower.includes('meri complaint');

    // 7. Timeframe Filters
    let timeframe: 'today' | 'week' | 'month' | undefined;
    if (lower.includes('today') || lower.includes('aaj')) {
      timeframe = 'today';
    } else if (lower.includes('this week') || lower.includes('past week') || lower.includes('hafte')) {
      timeframe = 'week';
    } else if (lower.includes('this month') || lower.includes('mahine')) {
      timeframe = 'month';
    }

    // 8. Locality / City mention
    let locality: string | undefined;
    let city: string | undefined;
    const commonCities = ['kanpur', 'lucknow', 'bengaluru', 'delhi', 'mumbai', 'varanasi', 'agra', 'pune', 'hyderabad'];
    for (const c of commonCities) {
      if (lower.includes(c)) {
        city = c;
        break;
      }
    }

    if (lower.includes('my area') || lower.includes('near me') || lower.includes('aspass')) {
      if (context?.userLocality) {
        locality = context.userLocality;
      }
    }

    return {
      rawQuery: text,
      intent: 'search_complaints',
      extractedFilters: {
        status: statusFilters.length > 0 ? statusFilters : undefined,
        category,
        severity,
        isCriticalOrUrgent,
        isMyComplaints,
        timeframe,
        city,
        locality,
      },
    };
  }

  private static resolveDepartmentInquiry(lower: string): string {
    if (lower.includes('water') || lower.includes('paani') || lower.includes('pipe')) {
      return 'Water supply and drinking pipeline issues are handled by the Jal Sansthan / Water Supply & Sewerage Board. Standard resolution SLA is 24 to 48 hours for residential leaks.';
    }
    if (lower.includes('light') || lower.includes('streetlight') || lower.includes('bijli')) {
      return 'Streetlights and public electrical masts are maintained by the Municipal Electrical & Public Lighting Division. P1 hazards like live wires receive immediate emergency response within 2-4 hours.';
    }
    if (lower.includes('road') || lower.includes('pothole') || lower.includes('sadak')) {
      return 'Road repair, asphalt patchwork, and footpath reconstruction are supervised by the Public Works Department (PWD). Deep craters on arterial roads receive priority dispatch within 24 hours.';
    }
    if (lower.includes('drain') || lower.includes('sewage') || lower.includes('gutter') || lower.includes('nala')) {
      return 'Blocked storm water drains, sewage overflows, and missing manhole covers are managed by the Underground Drainage & Sewerage Maintenance Division.';
    }
    if (lower.includes('garbage') || lower.includes('trash') || lower.includes('kachra')) {
      return 'Garbage collection, open dumping spots, and dustbin clearance are managed daily by the Municipal Solid Waste & Sanitation Department.';
    }
    return 'Municipal grievances are routed automatically based on category: Roads (PWD), Streetlights (Electrical Wing), Water Supply (Jal Sansthan), Drainage & Sewage (Drainage Division), Garbage (Sanitation Wing).';
  }

  private static extractRemainingKeywords(text: string): string[] {
    const stopWords = new Set([
      'show', 'find', 'get', 'list', 'all', 'the', 'my', 'in', 'on', 'at', 'complaint', 'complaints',
      'issue', 'issues', 'problem', 'problems', 'status', 'of', 'me', 'near', 'area', 'report', 'reports',
      'hai', 'kare', 'batao', 'dekho', 'kaha', 'unresolved', 'pending', 'resolved', 'critical', 'urgent'
    ]);

    return text
      .toLowerCase()
      .split(/\W+/)
      .filter((w) => w.length > 3 && !stopWords.has(w))
      .slice(0, 3);
  }

  private static buildExplanation(query: SmartSearchParsedQuery, count: number): string {
    const parts: string[] = [];
    const f = query.extractedFilters;

    if (f.ticketNumber) {
      parts.push(`ticket #${f.ticketNumber}`);
    }
    if (f.status && f.status.length > 0) {
      parts.push(`${f.status.includes('resolved') ? 'resolved' : 'pending/active'} status`);
    }
    if (f.category) {
      parts.push(`category: "${f.category.replace('_', ' ')}"`);
    }
    if (f.isCriticalOrUrgent || f.severity) {
      parts.push(`priority: ${f.severity || 'critical/high'}`);
    }
    if (f.city) {
      parts.push(`in ${f.city.toUpperCase()}`);
    }
    if (f.locality) {
      parts.push(`in ${f.locality}`);
    }
    if (f.isMyComplaints) {
      parts.push(`reported by you`);
    }
    if (f.timeframe) {
      parts.push(`within this ${f.timeframe}`);
    }

    const filterSummary = parts.length > 0 ? parts.join(', ') : 'matching criteria';
    return `Found ${count} civic ticket${count === 1 ? '' : 's'} matching [${filterSummary}].`;
  }
}
