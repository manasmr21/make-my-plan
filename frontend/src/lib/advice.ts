import { CFG } from '../config/site.ts';
import { ASSUMP, CAT, INDUSTRY, Q, RISK_QUESTION_FIELDS } from '../data/policy.ts';
import type {
  AdviceInputs,
  AdviceResult,
  EmergencyFundInputs,
  EmergencyFundPart,
  EmergencyFundResult,
  FeeBreakup,
  NumericInput,
  RiskAnswer,
  RiskBand,
  SiteConfig,
} from '../types/mmp.ts';

export function band(score: number | null): RiskBand | null {
  return score === null ? null : CAT.find(({ min, max }) => score >= min && score <= max) ?? null;
}

export function parseRiskAnswer(value: NumericInput | undefined, questionIndex: number): RiskAnswer | null {
  const answer = Number(value);
  const options = Q[questionIndex]?.[1].length ?? 0;
  return Number.isInteger(answer) && answer >= 1 && answer <= options ? answer as RiskAnswer : null;
}

export function riskScore(answers: readonly (NumericInput | undefined)[]): number | null {
  let total = 0;
  for (let index = 0; index < Q.length; index++) {
    const answer = parseRiskAnswer(answers[index], index);
    if (answer === null) return null;
    total += answer * 2;
  }
  return total;
}

export const ANNUAL_REAL_RETURN = (1 + ASSUMP.equity) / (1 + ASSUMP.inflation) - 1;

export function hlv(expenses: number, age: number, retirementAge: number): number {
  const monthlyRate = ANNUAL_REAL_RETURN / 12;
  const months = Math.max(0, retirementAge - age) * 12;
  if (!months || !expenses) return 0;
  return expenses * (1 - Math.pow(1 + monthlyRate, -months)) / monthlyRate;
}

export function efMonths(input: EmergencyFundInputs): EmergencyFundResult {
  const parts: EmergencyFundPart[] = [
    { lab: 'Starting point', m: 1 },
    input.dep === 'Yes' ? { lab: 'Family depends on you', m: 3 } : { lab: 'No dependents', m: 0 },
  ];

  const industry = input.ind ? INDUSTRY[input.ind] : undefined;
  if (industry) parts.push({ lab: industry.t, m: industry.m });

  if (input.src === 'Business') {
    parts.push({ lab: 'Business income', m: 5 });
  } else {
    switch (String(input.nsrc || '1')) {
      case '1':
        parts.push({ lab: 'One income source', m: 3 });
        break;
      case '2':
        parts.push({ lab: 'Two income sources', m: 1 });
        break;
      default:
        parts.push({ lab: 'Three income sources', m: 0 });
    }
  }

  return { parts, months: parts.reduce((total, part) => total + part.m, 0) };
}

export function healthBand(income: number): AdviceResult['hb'] {
  if (income <= 500000) return 0;
  return income <= 1500000 ? 1 : 2;
}

export function healthCover(income: number, metro: boolean): number {
  if (income > 1500000) return metro ? 2500000 : 1500000;
  return metro ? 1500000 : 1000000;
}

export function paCover(income: number): number {
  if (income < 750000) return 0;
  return income <= 1500000 ? 5000000 : 10000000;
}

function positiveInput(value: NumericInput | undefined): number {
  const number = Number.parseFloat(String(value));
  return Number.isFinite(number) && number > 0 ? number : 0;
}

export function calculateAdvice(data: AdviceInputs): AdviceResult {
  const age = Number(data.age) || 0;
  const inc = positiveInput(data.inc_post);
  const metro = data.metro === 'Yes';
  const exp = positiveInput(data.mexp);
  const emi = positiveInput(data.emi);
  const ret = positiveInput(data.ret_age);
  const loan = positiveInput(data.loan);
  const goal = positiveInput(data.goal);
  const cover = positiveInput(data.cover);
  const assets = positiveInput(data.assets);

  const lifeValue = hlv(exp, age, ret);
  const need = lifeValue + loan + goal - cover - assets;
  const termCover = need > 0 ? Math.ceil(need / ASSUMP.termRound) * ASSUMP.termRound : 0;
  const ef = efMonths({ dep: data.dep, ind: data.ind4, src: data.src, nsrc: data.nsrc });
  const outflow = exp + emi;
  const score = riskScore(RISK_QUESTION_FIELDS.map((field) => data[field]));

  return {
    age, inc, metro, exp, emi, ret, loan, goal, cover, assets, ef, outflow, score, need, termCover,
    netWorth: assets - loan,
    fund: ef.months * outflow,
    hb: healthBand(inc),
    hcover: healthCover(inc, metro),
    pa: paCover(inc),
    hlv: lifeValue,
    cat: band(score),
  };
}

export function feeBreakup(config: Pick<SiteConfig, 'fee' | 'gstPct' | 'gatewayPct'> = CFG): FeeBreakup {
  const fee = Number(config.fee) || 0;
  const tax = Math.round(fee * config.gstPct) / 100;
  const gw = Math.round((fee + tax) * (Number(config.gatewayPct) || 0)) / 100;
  const total = Math.round((fee + tax + gw) * 100) / 100;
  return { fee, tax, gw, total };
}
