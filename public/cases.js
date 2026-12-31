import {examples,daily} from './daily.js?v=web9';
const cases=[
 {title:'What’s a company worth?',kind:'Valuation',icon:'layers',mins:2,skill:10,valuation:true,concept:'Use an EBITDA multiple to estimate enterprise value, then find what belongs to shareholders.',steps:[
 {tag:'Price the business',q:'What is the new enterprise value?',story:'A buyer offers eight times a bike maker’s annual EBITDA. That’s earnings before interest, taxes, depreciation and amortization. EBITDA just grew from $6 million to $7 million.',table:[['Annual EBITDA','Multiple'],['$7 million','8×']],options:['$48 million','$56 million','$64 million'],correct:[1],hint:'Multiply the latest earnings figure by eight.',why:'The offer is 8 × $7 million, or $56 million. Each extra $1 million of EBITDA adds $8 million to the offer at this multiple.',miss:['That was the offer before earnings grew.','','The multiple is eight. The company’s new EBITDA is $7 million.']},
 {tag:'Account for debt',q:'How much goes to shareholders?',story:'The business is worth $56 million. Its owners must repay $12 million in debt, but they can keep $4 million of cash. Ignore taxes, fees and any other adjustments.',table:[['Enterprise value','$56M'],['Debt','$12M'],['Cash','$4M']],options:['$44 million','$64 million','$48 million'],correct:[2],hint:'Subtract what the company owes, then add the cash.',why:'After paying $12 million of debt, $44 million remains. Adding $4 million of cash brings the shareholders’ proceeds to $48 million.',miss:['The owners also keep the cash.','Debt reduces the amount left for shareholders.','']},
 {tag:'Test a lower offer',q:'What would shareholders receive now?',story:'The buyer cuts its offer from 8× to 6× EBITDA. Annual EBITDA is still $7 million. Debt is $12 million and cash is $4 million.',options:['$34 million','$42 million','$48 million'],correct:[0],hint:'Find the new enterprise value, then subtract the $8 million of net debt.',why:'The new offer is 6 × $7 million, or $42 million. Subtract $8 million of net debt to get $34 million. The lower multiple cost shareholders $14 million even though earnings stayed flat.',miss:['','That’s the value before subtracting net debt.','That was the value under the 8× offer.']}
 ]},
 {id:'profit',title:'Sales went up. Where did profit go?',kind:'Statement analysis',icon:'bar',mins:2,skill:3,concept:'Trace a change in earnings to the lines that caused it.',steps:[
 {tag:'Find the drivers',q:'Which two costs grew faster than sales?',story:'You’re reviewing a retailer’s results. Compare each line’s growth rate against revenue growth. All figures are in millions.',table:[['Income statement','2025','2026'],['Revenue','$100','$130'],['Cost of goods sold','$40','$65'],['Operating expenses','$30','$45'],['Operating income','$30','$20']],options:['Cost of goods sold','Operating expenses','Operating income'],correct:[0,1],hint:'Operating income is the result after deducting both costs.',why:'Revenue grew 30%. Product costs grew 62.5% and operating expenses grew 50%. Both grew faster than sales.'},
 {tag:'Brief the team',q:'What would you tell the CEO?',story:'Sales grew $30 million. Product costs increased $25 million and operating expenses increased $15 million.',options:['The company ran out of cash.','Costs grew $10 million more than sales.','Gross profit fell by $10 million.'],correct:[1],hint:'Separate gross profit from operating income.',why:'Gross profit rose $5 million. The extra $15 million in operating expenses more than offset that gain. Cash balances are a separate question.'}]},
 {id:'bank',title:'Can a profitable business run out of cash?',kind:'Interview technical',icon:'cash',mins:2,skill:13,concept:'Explain why earning revenue and collecting cash can happen at different times.',steps:[
 {tag:'Make a prediction',q:'What happens when the work is delivered?',story:'An agency finishes a $12,000 project and sends an invoice due in 60 days. It has fulfilled the contract and uses accrual accounting.',options:['Revenue and cash both rise.','Revenue rises and cash stays flat.','Cash rises and revenue stays flat.'],correct:[1],hint:'The client owes the agency money but has yet to pay.',why:'The agency records revenue and a receivable, an amount owed by its customer. The bank balance hasn’t moved.'},
 {tag:'Make a decision',q:'Which action directly addresses the shortfall?',story:'Payroll is due Friday. The agency has $4,000 in cash and needs $7,000. Its client agrees to pay part of the invoice early if asked.',options:['Send another invoice due in 60 days.','Offer the team a higher annual bonus.','Collect $3,000 of the invoice before Friday.'],correct:[2],hint:'The agency needs money in the bank by Friday.',why:'Collecting $3,000 brings cash to $7,000. It reduces the receivable by $3,000 without recording that revenue twice.'}]},
 {id:'rates',title:'What happens to an old bond when rates rise?',kind:'Market scenario',icon:'chart',mins:1,skill:19,concept:'Distinguish a fixed coupon from a changing market price.',steps:[
 {tag:'Move the price',q:'What price gives a 5% current yield?',story:'Your bond pays $40 a year. Buyers now want 5% in annual coupon income relative to the price. Move the price until the current yield reaches 5%.',slider:true,correct:[800],hint:'Current yield equals the annual coupon divided by today’s price.',why:'$40 divided by $800 is 5%. The coupon stayed fixed. The price had to fall to raise the current yield. This calculation excludes any gain or loss at maturity.'}]},
 {id:'error',title:'Spot the mistake in a valuation',kind:'Model review',icon:'layers',mins:1,skill:10,concept:'Recognize when a share price has been confused with the value of all shares.',steps:[
 {tag:'Review the model',q:'Which line contains the error?',story:'A junior analyst valued a company with 2 million shares at $30 each. The company has $10 million of debt and $4 million of cash. Assume no other adjustments.',options:['Market cap = 2 million × $30 = $60 million','Net debt = $10 million − $4 million = $6 million','Enterprise value = $60 million − $6 million = $54 million'],correct:[2],hint:'The buyer of the whole business also takes on its net debt.',why:'Add net debt to equity value in this simplified example. Enterprise value is $60 million + $6 million = $66 million.'}]},
 {id:'choice',title:'Which project should get funded?',kind:'Capital budgeting',icon:'comparison',mins:1,skill:24,concept:'Compare project value after accounting for the upfront cost.',steps:[
 {tag:'Choose a project',q:'Which project creates more value?',story:'You can fund one project. The risk is the same and future cash flows have already been discounted to today’s dollars.',table:[['Project','A','B'],['Upfront cost','$80k','$40k'],['Value of future cash flows','$95k','$60k']],options:['A, because it has the largest inflows.','B, because its net present value is higher.','Both create equal value.'],correct:[1],hint:'Subtract the initial investment from each project’s present value.',why:'A creates $15k in value. B creates $20k. The project with the smaller cash inflows wins after accounting for its lower cost.'}]},
 {id:'earnings',title:'Record earnings, falling stock',kind:'Market scenario',icon:'trend',mins:1,skill:11,concept:'Compare an earnings announcement with expectations.',steps:[
 {tag:'Read the reaction',q:'Which statement best explains the surprise?',story:'A company posts its highest quarterly earnings per share ever. The stock drops after the announcement. Look at the numbers before picking a reason.',table:[['Quarterly EPS','Amount'],['Previous record','$1.80'],['Analyst consensus','$2.20'],['Reported','$2.00']],options:['The company reported a loss.','Earnings beat the old record but missed expectations.','The drop proves a recession is coming.'],correct:[1],hint:'Compare the reported number with what analysts expected.',why:'Reported earnings were $0.20 below consensus. That could help explain the drop, although these three numbers alone can’t establish the cause.'}]}
];

// Preserve the IDs of the original number exercises. Case progress lives alongside them.
export const launchDay = 22; // Dec 26, 2026, in workbook days

// Keep all old keys and question positions stable for progress earned before this release.
cases[0].level='Intermediate';
cases[0].steps[0].explore='earnings';
cases[0].steps[2]={
 ...cases[0].steps[2],type:'offer',correct:[6],
 q:'Set the new offer multiple to see what shareholders receive.',
 hint:'The original bid was eight times earnings. Move the slider down by two steps.'
};
delete cases[0].steps[2].options;
delete cases[0].steps[2].miss;
const legacyNotes=[
 [['','','Operating income is what remains after expenses. It declined.'],['This statement has no cash balances.','','Gross profit actually rose from $60M to $65M.']],
 [['The invoice has not been paid yet.','','The client owes $12,000 for completed work.'],['Sending an invoice won’t deliver cash by Friday.','A bonus adds an obligation without bringing in cash.','']],
 [null],
 [['Two million shares at $30 each are worth $60 million.','The $4 million cash balance offsets part of the $10 million debt.','']],
 [['Project A also costs $25k more up front.','','The two investments have different upfront outlays and net gains.']],
 [['Positive earnings of $2.00 per share are not a loss.','','One company’s announcement cannot establish a recession.']]
];
const archiveCases=cases.slice(1).map((item,i)=>({...item,key:'c'+(i+1),level:i===1?'Beginner':'Intermediate',
 steps:item.steps.map((step,j)=>({...step,miss:legacyNotes[i][j]}))}));
export const practiceCases=[...examples,...archiveCases];
export function caseFor(key) {
  if (!/^c(?:0|[1-9]\d{0,5})$/.test(key)) return;
  const day=Number(key.slice(1));
  if(day<launchDay) return practiceCases.find(item=>item.key===key);
  const content=day===launchDay?cases[0]:daily(day-launchDay-1);
  return {...content,key,day};
}
export function matchesAnswer(step,values) {
  if(step.type==="s") return values.length===step.correct.length && values.every((v,i)=>v===step.correct[i]);
  return values.length===step.correct.length && step.correct.every(n=>values.includes(n));
}

