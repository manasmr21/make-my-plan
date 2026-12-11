import type { Industry, OnboardingData, RiskBand, RiskQuestion, RiskQuestionField } from '../types/mmp.ts';

export const FIRM = {
  name: 'Artha Advisory',
  regNo: 'INA000022251',
  bse: '2479',
  type: 'Non-Individual',
  address: 'Plot no. 604/2205/6799 & 603/2208/6800, At-Amalapada, Old Bus Stand, Angul, Bhubaneswar, Odisha, 759122',
  phone: '+91 77357-36380',
  email: 'contacts@arthaadvisoryia.com',
  web: 'www.arthaadvisoryia.com',
  po: ['Preetam Mohanty', '+91 77357-36380', 'contacts@arthaadvisoryia.com'],
  co: ['Subhalaxmi Raul', '+91 76098-87077', 'co@arthaadvisoryia.com'],
} as const;

export const Q = [
  [
    'How much % of monthly income are you saving currently?',
    [
      'Nil',
      'Less than 10%',
      '10% to 40%',
      'More than 40%',
    ],
  ],
  [
    'Where would you like to invest the majority of your surplus income?',
    [
      'Savings account / Fixed deposit',
      'EPF / PPF / NPS / Post Office Scheme',
      'Bonds / Debt Mutual Fund',
      'Direct Stock / Equity Mutual Fund',
      'Unlisted Shares / Crypto / Foreign Equity / P2P Lending',
    ],
  ],
  [
    'If the market goes down by 10%, what steps would you take?',
    [
      'Sell and exit',
      'Hold my investments',
      'Invest more',
    ],
  ],
  [
    'You have invested in a share that you expected to become a multi-bagger in 5 years. The share dips 30% after you have invested in it. What would you do now?',
    [
      'Sell',
      'Wait and watch',
      'Buy more',
    ],
  ],
  [
    'Which of the statements would best describe your level of knowledge as an investor?',
    [
      'I don’t understand any investment terminology',
      'I am not very familiar with investment options and financial planning',
      'I know and understand how to invest in stocks and mutual funds',
      'I know basic investment principles and trade in shares',
      'I have been an experienced investor and able to explain terms like Alpha, Beta, Standard Deviation and Technical Analysis',
    ],
  ],
  [
    'When it comes to investing in stocks, bonds, mutual funds and ETFs, I would consider myself:',
    [
      'Very inexperienced',
      'Somewhat inexperienced',
      'Somewhat experienced',
      'Experienced',
      'Very experienced',
    ],
  ],
  [
    'Generally, I prefer investments with little or no fluctuations in value, and I am willing to accept the lower return associated with these investments.',
    [
      'Strongly agree',
      'Agree',
      'Somewhat agree',
      'Disagree',
      'Strongly disagree',
    ],
  ],
  [
    'Which of the below describes your awareness?',
    [
      'I never read the finance section of the newspaper or follow any online finance content or news',
      'I follow my portfolio value and the market index regularly',
      'I closely follow and read most business and finance articles and follow the companies I have invested in',
    ],
  ],
  [
    'In how many years would you have met all your financial commitments (retirement and other goals)?',
    [
      'More than 20 years',
      '10 to 20 years',
      '5 to 10 years',
      'Less than 5 years',
    ],
  ],
  [
    'What is your approach to taking a financial decision?',
    [
      'Take a random guess',
      'Seek friendly advice',
      'Take an educated guess',
      'Analyse various options with calculation, cost-benefit, opportunity cost, etc.',
    ],
  ],
  [
    'Excluding your house, your savings including your EPF and NPS would:',
    [
      'Hardly be anything significant',
      'Be less than 6 months of take-home income',
      'Be between 6 to 15 months of take-home income',
      'Be between 16 to 36 months of take-home income',
      'Be more than 36 months of take-home income',
    ],
  ],
  [
    'Do you own a house?',
    [
      'I live in a rented or company house',
      'I live in my parents’ house',
      'I have a house but I will buy a better one in future',
      'I own a house and I will keep it',
    ],
  ],
  [
    'When do you expect to start withdrawing your investments?',
    [
      'Less than 3 years',
      'Between 3 to 7 years',
      'More than 7 years',
    ],
  ],
  [
    'What percentage of your total net worth do you feel comfortable investing in higher-risk assets (small-cap stocks, unlisted shares, P2P lending, crypto coins)?',
    [
      'Less than 20%',
      '20% to 50%',
      'More than 50%',
    ],
  ],
  [
    'What factor is most important to you while choosing an investment?',
    [
      'Preservation of capital (invested amount)',
      'Regular income',
      'Regular income and marginal capital appreciation',
      'Highest potential return',
    ],
  ],
] as const satisfies readonly RiskQuestion[];

export const CAT = [
  {
    min: 30,
    max: 50,
    name: 'Conservative',
    mmp: 'Conservative',
    desc: 'Prefers safety, with a low tolerance for losses.',
    strategy: 'Fixed income, with low or no exposure to equity depending on goal feasibility (index funds, large-cap allocation). Capital protection is the primary intention.',
    p: ['A', 'C', 'F'],
  },
  {
    min: 51,
    max: 70,
    name: 'Moderate',
    mmp: 'Moderate',
    desc: 'A balanced approach to risk, with some equity allocation.',
    strategy: 'Large-cap equity, a small allocation to small and mid-cap, and a debt mix.',
    p: ['B', 'D', 'G'],
  },
  {
    min: 71,
    max: 95,
    name: 'Moderately aggressive',
    mmp: 'Aggressive',
    desc: 'A high allocation to equity, with some debt.',
    strategy: 'Large-cap equity, small and mid-cap, some debt, and exposure to global markets.',
    p: ['B', 'E', 'H'],
  },
  {
    min: 96,
    max: 120,
    name: 'Very aggressive',
    mmp: 'Aggressive',
    desc: 'Seeks high returns and tolerates volatility.',
    strategy: 'Growth stocks, sectoral funds, alternatives, small and mid-cap, global markets and specialised investment funds.',
    p: ['B', 'E', 'H'],
  },
] as const satisfies readonly RiskBand[];

export const RISK_COLORS = ['#6E9C84', '#C9A24B', '#C47A3A', '#9C3B2E'] as const;

export const HORIZON = [
  ['Short-term portfolio', 'Goals up to 3 years away, such as a holiday'],
  ['Medium-term portfolio', 'Goals 3 to 7 years away, such as a car'],
  ['Long-term portfolio', 'Goals over 7 years away, such as retirement'],
] as const;

export const HEALTH = [
  ['ICICI Elevate', 'Aditya Birla Activ One Max', 'Niva Bupa ReAssure 3.0'],
  ['HDFC Ergo OptimaSecure+', 'Aditya Birla Activ One Max', 'Niva Bupa ReAssure 3.0'],
  ['HDFC Ergo OptimaSecure+', 'Niva Bupa ReAssure 3.0', 'SBI General Super Health Platinum Infinite'],
] as const;

export const HFEAT = [
  'No room rent cap',
  'Day care procedures',
  'Domiciliary hospitalisation',
  'Refill (restore) benefit',
  'Emergency road ambulance',
  '60 days pre and 180 days post hospitalisation cover',
  'Modern treatments',
  'Non-payable items covered',
  'No co-payment',
  'Deductibles, only if required',
  'Nearby hospitals in the insurer’s network',
] as const;

export const TERM = [
  [
    'ICICI Pru iProtect Smart Plus',
    [
      'Four variant options',
      'Accidental death benefit up to ₹2 crore',
      'Critical illness benefit',
      'Life stage benefit: marriage, child birth or adoption, home loan',
      'Terminal illness benefit',
      'HIV/AIDS covered',
      'Insta payout',
      'Premium deferment up to 12 months',
      'Smart exit benefit',
    ],
  ],
  [
    'HDFC Life Click 2 Protect Supreme Plus',
    [
      'Premium deferment up to 12 months',
      'Critical illness waiver add-on',
      'Parent Secure and Parent Protect care',
      'Spouse cover add-on',
      'Terminal illness benefit up to age 80',
      'Return of premium option add-on',
      'Accidental death benefit add-on',
    ],
  ],
  [
    'Axis Max Life Smart Term Plan Plus',
    [
      '6 plan variants',
      'Insta payment',
      'Critical illness and disability rider, 64 conditions, up to ₹40 lakh',
      '200% premium return with special exit value',
      'Optional women’s benefits',
      'Income protection cover',
      'Inbuilt terminal illness cover',
      'Accidental death benefit add-on',
    ],
  ],
] as const;

export const PA = [
  [
    'Niva Bupa Personal Accident',
    [
      'Cover from ₹5 lakh to ₹10 crore',
      'Emergency accidental hospitalisation',
      'Emergency road ambulance',
      'Loan protector',
      'Adventure sports cover',
      'Children’s education cover',
      'Children’s marriage cover',
      'Comatose cover and burn benefit',
      'Bonus on sum assured',
      'Elderly care',
      'Modifications to home or vehicle',
    ],
  ],
  [
    'Aditya Birla Activ Secure Plan',
    [
      'Cover from ₹5 lakh to ₹20 crore',
      'Optional emergency accidental hospitalisation',
      'Emergency road ambulance',
      'Loan protector',
      'Adventure sports cover',
      'Children’s education cover',
      'Children’s marriage not covered',
      'Comatose cover',
      'Inbuilt bonus on sum assured',
      'Burn benefit',
    ],
  ],
  [
    'ICICI Lombard Family Shield',
    [
      'Cover from ₹5 lakh to ₹1 crore',
      'Emergency accidental hospitalisation',
      'Emergency road ambulance',
      'Loan protector available',
      'Adventure sports covered',
      'Children’s education cover',
      'Children’s marriage not covered',
      'Comatose cover',
      'Bonus on sum assured',
      'Comparatively cheaper',
      'Assault, mysterious disappearance and burn benefits',
    ],
  ],
] as const;

export const INDUSTRY = {
  'Dying/Few Jobs': { m: 3, t: 'Shrinking industry, few jobs' },
  'Dying/Many Jobs': { m: 1, t: 'Shrinking industry, many jobs' },
  'Growing/Few Jobs': { m: 1, t: 'Growing industry, few jobs' },
  'Growing/Many Jobs': { m: 0, t: 'Growing industry, many jobs' },
} as const satisfies Record<Industry, { m: number; t: string }>;

export const IND_OPTS = [
  ['Dying/Few Jobs', 'Dying industry, few jobs'],
  ['Dying/Many Jobs', 'Dying industry, many jobs'],
  ['Growing/Few Jobs', 'Growing industry, few jobs'],
  ['Growing/Many Jobs', 'Growing industry, many jobs'],
] as const satisfies readonly (readonly [Industry, string])[];

export const ASSUMP = { inflation: 0.07, equity: 0.12, termRound: 500000 } as const;

export const IMPL = {
  health: 'If you can follow up with the insurer yourself, buy directly from the insurer’s website. If you want someone to support you during a claim, buy through an agent in your locality or a platform such as Ditto or Policybazaar.',
  protect: 'Buy directly from the insurer’s website. You can also use a platform such as Ditto or Policybazaar.',
  invest: 'Always buy direct plans of mutual funds, not regular plans, and choose the growth option, not IDCW. Prefer low-cost platforms that offer direct plans, or use MF Central.',
};

export const STATES = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam',
  'Bihar', 'Chandigarh', 'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka',
  'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh',
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Puducherry', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
  'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
] as const;

export const STD_WARN = 'Investment in securities market are subject to market risks. Read all the related documents carefully before investing.';
export const IAASB_TXT = 'Registration granted by SEBI, enlistment with IAASB and certification from NISM in no way guarantee performance of the IA or provide any assurance of returns to investors.';

export const RISK_QUESTION_FIELDS = Q.map((_, index) => `q${index}` as RiskQuestionField);

export const SAMPLE: OnboardingData = {
  name: 'Rahul',
  age: '27',
  inc_post: '960000',
  metro: 'Yes',
  mexp: '32000',
  emi: '8000',
  ret_age: '60',
  loan: '400000',
  goal: '2500000',
  cover: '0',
  assets: '350000',
  dep: 'Yes',
  ind4: 'Growing/Many Jobs',
  src: 'Salary',
  nsrc: '1',
  q0: 3,
  q1: 4,
  q2: 2,
  q3: 2,
  q4: 3,
  q5: 3,
  q6: 3,
  q7: 2,
  q8: 1,
  q9: 4,
  q10: 2,
  q11: 2,
  q12: 3,
  q13: 2,
  q14: 3,
};
