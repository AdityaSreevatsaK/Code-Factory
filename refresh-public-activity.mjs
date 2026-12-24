/**
 * Refresh a GitHub Code Factory v1 snapshot from PUBLIC activity only.
 *
 * Usage:
 *   node refresh-public-activity.mjs
 *   node refresh-public-activity.mjs --since 2025-11-17
 *
 * GITHUB_TOKEN is used only for public search and public repository listings.
 * CODE_FACTORY_REPO_READ_TOKEN is optional for repository-specific requests;
 * supply only a public-read or narrowly repository-scoped credential. Neither
 * credential is stored, printed or copied into generated JSON.
 *
 * Public search is capped at 1,000 results by GitHub. A larger query is split
 * into adjacent creation-time windows. If totals move while we read, the search
 * restarts a fixed number of times. We fail closed rather than writing an
 * incomplete snapshot if they keep moving or cannot be split further.
 */
import { mkdir, writeFile, rename, unlink, readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ACCOUNT = "AdityaSreevatsaK";
const API = "https://api.github.com";
function assertLogin(login){if(typeof login!=="string"||login.length>39||!/^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/.test(login))throw Error("Invalid public GitHub username");return login;}
const DAY = 86_400_000;
const SEARCH_LIMIT = 1000;
const MAX_EVENTS = 10_000;
// GitHub allows 30 searches a minute with a token and 10 without. The extra
// seconds absorb clock and network jitter.
const SEARCH_RATE_WINDOW_MS = 65_000;
// Shared by the PR and issue searches, so a busy account cannot multiply the
// requests. Restarts go through the same pacing as any other search.
const MAX_SEARCH_RESTARTS = 2;

// Public activity changed mid-search. The only failure a restart can fix.
class SearchTotalMoved extends Error {}

function assertDate(day) {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw Error("Expected YYYY-MM-DD start date");
  const when = new Date(day+"T00:00:00Z");
  if(!Number.isFinite(+when)||when.toISOString().slice(0,10)!==day) throw Error("Invalid start date");
  return when;
}
function validRepoName(full) {
  return typeof full==="string"&&/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(full)&&
    full.split("/").every(part=>part!=="."&&part!=="..");
}
function sourceRepo(raw) {
  const match = /^https:\/\/api\.github\.com\/repos\/([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)$/.exec(raw??"");
  if(!match||!validRepoName(match[1])) throw Error("Invalid repository URL in public GitHub search");
  return match[1];
}
function createSearchPacer(limit,{clock,sleep}) {
  const started=[];
  return async function pace() {
    if(started.length>=limit){
      const wait=started.shift()+SEARCH_RATE_WINDOW_MS-clock();
      if(wait>0)await sleep(wait);
    }
    started.push(clock());
  };
}
function createRequester(token,{repositoryToken,fetchImpl=fetch,clock=()=>performance.now(),
  sleep=ms=>new Promise(done=>setTimeout(done,ms))}={}) {
  const paceSearch=createSearchPacer(token?30:10,{clock,sleep});
  return async function request(route,{allowEmpty=false,publicOnly=false,allowNotFound=false}={}) {
    const url = API+route;
    const headers = {
      "Accept":"application/vnd.github+json",
      "X-GitHub-Api-Version":"2022-11-28",
      "User-Agent":"github-activity-studio-code-factory"
    };
    // General-purpose tokens must not reach repository-specific endpoints.
    // Historical recovery is always anonymous, even with a scoped token.
    const credential=publicOnly?null:route.startsWith("/repos/")?repositoryToken:token;
    if(credential) headers.Authorization="Bearer "+credential;
    if(route.startsWith("/search/"))await paceSearch();
    const response=await fetchImpl(url,{headers,redirect:"manual"});
    if(response.status>=300&&response.status<400){
      if(allowNotFound&&[301,302,307,308].includes(response.status))return null;
      throw Error("GitHub API redirect rejected; snapshot NOT written");
    }
    if(allowEmpty&&response.status===409) return [];
    if(allowNotFound&&response.status===404) return null;
    if(!response.ok) throw Error("GitHub public API HTTP "+response.status+" for "+route.split("?")[0]+". Check GitHub rate limits or token permissions.");
    return response.json();
  };
}
async function collect({request,now=new Date(),since,login=ACCOUNT,previousPublicRepositories=[]}) {
  assertLogin(login);
  const cutoff=now.toISOString().replace(/\.\d{3}Z$/,"Z");
  const from=assertDate(since??new Date(+now-365*DAY).toISOString().slice(0,10)).toISOString();
  const cutoffMs=+now;
  const seen=new Map(),repositories=new Map(),totals={};
  function add(kind,full_name,when,id,url) {
    const ms=Date.parse(when);
    if(!Number.isFinite(ms)||ms<Date.parse(from)||ms>cutoffMs) return;
    const event={id,kind,repo_full_name:full_name,occurred_at:new Date(ms).toISOString().replace(/\.000Z$/,"Z"),url,count:1};
    const old=seen.get(id);
    if(old){if(JSON.stringify(old)!==JSON.stringify(event))throw Error("Conflicting public event ID");return;}
    if(!url.startsWith("https://github.com/")) throw Error("Untrusted public event URL");
    seen.set(id,event);
    if(!repositories.has(full_name))repositories.set(full_name,{full_name,name:full_name.split("/")[1],url:"https://github.com/"+full_name});
  }
  // Appends every result to `found` and returns the total. Above the search limit
  // it only returns the total, because GitHub cannot serve the remaining pages.
  async function searchPages(kind,created,found) {
    const query="author:"+login+" is:"+(kind==="pr"?"pr":"issue")+" is:public created:"+created;
    let total=null,received=0;
    for(let page=1;page<=10;page++){
      const route="/search/issues?q="+encodeURIComponent(query)+"&per_page=100&page="+page;
      const data=await request(route);
      if(data.incomplete_results) throw Error("GitHub public "+kind+" search incomplete; snapshot NOT written");
      if(!Number.isInteger(data.total_count)||data.total_count<0)throw Error("Invalid GitHub public search response");
      if(total===null)total=data.total_count;
      if(data.total_count!==total)throw new SearchTotalMoved("GitHub public "+kind+" search total changed between pages; snapshot NOT written");
      if(total>SEARCH_LIMIT)return total;
      const items=data.items;
      if(!Array.isArray(items))throw Error("Invalid GitHub public search response");
      received+=items.length;
      for(const item of items){
        if(item.user?.login?.toLowerCase()!==login.toLowerCase())continue;
        const full=sourceRepo(item.repository_url);
        if(kind==="pr"){
          if(item.pull_request?.merged_at&&Date.parse(item.pull_request.merged_at)<Date.parse(item.created_at))throw Error("Merged public PR predates its opening: "+full+"#"+item.number);
          found.push(["pr_opened",full,item.created_at,"pr-opened:"+full+"#"+item.number,item.html_url]);
          if(item.pull_request?.merged_at)found.push(["pr_merged",full,item.pull_request.merged_at,"pr-merged:"+full+"#"+item.number,item.html_url]);
        }else found.push(["issue_opened",full,item.created_at,"issue-opened:"+full+"#"+item.number,item.html_url]);
      }
      if(received>=total)break;
      if(items.length===0)throw Error("GitHub public search page missing results; snapshot NOT written");
    }
    if(received!==total)throw Error("GitHub public "+kind+" search truncated; snapshot NOT written");
    return total;
  }
  // Windows are inclusive whole seconds, the finest unit GitHub search accepts,
  // so [lo,mid] and [mid+1,hi] share no record and leave no gap. `expected` is
  // the count left over from the enclosing window: it saves probing a window
  // already known to be too large, and exposes any record lost by splitting.
  async function searchWindow(kind,lo,hi,found,expected=null) {
    let total=expected;
    if(expected===null||expected<=SEARCH_LIMIT){
      const created=[lo,hi].map(s=>new Date(s*1000).toISOString().replace(".000Z","Z")).join("..");
      total=await searchPages(kind,created,found);
      if(expected!==null&&total!==expected)throw new SearchTotalMoved("GitHub public "+kind+" search windows do not match the full total; snapshot NOT written");
      if(total<=SEARCH_LIMIT)return total;
    }
    // Every result becomes an event, so stop before paging an unusable capture.
    if(total>MAX_EVENTS)throw Error("GitHub public "+kind+" search exceeds 10,000-event cap; snapshot NOT written");
    if(lo>=hi)throw Error("GitHub public "+kind+" search exceeds 1,000-result API limit within one second; snapshot NOT written");
    const mid=lo+Math.floor((hi-lo)/2);
    const older=await searchWindow(kind,lo,mid,found);
    await searchWindow(kind,mid+1,hi,found,total-older);
    return total;
  }
  let restartsLeft=MAX_SEARCH_RESTARTS;
  // Events are added only once a whole search is consistent, so an abandoned
  // attempt leaves nothing behind. The search ends at the cutoff: an open end
  // would count items created later, which no window covers, on every attempt.
  async function publicSearch(kind) {
    const found=[];
    try{
      totals[kind]=await searchWindow(kind,Date.parse(from)/1000,Date.parse(cutoff)/1000,found);
    }catch(error){
      if(!(error instanceof SearchTotalMoved)||restartsLeft===0)throw error;
      restartsLeft--;
      console.warn("GitHub public "+kind+" search totals moved; restarting it (restarts left: "+restartsLeft+")");
      return publicSearch(kind);
    }
    for(const event of found)add(...event);
  }
  await publicSearch("pr");
  await publicSearch("issue");

  const ownedPublic=new Map();
  for(let page=1;page<=100;page++){
    const items=await request("/users/"+encodeURIComponent(login)+"/repos?type=owner&per_page=100&page="+page);
    if(!Array.isArray(items))throw Error("Public repository listing malformed");
    for(const r of items){
      // Never let a token's enhanced permissions export a private repo.
      if(r.private!==false||r.visibility!=="public"||r.owner?.login?.toLowerCase()!==login.toLowerCase())continue;
      if(!validRepoName(r.full_name)||r.full_name.split("/")[0].toLowerCase()!==login.toLowerCase())throw Error("Invalid owned public repository identity");
      ownedPublic.set(r.full_name,r);
    }
    if(items.length<100)break;
    if(page===100)throw Error("Repository pagination limit reached; snapshot NOT written");
  }
  // GitHub can omit a recently changed repository from /users/:login/repos
  // even when its public URL is accessible. Re-check known public candidates
  // WITHOUT bearer credentials. A private/removed candidate is never scanned
  // or retained in the new snapshot.
  if(!Array.isArray(previousPublicRepositories)||previousPublicRepositories.length>5000)throw Error("Invalid previous public repository hints");
  let recheckedPublic=0,unavailableCount=0;
  const prior=new Set(previousPublicRepositories.filter(full=>validRepoName(full)&&
    full.split("/")[0].toLowerCase()===login.toLowerCase()));
  for(const full of [...prior].sort()){
    if(ownedPublic.has(full))continue;
    const candidate=await request("/repos/"+full,{publicOnly:true,allowNotFound:true});
    if(candidate===null){unavailableCount++;continue;}
    if(!candidate||candidate.private!==false||candidate.visibility!=="public"||
      candidate.full_name!==full||candidate.owner?.login?.toLowerCase()!==login.toLowerCase()){
      unavailableCount++;continue;
    }
    ownedPublic.set(full,candidate);
    recheckedPublic++;
  }
  let scanned=0;
  const pages={};
  for(const full of [...ownedPublic.keys()].sort()){
    let count=0,number=0;
    for(let page=1;page<=100;page++){
      const route="/repos/"+full+"/commits?author="+encodeURIComponent(login)+"&since="+encodeURIComponent(from)+"&until="+encodeURIComponent(cutoff)+"&per_page=100&page="+page;
      const items=await request(route,{allowEmpty:true});
      if(!Array.isArray(items))throw Error("GitHub commits API response malformed");
      number++;
      for(const c of items){
        if(c.author?.login&&c.author.login.toLowerCase()!==login.toLowerCase())continue;
        const time=c.commit?.committer?.date;
        if(!time||typeof c.sha!=="string")continue;
        add("commit",full,time,"commit:"+full+":"+c.sha,c.html_url??"https://github.com/"+full+"/commit/"+c.sha);
        count++;
      }
      if(items.length<100)break;
      if(page===100)throw Error("Commit pagination limit for "+full+"; snapshot NOT written");
    }
    pages[full]={pages:number,records:count};
    scanned++;
  }
  // Revalidate both the activity sources and coverage-only scanned repos.
  // A change of visibility, identity, or availability invalidates the entire
  // capture; never publish a partially scrubbed or misleading snapshot.
  const finalNames=new Set([...ownedPublic.keys(),...repositories.keys()]);
  for(const full of [...finalNames].sort()){
    const metadata=await request("/repos/"+full,{allowNotFound:true});
    if(!metadata||metadata.private!==false||metadata.visibility!=="public"||metadata.full_name!==full||
        (ownedPublic.has(full)&&metadata.owner?.login?.toLowerCase()!==login.toLowerCase())){
      throw Error("Repository visibility or identity changed during collection; snapshot NOT written");
    }
  }
  const all=[...seen.values()].sort((a,b)=>a.occurred_at.localeCompare(b.occurred_at)||a.id.localeCompare(b.id));
  if(all.length>MAX_EVENTS)throw Error("Snapshot exceeds shared contract 10,000-event cap; snapshot NOT written");
  return {
    schema_version:"1",
    source:"github",
    generated_at:cutoff,
    user:{login,url:"https://github.com/"+login},
    repositories:[...repositories.values()].sort((a,b)=>a.full_name.localeCompare(b.full_name)),
    activity:all,
    coverage:{
      kind:"public-observed-activity",
      start_utc:from,
      end_utc:cutoff,
      search_totals:totals,
      commit_repo_scan:{first_page_repositories:scanned,pages,more:[],errors:[],source:"GitHub REST public owned repository default-branch commits",rechecked_public_repositories:recheckedPublic,unavailable_previous_count:unavailableCount},
      notes:[
        "Only is:public issue and pull request searches, plus repositories explicitly marked public, are used.",
        "Authored commits are from public owned default branches; feature-branch and external upstream commits may be missing.",
        "PR opening and merging are separate observed stages, not GitHub's official contribution counting.",
        "Partial, point-in-time observed event snapshot; not the official GitHub contributions calendar.",
        "Previously public repository hints are re-verified without bearer credentials and only included if still public.",
        "All represented and scanned repositories passed a final public visibility and canonical identity check."
      ]
    },
    provenance:{
      pr_search:"https://github.com/pulls?q="+encodeURIComponent("author:"+login+" is:public"),
      issue_search:"https://github.com/issues?q="+encodeURIComponent("author:"+login+" is:public is:issue")
    }
  };
}
async function publicRepositoryHints(path,login){
  if(!path)return [];
  let source;
  try{source=JSON.parse(await readFile(path,"utf8"));}
  catch(error){if(error?.code==="ENOENT")return [];throw error;}
  if(source?.schema_version!=="1"||source.source!=="github"||
      source.user?.login?.toLowerCase()!==login.toLowerCase()||!Array.isArray(source.repositories)){
    throw Error("Previous snapshot must be v1 public GitHub data for the requested user");
  }
  return source.repositories.map(r=>r.full_name);
}
async function main(argv) {
  const here=dirname(fileURLToPath(import.meta.url));
  let since=null,output=null,baseline=null,login=ACCOUNT;
  for(let i=0;i<argv.length;i++){
    if(argv[i]==="--username"){if(!argv[i+1])throw Error("--username requires a GitHub login");login=assertLogin(argv[++i]);}
    else if(argv[i]==="--baseline"){if(!argv[i+1])throw Error("--baseline requires a public snapshot path");baseline=resolve(argv[++i]);}
    else if(argv[i]==="--since"){if(!argv[i+1])throw Error("--since requires YYYY-MM-DD");since=argv[++i];}
    else if(argv[i]==="--output"){if(!argv[i+1])throw Error("--output requires a path");output=resolve(argv[++i]);}
    else if(argv[i]==="--help"){console.log("Usage: node refresh-public-activity.mjs [--username github-login] [--since YYYY-MM-DD] [--baseline public-history.json] [--output path]");return;}
    else throw Error("Unknown argument: "+argv[i]);
  }
  assertLogin(login);
  if(!output)output=resolve(here,"fixtures/"+login.toLowerCase()+"-public-activity.json");
  // Existing live data is a hint only, not an authority: every missing repo
  // is independently checked for current PUBLIC visibility before scanning.
  const prior=[...await publicRepositoryHints(output,login),
    ...await publicRepositoryHints(baseline,login)];
  const snapshot=await collect({request:createRequester(process.env.GITHUB_TOKEN,{repositoryToken:process.env.CODE_FACTORY_REPO_READ_TOKEN}),since,login,previousPublicRepositories:prior});
  await mkdir(dirname(output),{recursive:true});
  const temporary=output+"."+process.pid+".tmp";
  try {
    await writeFile(temporary,JSON.stringify(snapshot,null,2)+"\n",{encoding:"utf8",mode:0o600});
    await rename(temporary,output);
  } catch(error) {
    await unlink(temporary).catch(()=>{});
    throw error;
  }
  console.log("Saved "+snapshot.activity.length+" public source events across "+snapshot.repositories.length+" repositories to "+output);
  console.log("Snapshot captured "+snapshot.generated_at+". Not an official GitHub contributions total.");
}
export {collect,createRequester,assertDate,sourceRepo,publicRepositoryHints};
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  main(process.argv.slice(2)).catch(error=>{console.error(String(error));process.exitCode=1;});
}
