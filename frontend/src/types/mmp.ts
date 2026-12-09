export type YesNo = 'Yes' | 'No';
export type Industry = 'Dying/Few Jobs' | 'Dying/Many Jobs' | 'Growing/Few Jobs' | 'Growing/Many Jobs';
export type IncomeSource = 'Salary' | 'Business';
export type NumericInput = string | number;
export type RiskAnswer = 1 | 2 | 3 | 4 | 5;
export type RiskQuestionIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14;
export type RiskQuestionField = `q${RiskQuestionIndex}`;
export type RiskAnswers = Partial<Record<RiskQuestionField, NumericInput>>;
export type RiskQuestion = readonly [question: string, options: readonly string[]];
export type PortfolioKey = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';

export interface RiskBand {
  min: number;
  max: number;
  name: string;
  mmp: 'Conservative' | 'Moderate' | 'Aggressive';
  desc: string;
  strategy: string;
  p: readonly [PortfolioKey, PortfolioKey, PortfolioKey];
}

export interface FinancialInputs {
  age?: NumericInput;
  inc_post?: NumericInput;
  metro?: YesNo | '';
  mexp?: NumericInput;
  emi?: NumericInput;
  ret_age?: NumericInput;
  loan?: NumericInput;
  goal?: NumericInput;
  cover?: NumericInput;
  assets?: NumericInput;
  dep?: YesNo | '';
  ind4?: Industry | '';
  src?: IncomeSource | '';
  nsrc?: NumericInput;
}

export type AdviceInputs = FinancialInputs & RiskAnswers;

export interface EmergencyFundInputs {
  dep?: YesNo | '';
  ind?: Industry | '';
  src?: IncomeSource | '';
  nsrc?: NumericInput;
}

export interface EmergencyFundPart {
  lab: string;
  m: number;
}

export interface EmergencyFundResult {
  parts: EmergencyFundPart[];
  months: number;
}

export interface AdviceResult {
  age: number;
  inc: number;
  metro: boolean;
  exp: number;
  emi: number;
  ret: number;
  loan: number;
  goal: number;
  cover: number;
  assets: number;
  netWorth: number;
  outflow: number;
  ef: EmergencyFundResult;
  fund: number;
  hb: 0 | 1 | 2;
  hcover: number;
  pa: number;
  hlv: number;
  need: number;
  termCover: number;
  score: number | null;
  cat: RiskBand | null;
}

export interface FeeBreakup {
  fee: number;
  tax: number;
  gw: number;
  total: number;
}

export interface PaymentDetails {
  status: string;
  date: string;
  time: string;
  mode: string;
  ref: string;
  fee: number;
  tax: number;
  gatewayCharges: number;
  total: number;
  receiptNo: string;
}

export type OnboardingStep = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type ProviderResultSource = 'demo' | 'live';
export type OnboardingTimestamps = Partial<
  Record<'details' | 'score' | 'profile' | 'kyc' | 'agview' | 'agree' | 'pay' | 'report' | 'survey', string>
>;

export type OnboardingData = AdviceInputs & {
  name?: string;
  pan?: string;
  dob?: string;
  gender?: string;
  fsn?: string;
  state?: string;
  city?: string;
  pin?: string;
  mobile?: string;
  email?: string;
  consent?: boolean;
  elig?: boolean;
  scored?: boolean;
  kc?: boolean;
  kyc?: '' | 'idle' | 'checking' | 'demo' | 'not' | 'complied';
  kycAt?: string;
  kycErr?: boolean;
  agree?: boolean;
  esign?: boolean;
  esigning?: boolean;
  esignErr?: boolean;
  esignRequestId?: string;
  paid?: boolean;
  paying?: '' | 'wait' | 'demo';
  payFail?: boolean;
  paymentRequestId?: string;
  pay?: PaymentDetails;
  providerResults?: Partial<Record<'kyc' | 'esign' | 'payment', ProviderResultSource>>;
  finalised?: boolean;
  ts?: OnboardingTimestamps;
};

export interface ConsultationData {
  name: string;
  mobile: string;
  email: string;
  city: string;
  need: string;
  message: string;
  consent: boolean;
}

export type ValidationError<Field extends string = string> = [field: Field, message: string];

export interface TrafficSource {
  source: string;
  medium: string;
  campaign: string;
}

export interface PortfolioHolding {
  name: string;
  weight: number;
}

export type ComplaintCell = NumericInput | null;
export type ComplaintRow = [ComplaintCell, ComplaintCell, ComplaintCell, ComplaintCell, ComplaintCell, ComplaintCell];

export interface SiteConfig {
  endpoint: string;
  kycEndpoint: string;
  esignEndpoint: string;
  paymentEndpoint: string;
  fee: number;
  gstPct: number;
  gatewayPct: number;
  surveyUrl: string;
  reviewUrl: string;
  agreementHTML: string;
  portfolios: Record<PortfolioKey, PortfolioHolding[]>;
  complaints: {
    month: string;
    rows: ComplaintRow[] | null;
    impersonation: string;
  };
}
