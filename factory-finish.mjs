// Pure, browser-safe, deterministic factory detailing. No synthetic events or machines.

/** Workshop geometry in SVG units, shared with the renderer. Stations and centre are lane-relative. */
export const WORKSHOP=Object.freeze({
  laneX:41,lanePitch:160,laneWidth:154,laneTop:212,laneHeight:132,
  machineY:268,parcelY:358,beltY:368,centre:77,stations:Object.freeze([39,115])
});

// Motion rules: every looping part belongs to observed work, belts move at the
// parcels' 40 units a second, and no point changes more than three times a
// second (belt slats and gear teeth both pass at 2 Hz).
const MOTION_CSS=[
  "@keyframes cfBelt{to{stroke-dashoffset:-20}}",
  "@keyframes cfTurn{to{transform:rotate(360deg)}}",
  "@keyframes cfGlow{50%{opacity:.2}}",
  "@keyframes cfSteam{0%{transform:translateY(3px);opacity:0}30%{opacity:1}100%{transform:translateY(-7px);opacity:0}}",
  "@keyframes cfPress{50%{transform:translateY(-8px)}}",
  "@keyframes cfArm{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(13deg)}}",
  "@keyframes cfScan{0%,100%{transform:translateY(-7px)}50%{transform:translateY(7px)}}",
  "@keyframes cfHoist{50%{transform:translateY(-8px)}}",
  "@keyframes cfPower{to{stroke-dashoffset:-40}}",
  ".cf-belt-dashes{animation:cfBelt .5s linear infinite}",
  ".cf-gear{animation:cfTurn 4s linear infinite}",
  ".cf-energy{animation:cfGlow 1.6s ease-in-out infinite}",
  ".cf-steam{animation:cfSteam 1.6s ease-out infinite}",
  ".cf-press{animation:cfPress 1.4s ease-in-out infinite}",
  ".cf-grip{animation:cfArm 2.4s ease-in-out infinite}",
  ".cf-scan{animation:cfScan 2s ease-in-out infinite}",
  ".cf-crate{animation:cfHoist 2.4s ease-in-out infinite}",
  ".cf-power-feed{animation:cfPower 1.2s linear infinite}",
  "@media(prefers-reduced-motion:reduce){.cf-belt-dashes,.cf-gear,.cf-energy,.cf-steam,.cf-press,.cf-grip,.cf-scan,.cf-crate,.cf-power-feed{animation:none!important}}"
].join("");

export function enhanceFactorySvg(svg){
  if(typeof svg!=="string"||!svg.startsWith("<svg "))throw Error("Expected a standalone factory SVG");
  if(svg.includes('data-factory-finish="2"'))return svg;
  const dark=svg.includes('fill="#071923"'),metal=dark?"#557c8e":"#90b3b7",rim=dark?"#91b3b6":"#6e969a",ink=dark?"#fbefd9":"#29454b",low=dark?"#06121d":"#53716f",accent=dark?"#f3bf7a":"#8d572b",belt=dark?low:ink,slat=dark?accent:"#f3bf7a";
  const tones={commit:"#63d9bc",pr_opened:"#90b6ff",pr_merged:"#ffc27f",issue_opened:"#ff98a7",release:"#c8adff"};
  const peak=Math.max(1,...[...svg.matchAll(/data-cell-date="[^"]+" data-intensity="\d+" data-units="(\d+)"/g)].map(m=>Number(m[1])));
  const rect=(x,y,w,h,c,extra="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${extra}/>`;
  const path=(d,stroke,width=2,extra="")=>`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;
  const circ=(x,y,r,fill,extra="")=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
  function sprite(x,y,kind,layout,units){
    const tone=tones[kind];if(!tone)throw Error("Unknown machine kind");
    const strength=Math.min(5,Math.max(1,1+Math.floor(4*Math.log(Number(units))/Math.log(Math.max(2,peak)))));
    const stage=[];
    if(kind==="commit")stage.push(rect(x-16,y-7,27,18,low,'rx="3"'),rect(x-12,y-5,19,14,tone,'rx="2" class="cf-energy"'),rect(x-9,y-2,13,8,low),rect(x-20,y-12,5,14,metal),rect(x-20,y-16,9,4,rim),path(`M${x-6} ${y-9}v-6m6 6v-8`,accent,2,'stroke-linecap="round" class="cf-steam"'));
    else if(kind==="pr_opened")stage.push(circ(x-8,y+4,7,low,`stroke="${rim}" stroke-width="2"`),`<g class="cf-grip" style="transform-origin:${x-8}px ${y+4}px">${path(`M${x-8} ${y+4}L${x+1} ${y-11}L${x+15} ${y-7}`,tone,5,'stroke-linejoin="round"')}${circ(x+1,y-11,4,accent)}${circ(x+15,y-7,4,metal)}${path(`M${x+15} ${y-7}v11m-6 -4l6 5 6 -5`,rim,2)}</g>`);
    else if(kind==="pr_merged")stage.push(rect(x-15,y-13,5,28,metal),rect(x+11,y-13,5,28,metal),rect(x-17,y-15,35,5,tone),rect(x-8,y-10,16,14,low,'rx="1"'),rect(x-11,y+2,23,5,accent,'class="cf-press"'),rect(x-16,y+9,33,5,tone),circ(x-12,y-13,1.6,ink),circ(x+12,y-13,1.6,ink));
    else if(kind==="issue_opened")stage.push(circ(x,y-4,13,low,`stroke="${tone}" stroke-width="3"`),circ(x,y-4,7,metal,'opacity=".65"'),path(`M${x} ${y-11}v14`,ink,1.4,'opacity=".9"'),path(`M${x-8} ${y-4}h16`,ink,2.4,'class="cf-scan"'),path(`M${x+9} ${y+5}l10 10`,rim,5,'stroke-linecap="round"'),rect(x-19,y+10,11,4,accent,'class="cf-energy"'));
    else if(kind==="release")stage.push(rect(x-19,y-14,5,31,metal),rect(x-18,y-15,38,4,tone),path(`M${x+13} ${y-11}v10`,rim,3),path(`M${x+9} ${y-1}q4 7 8 0`,accent,2),`<g class="cf-crate">${rect(x+2,y+9,22,15,tone,'rx="1"')}${path(`M${x+13} ${y+9}v15m-11 -8h22`,low,2)}</g>`);
    const base=layout==="isometric"?`<path d="M${x-23} ${y+19}l24 -8 25 9 -24 8z" fill="${metal}" stroke="${rim}" stroke-width="1.3"/>`:rect(x-25,y+18,52,9,metal,'shape-rendering="crispEdges"');
    // Eight teeth from a dashed rim: each dash and gap is a sixteenth of the circumference.
    const gx=x+22,gy=y+13,tooth=(2*Math.PI*9/16).toFixed(3);
    const gear=`<g class="cf-gear" style="transform-origin:${gx}px ${gy}px">${circ(gx,gy,9,"none",`stroke="${rim}" stroke-width="4" stroke-dasharray="${tooth}"`)}${circ(gx,gy,8,low,`stroke="${rim}" stroke-width="1.6"`)}${path(`M${gx} ${gy-6}v12m-6 -6h12`,tone,3)}</g>`;
    const lamps=Array.from({length:5},(_,i)=>rect(x-19+i*8,y+27,5,3,i<strength?tone:metal,'rx="1"')).join("");
    return `<g data-factory-sprite="${kind}" data-factory-level="${strength}">${base}<g class="cf-stage cf-${kind}">${stage.join("")}</g>${gear}${lamps}</g>`;
  }
  let lane=0;
  svg=svg.replace(/(<g data-load-date="([^"]+)" data-load-level="(\d+)">[\s\S]*?<\/g>)/g,(whole,base,date,tier)=>{
    const x=WORKSHOP.laneX+lane++*WORKSHOP.lanePitch,level=Number(tier);if(!level)return base;
    const top=WORKSHOP.beltY,rail=rect(x+4,top,146,10,belt,'rx="5"'),dash=path(`M${x+8} ${top+2.5}H${x+146}`,slat,4,'stroke-dasharray="10 10" class="cf-belt-dashes"');
    const wheels=[x+12,x+77,x+142].map(cx=>circ(cx,top+7,2.4,rim)).join("");
    return base+`<g data-factory-belt="${date}" data-belt-level="${level}">${rail}${dash}${wheels}</g>`;
  });
  if(lane!==7)throw Error("Factory artwork requires seven daily workshop lanes");
  const dayOffsets=[...svg.matchAll(/<g data-day="\d{4}-\d{2}-\d{2}">/g)].map(m=>m.index);
  if(dayOffsets.length!==7)throw Error("Factory artwork requires seven source-backed days");
  const activePattern=/(<g class="active" data-repo="([^"]+)" data-kind="([^"]+)" data-records="(\d+)" data-units="(\d+)"><g class="machine (isometric|pixel)"(?: shape-rendering="crispEdges")?\s*><g class="machine-part">)([\s\S]*?)(<\/g>)(?=<text x)/g;
  const active=[...svg.matchAll(activePattern)];
  const dayFor=offset=>{let day=-1;for(let i=0;i<dayOffsets.length;i++)if(offset>dayOffsets[i])day=i;return day;};
  const byDay=Array(7).fill(0);
  for(const m of active){const day=dayFor(m.index);if(day<0)throw Error("Machine outside a day");byDay[day]++;}
  const current=Array(7).fill(0);let installed=0;
  svg=svg.replace(activePattern,(all,prefix,repo,kind,records,units,layout,part,close,offset)=>{
    const day=dayFor(offset),ordinal=current[day]++;
    if(byDay[day]>2)throw Error("More than two machines in one day");
    const laneX=WORKSHOP.laneX+day*WORKSHOP.lanePitch,x=laneX+(byDay[day]===1?WORKSHOP.centre:WORKSHOP.stations[ordinal]);
    installed++;return prefix+part+sprite(x,WORKSHOP.machineY,kind,layout,units)+close;
  });
  if(installed!==active.length)throw Error("Not all source machines were decorated");
  if(svg.includes("</style>"))svg=svg.replace("</style>",MOTION_CSS+"</style>");
  return svg.replace('role="img" aria-labelledby=', 'data-factory-finish="2" role="img" aria-labelledby=');
}
