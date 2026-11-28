import {COUNTS,emptyResult,outcome,tally,validateGeometry,validateResult} from './core.js';
export const majorityFor=chamber=>Math.floor(COUNTS[chamber]/2)+1;
export const cleanParty=p=>({id:p.id,name:p.name,short:p.short,color:p.color,leader:typeof p.leader==='string'?p.leader:'',coalition:typeof p.coalition==='string'?p.coalition:''});
export function publicResult(r){return {status:r.status,candidates:r.candidates.map(c=>({id:c.id,name:c.name,party:c.party,votes:c.votes})),winner:r.winner,counted:r.counted,enrolled:r.enrolled,informal:r.informal,tcp:r.tcp?{a:r.tcp.a,b:r.tcp.b,votesA:r.tcp.votesA,votesB:r.tcp.votesB}:null,updated:r.updated,pollsReported:r.pollsReported||0,pollsTotal:r.pollsTotal||0};}
export function snapshotPoint(results,parties,time){const t=tally(results,parties);return {time,formal:t.formal,declared:t.declared,parties:t.rows.map(p=>({id:p.id,seats:p.declared+p.leading,declared:p.declared,share:t.formal?p.votes/t.formal*100:0}))};}
export function createPublicSnapshot(workspace,election,{publishedAt=new Date().toISOString()}={}){
 if(election.kind==='simulation'||election.isSimulation)throw Error('Simulation scenarios cannot be published as recorded results.');
 const parties=(election.partyConfig||workspace.parties).map(cleanParty),chambers={};
 for(const [chamber,total] of Object.entries(COUNTS)){
  const results=election.results[chamber];for(const r of Object.values(results))validateResult(r,parties);
  const history=workspace.history.filter(h=>h.election===election.id&&h.chamber===chamber&&h.seat&&h.after&&h.before);
  // Reconstruct history backwards from the current count. Never include notes or source text.
  const rolling=structuredClone(results),points=[];
  for(let i=history.length-1;i>=0;i--){const h=history[i];points.push(snapshotPoint(rolling,parties,h.at));rolling[h.seat]=h.before;}
  if(history.length)points.push(snapshotPoint(rolling,parties,election.created||history[0].at));
  points.reverse();const last=snapshotPoint(results,parties,Object.values(results).map(r=>r.updated).filter(Boolean).sort().at(-1)||null);if(!points.length||JSON.stringify(points.at(-1).parties)!==JSON.stringify(last.parties))points.push(last);
  const timeline=points.length>240?points.filter((_,i)=>i%Math.ceil(points.length/239)===0||i===points.length-1):points;
  chambers[chamber]={total,majority:majorityFor(chamber),seats:workspace.register[chamber].map(s=>({id:s.id,name:s.name,provisional:s.provisional!==false,geometry:structuredClone(s.geometry),result:publicResult(results[s.id])})),timeline};
 }
 return {version:2,kind:'official-results',publishedAt,election:{id:election.id,title:election.title,date:election.date},parties,chambers};
}
export function validatePublicSnapshot(s){
 if(s?.version!==2||s.kind!=='official-results'||!s.election||typeof s.election.id!=='string'||typeof s.election.title!=='string'||!Array.isArray(s.parties)||!s.parties.length)throw Error('Unsupported published result format.');
 const ids=new Set();for(const p of s.parties){if(typeof p.id!=='string'||ids.has(p.id)||typeof p.name!=='string'||typeof p.short!=='string'||!/^#[0-9a-f]{6}$/i.test(p.color))throw Error('Invalid published party.');ids.add(p.id);}
 for(const [chamber,n] of Object.entries(COUNTS)){const c=s.chambers?.[chamber];if(c?.total!==n||c.majority!==majorityFor(chamber)||c.seats?.length!==n||new Set(c.seats.map(s=>s.id)).size!==n)throw Error('Published chamber totals or majority are invalid.');for(const seat of c.seats){if(typeof seat.name!=='string')throw Error('Invalid electorate.');validateGeometry(seat.geometry);validateResult({...seat.result,source:seat.result.status==='declared'?'Published declaration':''},s.parties);if(!Number.isSafeInteger(seat.result.pollsReported||0)||!Number.isSafeInteger(seat.result.pollsTotal||0)||(seat.result.pollsReported||0)<0||(seat.result.pollsTotal||0)<(seat.result.pollsReported||0))throw Error('Invalid polling centre count.');}}
 return s;
}
export function mergePublication(catalog,snapshot){validatePublicSnapshot(snapshot);const all=(catalog?.elections||[]).filter(e=>e.election.id!==snapshot.election.id);all.push(snapshot);return {version:2,kind:'public-results-catalog',updated:snapshot.publishedAt,activeElection:snapshot.election.id,elections:all};}
export function validateCatalog(c){if(c?.version!==2||c.kind!=='public-results-catalog'||!Array.isArray(c.elections))throw Error('Invalid public results catalog.');c.elections.forEach(validatePublicSnapshot);return c;}
export function countLeader(r,mode='primary'){if(mode==='primary'){return outcome({...r,status:r.status==='declared'?'declared':'counting',tcp:null});}if(!r.tcp){const o=outcome({...emptyResult(),candidates:r.candidates});return {...o,leader:null,margin:null,tied:false};}return outcome(r);}
export function chamberSummary(snapshot,chamber){const c=snapshot.chambers[chamber],results=Object.fromEntries(c.seats.map(s=>[s.id,s.result])),t=tally(results,snapshot.parties);const pollsConfigured=c.seats.every(s=>(s.result.pollsTotal||0)>0),pollsTotal=c.seats.reduce((n,s)=>n+(s.result.pollsTotal||0),0),pollsReported=c.seats.reduce((n,s)=>n+(s.result.pollsReported||0),0);return {...t,total:COUNTS[chamber],majority:majorityFor(chamber),pollsConfigured,pollsTotal,pollsReported,progress:pollsConfigured?pollsReported/pollsTotal*100:t.reporting/COUNTS[chamber]*100,progressLabel:pollsConfigured?'of polling centres reported':'of seats have a count'};}
