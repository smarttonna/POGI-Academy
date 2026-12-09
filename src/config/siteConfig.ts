/**
 * Central editable configuration for POGI Academy.
 * Replace the placeholder team members, bank account details, pricing, and contact info
 * here whenever your sister sends the final details.
 */

export interface ServiceItem {
  id: string;
  title: string;
  category: 'Exam Prep' | 'Nursing Registration' | 'Travel & Visa' | 'Immigration';
  image: string;
  summary: string;
  highlights: string[];
}

export interface TeamMember {
  id: string;
  name: string;
  credentials: string;
  role: string;
  initials: string;
  photo: string;
  specialty: string;
  bio: string;
}

export interface PathwayStage {
  step: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  ctaLabel: string;
  ctaTo: string;
}

export const PATHWAY_STAGES: PathwayStage[] = [
  {
    step: '01',
    title: 'Pass NCLEX-RN & IELTS',
    description:
      'Master Next Generation NCLEX clinical judgment with unfolding case studies and Band 7.0+ IELTS coaching built for nurses.',
    image: '/images/photo-nclex-study.jpg',
    imageAlt: 'Nursing study desk with laptop, IELTS notes, and stethoscope',
    ctaLabel: 'View NCLEX Plans',
    ctaTo: '/enroll',
  },
  {
    step: '02',
    title: 'Complete Global Board Registration',
    description:
      'Error-free filings for College of Nurses of Ontario (CNO/NNAS), US State Boards of Nursing, and CGFNS VisaScreen.',
    image: '/images/photo-licensure.jpg',
    imageAlt: 'Stethoscope beside passport and nursing licensure documents',
    ctaLabel: 'Explore Registrations',
    ctaTo: '/services',
  },
  {
    step: '03',
    title: 'Visas, Flights & Relocation',
    description:
      'Seamless South Africa & international visa applications, exam-center travel bookings, flexible flights, and immigration pathways.',
    image: '/images/photo-travel-visa.jpg',
    imageAlt: 'Sunlit airport departure lounge overlooking an airplane at golden hour',
    ctaLabel: 'Book Consultation',
    ctaTo: '/services#service-inquiry',
  },
];

export interface SubscriptionPlan {
  id: '30d' | '60d' | '90d' | '180d';
  name: string;
  durationDays: number;
  badge?: string;
  priceNGN: number;
  priceUSD: number;
  features: string[];
}

export interface BankAccount {
  label: string;
  currency: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  routingOrSwift?: string;
  note?: string;
}

export const SITE_CONTACT = {
  brandName: 'POGI Academy',
  tagline: 'NCLEX-RN Prep, Global Nursing Licensure & Travel Solutions',
  email: 'info@pogiacademy.com',
  whatsappDisplay: '+234 800 000 0000',
  whatsappLink: 'https://wa.me/2348000000000',
  officeLocation: 'Lagos, Nigeria · Serving Nurses Worldwide',
};

export const SERVICES: ServiceItem[] = [
  {
    id: 'ielts',
    title: 'IELTS Preparation & Coaching',
    category: 'Exam Prep',
    image: '/images/photo-ielts.jpg',
    summary:
      'Targeted Academic & General IELTS coaching designed specifically for healthcare professionals aiming for Band 7.0+ in Listening, Reading, Writing, and Speaking.',
    highlights: [
      'One-on-one speaking & writing feedback',
      'Timed mock exams and band-score strategy',
      'Tailored for UK, Canada, US, and Australia nursing requirements',
    ],
  },
  {
    id: 'canada-cno',
    title: 'Registration with College of Nurses for Canada',
    category: 'Nursing Registration',
    image: '/images/photo-licensure.jpg',
    summary:
      'End-to-end guidance through NNAS advisory reports, College of Nurses of Ontario (CNO), and provincial nursing regulatory applications.',
    highlights: [
      'NNAS document verification checklist & tracking',
      'CNO & provincial registration pathway guidance',
      'Jurisprudence exam and evidence-of-practice preparation',
    ],
  },
  {
    id: 'us-bon',
    title: 'Registration for Board of Nurses in the US',
    category: 'Nursing Registration',
    image: '/images/photo-nclex-study.jpg',
    summary:
      'Step-by-step support for US State Board of Nursing (BON) applications, ATT (Authorization to Test) processing, and NCLEX-RN exam scheduling.',
    highlights: [
      'State board selection (New York, Texas, Illinois, etc.)',
      'Credential evaluation & fingerprinting guidance',
      'Pearson VUE & ATT scheduling support',
    ],
  },
  {
    id: 'cgfns',
    title: 'Registration of CGFNS',
    category: 'Nursing Registration',
    image: '/images/photo-consultation.jpg',
    summary:
      'Complete assistance with CGFNS Credentials Evaluation Service (CES), Certification Program, and VisaScreen® applications for US-bound nurses.',
    highlights: [
      'School transcript & license verification coordination',
      'VisaScreen® certificate application support',
      'Error-free filing to avoid costly delays',
    ],
  },
  {
    id: 'visa-sa',
    title: 'Visa Application (South Africa & International)',
    category: 'Travel & Visa',
    image: '/images/photo-travel-visa.jpg',
    summary:
      'Professional visa documentation, appointment scheduling, and application packaging for South Africa (including NCLEX exam travel) and other global destinations.',
    highlights: [
      'South Africa tourist, exam-visit, and study visas',
      'UK, Canada, US, and Schengen visa advisory',
      'Document review and interview readiness coaching',
    ],
  },
  {
    id: 'travel-bookings',
    title: 'Travel Bookings',
    category: 'Travel & Visa',
    image: '/images/photo-travel-visa.jpg',
    summary:
      'Stress-free travel packages including exam-center hotels, airport transfers, travel insurance, and itinerary planning for test takers and families.',
    highlights: [
      'Hotel reservations near Pearson VUE test centers',
      'Airport pickup & travel insurance arrangements',
      'Curated holiday and relocation travel packages',
    ],
  },
  {
    id: 'flight-bookings',
    title: 'Flight Bookings',
    category: 'Travel & Visa',
    image: '/images/photo-licensure.jpg',
    summary:
      'Competitive domestic and international flight ticketing with flexible rebooking options for nurses traveling for exams, interviews, or relocation.',
    highlights: [
      'Best-value international & local airfares',
      'Flexible ticket changes for exam rescheduling',
      'Dedicated WhatsApp travel support',
    ],
  },
  {
    id: 'immigration',
    title: 'Immigration Consultation Services / Pathways',
    category: 'Immigration',
    image: '/images/photo-consultation.jpg',
    summary:
      'Structured consultation on legal nursing migration pathways—from Express Entry and Provincial Nominee Programs to EB-3 sponsorship and work permits.',
    highlights: [
      'Personalized country & pathway eligibility assessment',
      'Timeline planning: Exams → Registration → Relocation',
      'Family relocation & settlement guidance',
    ],
  },
];

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'tm-1',
    name: 'Nurse Chioma Okafor',
    credentials: 'RN, BSN, MSN',
    role: 'Founder & Lead NCLEX-RN Educator',
    initials: 'CO',
    photo: '/images/team-1.jpg',
    specialty: 'Clinical Judgment & Medical-Surgical Nursing',
    bio: 'A licensed Registered Nurse with over 10 years of acute-care bedside and nursing education experience. She founded POGI Academy to bridge the gap for internationally educated nurses preparing for the Next Generation NCLEX-RN and global licensure.',
  },
  {
    id: 'tm-2',
    name: 'Dr. Tunde Adeyemi',
    credentials: 'RN, PhD (Nursing)',
    role: 'Director of Curriculum & Pharmacology',
    initials: 'TA',
    photo: '/images/team-2.jpg',
    specialty: 'Pharmacology & Critical Care',
    bio: 'Specializes in clinical pharmacology, test-taking strategy, and NGN unfolding case studies. He oversees question quality assurance and aligns POGI Academy’s question bank with the latest NCSBN test plan.',
  },
  {
    id: 'tm-3',
    name: 'Amina Bello',
    credentials: 'BA, CELTA',
    role: 'Head of IELTS & English Coaching',
    initials: 'AB',
    photo: '/images/team-3.jpg',
    specialty: 'Academic IELTS for Healthcare Professionals',
    bio: 'Certified English language instructor with 8+ years coaching nurses and doctors to achieve Band 7.0–8.5 scores on their first attempt through structured writing clinics and mock speaking interviews.',
  },
  {
    id: 'tm-4',
    name: 'David Mensah',
    credentials: 'MSc, Global Mobility Advisor',
    role: 'Licensing, Visa & Travel Operations Lead',
    initials: 'DM',
    photo: '/images/team-4.jpg',
    specialty: 'CNO, US BON, CGFNS & Travel Logistics',
    bio: 'Guides nurses through CGFNS, NNAS/CNO, and US State Board filings, and coordinates South Africa exam visas, flight bookings, and relocation travel pathways.',
  },
];

/**
 * Industry-standard NCLEX subscription tiers (modeled on UWorld / Archer / Kaplan windows).
 * No free plan: paid activation is required for full NCLEX-RN Question Bank access.
 */
export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: '30d',
    name: '30-Day Intensive',
    durationDays: 30,
    priceNGN: 45000,
    priceUSD: 49,
    features: [
      '30 days full access to the NCLEX-RN Question Bank',
      'All 7 Next Generation NCLEX (NGN) item types',
      'Unfolding clinical judgment case studies',
      'Practice (Tutor) & Timed Exam modes',
      'Client Needs & NCJMM performance analytics',
    ],
  },
  {
    id: '60d',
    name: '60-Day Standard',
    durationDays: 60,
    badge: 'Most Popular',
    priceNGN: 75000,
    priceUSD: 85,
    features: [
      '60 days full access to the NCLEX-RN Question Bank',
      'All NGN item types & unfolding case studies',
      'Unlimited Practice & Timed Mock Exams',
      'Detailed option-by-option RN rationales',
      'Priority WhatsApp study support',
    ],
  },
  {
    id: '90d',
    name: '90-Day Comprehensive',
    durationDays: 90,
    badge: 'Best Value',
    priceNGN: 105000,
    priceUSD: 119,
    features: [
      '90 days full access to the NCLEX-RN Question Bank',
      'All future question batches added automatically',
      'Full Client Needs & NCJMM readiness tracking',
      'Unlimited resets and review of missed questions',
      '15-minute licensure pathway check-in',
    ],
  },
  {
    id: '180d',
    name: '180-Day Complete',
    durationDays: 180,
    priceNGN: 175000,
    priceUSD: 199,
    features: [
      '6 full months of NCLEX-RN Question Bank access',
      'Ideal for students preparing alongside clinicals or work',
      'All NGN item types, case studies & new batches',
      'Comprehensive analytics & unlimited exam retakes',
      'Priority consultation discount on CGFNS / BON / CNO',
    ],
  },
];

export const NIGERIAN_ACCOUNTS: BankAccount[] = [
  {
    label: 'Nigerian Students (NGN Transfer)',
    currency: 'NGN (₦)',
    bankName: 'Guaranty Trust Bank (GTBank) — Placeholder',
    accountName: 'POGI Academy Educational Services',
    accountNumber: '0123456789',
    note: 'Use your registered email or full name as the transfer narration.',
  },
  {
    label: 'Nigerian Students (Alternative NGN Bank)',
    currency: 'NGN (₦)',
    bankName: 'Access Bank Plc — Placeholder',
    accountName: 'POGI Academy Educational Services',
    accountNumber: '0987654321',
    note: 'Submit your transaction reference below after transfer for rapid activation.',
  },
];

export const INTERNATIONAL_ACCOUNTS: BankAccount[] = [
  {
    label: 'International Students (USD Wire / ACH)',
    currency: 'USD ($)',
    bankName: 'POGI International USD Domiciliary — Placeholder',
    accountName: 'POGI Academy Global Ltd',
    accountNumber: '20495817263',
    routingOrSwift: 'SWIFT: GTBINGLA / Routing: 021000021',
    note: 'Include your POGI Academy account email in the payment memo.',
  },
  {
    label: 'International Students (GBP / UK & Europe)',
    currency: 'GBP (£)',
    bankName: 'POGI UK Settlement Account — Placeholder',
    accountName: 'POGI Academy Global Ltd',
    accountNumber: '48291034 (Sort Code: 04-00-04)',
    routingOrSwift: 'IBAN: GB00POGI04000448291034',
    note: 'Equivalent USD amount accepted in GBP, CAD, or EUR.',
  },
];
