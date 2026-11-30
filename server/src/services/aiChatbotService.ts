import { prisma } from '../config/prisma';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ChatRequest {
  message: string;
  language?: 'en' | 'hi' | 'auto';
  userId?: string;
  cityId?: string;
  history?: ChatMessage[];
  conversationHistory?: ChatMessage[];
  userContext?: {
    userId?: string;
    cityId?: string;
    userLocality?: string;
  };
}

export interface ChatResponse {
  reply: string;
  language: 'en' | 'hi';
  intent: 'check_status' | 'identify_category' | 'how_to_report' | 'department_info' | 'sla_info' | 'emergency_hazard' | 'general_faq';
  ticketData?: any;
  suggestedActions?: { label: string; action: string; url?: string }[];
  suggestedQuestions: string[];
}

export class AiChatbotService {
  /**
   * Detects whether input is Hindi (Devanagari or common Hinglish) or English.
   */
  static detectLanguage(text: string, requestedLang?: string): 'en' | 'hi' {
    if (requestedLang === 'hi' || requestedLang === 'en') return requestedLang;
    
    // Check for Devanagari Unicode range
    const hasDevanagari = /[\u0900-\u097F]/.test(text);
    if (hasDevanagari) return 'hi';

    // Check for common Hinglish keywords
    const hinglishKeywords = [
      'shikayat', 'kare', 'kaise', 'meri', 'kya', 'hai', 'stithi', 'paani',
      'sadak', 'bijli', 'kachra', 'gaddha', 'bataye', 'kardo', 'nalli', 'safai'
    ];
    const words = text.toLowerCase().split(/\s+/);
    const matchesHinglish = words.some(w => hinglishKeywords.includes(w));
    if (matchesHinglish) return 'hi';

    return 'en';
  }

  /**
   * Main conversational dispatch for citizen chatbot.
   */
  static async processMessage(req: ChatRequest): Promise<ChatResponse> {
    const rawMsg = req.message.trim();
    const lang = this.detectLanguage(rawMsg, req.language);
    const lower = rawMsg.toLowerCase();

    // 1. Ticket status check intent
    const ticketMatch = rawMsg.match(/(?:#?)([A-Za-z]{2,8}(?:-[A-Za-z0-9]+)+|\b\d{4,7}\b)/);
    const hasStatusKeyword = /status|stithi|track|kya hua|kaha tak|progress|check|स्थिति|ट्रैक|जांच/i.test(lower);

    if (ticketMatch || (hasStatusKeyword && (req.userId || ticketMatch))) {
      return await this.handleStatusCheck(ticketMatch ? ticketMatch[1] : null, req.userId, lang);
    }

    // 2. Emergency / Life-Safety hazard
    if (/(live wire|open manhole|sparking|gas leak|cylinder blast|cave in|बिजली का तार|खुला मैनहोल|गैस लीक)/i.test(lower)) {
      return this.handleEmergencyHazard(lang);
    }

    // 3. Category identification from user problem
    const categoryResult = this.detectCategoryFromQuery(lower);
    if (categoryResult && /(category|vibhag|department|kisme|konsa|which|where|किस|विभाग)/i.test(lower)) {
      return this.handleCategoryQuery(categoryResult, lang);
    }

    // 4. How to report a problem
    if (/(how to report|register complaint|file complaint|shikayat kaise|kaise kare|रिपोर्ट कैसे|शिकायत दर्ज)/i.test(lower)) {
      return this.handleHowToReport(lang);
    }

    // 5. Department information
    if (/(department|vibhag|authority|nagar nigam|jal kal|jal sansthan|nagar palika|विभाग|नगर निगम)/i.test(lower)) {
      return this.handleDepartmentInfo(lang, req.cityId);
    }

    // 6. SLA and escalation information
    if (/(sla|deadline|escalat|time limit|kitna time|samay|deri|delay|समय सीमा|एस्केलेशन)/i.test(lower)) {
      return this.handleSlaInfo(lang);
    }

    // 7. General FAQ / Help fallback
    return this.handleGeneralFaq(lower, lang);
  }

  /**
   * Checks verified ticket records in the database.
   */
  private static async handleStatusCheck(ticketQuery: string | null, userId?: string, lang: 'en' | 'hi' = 'en'): Promise<ChatResponse> {
    let problem: any = null;

    if (ticketQuery) {
      const cleanNumber = ticketQuery.replace('#', '').toUpperCase();
      problem = await prisma.problem.findFirst({
        where: {
          OR: [
            { ticketNumber: cleanNumber },
            { ticketNumber: { contains: cleanNumber } },
            { id: cleanNumber.toLowerCase() }
          ]
        },
        include: {
          city: true,
          department: true,
          assignedWorker: { select: { name: true, roleLabel: true } },
          timeline: { orderBy: { timestamp: 'asc' } },
          resolutionProof: true
        }
      });
    } else if (userId) {
      problem = await prisma.problem.findFirst({
        where: { reporterId: userId },
        orderBy: { createdAt: 'desc' },
        include: {
          city: true,
          department: true,
          assignedWorker: { select: { name: true, roleLabel: true } },
          timeline: { orderBy: { timestamp: 'asc' } },
          resolutionProof: true
        }
      });
    }

    if (!problem) {
      if (lang === 'hi') {
        return {
          reply: `मुझे इस टिकट नंबर के साथ कोई शिकायत नहीं मिली। कृपया अपने टिकट नंबर की दोबारा जांच करें (उदा. #BLR-2026-8801) या अपने डैशबोर्ड में जांचें।`,
          language: 'hi',
          intent: 'check_status',
          suggestedActions: [
            { label: 'मेरा डैशबोर्ड खोलें', action: 'navigate', url: '/dashboard' },
            { label: 'नई शिकायत दर्ज करें', action: 'navigate', url: '/report/new' }
          ],
          suggestedQuestions: [
            'शिकायत कैसे दर्ज करें?',
            'सड़क मरम्मत किस विभाग में आती है?',
            'शिकायत कितने समय में हल होती है?'
          ]
        };
      } else {
        return {
          reply: `I could not locate a complaint record with that ticket reference. Please verify the ticket number (e.g. #BLR-2026-8801 or #KNP-2026-1024) or check your Citizen Dashboard.`,
          language: 'en',
          intent: 'check_status',
          suggestedActions: [
            { label: 'Open My Dashboard', action: 'navigate', url: '/dashboard' },
            { label: 'File New Complaint', action: 'navigate', url: '/report/new' }
          ],
          suggestedQuestions: [
            'How do I report a problem?',
            'Which department handles water issues?',
            'What is the SLA resolution time?'
          ]
        };
      }
    }

    // Format real ticket status
    const statusLabels: Record<string, { en: string; hi: string }> = {
      submitted: { en: 'Submitted (Awaiting Triage)', hi: 'दर्ज (समीक्षा लंबित)' },
      under_review: { en: 'Under Official Review', hi: 'अधिकारियों द्वारा समीक्षाधीन' },
      verified: { en: 'Verified by Ward Officer', hi: 'वार्ड अधिकारी द्वारा सत्यापित' },
      assigned: { en: 'Assigned to Field Crew', hi: 'फील्ड टीम को सौंपा गया' },
      in_progress: { en: 'Work In Progress on Site', hi: 'साइट पर कार्य प्रगति पर' },
      resolved: { en: 'Resolved with Photographic Proof', hi: 'फोटोग्राफिक प्रमाण के साथ हल' },
      reopened: { en: 'Reopened by Citizen', hi: 'नागरिक द्वारा पुनः खोला गया' },
      closed: { en: 'Closed & Verified', hi: 'पूर्ण एवं बंद' }
    };

    const statusText = statusLabels[problem.status] || { en: problem.status, hi: problem.status };
    const deptName = problem.department?.name || 'Municipal Engineering Division';
    const workerInfo = problem.assignedWorker?.name ? `${problem.assignedWorker.name} (${problem.assignedWorker.roleLabel || 'Technician'})` : 'Awaiting Field Dispatch';

    const deadlineText = problem.slaResolutionDeadline
      ? new Date(problem.slaResolutionDeadline).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })
      : 'Within standard 48-hour municipal SLA';

    if (lang === 'hi') {
      const reply = `📋 **शिकायत की आधिकारिक स्थिति (#${problem.ticketNumber})**:
• **शीर्षक**: ${problem.title}
• **वर्तमान स्थिति**: ${statusText.hi}
• **प्राथमिकता (Severity)**: ${problem.severity.toUpperCase()}
• **संबंधित विभाग**: ${deptName}
• **स्थान**: ${problem.locality}, ${problem.city.name}
• **कार्यवाही टीम**: ${workerInfo}
• **SLA समय सीमा**: ${deadlineText}

${problem.status === 'resolved' ? '✅ यह समस्या हल हो चुकी है। यदि समस्या अभी भी बनी हुई है, तो आप "Still Not Resolved" बटन का उपयोग करके समीक्षा का अनुरोध कर सकते हैं।' : '⚙️ फील्ड टीम इस पर सक्रिय रूप से कार्य कर रही है।'}`;

      return {
        reply,
        language: 'hi',
        intent: 'check_status',
        ticketData: {
          id: problem.id,
          ticketNumber: problem.ticketNumber,
          title: problem.title,
          status: problem.status,
          severity: problem.severity,
          department: deptName,
          locality: problem.locality
        },
        suggestedActions: [
          { label: 'टिकट का पूरा विवरण देखें', action: 'navigate', url: `/reports/${problem.id}` }
        ],
        suggestedQuestions: [
          'यदि काम पूरा नहीं हुआ तो क्या करें?',
          'SLA क्या होता है?',
          'एक और शिकायत दर्ज करें'
        ]
      };
    } else {
      const reply = `📋 **Verified Complaint Status for Ticket #${problem.ticketNumber}**:
• **Title**: ${problem.title}
• **Current Status**: ${statusText.en}
• **Priority/Severity**: ${problem.severity.toUpperCase()}
• **Responsible Department**: ${deptName}
• **Site Location**: ${problem.locality}, ${problem.city.name}
• **Assigned Field Personnel**: ${workerInfo}
• **SLA Target Deadline**: ${deadlineText}

${problem.status === 'resolved' ? '✅ This complaint has been marked resolved with photographic evidence. If the issue is not fixed on site, you can request an executive review.' : '⚙️ The assigned municipal team is actively tracking this issue under municipal service level guarantees.'}`;

      return {
        reply,
        language: 'en',
        intent: 'check_status',
        ticketData: {
          id: problem.id,
          ticketNumber: problem.ticketNumber,
          title: problem.title,
          status: problem.status,
          severity: problem.severity,
          department: deptName,
          locality: problem.locality
        },
        suggestedActions: [
          { label: 'View Ticket Timeline', action: 'navigate', url: `/reports/${problem.id}` }
        ],
        suggestedQuestions: [
          'How do I dispute an incomplete repair?',
          'What are SLA escalation stages?',
          'Suggest a community improvement'
        ]
      };
    }
  }

  /**
   * Immediate life-safety emergency guidance.
   */
  private static handleEmergencyHazard(lang: 'en' | 'hi'): ChatResponse {
    if (lang === 'hi') {
      return {
        reply: `🚨 **तत्काल सुरक्षा चेतावनी**:
यदि आप कोई खुला बिजली का तार, खुला गहरा मैनहोल, गैस रिसाव या खतरनाक इमारत देख रहे हैं:
1. कृपया घटना स्थल से तुरंत सुरक्षित दूरी बनाए रखें।
2. इसे हमारे पोर्टल पर **"CRITICAL"** प्राथमिकता के साथ तुरंत रिपोर्ट करें (हमारी प्रणाली स्वचालित रूप से आपातकालीन टीमों को सूचित करती है)।
3. स्थानीय आपातकालीन हेल्पलाइन 112 या नगर निगम आपातकालीन नियंत्रण कक्ष को भी सूचित करें।`,
        language: 'hi',
        intent: 'emergency_hazard',
        suggestedActions: [
          { label: 'आपातकालीन खतरा रिपोर्ट करें', action: 'navigate', url: '/report/new' }
        ],
        suggestedQuestions: [
          'शिकायत दर्ज कैसे करें?',
          'बिजली विभाग का संपर्क नंबर क्या है?'
        ]
      };
    } else {
      return {
        reply: `🚨 **IMMEDIATE PUBLIC SAFETY HAZARD DETECTED**:
If you are witnessing a live exposed wire, open manhole, road cave-in, or gas leak:
1. Please stay at a safe distance and warn pedestrians immediately.
2. Report this problem with **"CRITICAL"** severity on the portal. Our automated escalation engine immediately alerts junior engineers and executive supervisors.
3. You can also dial the city civic emergency helpline directly or 112 for immediate dispatch.`,
        language: 'en',
        intent: 'emergency_hazard',
        suggestedActions: [
          { label: 'Report Critical Hazard Now', action: 'navigate', url: '/report/new' }
        ],
        suggestedQuestions: [
          'How does emergency escalation work?',
          'Track my existing complaint'
        ]
      };
    }
  }

  /**
   * Maps problem description to category.
   */
  private static detectCategoryFromQuery(text: string): { category: string; nameEn: string; nameHi: string; deptEn: string; deptHi: string } | null {
    if (/pothole|road|asphalt|footpath|crater|pavement|सड़क|गड्ढा|फुटपाथ/.test(text)) {
      return { category: 'roads', nameEn: 'Roads & Pavements', nameHi: 'सड़क एवं फुटपाथ', deptEn: 'Roads & Infrastructure Engineering Wing', deptHi: 'सड़क एवं लोक निर्माण विभाग' };
    }
    if (/light|dark|streetlight|electricity|lamp|bulb|wire|बिजली|बत्ती|स्ट्रीट लाइट|अंधेरा/.test(text)) {
      return { category: 'streetlights', nameEn: 'Street Lighting & Dark Spots', nameHi: 'मार्ग प्रकाश एवं अंधेरे क्षेत्र', deptEn: 'Electrical & Lighting Directorate', deptHi: 'विद्युत एवं प्रकाश अनुभाग' };
    }
    if (/garbage|waste|trash|dump|dustbin|kachra|safai|कचरा|कूड़ा|सफाई|डस्टबिन/.test(text)) {
      return { category: 'garbage', nameEn: 'Garbage & Solid Waste Management', nameHi: 'कचरा एवं ठोस अपशिष्ट प्रबंधन', deptEn: 'Solid Waste & Sanitation Department', deptHi: 'स्वच्छता एवं ठोस अपशिष्ट प्रबंधन विभाग' };
    }
    if (/drain|sewer|manhole|waterlog|naali|sewage|नाली|सीवर|जलभराव|गंदा पानी/.test(text)) {
      return { category: 'drainage', nameEn: 'Drainage & Sewerage Systems', nameHi: 'जल निकासी एवं सीवरेज प्रणाली', deptEn: 'Drainage & Stormwater Wing', deptHi: 'जल निकासी एवं सीवर अनुभाग' };
    }
    if (/water|pipeline|tap|leakage|drinking water|paani|नल|पानी|पाइपलाइन|पेयजल/.test(text)) {
      return { category: 'water_supply', nameEn: 'Water Supply & Pipelines', nameHi: 'पेयजल आपूर्ति एवं पाइपलाइन', deptEn: 'Jal Sansthan / Municipal Water Supply Board', deptHi: 'जल संस्थान / जल आपूर्ति बोर्ड' };
    }
    return null;
  }

  private static handleCategoryQuery(cat: { category: string; nameEn: string; nameHi: string; deptEn: string; deptHi: string }, lang: 'en' | 'hi'): ChatResponse {
    if (lang === 'hi') {
      return {
        reply: `📌 आपके द्वारा बताए गए विवरण के अनुसार:
• **उचित श्रेणी (Category)**: ${cat.nameHi} (${cat.category})
• **सक्षम विभाग (Department)**: ${cat.deptHi}

शिकायत दर्ज करते समय इस श्रेणी का चयन करने से आपकी समस्या सीधे संबंधित फील्ड इंजीनियर और तकनीशियन को आवंटित होगी।`,
        language: 'hi',
        intent: 'identify_category',
        suggestedActions: [
          { label: 'इस श्रेणी में शिकायत दर्ज करें', action: 'navigate', url: `/report/new?category=${cat.category}` }
        ],
        suggestedQuestions: [
          'शिकायत दर्ज करने के लिए क्या प्रमाण चाहिए?',
          'SLA की समय सीमा क्या है?'
        ]
      };
    } else {
      return {
        reply: `📌 Based on your description:
• **Recommended Category**: ${cat.nameEn} (\`${cat.category}\`)
• **Responsible Department**: ${cat.deptEn}

Selecting this category ensures your ticket is instantly routed to certified field technicians with automated SLA deadlines.`,
        language: 'en',
        intent: 'identify_category',
        suggestedActions: [
          { label: 'File Complaint in this Category', action: 'navigate', url: `/report/new?category=${cat.category}` }
        ],
        suggestedQuestions: [
          'What evidence is required?',
          'How do SLAs and deadlines work?'
        ]
      };
    }
  }

  private static handleHowToReport(lang: 'en' | 'hi'): ChatResponse {
    if (lang === 'hi') {
      return {
        reply: `📝 **Fix My City पर शिकायत दर्ज करने की आसान प्रक्रिया**:
1. **Report a Problem** बटन पर क्लिक करें।
2. समस्या का स्पष्ट शीर्षक एवं श्रेणी चुनें (उदा. सड़क का गड्ढा, बंद स्ट्रीट लाइट)।
3. **लाइव कैमरा सबूत**: साइट पर मौजूद होकर डिवाइस कैमरे से लाइव फोटो खींचें (यह फर्जी शिकायतों को रोकता है और SHA-256 सुरक्षित होता है)।
4. साइट का सही लैंडमार्क एवं वार्ड चुनें।
5. **सबमिट करें**: सबमिट होते ही आपको 24-48 घंटे की SLA गारंटी के साथ टिकट नंबर (#TKT-...) मिल जाएगा।`,
        language: 'hi',
        intent: 'how_to_report',
        suggestedActions: [
          { label: 'अभी शिकायत दर्ज करें', action: 'navigate', url: '/report/new' }
        ],
        suggestedQuestions: [
          'क्या मैं गैलरी से फोटो अपलोड कर सकता हूँ?',
          'शिकायत की स्थिति कैसे जांचें?',
          'समुदाय के लिए सुधार का सुझाव कैसे दें?'
        ]
      };
    } else {
      return {
        reply: `📝 **How to Register a Civic Problem on Fix My City**:
1. Click **"Report a Problem"** in the navigation bar or your citizen dashboard.
2. Select your category (Roads, Lighting, Garbage, Drainage, Water).
3. **Capture Live Photo Evidence**: Use your device camera to capture the live scene. Our platform cryptographically seals photos with SHA-256 hashes to prevent AI-generated fakes.
4. Verify the pin on the municipal jurisdiction map and add landmarks.
5. **Submit**: You will immediately receive a unique Ticket Number (#...) with automated municipal SLA tracking.`,
        language: 'en',
        intent: 'how_to_report',
        suggestedActions: [
          { label: 'Report a Problem Now', action: 'navigate', url: '/report/new' }
        ],
        suggestedQuestions: [
          'Why is live camera evidence required?',
          'Track existing complaint',
          'Suggest a community improvement'
        ]
      };
    }
  }

  private static handleDepartmentInfo(lang: 'en' | 'hi', cityId?: string): ChatResponse {
    if (lang === 'hi') {
      return {
        reply: `🏛️ **नगर निगम एवं प्रशासनिक विभाग**:
• **सड़क एवं लोक निर्माण विभाग**: गड्ढे, टूटे फुटपाथ, स्पीड ब्रेकर।
• **विद्युत एवं मार्ग प्रकाश विभाग**: बंद स्ट्रीट लाइट, अंधेरे क्षेत्र, लटकते तार।
• **ठोस अपशिष्ट एवं स्वच्छता विभाग**: सड़कों पर कचरा, डस्टबिन की सफाई, मृत पशु।
• **जल संस्थान / जल बोर्ड**: पेयजल पाइपलाइन लीकेज, गंदा पानी, जल आपूर्ति।
• **जल निकासी एवं सीवरेज**: चोक नाली, खुला मैनहोल, बारिश का जलभराव।`,
        language: 'hi',
        intent: 'department_info',
        suggestedActions: [
          { label: 'शिकायत दर्ज करें', action: 'navigate', url: '/report/new' }
        ],
        suggestedQuestions: [
          'मेरी शिकायत किस विभाग में जाएगी?',
          'शिकायत की समय सीमा क्या है?'
        ]
      };
    } else {
      return {
        reply: `🏛️ **Municipal Department Responsibilities**:
• **Roads & Infrastructure**: Potholes, damaged footpaths, median repairs.
• **Electrical & Lighting**: Streetlights, dark spots, malfunctioning timers.
• **Solid Waste & Sanitation**: Garbage accumulation, sweepers, overflowing bins.
• **Water Supply (Jal Sansthan)**: Pipeline bursts, contaminated drinking water.
• **Stormwater & Sewerage**: Blocked drains, missing manhole covers, monsoon waterlogging.`,
        language: 'en',
        intent: 'department_info',
        suggestedActions: [
          { label: 'Report a Problem', action: 'navigate', url: '/report/new' }
        ],
        suggestedQuestions: [
          'Which department handles water issues?',
          'How do SLAs work?'
        ]
      };
    }
  }

  private static handleSlaInfo(lang: 'en' | 'hi'): ChatResponse {
    if (lang === 'hi') {
      return {
        reply: `⏱️ **सेवा स्तर समझौता (SLA) एवं एस्केलेशन प्रणाली**:
• **Critical (गंभीर खतरे)**: 24 घंटे के भीतर हल।
• **High / Medium**: 48 घंटे के भीतर हल।
• **स्वचालित एस्केलेशन**: यदि फील्ड वर्कर निर्धारित समय में काम पूरा नहीं करता, तो टिकट स्वतः **सुपरवाइज़र $\\rightarrow$ सहायक अभियंता (AE) $\\rightarrow$ अधिशासी अभियंता (EE) $\\rightarrow$ नगर आयुक्त** को एस्केलेट हो जाता है।
• **सत्यापन अधिकार**: काम पूरा होने के बाद नागरिक संतुष्ट न होने पर **"Still Not Resolved"** बटन दबाकर समीक्षा का अनुरोध कर सकते हैं।`,
        language: 'hi',
        intent: 'sla_info',
        suggestedActions: [
          { label: 'मेरी शिकायतें देखें', action: 'navigate', url: '/dashboard' }
        ],
        suggestedQuestions: [
          'शिकायत की स्थिति जांचें',
          'समस्या हल न होने पर क्या करें?'
        ]
      };
    } else {
      return {
        reply: `⏱️ **Municipal Service Level Agreements (SLA) & Automated Escalation**:
• **Critical Emergencies**: 24-hour mandatory resolution.
• **Standard Civic Complaints**: 48-hour resolution target.
• **Multi-Tier Hierarchy**: If a worker does not complete repair within deadline, the system automatically escalates the ticket up the municipal hierarchy:
  Worker $\\rightarrow$ Supervisor $\\rightarrow$ Assistant Executive Engineer $\\rightarrow$ Municipal Commissioner.
• **Citizen Verification Rights**: Resolutions require before & after photographic evidence. If the problem is not fixed on the ground, citizens can dispute the resolution with one click.`,
        language: 'en',
        intent: 'sla_info',
        suggestedActions: [
          { label: 'View My Dashboard', action: 'navigate', url: '/dashboard' }
        ],
        suggestedQuestions: [
          'Check status of a ticket',
          'How to dispute an incomplete repair?'
        ]
      };
    }
  }

  private static handleGeneralFaq(query: string, lang: 'en' | 'hi'): ChatResponse {
    if (lang === 'hi') {
      return {
        reply: `नमस्ते! मैं आपका **Fix My City AI सहायक** हूँ। 
मैं आपकी निम्नलिखित में सहायता कर सकता हूँ:
1. **शिकायत की स्थिति जांचना**: अपना टिकट नंबर लिखें (उदा. #BLR-2026-8801)।
2. **शिकायत कैसे दर्ज करें**: लाइव कैमरा और सही विभाग का चयन।
3. **श्रेणी की पहचान**: अपनी समस्या बताएं और मैं सही विभाग सुझाऊंगा।
4. **सामुदायिक विचार एवं सरकारी संपत्तियों का पुनरुत्पयोग**: सुधार के विचार साझा करें।

आप मुझसे क्या पूछना चाहते हैं?`,
        language: 'hi',
        intent: 'general_faq',
        suggestedActions: [
          { label: 'शिकायत दर्ज करें', action: 'navigate', url: '/report/new' },
          { label: 'सुधार का सुझाव दें', action: 'navigate', url: '/ideas/new' }
        ],
        suggestedQuestions: [
          'सड़क का गड्ढा कैसे रिपोर्ट करें?',
          'शिकायत की स्थिति कैसे देखें?',
          'SLA की समय सीमा क्या है?'
        ]
      };
    } else {
      return {
        reply: `Hello! I am your **Fix My City Civic AI Assistant**. 
I can assist you with:
1. **Checking Complaint Status**: Provide your ticket number (e.g. #BLR-2026-8801).
2. **Filing a Complaint**: Guidance on categories, landmarks, and live camera evidence.
3. **Department Routing**: Tell me your issue, and I will identify the correct municipal division.
4. **Community Improvement & Asset Reuse**: Propose civic upgrades and public property repurposing.

What would you like assistance with today?`,
        language: 'en',
        intent: 'general_faq',
        suggestedActions: [
          { label: 'Report a Problem', action: 'navigate', url: '/report/new' },
          { label: 'Suggest Improvement', action: 'navigate', url: '/ideas/new' }
        ],
        suggestedQuestions: [
          'How do I report a pothole?',
          'Check status of my complaint',
          'What is the SLA resolution time?'
        ]
      };
    }
  }
}
