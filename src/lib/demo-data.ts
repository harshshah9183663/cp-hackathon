import type { Json } from '@/types'

export type DemoSample = {
  file_name: string
  transcript: string
  duration: number
  analysis: {
    sentiment: string
    sentiment_score: number
    agent_score: number
    agent_score_reasoning: string
    summary: string
    keywords: Json
    topics: Json
    competitors: Json
    objections: Json
    budget_discussed: boolean
    budget_details: string | null
    follow_ups: Json
    recommendations: Json
    meeting_notes: string | null
  }
}

export const DEMO_SAMPLES: DemoSample[] = [
  {
    file_name: 'Acme-Corp-Discovery-Call.mp3',
    duration: 1240,
    transcript: `Agent: Thanks for joining today, Sarah. I'd love to understand what's driving your evaluation of CRM tools right now.
Prospect: We're outgrowing spreadsheets. Our team is about 45 people and we're comparing Salesforce, HubSpot, and a few others.
Agent: That makes sense. What does success look like in the next 90 days for you?
Prospect: We need better pipeline visibility and forecasting. Budget is roughly $40K annually but we need board approval if we go over $50K.
Agent: Got it. Can we schedule a technical deep-dive with your RevOps lead next Tuesday?
Prospect: Yes, send me a calendar invite.`,
    analysis: {
      sentiment: 'Positive',
      sentiment_score: 78,
      agent_score: 86,
      agent_score_reasoning:
        'The agent asked open-ended discovery questions, quantified success criteria, acknowledged budget constraints, and closed with a clear next step. Minor gap: no explicit recap of pain points before proposing the meeting.',
      summary:
        'Strong discovery call with Acme Corp: prospect is comparing major CRMs, has board constraints above $50K, and agreed to a technical follow-up.',
      keywords: [
        'CRM',
        'pipeline',
        'forecasting',
        'budget',
        'board approval',
        'RevOps',
      ],
      topics: [
        'Discovery & qualification',
        'Competitive landscape',
        'Budget & procurement',
        'Next steps',
      ],
      competitors: ['Salesforce', 'HubSpot'],
      objections: [
        'Price sensitivity above $50K requiring board approval',
        'Evaluation fatigue from comparing multiple vendors',
      ],
      budget_discussed: true,
      budget_details:
        'Roughly $40K annual budget mentioned; board approval needed above $50K.',
      follow_ups: [
        'Send calendar invite for technical deep-dive with RevOps lead',
        'Share one-pager on pipeline analytics vs HubSpot',
        'Confirm stakeholders for the next meeting',
      ],
      recommendations: [
        'Prepare a side-by-side ROI slide for Salesforce vs our offering',
        'Bring a customer reference from a similar-sized RevOps team',
      ],
      meeting_notes:
        'Prospect engaged; prioritize RevOps alignment on the next call.',
    },
  },
  {
    file_name: 'FinStack-Intro-2025.wav',
    duration: 680,
    transcript: `Agent: Hi James, this is Alex from CallIQ. You downloaded our whitepaper last week—did you get a chance to read it?
Prospect: Skimmed it. We're not really looking to buy anything this quarter.
Agent: Totally fair. Out of curiosity, how are you handling call coaching today?
Prospect: We use Gong for snippets but it's expensive. We're not switching vendors right now.
Agent: Understood. If anything changes, feel free to reach out.`,
    analysis: {
      sentiment: 'Neutral',
      sentiment_score: 52,
      agent_score: 62,
      agent_score_reasoning:
        'Polite tone and light discovery, but the agent accepted the stall without digging into timing, pain, or a future checkpoint. Missed opportunity to qualify timeline or offer a low-friction nurture path.',
      summary:
        'Short intro: prospect is not buying this quarter, currently uses Gong, and pushed back on any change.',
      keywords: ['Gong', 'call coaching', 'whitepaper', 'budget freeze'],
      topics: ['Outbound intro', 'Tool stack', 'Timing objection'],
      competitors: ['Gong'],
      objections: [
        'No active buying intent this quarter',
        'Satisfaction with incumbent (Gong) despite cost',
      ],
      budget_discussed: false,
      budget_details: null,
      follow_ups: [
        'Add to Q3 nurture sequence with product updates',
        'Send ROI calculator tailored to Gong displacement',
      ],
      recommendations: [
        'Try a permission-based follow-up: "When should I check back?"',
        'Reference a specific Gong cost line item in the next touch',
      ],
      meeting_notes: 'Cold-ish lead; keep warm with content, revisit in Q3.',
    },
  },
  {
    file_name: 'RetailCo-Pilot-Review.m4a',
    duration: 2100,
    transcript: `Agent: Welcome back team—let's review week two of the pilot. What are you seeing in the sentiment dashboard?
Champion: Store managers love the summaries. One issue: the export to our BI tool broke twice.
Agent: I'm sorry about that. I'm opening a ticket now and we'll have a patch within 48 hours. What else?
Champion: We need SSO before we roll out to all 200 stores.
Agent: SSO is on the roadmap for April. For the pilot, we can enable SAML via Okta as a workaround next week.
Champion: Perfect. Legal wants the DPA amended for EU stores.
Agent: I'll loop in our counsel and share a redline by Friday.`,
    analysis: {
      sentiment: 'Positive',
      sentiment_score: 72,
      agent_score: 88,
      agent_score_reasoning:
        'Excellent handling of product issues with clear SLAs, proactive workarounds for SSO, and coordination with legal. Demonstrated ownership and executive alignment on enterprise requirements.',
      summary:
        'Pilot review with strong champion feedback; export bug acknowledged with timeline; SSO and legal paths defined.',
      keywords: [
        'pilot',
        'sentiment dashboard',
        'SSO',
        'SAML',
        'Okta',
        'DPA',
        'EU',
      ],
      topics: ['Pilot health', 'Technical blockers', 'Enterprise security', 'Legal'],
      competitors: [],
      objections: [
        'Export reliability to BI stack',
        'SSO requirement before full rollout',
        'EU DPA amendments for legal',
      ],
      budget_discussed: false,
      budget_details: null,
      follow_ups: [
        'Ship export patch within 48h and confirm with champion',
        'Enable SAML via Okta for pilot tenants',
        'Send DPA redline by Friday',
      ],
      recommendations: [
        'Offer executive business review after pilot week 4',
        'Prepare rollout plan template for 200 stores',
      ],
      meeting_notes:
        'Champion is strong; prioritize reliability and SSO narrative for expansion.',
    },
  },
  {
    file_name: 'StartupXYZ-Closing-Call.mp3',
    duration: 540,
    transcript: `Agent: I know we’re down to the wire—did you get a chance to review the order form?
Prospect: Your competitor came in 20% cheaper. I have to go with them unless you can match.
Agent: I appreciate you being direct. We bundle onboarding and dedicated CSM—that’s where the value is. I can flex on payment terms but not list price.
Prospect: Then we’re done. I'll pass for now.
Agent: Respect your decision. If anything changes, I'm here.`,
    analysis: {
      sentiment: 'Negative',
      sentiment_score: 28,
      agent_score: 55,
      agent_score_reasoning:
        'The agent defended value instead of exploring creative packaging or phased rollout. Lost on price without trading discovery for other levers (scope, term, success milestones). Professional close but weak late-stage negotiation.',
      summary:
        'Deal lost to a cheaper competitor; agent held firm on price and ended courteously.',
      keywords: ['pricing', 'competitor', 'discount', 'onboarding', 'CSM'],
      topics: ['Closing', 'Price objection', 'Loss'],
      competitors: ['Unnamed cheaper competitor'],
      objections: [
        'Competitor 20% lower on headline price',
        'No flexibility perceived on commercial terms',
      ],
      budget_discussed: true,
      budget_details: 'Implicit budget cap driven by competitor quote.',
      follow_ups: [
        'Mark opportunity closed-lost with reason code',
        'Trigger win-loss interview in 30 days',
      ],
      recommendations: [
        'Next time, offer a scoped pilot or success-based milestone pricing',
        'Prepare a total-cost-of-ownership sheet vs low-cost alternatives',
      ],
      meeting_notes: 'Competitive loss on price; revisit in next fiscal if priorities shift.',
    },
  },
  {
    file_name: 'HealthPlus-Compliance-Check.mp4',
    duration: 1560,
    transcript: `Agent: Thanks for making time. Our goal today is to walk through HIPAA controls and your BAA requirements.
Prospect: We need PHI to stay in US regions only. Also, we require audit logs retained for 7 years.
Agent: We support US data residency on AWS us-east-1 and us-west-2. Audit logs are immutable with 7-year retention as standard.
Prospect: What about sub-processors?
Agent: We maintain a live registry and notify 30 days before any change. I can share the list after this call.
Prospect: Good. We'll involve our security team on the next call.`,
    analysis: {
      sentiment: 'Positive',
      sentiment_score: 81,
      agent_score: 91,
      agent_score_reasoning:
        'Crisp answers on residency, retention, and sub-processors with concrete timelines. Built trust with compliance stakeholders and set a clear follow-up with security—exactly what enterprise healthcare buyers need.',
      summary:
        'Compliance-focused call: US residency, 7-year audit logs, and sub-processor process validated; security team invited next.',
      keywords: [
        'HIPAA',
        'BAA',
        'PHI',
        'data residency',
        'audit logs',
        'sub-processors',
      ],
      topics: ['Security & compliance', 'Infrastructure', 'Procurement path'],
      competitors: [],
      objections: [
        'Strict US-only data handling',
        'Sub-processor change management expectations',
      ],
      budget_discussed: false,
      budget_details: null,
      follow_ups: [
        'Share sub-processor registry and BAA draft',
        'Schedule security deep-dive with their InfoSec team',
      ],
      recommendations: [
        'Include a one-page HIPAA architecture diagram in the follow-up',
        'Offer reference call with another healthcare customer on audit readiness',
      ],
      meeting_notes:
        'Strong compliance win; advance to security review with materials pre-read.',
    },
  },
]
