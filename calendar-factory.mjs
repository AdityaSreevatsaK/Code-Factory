import { enhanceFactorySvg, WORKSHOP } from "./factory-finish.mjs";
// Browser-safe calendar renderer: Node-only imports are loaded on CLI execution.
// Calendar-driven Code Factory. All event-derived machinery is selected-week only.
// Counts represent units in a normalised event snapshot, NOT GitHub's official totals.
const DAY=86400000;
const KINDS=["commit","pr_opened","pr_merged","issue_opened","release"];
const TYPES={"commit":{"name":"PARTS","verb":"Part forge","colour":"#63d9bc","symbol":"●"},"pr_opened":{"name":"ASSEMBLY","verb":"Assembly arm","colour":"#90b6ff","symbol":"◇"},"pr_merged":{"name":"SEALED","verb":"Sealing press","colour":"#ffc27f","symbol":"◆"},"issue_opened":{"name":"INSPECT","verb":"Inspection lens","colour":"#ff98a7","symbol":"!"},"release":{"name":"DISPATCH","verb":"Dispatch crane","colour":"#c8adff","symbol":"✦"}};
const PALETTE={"dark":{"bg":"#071923","panel":"#102936","panel2":"#163441","line":"#42606c","line2":"#678893","empty":"#29454b","ink":"#fbefd9","muted":"#b8cbd0","metal":"#557c8e","metal2":"#91b3b6","floor":"#244b51","accent":"#f3bf7a","shadow":"#06121d","grid":["#29454b","#256d5e","#358a6c","#50aa7e","#85d99c","#c9f3ae"]},"light":{"bg":"#ebe6d9","panel":"#fff8e9","panel2":"#e6f0e9","line":"#a8c1bd","line2":"#6e969a","empty":"#d3dfd4","ink":"#29454b","muted":"#4d6667","metal":"#90b3b7","metal2":"#c7d9d0","floor":"#d5e5d9","accent":"#8d572b","shadow":"#53716f","grid":["#d3dfd4","#afd3b0","#83c69c","#51a77d","#2e8865","#16684e"]}};
function h(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));}

function dateUTC(value){if(typeof value!=="string"||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?Z$/.test(value))throw Error("timestamp must be ISO 8601 UTC with optional milliseconds");const expected=value.includes(".")?value.replace(/\.(\d{1,3})Z$/,(_,digits)=>"."+digits.padEnd(3,"0")+"Z"):value.replace(/Z$/,".000Z");const dt=new Date(value);if(!Number.isFinite(+dt)||dt.toISOString()!==expected)throw Error("invalid UTC calendar date");return dt;}

function safeLabel(value){
  // Reject XML-illegal controls, unpaired surrogates and directional overrides.
  // Replacing them silently would misrepresent repository ownership.
  if(typeof value!=="string")throw Error("name/id must be a string");
  for(const scalar of value){
    const cp=scalar.codePointAt(0);
    if((cp<32&&cp!==9&&cp!==10&&cp!==13)||
       (cp>=0x7f&&cp<=0x9f)||
       (cp>=0xd800&&cp<=0xdfff)||
       (cp>=0x202a&&cp<=0x202e)||
       (cp>=0x2066&&cp<=0x2069)||
       cp===0xfffe||cp===0xffff)throw Error("unsafe XML or directional control character");
  }
  return value;
}
function validSnapshot(input){if(!input||typeof input!=="object"||Array.isArray(input)||input.schema_version!=="1"||!["demo","github"].includes(input.source))throw Error("invalid schema/source");const generated=dateUTC(input.generated_at);if(!Array.isArray(input.repositories)||!Array.isArray(input.activity)||input.repositories.length>5000||input.activity.length>10000)throw Error("invalid/oversized snapshot");const repos=new Map();for(const r of input.repositories){if(!r||typeof r.full_name!=="string"||!/^([^/\s]+)\/([^/\s]+)$/.test(r.full_name)||r.full_name.length>240||repos.has(r.full_name)||!safeLabel(r.full_name))throw Error("invalid or duplicated repository full_name");const name=r.name??r.full_name.split("/")[1];if(typeof name!=="string"||name.length>240||!safeLabel(name))throw Error("invalid repository name");repos.set(r.full_name,{full_name:r.full_name,name});}const seen=new Map();for(const e of input.activity){if(!e||typeof e.id!=="string"||e.id.length<1||e.id.length>240||!safeLabel(e.id)||!KINDS.includes(e.kind)||!repos.has(e.repo_full_name)||!Number.isSafeInteger(e.count)||e.count<1||e.count>100000)throw Error("invalid event");const when=dateUTC(e.occurred_at);const norm={id:e.id,kind:e.kind,repo:e.repo_full_name,count:e.count,when:when.toISOString()};if(seen.has(e.id)){if(JSON.stringify(seen.get(e.id))!==JSON.stringify(norm))throw Error("conflicting duplicate event id");continue;}seen.set(e.id,norm);}const events=[...seen.values()].sort((a,b)=>a.when.localeCompare(b.when)||a.id.localeCompare(b.id));const userLogin=input.user?.login;if(userLogin!==undefined){if(typeof userLogin!=="string"||userLogin.length>39||!/^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/.test(userLogin))throw Error("invalid public username");safeLabel(userLogin);}return {source:input.source,generated,repos,events,userLogin:userLogin??null};}

function isoDate(ms){return new Date(ms).toISOString().slice(0,10);}

function dateLabel(ms){const t=new Date(ms),mon=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];return `${t.getUTCDate()} ${mon[t.getUTCMonth()]}`;}

function calendarModel(data){const s=validSnapshot(data),now=Date.UTC(s.generated.getUTCFullYear(),s.generated.getUTCMonth(),s.generated.getUTCDate()),start=(now-s.generated.getUTCDay()*DAY)-52*7*DAY;const weeks=Array.from({length:53},(_,index)=>({index,start:start+index*7*DAY,days:Array.from({length:7},(_,d)=>{const dateMs=start+(index*7+d)*DAY;return {date:isoDate(dateMs),dateMs,events:[],units:0,future:dateMs>now};}),units:0,records:0}));let outside=0;for(const e of s.events){const ms=Date.parse(e.when);if(ms<start||ms>s.generated.getTime()){outside++;continue;}const wi=Math.floor((ms-start)/(DAY*7)),di=new Date(ms).getUTCDay();if(wi<0||wi>=53){outside++;continue;}const day=weeks[wi].days[di];day.events.push(e);day.units+=e.count;weeks[wi].units+=e.count;weeks[wi].records++;}const latestActive=[...weeks].reverse().find(w=>w.records>0);const peakUnits=Math.max(0,...weeks.flatMap(week=>week.days.map(day=>day.units)));return {...s,weeks,windowStart:start,outside,peakUnits,defaultWeek:latestActive?latestActive.index:52};}

function dayMachines(day){
  // Multiple records from one repository and one stage drive one real station.
  const groups=new Map();
  for(const event of day.events){
    const key=JSON.stringify([event.repo,event.kind]);
    let group=groups.get(key);
    if(!group){group={repo:event.repo,kind:event.kind,count:0,records:0,ids:[]};groups.set(key,group);}
    group.count+=event.count;group.records++;group.ids.push(event.id);
  }
  // Put the most substantial observed work first when a busy day can only
  // display two machines. Stable repo/type tie-breaking keeps SVG deterministic.
  return [...groups.values()].sort((a,b)=>b.count-a.count||b.records-a.records||a.repo.localeCompare(b.repo)||a.kind.localeCompare(b.kind));
}
function selectedModel(input,weekIndex){const model=calendarModel(input),index=weekIndex===undefined?model.defaultWeek:weekIndex;if(!Number.isInteger(index)||index<0||index>=53)throw Error("week index must be between 0 and 52");const week=model.weeks[index],activeRepos=new Set(),stages=new Map();for(const d of week.days)for(const e of d.events){activeRepos.add(e.repo);stages.set(e.kind,(stages.get(e.kind)||0)+e.count);}return {...model,weekIndex:index,week,activeRepos,stages};}

function rect(x,y,w,hh,fill,r=0,extra=""){return `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="${r}" fill="${fill}" ${extra}/>`;}

function line(x1,y1,x2,y2,colour,width=1,extra=""){return `<path d="M${x1} ${y1}L${x2} ${y2}" fill="none" stroke="${colour}" stroke-width="${width}" ${extra}/>`;}

function pathShape(points,fill,extra=""){return `<path d="${points}" fill="${fill}" ${extra}/>`;}

function txt(x,y,string,size,colour,extra=""){return `<text x="${x}" y="${y}" font-size="${size}" fill="${colour}" font-family="system-ui,Segoe UI,sans-serif" ${extra}>${h(string)}</text>`;}

function truncated(s,limit){const clean=String(s).replace(/\s+/g," ").trim();return clean.length>limit?clean.slice(0,limit-1)+"…":clean;}

function level(units){return units<=0?0:units===1?1:units<=3?2:units<=6?3:units<=10?4:5;}
// Calibrate the heatmap across the observed year, rather than painting every
// high-activity day the same shade once it exceeds ten events.
function calendarIntensity(units,peak){
  if(units<=0)return 0;
  if(peak<=1)return 1;
  return Math.max(1,Math.min(5,1+Math.floor(4*Math.log(units)/Math.log(peak))));
}

// Longest name that a station (one of two on a lane) or a whole lane can hold.
const STATION_LABEL={limit:12,width:72,advance:6,size:11};
const LANE_LABEL={limit:24,width:146,advance:6.4,size:12.5};

/** Break a long repository name at its own separators, never mid-word, onto two lines. */
function wrapName(name,limit){
  const clean=truncated(name,Infinity),parts=clean.split(/(?<=[-_. ])/);
  let first="";
  while(parts.length&&(first+parts[0]).trimEnd().length<=limit)first+=parts.shift();
  if(!first||!parts.length)return [truncated(clean,limit)];
  return [first.trimEnd(),truncated(parts.join(""),limit)];
}

// Bound the glyph advance independently of platform font metrics, so that
// neighbouring stations (76 units apart) can never touch. Full identity is still
// present in the machine tooltip, source metadata and preview ledger.
function boundedLabel(x,y,label,fit,className,p){
  const width=Math.round(Math.min(fit.width,Math.max(6,[...label].length*fit.advance)));
  return txt(x,y,label,fit.size,p.ink,`class="${className}" font-weight="700" text-anchor="middle" textLength="${width}" lengthAdjust="spacingAndGlyphs"`);
}
function stationLabel(x,name,p){
  const lines=wrapName(name,STATION_LABEL.limit),top=WORKSHOP.laneTop+(lines.length===1?109:103);
  return lines.map((label,i)=>boundedLabel(x,top+i*11,label,STATION_LABEL,"machine-label",p)).join("");
}
function laneLabel(x,name,p){
  return boundedLabel(x,WORKSHOP.laneTop+110,truncated(name,LANE_LABEL.limit),LANE_LABEL,"lane-label",p);
}

function machineArt(x,y,kind,repoName,count,p,style,records=1,fullName=repoName){const col=TYPES[kind].colour,o=[];const c=(dx,dy,w,hh,f,r=0,extra="")=>rect(x+dx,y+dy,w,hh,f,r,extra);const l=(dx,dy,ex,ey,f,sw=2,extra="")=>line(x+dx,y+dy,x+ex,y+ey,f,sw,extra);
if(style==="isometric"){o.push(pathShape(`M${x-33} ${y+24}l29 -13 36 15 -30 15z`,p.shadow,'opacity=".45"'));o.push(pathShape(`M${x-27} ${y+11}l22 -9 31 12 -22 10z`,p.metal2));o.push(pathShape(`M${x-27} ${y+11}l31 13v13l-31 -13z`,p.metal));o.push(pathShape(`M${x+4} ${y+24}l22 -10v13l-22 10z`,p.shadow));o.push(pathShape(`M${x-19} ${y+19}l13 5v7l-13 -5z`,col));o.push(pathShape(`M${x-4} ${y+26}l5 2v4l-5 -2z`,p.accent));}else{o.push(c(-29,9,57,26,p.shadow,1));o.push(c(-27,11,53,22,p.metal,1));o.push(c(-22,16,18,13,p.panel2,1));o.push(c(-20,18,14,9,col));o.push(c(1,16,18,5,col));o.push(c(2,24,5,5,p.shadow));o.push(c(11,24,5,5,p.shadow));} 
if(kind==="commit"){o.push(c(-18,-1,20,10,p.shadow,2));o.push(c(-14,1,12,6,col,1));o.push(c(4,-4,8,15,p.metal2,1));o.push(c(3,-6,11,3,p.accent));o.push(l(9,-8,12,-13,col,1));o.push(l(2,-10,3,-16,col,1));}
if(kind==="pr_opened"){o.push(c(-8,-5,4,17,p.metal2));o.push(l(-6,-3,7,-12,col,4,'stroke-linecap="square"'));o.push(c(4,-15,12,5,col,1));o.push(l(10,-10,10,1,p.shadow,3));o.push(l(10,1,17,5,p.accent,2));}
if(kind==="pr_merged"){o.push(c(-12,-9,24,5,col,1));o.push(c(-3,-4,6,13,p.metal2));o.push(c(-13,7,28,4,col));o.push(c(-8,-17,16,5,p.accent,1));}
if(kind==="issue_opened"){o.push(`<circle cx="${x+1}" cy="${y-8}" r="10" stroke="${col}" stroke-width="4" fill="${p.panel}"/>`);o.push(l(8,-1,17,8,p.metal2,4,'stroke-linecap="round"'));o.push(c(-14,7,10,3,p.accent));}
if(kind==="release"){o.push(c(-15,-6,5,18,p.metal2));o.push(l(-13,-5,14,-5,col,4));o.push(l(14,-5,14,8,p.metal2,2));o.push(c(7,8,15,12,col,1));o.push(c(11,8,4,12,p.accent));}
for(let i=0;i<5;i++)o.push(c(-17+i*8,-18,5,3,i<level(count)?col:p.empty,1));
o.push(`<title>${h(`${fullName} · ${kind} · ${records} record${records===1?"":"s"} · ${count} recorded unit${count===1?"":"s"}`)}</title>`);
return `<g class="machine ${style}" ${style==="pixel"?'shape-rendering="crispEdges"':""}><g class="machine-part">${o.join("")}</g>${txt(x,y-22,`×${count}`,12,p.ink,'font-weight="800" text-anchor="middle"')}</g>`;
}

const DAY_NAMES=["SUN","MON","TUE","WED","THU","FRI","SAT"];
const MONTHS=["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
const plural=(n,word)=>`${n} ${word}${n===1?"":"s"}`;

// Parcels ride at the speed of the belt under them (40 units a second). Opacity
// reaches zero only at the lane ends, so a parcel never jumps. The resting
// position is a transform attribute, which CSS motion overrides: with reduced
// motion the parcel simply stays parked beside its machine.
const RIDE_SECONDS=2.9;
const RIDE_CSS=`@keyframes cfRide{0%{transform:translateX(-58px);opacity:0}9%,91%{opacity:1}100%{transform:translateX(58px);opacity:0}}.travelling{animation:cfRide ${RIDE_SECONDS}s linear infinite}@media(prefers-reduced-motion:reduce){.travelling{animation:none!important}}`;

function header(m,p,source){
  const strap=m.source==="github"&&m.userLogin?`@${m.userLogin} · observed public GitHub activity · not official contribution totals`:"Every highlighted week powers its own seven-day workshop";
  return [
    txt(39,37,"CODE FACTORY",26,p.ink,'font-weight="900" letter-spacing="2.3"'),
    txt(290,36,strap,13,p.muted),
    rect(976,16,184,25,p.panel2,12.5,`stroke="${p.line}"`),
    txt(1068,33,source,12,p.ink,'font-weight="800" text-anchor="middle"')
  ];
}

function yearCalendar(m,p,grid){
  const {x0,pitch,cy,dy,cell}=grid,v=[];
  v.push(rect(28,48,1144,126,p.panel2,9,`stroke="${p.line}" stroke-width="1"`));
  v.push(txt(42,66,"YEARLY ACTIVITY · 53 WEEK COLUMNS",13,p.ink,'font-weight="800" letter-spacing=".7"'));
  v.push(txt(1155,66,`${m.events.length} event records · partial snapshot${m.outside?" · "+m.outside+" outside calendar":""}`,12,p.muted,'text-anchor="end"'));
  let oldMonth=-1;
  for(let i=0;i<53;i++){
    const wk=m.weeks[i],month=new Date(wk.start).getUTCMonth();
    if(i>0&&month!==oldMonth)v.push(txt(x0+i*pitch,80,MONTHS[month],11,p.muted,'font-weight="600"'));
    oldMonth=month;
    for(let j=0;j<7;j++){
      const day=wk.days[j],x=(x0+i*pitch).toFixed(2),y=(cy+j*dy).toFixed(2);
      if(day.future)continue;
      const heat=calendarIntensity(day.units,m.peakUnits);
      v.push(`<g data-cell-date="${day.date}" data-intensity="${heat}" data-units="${day.units}"><title>${h(day.events.length?`${day.date}: ${day.units} observed units · ${day.events.length} events · ${[...new Set(day.events.map(e=>e.kind))].join(", ")}`:`${day.date}: no observed events`)}</title>`+rect(x,y,cell,cell,p.grid[heat],2)+`</g>`);
    }
    v.push(`<g data-week-index="${i}" role="button" tabindex="${i===m.weekIndex?0:-1}" aria-label="Week beginning ${isoDate(wk.start)}: ${wk.records} recorded events, ${wk.units} units" aria-pressed="${i===m.weekIndex}"><title>Week beginning ${isoDate(wk.start)}: ${wk.records} events</title>${rect((x0+i*pitch-2.1).toFixed(1),cy-2,cell+4.3,7*dy+1,"transparent",3)}</g>`);
  }
  for(const [j,label] of [[1,"Mon"],[3,"Wed"],[5,"Fri"]])v.push(txt(142,cy+j*dy+10,label,12,p.muted,'text-anchor="end"'));
  return v;
}

// Power runs from the selected week, along the bus, to days with recorded work only.
function powerSignals(m,p,selectedX){
  const v=[],busY=181,centres=m.week.days.map((d,i)=>({d,x:laneX(i)+WORKSHOP.centre})),active=centres.filter(({d})=>d.units).map(c=>c.x);
  v.push(line(58,busY,1143,busY,p.accent,1,'stroke-dasharray="3 7" opacity=".35"'));
  if(active.length){
    const from=selectedX.toFixed(2),ends=[Math.min(...active),Math.max(...active)].filter((x,i)=>i===0?x<selectedX:x>selectedX);
    const route=`M${from} 169V${busY}`+ends.map(x=>`M${from} ${busY}H${x}`).join("");
    v.push(pathShape(route,"none",`class="cf-power-feed" stroke="${p.accent}" stroke-width="2.6" stroke-dasharray="9 11"`));
  }
  for(const {d,x} of centres){
    const signal=d.units?p.grid[calendarIntensity(d.units,m.peakUnits)]:p.line;
    v.push(line(x,busY,x,WORKSHOP.laneTop,signal,d.units?4:1,`opacity="${d.units?"1":".3"}"`));
    if(d.units)v.push(line(x,busY,x,WORKSHOP.laneTop,p.accent,4,'class="cf-power-feed" stroke-dasharray="9 11"'));
    v.push(`<circle cx="${x}" cy="${busY}" r="${d.units?5:2.7}" fill="${signal}" stroke="${p.panel}" stroke-width="1.3" opacity="${d.units?"1":".55"}"><title>${d.date}: ${d.units} recorded units</title></circle>`);
  }
  return v;
}

function laneX(dayIndex){return WORKSHOP.laneX+dayIndex*WORKSHOP.lanePitch;}

function workshopLane(m,p,layout,dayIndex){
  const d=m.week.days[dayIndex],x=laneX(dayIndex),c=x+WORKSHOP.centre,top=WORKSHOP.laneTop,v=[],grouped=dayMachines(d),visible=grouped.slice(0,2);
  v.push(`<g data-day="${d.date}">`);
  v.push(rect(x,top,WORKSHOP.laneWidth,WORKSHOP.laneHeight,d.units?(layout==="pixel"?p.panel2:p.floor):p.panel,layout==="pixel"?1:6,`stroke="${d.units?p.line2:p.line}" stroke-opacity="${d.units?".9":".5"}"`));
  v.push(rect(x+9,top+7,12,12,d.future?p.empty:p.grid[calendarIntensity(d.units,m.peakUnits)],3));
  v.push(txt(x+26,top+18,`${DAY_NAMES[dayIndex]} ${d.date.slice(8)}`,13,p.ink,'font-weight="850"'));
  v.push(txt(x+WORKSHOP.laneWidth-8,top+18,d.future?"FUTURE":`${d.units} UNITS`,11.5,p.muted,'text-anchor="end"'));
  // A quiet, source-backed daily load meter differentiates 1 from 100+ units
  // even in small GitHub README images. It never adds a fabricated machine.
  const laneLevel=calendarIntensity(d.units,m.peakUnits),meterX=visible.length===2?c-2.5:x+7;
  v.push(`<g data-load-date="${d.date}" data-load-level="${laneLevel}"><title>${d.date}: ${d.units} observed units, yearly peak ${m.peakUnits}</title>`);
  for(let q=0;q<5;q++)v.push(rect(meterX,top+83-q*9,5,7,q<laneLevel?p.grid[q+1]:p.empty,1));
  v.push(`</g>`);
  if(d.units){
    const names=visible.map(e=>{
      const repo=m.repos.get(e.repo),duplicates=[...m.activeRepos].filter(other=>m.repos.get(other).name===repo.name).sort();
      if(duplicates.length<2)return repo.name;
      const position=String(duplicates.indexOf(e.repo)+1);
      return `${truncated(repo.name,Math.max(1,11-position.length-2))} #${position}`;
    });
    // Two stages of one repository share a single lane-wide name.
    const shared=visible.every(e=>e.repo===visible[0].repo);
    visible.forEach((e,k)=>{
      const station=visible.length===1?c:x+WORKSHOP.stations[k];
      v.push(`<g class="active" data-repo="${h(e.repo)}" data-kind="${e.kind}" data-records="${e.records}" data-units="${e.count}">`+machineArt(station,WORKSHOP.machineY,e.kind,names[k],e.count,p,layout,e.records,e.repo)+`</g>`);
      if(!shared)v.push(stationLabel(station,names[k],p));
    });
    if(shared)v.push(laneLabel(c,names[0],p));
    if(grouped.length>2){
      const hidden=grouped.slice(2),records=hidden.reduce((n,g)=>n+g.records,0);
      v.push(txt(c,top+126,`+${plural(records,"record")} · ${plural(hidden.length,"stage")}`,11,p.muted,'text-anchor="middle" font-weight="650"'));
    }else v.push(txt(c,top+126,grouped.map(e=>TYPES[e.kind].name).join(" · "),11,p.muted,'text-anchor="middle"'));
  }else{
    v.push(rect(c-21,top+42,42,28,p.panel2,4,`stroke="${p.line}" stroke-dasharray="3 3"`));
    v.push(line(c-12,top+56,c+12,top+56,p.line2,2));
    v.push(txt(c,top+98,d.future?"NOT YET RECORDED":"IDLE LANE",12,p.muted,'text-anchor="middle" font-weight="700"'));
  }
  v.push(`</g>`);
  return v;
}

// Cargo is rendered in still images too. Every parcel maps to a visible
// repository/type group from this exact day, never to synthetic production.
function dayCargo(day,dayIndex,p,theme,animated){
  const cx=laneX(dayIndex)+WORKSHOP.centre,visible=dayMachines(day).slice(0,2),outline=theme==="dark"?p.shadow:p.ink;
  return visible.map((group,j)=>{
    const rest=visible.length===1?0:WORKSHOP.stations[j]-WORKSHOP.centre;
    const box=rect(-14,-11,28,21,outline,3)+rect(-12,-9,24,17,TYPES[group.kind].colour,2)+rect(-12,-9,24,3.5,p.accent)+
      txt(0,7,TYPES[group.kind].symbol,13,"#06121d",'text-anchor="middle" font-weight="900"');
    const facts=`data-package="${group.kind}" data-day="${day.date}" data-repo="${h(group.repo)}" data-units="${group.count}"><title>${h(`${group.repo} · ${group.kind} · ${group.records} record(s), ×${group.count} units`)}</title>`;
    if(!animated)return `<g transform="translate(${cx+rest} ${WORKSHOP.parcelY})" ${facts}${box}</g>`;
    const delay=((dayIndex*.43+j*RIDE_SECONDS/2)%RIDE_SECONDS).toFixed(2);
    return `<g transform="translate(${cx} ${WORKSHOP.parcelY})" ${facts}<g class="travelling" transform="translate(${rest})" style="animation-delay:-${delay}s">${box}</g></g>`;
  });
}

function legend(m,p,layout){
  const v=[rect(28,383,1144,19,p.panel2,5)];
  KINDS.forEach((k,i)=>{
    const x=43+i*224;
    v.push(rect(x,387,12,11,TYPES[k].colour,2));
    v.push(txt(x+18,397,`${TYPES[k].name} ${m.stages.get(k)||0}`,12,p.ink,'font-weight="750"'));
  });
  v.push(txt(42,416,"DAY INTENSITY",11,p.muted,'font-weight="750"'));
  for(let k=1;k<=5;k++)v.push(rect(147+(k-1)*17,407,12,10,p.grid[k],2));
  v.push(txt(240,416,`1–${m.peakUnits||0} observed units/day · logarithmic scale`,11,p.muted));
  v.push(txt(1157,416,`${layout==="isometric"?"ISOMETRIC FOUNDRY":"PIXEL WORKS"} · SELECTED WEEK ONLY · NOT CI / DEPLOYMENT STATUS`,11,p.muted,'text-anchor="end"'));
  return v;
}

function render(input,{layout="isometric",theme="dark",animated=false,selectedWeek}={}){
  if(!["isometric","pixel"].includes(layout)||!Object.prototype.hasOwnProperty.call(PALETTE,theme)||typeof animated!=="boolean")throw Error("invalid render options");
  const m=selectedModel(input,selectedWeek),p=PALETTE[theme],w=m.week,v=[],W=1200,H=430,source=m.source==="demo"?"SYNTHETIC DEMO":"PUBLIC GITHUB SNAPSHOT";
  const grid={x0:154,pitch:18.4,cy:85,dy:12.2,cell:11.3},selectedX=grid.x0+m.weekIndex*grid.pitch;
  v.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="factoryTitle factoryDesc">`);
  v.push(`<title id="factoryTitle">Code Factory · ${m.userLogin?"@"+h(m.userLogin)+" · ":""}${h(layout)} · ${source}</title><desc id="factoryDesc">${h(`GitHub-style weekly grid with selected week ${dateLabel(w.start)} to ${dateLabel(w.start+6*DAY)}. ${w.records} observed event records representing ${w.units} source-backed event units. Each factory machine below corresponds to an event recorded on the same calendar day. This is not the official GitHub contributions calendar or CI/deployment status.`)}</desc>`);
  v.push(`<defs><linearGradient id="panelGlow" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${p.panel2}"/><stop offset="100%" stop-color="${p.panel}"/></linearGradient><pattern id="isoTiles" width="28" height="18" patternUnits="userSpaceOnUse"><path d="M0 9L14 1L28 9L14 17Z" stroke="${p.line2}" stroke-opacity=".22" fill="none"/><circle cx="14" cy="9" r="1.2" fill="${p.accent}" opacity=".2"/></pattern><pattern id="pixelTiles" width="24" height="20" patternUnits="userSpaceOnUse"><rect x="0" y="17" width="11" height="2" fill="${p.line2}" opacity=".28"/><rect x="13" y="17" width="11" height="2" fill="${p.line2}" opacity=".28"/><rect x="11" y="1" width="2" height="16" fill="${p.line}" opacity=".22"/><rect x="3" y="5" width="3" height="3" fill="${p.accent}" opacity=".15"/></pattern></defs>`);
  if(animated)v.push(`<style>${RIDE_CSS}</style>`);
  v.push(rect(0,0,W,H,p.bg),rect(14,7,1172,416,p.panel,15,`stroke="${p.line}" stroke-width="1"`));
  v.push(...header(m,p,source),...yearCalendar(m,p,grid));
  v.push(rect((selectedX-3.4).toFixed(2),grid.cy-3,grid.cell+6.8,7*grid.dy-1,"none",4,`stroke="${p.accent}" stroke-width="2.6" pointer-events="none"`));
  v.push(rect(28,188,1144,192,"url(#panelGlow)",10,`stroke="${p.line}"`));
  v.push(...powerSignals(m,p,selectedX+grid.cell/2));
  // Backings keep the headings legible where a power signal passes behind them.
  const heading=`WEEK OF ${dateLabel(w.start).toUpperCase()} • ${plural(w.records,"record").toUpperCase()} • ${plural(w.units,"unit").toUpperCase()}`;
  v.push(rect(37,191,heading.length*8+12,17,p.panel2,3),rect(885,191,279,17,p.panel2,3));
  v.push(txt(43,205,heading,13,p.ink,'font-weight="900" letter-spacing=".8"'));
  v.push(txt(1158,205,"Each lane below maps directly to one calendar day",12,p.muted,'text-anchor="end"'));
  v.push(rect(36,209,1128,168,layout==="pixel"?"url(#pixelTiles)":"url(#isoTiles)",5));
  v.push(line(47,WORKSHOP.beltY+5,1155,WORKSHOP.beltY+5,p.line2,4,'stroke-linecap="round"'));
  w.days.forEach((day,i)=>{
    if(!day.units)v.push(rect(laneX(i)+WORKSHOP.centre-5,WORKSHOP.beltY+1,10,8,p.line,2));
  });
  // The finish adds a belt inside each active lane, so lanes come before cargo.
  for(let i=0;i<7;i++)v.push(...workshopLane(m,p,layout,i));
  w.days.forEach((day,i)=>v.push(...dayCargo(day,i,p,theme,animated)));
  v.push(...legend(m,p,layout));
  if(m.outside)v.push(`<desc id="outside">Excluded ${m.outside} records outside displayed date range or after snapshot time.</desc>`);
  v.push(`</svg>`);
  return enhanceFactorySvg(v.join("\n")+"\n");
}
export {validSnapshot,calendarModel,selectedModel,dayMachines,calendarIntensity,render,TYPES};

if (typeof process !== "undefined" && process.argv?.[1]) {
  const [{readFileSync,mkdirSync,writeFileSync},{fileURLToPath,pathToFileURL},pathModule] = await Promise.all([import("node:fs"),import("node:url"),import("node:path")]);
  const path=pathModule.default;
  if(import.meta.url !== pathToFileURL(path.resolve(process.argv[1])).href){ /* imported by tests */ }
  else {
  const args=process.argv.slice(2);
  const weekPos=args.indexOf("--week-index");
  let selectedWeek;
  if (weekPos>=0){if(weekPos===args.length-1)throw Error("--week-index requires an integer"); const raw=args[weekPos+1];if(!/^(0|[1-9][0-9]*)$/.test(raw))throw Error("--week-index must be a non-negative integer");selectedWeek=Number(raw);args.splice(weekPos,2);}
  if(args.length>2)throw Error("Usage: node calendar-factory.mjs [snapshot.json] [output-dir] [--week-index N]");
  const here=path.dirname(fileURLToPath(import.meta.url));
  const input=args[0]||path.join(here,"fixtures/demo-activity.json");
  const output=args[1]||path.join(here,"exports");
  const data=JSON.parse(readFileSync(input,"utf8"));
  mkdirSync(output,{recursive:true});
  for(const layout of ["isometric","pixel"])for(const theme of ["dark","light"])for(const animated of [true,false]){
    const file=`${layout}-${theme}${animated?"":"-still"}.svg`;
    writeFileSync(path.join(output,file),render(data,{layout,theme,animated,selectedWeek}),"utf8");
    console.log(path.join(output,file));
  }
  }
}
