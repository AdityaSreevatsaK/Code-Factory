import test from "node:test";
import assert from "node:assert/strict";
import { collect, createRequester, assertDate, sourceRepo } from "../refresh-public-activity.mjs";

const user="AdityaSreevatsaK";
const repo=user+"/public-repo";
const privateRepo=user+"/private-repo";
const date=new Date("2026-11-17T08:00:00.000Z");

function fakeRequest(route,{allowEmpty=false}={}){
 const url=new URL("https://api.github.com"+route);
 if(url.pathname==="/search/issues"){
  const q=url.searchParams.get("q");
  assert.match(q,/is:public/);
  if(q.includes("is:pr")){
   return {total_count:1,incomplete_results:false,items:[{
    number:10,repository_url:"https://api.github.com/repos/"+repo,
    user:{login:user},created_at:"2026-11-15T09:00:00Z",
    html_url:"https://github.com/"+repo+"/pull/10",
    pull_request:{merged_at:"2026-11-16T10:00:00Z"}
   }]};
  }
  return {total_count:1,incomplete_results:false,items:[{
   number:11,repository_url:"https://api.github.com/repos/"+repo,
   user:{login:user},created_at:"2026-11-15T12:00:00Z",
   html_url:"https://github.com/"+repo+"/issues/11"
  }]};
 }
 if(url.pathname==="/users/"+user+"/repos")return [
  {full_name:repo,owner:{login:user},private:false,visibility:"public"},
  {full_name:privateRepo,owner:{login:user},private:true,visibility:"private"},
  {full_name:"other/claimed",owner:{login:"other"},private:false,visibility:"public"}
 ];
 if(url.pathname==="/repos/"+repo)return {full_name:repo,owner:{login:user},private:false,visibility:"public"};
 if(url.pathname==="/repos/"+repo+"/commits")return [
  {sha:"abc",author:{login:user},commit:{committer:{date:"2026-11-16T16:00:00Z"}},html_url:"https://github.com/"+repo+"/commit/abc"},
  {sha:"foreign",author:{login:"other"},commit:{committer:{date:"2026-11-16T17:00:00Z"}},html_url:"https://github.com/"+repo+"/commit/foreign"}
 ];
 throw Error("Unexpected API route: "+route);
}
test("collector exports verified public issues, PRs, merged stages and commits",async()=>{
 const snapshot=await collect({request:fakeRequest,now:date,since:"2026-11-01"});
 assert.equal(snapshot.source,"github");
 assert.equal(snapshot.user.login,user);
 assert.deepEqual(snapshot.repositories.map(r=>r.full_name),[repo]);
 assert.deepEqual(snapshot.activity.map(e=>e.kind),["pr_opened","issue_opened","pr_merged","commit"]);
 assert.equal(snapshot.activity.length,4);
 assert.ok(snapshot.activity.every(e=>e.repo_full_name===repo));
 assert.ok(snapshot.coverage.notes.every(n=>!n.includes("private repository data")));
 assert.equal(snapshot.coverage.search_totals.pr,1);
 assert.equal(snapshot.coverage.search_totals.issue,1);
});
test("collector cannot query private repository commit endpoints",async()=>{
 const calls=[];
 const request=async(route,args)=>{calls.push(route);return fakeRequest(route,args)};
 await collect({request,now:date,since:"2026-11-01"});
 assert.ok(!calls.some(route=>route.includes(privateRepo)));
 assert.ok(calls.some(route=>route.includes("is%3Apublic")));
});
test("search pagination cap fails closed instead of silently losing activity",async()=>{
 const request=async(route)=>{
  if(route.includes("/search/issues"))return {total_count:1001,incomplete_results:false,items:[]};
  throw Error("should not reach other endpoints");
 };
 await assert.rejects(collect({request,now:date,since:"2026-11-01"}),/1,000-result API limit/);
});
// Serves PRs from a list of creation times, honouring created: and paging.
function searchServer(times,{tamper=(data)=>data}={}){
 const queries=[];
 const request=async(route,options)=>{
  const url=new URL("https://api.github.com"+route);
  const q=url.searchParams.get("q")??"";
  if(!q.includes("is:pr"))return fakeRequest(route,options);
  const created=q.split("created:")[1],page=Number(url.searchParams.get("page"));
  queries.push({created,page});
  const [lo,hi]=created.split("..");
  const hits=times.map((at,i)=>({at,number:i+1})).filter(({at})=>at>=lo&&at<=hi);
  return tamper({total_count:hits.length,incomplete_results:false,items:hits.slice((page-1)*100,page*100).map(({at,number})=>({
   number,repository_url:"https://api.github.com/repos/"+repo,user:{login:user},created_at:at,
   html_url:"https://github.com/"+repo+"/pull/"+number,pull_request:{merged_at:at}
  }))},{created,page});
 };
 return {request,queries};
}
const iso=ms=>new Date(ms).toISOString().replace(".000Z","Z");
const fullRange="2026-11-01T00:00:00Z.."+iso(+date);
test("a search over the limit is split into adjacent windows without gaps or duplicates",async()=>{
 const start=Date.parse("2026-11-01T00:00:00Z"),end=+date;
 // The first split falls here; cover both sides of it and both outer edges.
 const boundary=start+Math.floor((end-start)/2000)*1000;
 const times=[start,boundary-1000,boundary,boundary+1000,end].map(iso);
 while(times.length<1500)times.push(iso(end-times.length*300_000));
 const {request,queries}=searchServer(times);
 const snap=await collect({request,now:date,since:"2026-11-01"});
 const opened=snap.activity.filter(e=>e.kind==="pr_opened");
 assert.deepEqual(opened.map(e=>e.occurred_at),[...times].sort());
 assert.equal(new Set(opened.map(e=>e.id)).size,1500);
 assert.equal(snap.activity.filter(e=>e.kind==="pr_merged").length,1500);
 assert.equal(snap.coverage.search_totals.pr,1500);
 assert.ok(queries.some(q=>q.created.endsWith(".."+iso(boundary))));
 assert.ok(queries.some(q=>q.created.startsWith(iso(boundary+1000)+"..")));
});
test("a search at the limit sends one unsplit query",async()=>{
 const {request,queries}=searchServer(Array(1000).fill("2026-11-10T00:00:00Z"));
 await collect({request,now:date,since:"2026-11-01"});
 assert.deepEqual(queries,Array.from({length:10},(_,i)=>({created:fullRange,page:i+1})));
});
test("windows that cannot be split or do not add up fail closed",async()=>{
 const crowded=searchServer(Array(1001).fill("2026-11-10T00:00:00Z"));
 await assert.rejects(collect({request:crowded.request,now:date,since:"2026-11-01"}),/limit within one second/);
 const spread=Array.from({length:1200},(_,i)=>iso(+date-i*900_000));
 const lossy=searchServer(spread,{tamper:(data,{created})=>created===fullRange?{...data,total_count:1201}:data});
 await assert.rejects(collect({request:lossy.request,now:date,since:"2026-11-01"}),/do not match the full total/);
 const moving=searchServer(spread.slice(0,300),{tamper:(data,{page})=>page===2?{...data,total_count:301}:data});
 await assert.rejects(collect({request:moving.request,now:date,since:"2026-11-01"}),/total changed between pages/);
 assert.equal(moving.queries.length,6,"three attempts of two pages, then stop");
});
test("a search whose total moves once restarts without stale or duplicate events",async()=>{
 const times=Array.from({length:300},(_,i)=>iso(+date-(i+1)*900_000));
 let moved=false;
 const server=searchServer(times,{tamper:(data,{page})=>{
  // First attempt: PR 1 is still open and PR 2 has since stopped being public.
  if(!moved&&page===1)data.items[0].pull_request.merged_at=null;
  if(!moved&&page===1)data.items[1].number=999;
  if(page===2&&!moved){moved=true;return {...data,total_count:301};}
  return data;
 }});
 const snap=await collect({request:server.request,now:date,since:"2026-11-01"});
 const settled=await collect({request:searchServer(times).request,now:date,since:"2026-11-01"});
 assert.deepEqual(snap,settled);
 assert.deepEqual(server.queries.map(q=>q.page),[1,2,1,2,3]);
});
test("split windows recover when a PR is indexed late or opened after the cutoff",async()=>{
 const times=Array.from({length:1200},(_,i)=>iso(+date-i*900_000));
 const late=searchServer(times,{tamper:(()=>{
  let first=true;
  return data=>{if(first){first=false;return {...data,total_count:1199};}return data;};
 })()});
 const snap=await collect({request:late.request,now:date,since:"2026-11-01"});
 assert.equal(snap.activity.filter(e=>e.kind==="pr_opened").length,1200);
 assert.equal(snap.coverage.search_totals.pr,1200);
 assert.equal(late.queries.filter(q=>q.created===fullRange).length,2);
 // Opened during collection: outside the snapshot, so it must not cost a restart.
 const after=searchServer([...times,iso(+date+5_000)]);
 assert.equal((await collect({request:after.request,now:date,since:"2026-11-01"})).coverage.search_totals.pr,1200);
 assert.equal(after.queries.filter(q=>q.created===fullRange).length,1);
});
test("the PR and issue searches share the restarts, and other failures get none",async()=>{
 let prs=0,issues=0;
 // Each search needs two restarts to settle; only two exist in total.
 const request=async(route,options)=>{
  const out=fakeRequest(route,options);
  if(!route.includes("/search/issues"))return out;
  const attempt=route.includes("is%3Apr")?prs++:issues++;
  // Two pages; the second reports a different total until the third attempt.
  const page=route.endsWith("&page=2")?2:1;
  if(page===1)return {...out,total_count:2};
  out.items[0].number+=100;
  return {...out,total_count:attempt<4?3:2};
 };
 await assert.rejects(collect({request,now:date,since:"2026-11-01"}),/issue search total changed between pages/);
 assert.deepEqual([prs,issues],[6,2]);
 let calls=0;
 const forbidden=async()=>{calls++;throw Error("GitHub public API HTTP 403");};
 await assert.rejects(collect({request:forbidden,now:date,since:"2026-11-01"}),/HTTP 403/);
 assert.equal(calls,1);
});
test("search requests wait for GitHub's per-minute limit; other requests do not",async()=>{
 for(const [token,limit] of [["general",30],[undefined,10]]){
  let time=0;const waits=[];
  const request=createRequester(token,{clock:()=>time,sleep:async ms=>{waits.push(ms);time+=ms;},
   fetchImpl:async()=>({ok:true,status:200,json:async()=>[]})});
  for(let i=0;i<limit;i++)await request("/search/issues?q=x");
  await request("/users/"+user+"/repos");
  assert.deepEqual(waits,[]);
  await request("/search/issues?q=x");
  assert.deepEqual(waits,[65_000]);
 }
});
test("incomplete GitHub public search fails closed",async()=>{
 const request=async()=>({total_count:1,incomplete_results:true,items:[]});
 await assert.rejects(collect({request,now:date,since:"2026-11-01"}),/incomplete/);
});
test("future-created events cannot enter a source snapshot",async()=>{
 const request=async(route,args)=>{
  const out=fakeRequest(route,args);
  if(route.includes("/search/issues")&&route.includes("is%3Apr"))
   {out.items[0].created_at="2026-11-18T00:00:00Z";out.items[0].pull_request.merged_at="2026-11-18T01:00:00Z";}
  return out;
 };
 const snap=await collect({request,now:date,since:"2026-11-01"});
 assert.equal(snap.activity.some(e=>e.kind==="pr_opened"),false);
 assert.equal(snap.activity.some(e=>e.kind==="pr_merged"),false);
});
test("collector enforces safe UTC start date and repository URLs",()=>{
 assert.equal(assertDate("2026-11-17").toISOString(),"2026-11-17T00:00:00.000Z");
 assert.throws(()=>assertDate("2026-02-30"),/Invalid start/);
 assert.throws(()=>assertDate("17/11/2026"),/YYYY-MM-DD/);
 assert.equal(sourceRepo("https://api.github.com/repos/example/repo"),"example/repo");
 assert.throws(()=>sourceRepo("https://evil.example/repos/example/repo"),/Invalid repository URL/);
});

test("impossible PR merge timestamps fail closed",async()=>{
 const request=async(route,args)=>{
  const out=fakeRequest(route,args);
  if(route.includes("/search/issues")&&route.includes("is%3Apr"))
   out.items[0].pull_request.merged_at="2026-11-14T00:00:00Z";
  return out;
 };
 await assert.rejects(collect({request,now:date,since:"2026-11-01"}),/predates its opening/);
});

test("recovers a known public owned repository omitted from the account listing",async()=>{
 const missing=user+"/was-public";
 let verifiedAnonymously=false,scanned=false;
 const request=async(route,options={})=>{
   if(route==="/users/"+user+"/repos?type=owner&per_page=100&page=1")return [];
   if(route==="/repos/"+missing){
     if(!verifiedAnonymously){
       assert.equal(options.publicOnly,true);
       verifiedAnonymously=true;
     }else{
       assert.notEqual(options.publicOnly,true);
       assert.ok(scanned,"final check follows collection");
     }
     assert.equal(options.allowNotFound,true);
     return {full_name:missing,owner:{login:user},private:false,visibility:"public"};
   }
   if(route.startsWith("/repos/"+missing+"/commits?")){
     assert.ok(verifiedAnonymously,"must confirm PUBLIC metadata before commits");
     scanned=true;
     return [{sha:"restored",author:{login:user},
       commit:{committer:{date:"2026-11-16T17:00:00Z"}},
       html_url:"https://github.com/"+missing+"/commit/restored"}];
   }
   return fakeRequest(route,options);
 };
 const snap=await collect({request,now:date,since:"2026-11-01",
   previousPublicRepositories:[missing,missing,"foreign/external"]});
 assert.ok(scanned);
 assert.ok(snap.activity.some(e=>e.repo_full_name===missing&&e.kind==="commit"));
 assert.equal(snap.coverage.commit_repo_scan.rechecked_public_repositories,1);
 assert.equal(snap.coverage.commit_repo_scan.unavailable_previous_count,0);
});
test("never scans a previously public repository that is no longer public",async()=>{
 const missing=user+"/now-private",seen=[];
 const request=async(route,options={})=>{
   seen.push(route);
   if(route==="/users/"+user+"/repos?type=owner&per_page=100&page=1")return [];
   if(route==="/repos/"+missing){
     assert.equal(options.publicOnly,true);
     return null; // Anonymous metadata request would return HTTP 404
   }
   return fakeRequest(route,options);
 };
 const snap=await collect({request,now:date,since:"2026-11-01",
   previousPublicRepositories:[missing]});
 assert.equal(snap.coverage.commit_repo_scan.unavailable_previous_count,1);
 assert.ok(!seen.some(route=>route.includes(missing+"/commits")));
 assert.ok(!snap.activity.some(e=>e.repo_full_name===missing));
 assert.ok(!JSON.stringify(snap).includes(missing));
});
test("fails closed on public metadata verification failure",async()=>{
 const missing=user+"/public-api-failure";
 const request=async(route,options={})=>{
   if(route==="/users/"+user+"/repos?type=owner&per_page=100&page=1")return [];
   if(route==="/repos/"+missing)throw Error("public metadata rate limit");
   return fakeRequest(route,options);
 };
 await assert.rejects(collect({request,now:date,since:"2026-11-01",
   previousPublicRepositories:[missing]}),/rate limit/);
});
test("does not treat malformed known-repository hint arrays as trusted",async()=>{
 await assert.rejects(collect({request:fakeRequest,now:date,since:"2026-11-01",
   previousPublicRepositories:"bad"}),/Invalid previous/);
});

test("general credentials never reach repository-specific requests; recovery stays anonymous",async()=>{
 const calls=[];
 const fetchImpl=async(url,options)=>{calls.push({url,...options});return {ok:true,status:200,json:async()=>[]};};
 const request=createRequester("general",{fetchImpl});
 await request("/search/issues?q=is%3Apublic");
 await request("/repos/"+repo+"/commits");
 const scoped=createRequester("general",{repositoryToken:"scoped",fetchImpl});
 await scoped("/repos/"+repo);
 await scoped("/repos/"+repo,{publicOnly:true});
 assert.equal(calls[0].headers.Authorization,"Bearer general");
 assert.equal(calls[1].headers.Authorization,undefined);
 assert.equal(calls[2].headers.Authorization,"Bearer scoped");
 assert.equal(calls[3].headers.Authorization,undefined);
 assert.ok(calls.every(call=>call.redirect==="manual"));
});
test("redirects never forward credentials or follow renamed repository routes",async()=>{
 let calls=0;
 const request=createRequester("general",{repositoryToken:"scoped",fetchImpl:async(url,options)=>{
   calls++;assert.equal(options.redirect,"manual");return {ok:false,status:301};
 }});
 assert.equal(await request("/repos/"+repo,{publicOnly:true,allowNotFound:true}),null);
 await assert.rejects(request("/repos/"+repo+"/commits"),/redirect rejected/);
 assert.equal(calls,2);
});
test("repository becoming private during collection aborts the entire snapshot",async()=>{
 let scanned=false;
 const request=async(route,options)=>{
  if(route.startsWith("/repos/"+repo+"/commits?"))scanned=true;
  if(route==="/repos/"+repo){
   assert.ok(scanned,"final visibility check must follow commit scan");
   return {full_name:repo,owner:{login:user},private:true,visibility:"private"};
  }
  return fakeRequest(route,options);
 };
 await assert.rejects(collect({request,now:date,since:"2026-11-01"}),/visibility or identity changed/);
});
test("search-only upstream repositories are revalidated even without commit scans",async()=>{
 const upstream="other/upstream";
 let checked=false;
 const request=async(route,options)=>{
   if(route.startsWith("/search/issues?")){
    const out=fakeRequest(route,options);
    out.items[0].repository_url="https://api.github.com/repos/"+upstream;
    out.items[0].html_url=out.items[0].html_url.replace(repo,upstream);
    return out;
   }
   if(route==="/repos/"+upstream){checked=true;return null;}
   return fakeRequest(route,options);
 };
 await assert.rejects(collect({request,now:date,since:"2026-11-01"}),/visibility or identity changed/);
 assert.ok(checked);
});
test("renamed repository or changed owner aborts final verification",async()=>{
 for(const metadata of [
  {full_name:user+"/renamed",owner:{login:user},private:false,visibility:"public"},
  {full_name:repo,owner:{login:"other"},private:false,visibility:"public"}
 ]){
  const request=async(route,options)=>route==="/repos/"+repo?metadata:fakeRequest(route,options);
  await assert.rejects(collect({request,now:date,since:"2026-11-01"}),/visibility or identity changed/);
 }
});
test("malformed owned repository identity cannot become a request path",async()=>{
 const request=async(route,options)=>{
  if(route.startsWith("/users/"))return [{full_name:user+"/..",owner:{login:user},private:false,visibility:"public"}];
  return fakeRequest(route,options);
 };
 await assert.rejects(collect({request,now:date,since:"2026-11-01"}),/Invalid owned public repository identity/);
 assert.throws(()=>sourceRepo("https://api.github.com/repos/example/.."),/Invalid repository URL/);
});
test("final visibility rate-limit failure does not return a partial snapshot",async()=>{
 const request=async(route,options)=>{
  if(route==="/repos/"+repo)throw Error("rate limit");
  return fakeRequest(route,options);
 };
 await assert.rejects(collect({request,now:date,since:"2026-11-01"}),/rate limit/);
});
