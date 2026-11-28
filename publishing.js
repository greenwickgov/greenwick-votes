import {mergePublication,validateCatalog,validatePublicSnapshot} from './report-core.js';
const OWNER='greenwickgov',REPO='greenwick-votes',PATH='data/results.json';
function encode(s){const bytes=new TextEncoder().encode(s);let v='';for(let i=0;i<bytes.length;i+=8192)v+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(v);}
function decode(s){return new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));}
export async function publishSnapshot(snapshot,token,{request=fetch,signal}={}){
 validatePublicSnapshot(snapshot);if(!token?.trim())throw Error('Enter a repository-scoped GitHub token to publish.');
 const headers={'Accept':'application/vnd.github+json','Authorization':'Bearer '+token.trim(),'X-GitHub-Api-Version':'2022-11-28'};
 async function call(url,init={}){const response=await request(url,{...init,headers:{...headers,...init.headers},cache:'no-store',signal});return response;}
 const user=await call('https://api.github.com/user');if(!user.ok)throw Error('GitHub sign-in failed. Check the token and its expiry.');const profile=await user.json();if(profile.login?.toLowerCase()!==OWNER)throw Error('Publishing is restricted to the greenwickgov GitHub account.');
 const endpoint=`https://api.github.com/repos/${OWNER}/${REPO}/contents/${PATH}`;const current=await call(endpoint+'?ref=main');let catalog={version:2,kind:'public-results-catalog',updated:null,activeElection:null,elections:[]},sha;
 if(current.ok){const file=await current.json();if(file.encoding!=='base64')throw Error('GitHub returned an unsupported result file.');catalog=validateCatalog(JSON.parse(decode(file.content)));sha=file.sha;}else if(current.status!==404)throw Error('Could not read the published results from GitHub.');
 const publication=mergePublication(catalog,snapshot),body={message:`Publish ${snapshot.election.title} results`,content:encode(JSON.stringify(publication)),branch:'main',...(sha?{sha}:{})};
 const written=await call(endpoint,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});if(written.status===409||written.status===422)throw Error('Published results changed or a branch rule prevented the update. Refresh and try again.');if(!written.ok)throw Error('Publishing failed. The token needs Contents: read and write on greenwick-votes.');const result=await written.json();return {catalog:publication,commit:result.commit?.sha,url:`https://${OWNER}.github.io/${REPO}/results.html`};
}
