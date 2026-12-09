import { CFG } from '../config/site.ts';
import { ASSUMP, CAT, FIRM, HEALTH, HFEAT, HORIZON, IAASB_TXT, IMPL, PA, RISK_COLORS, STD_WARN, TERM } from '../data/policy.ts';
import type { EmergencyFundResult, OnboardingData } from '../types/mmp.ts';
import { calculateAdvice } from './advice.ts';
import { clamp, documentBase, escapeHtml as esc, fmtDate, inr, inr2, inrShort, pct, planReference } from './formatters.ts';

const MARK=`<svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true"><path d="M8 35V19a12 12 0 0 1 24 0v16" fill="none" stroke="#C9A24B" stroke-width="2.6" stroke-linecap="round"/><path d="M20 35V22.5" stroke="#1E5B47" stroke-width="2.4" stroke-linecap="round"/><path d="M20 26.2c0-4.2 3.2-6.6 7.6-6.6 0 4.4-3.2 6.6-7.6 6.6z" fill="#1E5B47"/><path d="M20 29.6c0-3.2-2.5-5-5.8-5 0 3.3 2.5 5 5.8 5z" fill="#1E5B47"/></svg>`;
const DOC_CSS=`@page{size:A4;margin:12mm}*{box-sizing:border-box}html,body{margin:0}body{font:9.6pt/1.42 "DM Sans",system-ui,-apple-system,"Segoe UI",sans-serif;color:#14211B;background:#E4E9E4;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.bar{position:sticky;top:0;z-index:5;display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;justify-content:space-between;padding:10px 20px;background:#10231C;color:#EEF2EC;font-size:14px}.bar button{background:#C9A24B;border:0;color:#10231C;font:700 14px "DM Sans",sans-serif;padding:10px 20px;border-radius:999px;cursor:pointer}
.sheet{width:210mm;min-height:297mm;margin:20px auto;background:#fff;padding:13mm 14mm 10mm;box-shadow:0 4px 24px rgba(0,0,0,.12);display:flex;flex-direction:column;position:relative}
h1,h2,h3{font-family:"Cormorant Garamond",Georgia,serif;font-weight:600;margin:0;font-variant-numeric:lining-nums;color:#14211B}p{margin:0 0 6px}ul,ol{margin:0}
.dh{display:flex;justify-content:space-between;align-items:center;gap:20px;padding-bottom:9px;border-bottom:2px solid #1E5B47}.db{display:flex;align-items:center;gap:9px}.db b{display:block;font:600 15pt/1 "Cormorant Garamond",Georgia,serif;color:#1E5B47}.db small{font-size:7.8pt;color:#4F5E57}.dm{text-align:right;font-size:8pt;color:#4F5E57;line-height:1.35}.dm b{display:block;font:600 11.5pt "Cormorant Garamond",Georgia,serif;color:#14211B}
.body{flex:1;padding-top:12px;display:flex;flex-direction:column;gap:12px}.df{display:flex;justify-content:space-between;gap:16px;border-top:1px solid #D3DCD5;padding-top:6px;margin-top:10px;font-size:7.4pt;color:#5A6962}
h1.t{font-size:23pt;line-height:1.05}.lede{color:#43534C;margin-top:4px}.facts{display:flex;flex-wrap:wrap;gap:4px 26px;margin-top:8px}.facts dt{font-size:7.6pt;color:#5A6962}.facts dd{margin:0;font-weight:700}
.sh{font-size:12.5pt;margin-bottom:5px}.two{display:grid;grid-template-columns:78mm 1fr;gap:8mm;align-items:end}.cat b{font-size:12.5pt;color:#1E5B47}
.meter{position:relative;padding-top:16px}.meter-pin{position:absolute;top:0;transform:translateX(-50%);font-size:7.6pt;font-weight:700;line-height:1}.meter-pin::after{content:"";display:block;width:0;height:0;margin:2px auto 0;border-left:4px solid transparent;border-right:4px solid transparent;border-top:5px solid #14211B}.meter-track{display:flex;gap:2px;height:7px}.meter-track i{display:block;border-radius:2px}.meter-lab{display:flex;gap:2px;margin-top:4px;font-size:6.8pt;color:#5A6962;line-height:1.2}.meter-lab span.on{color:#14211B;font-weight:700}
.figs{display:grid;grid-template-columns:repeat(6,1fr);gap:4mm}.figs .k{font-size:7.6pt;color:#43534C}.figs .v{font-size:12pt;font-weight:700;margin-top:1px}.figs .s{font-size:7pt;color:#5A6962}
.glance{background:#E7EFEA;border-radius:8px;padding:9px 12px}.gl{display:grid;grid-template-columns:repeat(5,1fr);gap:4mm}.gl .k{font-size:7.8pt;font-weight:700;color:#43534C}.gl .v{font:600 16pt/1.1 "Cormorant Garamond",Georgia,serif;margin-top:2px;font-variant-numeric:lining-nums}.gl .s{font-size:7pt;color:#43534C}
.step{display:grid;grid-template-columns:8mm 1fr;gap:3mm}.no{width:7mm;height:7mm;border-radius:50%;background:#1E5B47;color:#fff;display:grid;place-items:center;font:700 10pt "DM Sans",sans-serif}.step h2{font-size:14pt;margin:1px 0 4px}
.months{display:flex;flex-wrap:wrap;gap:6px 12px;margin-top:6px}.mg .bl{display:flex;gap:2px}.mg .bl i{display:block;width:4.6mm;height:4.6mm;border-radius:1mm;background:#1E5B47}.mg:first-child .bl i{background:#C9A24B}.mg .lb{font-size:7pt;color:#43534C;margin-top:2px;max-width:30mm;line-height:1.2}.mg.zero .lb{padding-top:5mm;color:#5A6962}
.ins{display:grid;grid-template-columns:1.25fr 1.1fr .85fr;gap:5mm;margin-top:6px}.ins>div{border-top:2px solid #1E5B47;padding-top:6px}.ins h3{font:700 10pt "DM Sans",sans-serif}.ins .w{font-size:7.8pt;color:#43534C}.cov{font:600 16pt/1.1 "Cormorant Garamond",Georgia,serif;margin:5px 0 2px;font-variant-numeric:lining-nums}.cov small{font:600 7.6pt "DM Sans",sans-serif;color:#43534C;margin-left:3px}.ins h4{font-size:8pt;margin:6px 0 2px}.ins ol{padding-left:4mm;font-size:8.4pt}.feat{list-style:none;padding:0;columns:2;column-gap:3mm;font-size:7.4pt}.feat li{padding-left:3mm;position:relative;margin-bottom:1px;break-inside:avoid}.feat li::before{content:"✓";position:absolute;left:0;color:#1E5B47;font-weight:700}
.calc{width:100%;border-collapse:collapse;font-size:7.8pt;margin-top:3px}.calc td{padding:1px 0;color:#43534C}.calc td.n{text-align:right;color:#14211B;white-space:nowrap}.calc tr.tot td{border-top:1px solid #14211B;font-weight:700;color:#14211B;padding-top:2px}.fn{font-size:6.9pt;color:#5A6962;margin-top:3px}
.pf{display:grid;grid-template-columns:repeat(3,1fr);gap:5mm;margin-top:6px}.pf>div{border-top:2px solid #1E5B47;padding-top:6px}.pf h3{font:700 10pt "DM Sans",sans-serif}.pf .hz{font-size:7.8pt;color:#43534C}.pf .pn{font:600 18pt/1.1 "Cormorant Garamond",Georgia,serif;color:#1E5B47;margin:4px 0}.pf table{width:100%;border-collapse:collapse;font-size:8pt}.pf td{border-bottom:1px solid #E1E7E2;padding:2px 0}.pf td.n{text-align:right;font-weight:700}.pf .empty{font-size:7.8pt;color:#43534C}
.impl{display:grid;grid-template-columns:repeat(3,1fr);gap:5mm;margin-top:4px}.impl>div{border-top:1px solid #D3DCD5;padding-top:5px}.impl h3{font:700 9pt "DM Sans",sans-serif;margin-bottom:2px}.impl p{font-size:8.4pt}
.note{background:#E7EFEA;border-radius:8px;padding:8px 12px;font-size:8.8pt}.warn{font-weight:700;border-left:3px solid #1E5B47;background:#E7EFEA;padding:5px 10px;font-size:9.4pt}
.disc ul{font-size:7.6pt;color:#43534C;padding-left:4mm;margin:6px 0}.reg{display:grid;grid-template-columns:repeat(3,1fr);gap:4px 14px;font-size:7.2pt;border-top:1px solid #D3DCD5;padding-top:6px;margin:0}.reg dt{font-weight:700}.reg dd{margin:0 0 4px;color:#43534C}
table.kvt{width:100%;border-collapse:collapse;font-size:9.4pt}table.kvt td{padding:7px 0;border-bottom:1px solid #E1E7E2;vertical-align:top}table.kvt td.n{text-align:right;font-variant-numeric:tabular-nums}table.kvt tr.tot td{border-top:2px solid #14211B;border-bottom:0;font-weight:700;font-size:11pt}
.agt ol{padding-left:5mm}.agt li{margin-bottom:5px}.sig{display:grid;grid-template-columns:1fr 1fr;gap:8mm;margin-top:14px}.sig>div{border:1.5px solid #1E5B47;border-radius:8px;padding:9px 12px}.sig b{display:block;color:#1E5B47}
.demo::before{content:"DEMO: NOT A VALID DOCUMENT";position:fixed;top:48%;left:50%;transform:translate(-50%,-50%) rotate(-28deg);font:700 46px "DM Sans",sans-serif;color:rgba(163,40,31,.12);white-space:nowrap;pointer-events:none;z-index:9}
@media print{
  body{background:#fff}
  .bar{display:none}
  .sheet{width:auto;min-height:calc(297mm - 24mm);margin:0;padding:0;box-shadow:none;break-after:page}
  .sheet:last-child{break-after:auto}
  .report-start{line-height:1.34}
  .report-start .body{gap:8px}
  .report-start .facts{margin-bottom:4px}
}`;

function documentShell(title: string, sheets: string, demo: boolean): string {
  return `<!DOCTYPE html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&family=DM+Sans:wght@400;700&display=swap" rel="stylesheet"><style>${DOC_CSS}</style></head><body class="${demo?'demo':''}"><div class="bar"><span>${esc(title)}.pdf: choose “Save as PDF” in the print window.</span><button type="button" onclick="window.print()">Save as PDF</button></div>${sheets}</body></html>`;
}

function documentHeader(right: string): string {
  return `<header class="dh"><div class="db">${MARK}<div><b>Make My Plan</b><small>A product of Artha Advisory</small></div></div><div class="dm">${right}</div></header>`;
}
function documentFooter(data: OnboardingData, page: number, pageCount: number): string {
  return `<footer class="df"><span>Artha Advisory | SEBI Reg. No. ${FIRM.regNo} | BSE Enlistment No. ${FIRM.bse}</span><span>Prepared for ${esc(data.name||'client')}. Confidential.</span><span>Page ${page} of ${pageCount}</span></footer>`;
}

function riskMeterHTML(score: number): string {
  const widths = CAT.map(({ min, max }) => {
    const start = min === 30 ? min : min - .5;
    const end = max === 120 ? max : max + .5;
    return ((end - start) / 90 * 100).toFixed(2);
  });
  const pin = clamp((score - 30) / 90 * 100, 3, 97).toFixed(2);
  const segments = widths.map((width, index) => `<i style="flex:0 0 calc(${width}% - 3px);background:${RISK_COLORS[index]}"></i>`);
  const labels = CAT.map(({ min, max, name }, index) => {
    const active = score >= min && score <= max ? 'on' : '';
    return `<span class="${active}" style="flex:0 0 calc(${widths[index]}% - 3px)">${name}<br>${min}–${max}</span>`;
  });
  return `<div class="meter" role="img" aria-label="Score ${score} on a scale of 30 to 120">
    <div class="meter-pin" style="left:${pin}%">${score}</div>
    <div class="meter-track">${segments.join('')}</div>
    <div class="meter-lab" aria-hidden="true">${labels.join('')}</div></div>`;
}

function monthsBreakdownHTML(fund: EmergencyFundResult): string {
  const groups = fund.parts.map(({ lab, m }, index) => {
    if (!m) return `<div class="mg zero"><div class="lb"><b>+0</b> ${esc(lab)}</div></div>`;
    const count = index === 0 ? String(m) : '+' + m;
    return `<div class="mg"><div class="bl">${'<i></i>'.repeat(m)}</div><div class="lb"><b>${count}</b> ${esc(lab)}</div></div>`;
  });
  return `<div class="months" role="img" aria-label="${fund.months} months in total">${groups.join('')}</div>`;
}

export function buildAgreementBody(data: OnboardingData): string {
  if (CFG.agreementHTML) return CFG.agreementHTML;
  const { cat } = calculateAdvice(data);
  return `<h3>Investment advisory agreement: key terms</h3>
  <p>Between <b>${esc(data.name||'the client')}</b> (PAN ${esc(String(data.pan||'').toUpperCase())}), the client, and <b>Artha Advisory</b>, a SEBI registered investment adviser (${FIRM.type}, Reg. No. ${FIRM.regNo}, BSE Enlistment No. ${FIRM.bse}), the adviser.</p>
  <ol>
    <li><b>Service.</b> The adviser will prepare a one-time Make My Plan financial plan for the client: a risk profile, an emergency fund amount, health, term life and personal accident insurance recommendations, and three model portfolios for short, medium and long-term goals.</li>
    <li><b>Risk profile.</b> The plan is based on the client’s risk profile${cat ? `, assessed as <b>${cat.name}</b>` : ''}, and on the information the client provides. The client confirms that this information is true and complete.</li>
    <li><b>Fee.</b> The client pays a one-time fee, with GST and any payment gateway charges shown before payment. The fee is paid only after this agreement is eSigned, and only through the adviser’s payment gateway.</li>
    <li><b>No commission or conflict.</b> The adviser receives no commission, directly or indirectly, on any product the client buys, and has no arrangement with any product provider.</li>
    <li><b>Implementation.</b> The client is free to implement the advice through any mode or platform. The adviser does not handle the client’s funds or securities.</li>
    <li><b>No assured returns.</b> ${STD_WARN} The adviser does not guarantee any return. ${IAASB_TXT}</li>
    <li><b>Insurance.</b> Insurance products, and advice on them, are not under the regulatory purview of SEBI.</li>
    <li><b>Duration.</b> The service ends when the client receives the Financial Plan report. The adviser does not monitor or update the plan after delivery, and the client is not an active client thereafter.</li>
    <li><b>Confidentiality.</b> The adviser keeps the client’s information confidential, except where disclosure is required by law or a regulator.</li>
    <li><b>Grievances.</b> Complaints go first to the grievance officer (${FIRM.po[0]}, ${FIRM.po[1]}, ${FIRM.po[2]}), who aims to resolve them within 21 working days, then to SEBI SCORES, and then to the SMART ODR portal.</li>
  </ol>`;
}

export function buildReportHTML(data: OnboardingData, now = new Date()): string {
  const result = calculateAdvice(data);
  const { cat, score } = result;
  if (!cat || score === null) throw new Error('A completed risk profile is required for the financial plan report.');

  const date = fmtDate(data.ts?.report);
  const reference = planReference(data, now);
  const ref = esc(reference);
  const incomeSources = data.nsrc === '3' ? '3 or more income sources' : data.nsrc === '2' ? '2 income sources' : '1 income source';
  const work = data.src === 'Business' ? 'Business income' : `Salaried, ${incomeSources}`;
  const city = `${data.city || '—'}${data.state ? ', ' + data.state : ''} (${result.metro ? 'metro' : 'non-metro'})`;
  const facts = [
    ['Age', `${result.age} years`],
    ['City', city],
    ['Work', work],
    ['Dependents', data.dep === 'Yes' ? 'Yes' : 'None'],
    ['Plan reference', reference],
  ].map(([label, value]) => `<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('');

  const figures = [
    ['Take-home income', inrShort(result.inc), 'a year, after tax'],
    ['Monthly expenses', inr(result.exp), 'excluding EMIs'],
    ['Monthly EMIs', inr(result.emi), result.emi ? 'loan repayments' : 'no loan repayments'],
    ['Total assets', inrShort(result.assets), 'what you own'],
    ['Loans outstanding', inrShort(result.loan), 'what you owe'],
    ['Net worth', inrShort(result.netWorth), 'assets minus loans'],
  ].map(([label, value, summary]) => `<div><div class="k">${label}</div><div class="v">${value}</div><div class="s">${summary}</div></div>`).join('');

  const glance = [
    ['1  Emergency fund', inrShort(result.fund), `${result.ef.months} months of outgoings`],
    ['2  Health insurance', inrShort(result.hcover), 'minimum sum insured'],
    ['2  Term life insurance', result.termCover ? inrShort(result.termCover) : 'Nil', result.termCover ? 'additional cover' : 'existing cover is enough'],
    ['2  Personal accident', result.pa ? inrShort(result.pa) : 'Nil', result.pa ? 'minimum cover' : 'not needed yet'],
    ['3  Model portfolios', cat.p.join(', '), 'short, medium, long term'],
  ].map(([label, value, summary]) => `<div><div class="k">${label}</div><div class="v">${value}</div><div class="s">${summary}</div></div>`).join('');

  const termItems: [string, number][] = [
    [`Expenses until retirement at ${result.ret}*`, result.hlv],
    ['Add: loans outstanding', result.loan],
    ['Add: dependents’ future goals', result.goal],
    ['Less: existing life cover', result.cover],
    ['Less: your assets', result.assets],
  ];
  const termRows = termItems.map(([label, value]) => `<tr><td>${label}</td><td class="n">${inrShort(value)}</td></tr>`).join('');

  const portfolios = cat.p.map((key, index) => {
    const [title, description] = HORIZON[index];
    const rows = (CFG.portfolios[key] ?? []).filter((row) => row?.name);
    const table = rows.map(({ name, weight }) => `<tr><td>${esc(name)}</td><td class="n">${esc(weight)}%</td></tr>`).join('');
    const holdings = table
      ? `<table>${table}</table>`
      : `<p class="empty">Funds and weights for Portfolio ${key} are set by our Investment thesis, reviewed every quarter, and shown as on the report date.</p>`;
    return `<div><h3>${title}</h3><p class="hz">${description}</p><p class="pn">Portfolio ${key}</p>${holdings}</div>`;
  }).join('');
  const reg=`<dl class="reg"><div><dt>Investment adviser</dt><dd>Artha Advisory (${FIRM.type})<br>SEBI Reg. No. ${FIRM.regNo}<br>BSE Enlistment No. ${FIRM.bse}</dd></div><div><dt>Registered office</dt><dd>${esc(FIRM.address)}<br>Tel ${FIRM.phone}, ${FIRM.email}</dd></div><div><dt>Principal Officer and grievance officer</dt><dd>${FIRM.po.join('<br>')}</dd></div><div><dt>Compliance Officer</dt><dd>${FIRM.co.join('<br>')}</dd></div><div style="grid-column:span 2"><dt>If you have a complaint</dt><dd>Write to our grievance officer first; we aim to resolve complaints within 21 working days. If it is not resolved, lodge it on SEBI SCORES (scores.sebi.gov.in), and after that on the SMART ODR portal (smartodr.in).</dd></div></dl>`;
  const p1=`<section class="sheet report-start">${documentHeader(`<b>Personal financial plan</b>Reference ${ref}<br>${date}`)}<div class="body">
    <section><h1 class="t">${esc(data.name)}’s financial plan</h1><p class="lede">Prepared on ${date} from the details you shared with us. Follow the four steps in order.</p><dl class="facts">${facts}</dl></section>
    <section class="two"><div><h2 class="sh">Your risk profile</h2><p class="cat"><b>${cat.name}</b> (score ${score} of 120)</p><p style="color:#43534C;font-size:8.6pt">${cat.desc}</p></div>${riskMeterHTML(score)}</section>
    <section><h2 class="sh">Your money today</h2><div class="figs">${figures}</div></section>
    <section class="glance"><h2 class="sh">Your plan at a glance</h2><div class="gl">${glance}</div></section>
    <section class="step"><div class="no">1</div><div><h2>Build an emergency fund of ${inr(result.fund)}</h2><p>That is ${result.ef.months} months of your monthly outgoings of ${inr(result.outflow)} (${inr(result.exp)} expenses${result.emi?' + '+inr(result.emi)+' EMIs':''}). Keep it apart from your investments, where you can withdraw it quickly, and use it only for emergencies such as a job loss.</p>${monthsBreakdownHTML(result.ef)}</div></section>
    <section class="step"><div class="no">2</div><div><h2>Protect your health and income</h2><p>These covers stop an illness, an accident or a death from undoing your family’s finances.</p>
      <div class="ins">
        <div><h3>Health insurance</h3><p class="w">Pays hospital bills in a health emergency.</p><p class="cov">${inrShort(result.hcover)}<small>minimum</small></p><p class="w">For income ${result.inc>1500000?'above':'up to'} ₹15 lakh in a ${result.metro?'metro':'non-metro'} city.</p><h4>Plans to compare</h4><ol>${HEALTH[result.hb].map(p=>`<li>${esc(p)}</li>`).join('')}</ol><h4>Must-have features</h4><ul class="feat">${HFEAT.map(f=>`<li>${esc(f)}</li>`).join('')}</ul></div>
        <div><h3>Term life insurance</h3><p class="w">Replaces your income for your family.</p><p class="cov">${result.termCover?inrShort(result.termCover)+'<small>additional, rounded up</small>':'Nil<small>for now</small>'}</p><table class="calc">${termRows}<tr class="tot"><td>Cover needed</td><td class="n">${result.need>0?inr(result.need):'Nil'}</td></tr></table><p class="fn">*Human Life Value at ${pct(ASSUMP.inflation)}% inflation and ${pct(ASSUMP.equity)}% long-term equity return. These are assumptions, not promised returns.</p>${result.termCover?`<h4>Plans to compare</h4><ol>${TERM.map(t=>`<li>${esc(t[0])}</li>`).join('')}</ol>`:''}</div>
        <div><h3>Personal accident</h3><p class="w">Covers death or disability from an accident.</p><p class="cov">${result.pa?inrShort(result.pa)+'<small>minimum</small>':'Nil<small>for now</small>'}</p><p class="w">${result.pa?`For income ${result.inc>1500000?'above ₹15 lakh':'from ₹7.5 lakh to ₹15 lakh'}.`:'Not needed while take-home income is below ₹7.5 lakh. Revisit when your income grows.'}</p>${result.pa?`<h4>Plans to compare</h4><ol>${PA.map(t=>`<li>${esc(t[0])}</li>`).join('')}</ol>`:''}</div>
      </div></div></section>
  </div>${documentFooter(data, 1, 2)}</section>`;
  const p2=`<section class="sheet">${documentHeader(`<b>${esc(data.name)}’s financial plan</b>Reference ${ref}`)}<div class="body">
    <section class="step"><div class="no">3</div><div><h2>Invest for each goal by when you need the money</h2><p>Chosen for your ${cat.name.toLowerCase()} risk profile. Strategy: ${cat.strategy} For each goal, use the portfolio that matches its timeline.</p><div class="pf">${portfolios}</div></div></section>
    <section class="step"><div class="no">4</div><div><h2>Put the plan into action</h2><div class="impl"><div><h3>Health insurance</h3><p>${IMPL.health}</p></div><div><h3>Term and accident cover</h3><p>${IMPL.protect}</p></div><div><h3>Investments</h3><p>${IMPL.invest}</p></div></div><p style="margin-top:6px;color:#43534C;font-size:8.6pt">Revisit this plan, or ask us for a fresh one, after a big change in your life such as marriage, a child, a new job or a home loan.</p></div></section>
    <section class="disc" style="margin-top:auto"><h2 class="sh">Important information</h2><p class="warn">${STD_WARN}</p><ul><li>${IAASB_TXT}</li><li>Insurance products, and our advice on them, are not under the regulatory purview of SEBI. No recourse is available with SEBI for grievances related to them.</li><li>Artha Advisory does not receive any commission, directly or indirectly, on any insurance or investment you buy.</li><li>This plan is based on the information you shared as on ${date}. Make My Plan is a one-time service: we do not monitor or update this plan after delivering it. Model portfolios and recommended insurance plans are reviewed quarterly and shown as on the report date.</li></ul>${reg}</section>
  </div>${documentFooter(data, 2, 2)}</section>`;
  const liveKyc = data.kyc === 'complied' && data.providerResults?.kyc === 'live';
  const liveSignature = data.esign && data.providerResults?.esign === 'live';
  const livePayment = data.paid && data.providerResults?.payment === 'live';
  return documentShell(documentBase(data) + '_report', p1 + p2, !(liveKyc && liveSignature && livePayment));
}

export function buildAgreementHTML(data: OnboardingData): string {
  const viewedAt = data.ts?.agview ? fmtDate(data.ts.agview, true) : '';
  const signedAt = data.ts?.agree ? fmtDate(data.ts.agree, true) : '';
  const body = `<section class="sheet">${documentHeader(`<b>Client agreement</b>${fmtDate(data.ts?.agree, true)}`)}<div class="body agt">
  <table class="kvt"><tr><td>Client</td><td class="n">${esc(data.name)}</td></tr><tr><td>PAN</td><td class="n">${esc(String(data.pan||'').toUpperCase())}</td></tr><tr><td>Date of birth</td><td class="n">${esc(fmtDate(data.dob))}</td></tr><tr><td>Address</td><td class="n">${esc([data.city,data.state,data.pin].filter(Boolean).join(', '))}</td></tr><tr><td>Mobile and email</td><td class="n">${esc(data.mobile)}, ${esc(data.email)}</td></tr><tr><td>Agreement viewed</td><td class="n">${viewedAt}</td></tr></table>
  <div>${buildAgreementBody(data)}</div>
  <div class="sig"><div><b>Client eSign (Aadhaar OTP)</b>${esc(data.name)}<br>${signedAt||'Not yet signed'}</div><div><b>For Artha Advisory</b>${FIRM.po[0]}, Principal Officer<br>${signedAt||'Not yet signed'}</div></div>
  </div>${documentFooter(data, 1, 1)}</section>`;
  return documentShell(documentBase(data) + '_Agreement', body, !(data.esign && data.providerResults?.esign === 'live'));
}

export function buildReceiptHTML(data: OnboardingData): string {
  const payment = data.pay;
  const body = `<section class="sheet">${documentHeader(`<b>Payment receipt</b>Receipt no. ${esc(payment?.receiptNo||'')}<br>${esc(payment?.date||'')} ${esc(payment?.time||'')}`)}<div class="body">
  <h1 class="t" style="font-size:20pt">Payment received</h1>
  <table class="kvt"><tr><td>Received from</td><td class="n">${esc(data.name)} (PAN ${esc(String(data.pan||'').toUpperCase())})</td></tr><tr><td>Email</td><td class="n">${esc(data.email)}</td></tr><tr><td>Payment mode</td><td class="n">${esc(payment?.mode||'')}</td></tr><tr><td>Payment reference</td><td class="n">${esc(payment?.ref||'')}</td></tr><tr><td>Status</td><td class="n">${esc(payment?.status||'')}</td></tr></table>
  <table class="kvt" style="margin-top:10px"><tr><td>Make My Plan fee</td><td class="n">${inr2(payment?.fee ?? 0)}</td></tr><tr><td>GST at ${CFG.gstPct}%</td><td class="n">${inr2(payment?.tax ?? 0)}</td></tr><tr><td>Payment gateway charges</td><td class="n">${inr2(payment?.gatewayCharges ?? 0)}</td></tr><tr class="tot"><td>Total paid</td><td class="n">${inr2(payment?.total ?? 0)}</td></tr></table>
  <p class="note" style="margin-top:10px">Artha Advisory, SEBI registered investment adviser, Reg. No. ${FIRM.regNo}. ${esc(FIRM.address)}. Tel ${FIRM.phone}, ${FIRM.email}.</p>
  </div>${documentFooter(data, 1, 1)}</section>`;
  return documentShell(documentBase(data) + '_receipt', body, !(data.paid && data.providerResults?.payment === 'live'));
}

export function openDocument(title: string, html: string, showToast: (message: string) => void): void {
  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  try {
    const tab = window.open(url, '_blank');
    if (tab) {
      tab.opener = null;
      return;
    }

    const link = document.createElement('a');
    link.href = url;
    link.download = title + '.html';
    document.body.appendChild(link);
    link.click();
    link.remove();
    showToast('Your browser blocked the new tab, so the document was downloaded instead.');
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
}
