/**
 * Render the latest public GitHub snapshot into README-ready SVGs: four stills
 * and four animated versions of the same layouts and themes.
 * The snapshot is collected separately; this module never makes network calls.
 * Examples:
 *   node scripts/generate-live.mjs
 *   node scripts/generate-live.mjs data/live-public-activity.json exports
 */
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { validSnapshot, selectedModel, render } from "../calendar-factory.mjs";

const projectRoot=resolve(dirname(fileURLToPath(import.meta.url)),"..");
const LAYOUTS=["isometric","pixel"];
const THEMES=["dark","light"];
const assetName=(layout,theme,animated)=>`live-${layout}-${theme}${animated?"":"-still"}.svg`;
const assetNames=animated=>Object.freeze(LAYOUTS.flatMap(layout=>THEMES.map(theme=>assetName(layout,theme,animated))));
export const LIVE_ASSETS=assetNames(false);
export const LIVE_ANIMATED_ASSETS=assetNames(true);
const MOTION=/<style|<animate|@keyframes|class="travelling"/;
const UNSAFE=/<script|<foreignObject|<image\b|href=|url\((?!#)|@import/;

function assertPublishable(name,svg,animated){
  if(svg.length>180_000||UNSAFE.test(svg)||!svg.includes("PUBLIC GITHUB SNAPSHOT")){
    throw Error("Live SVG failed profile safety checks: "+name);
  }
  if(!animated&&MOTION.test(svg))throw Error("Live still contains motion: "+name);
  if(animated&&!svg.includes("prefers-reduced-motion:reduce"))throw Error("Animated live SVG lacks reduced-motion support: "+name);
}

/** The four stills. Pure and deterministic; does not alter the historical showcase. */
export function buildLiveAssets(snapshot,options={}){
  return buildAssets(snapshot,options,false);
}

/** The four animated versions, from the same snapshot and selected week. */
export function buildAnimatedLiveAssets(snapshot,options={}){
  return buildAssets(snapshot,options,true);
}

function buildAssets(snapshot,{expectedLogin},animated){
  const validated=validSnapshot(snapshot);
  if(validated.source!=="github")throw Error("Live publication requires a public GitHub snapshot, not synthetic data");
  if(!validated.userLogin)throw Error("Public GitHub username must be supplied");
  if(expectedLogin&&validated.userLogin.toLowerCase()!==expectedLogin.toLowerCase()){
    throw Error("Live public snapshot username does not match the configured account");
  }
  if(!snapshot.coverage||snapshot.coverage.kind!=="public-observed-activity"){
    throw Error("Live publication requires public-observed-activity provenance");
  }
  if(!Array.isArray(snapshot.activity)||!snapshot.activity.every(e=>typeof e.url==="string"&&e.url.startsWith("https://github.com/"))){
    throw Error("Live publication requires source-linked public GitHub event URLs");
  }
  // Select the latest observed week, including the in-progress week. Current
  // contributions therefore appear in the factory without a seven-day lag.
  const model=selectedModel(snapshot);
  const files=[];
  for(const layout of LAYOUTS)for(const theme of THEMES){
    const name=assetName(layout,theme,animated);
    const svg=render(snapshot,{layout,theme,animated,selectedWeek:model.weekIndex});
    assertPublishable(name,svg,animated);
    files.push({name,content:svg});
  }
  return {files,weekIndex:model.weekIndex,weekRecords:model.week.records,events:validated.events.length,
    username:validated.userLogin,generatedAt:snapshot.generated_at};
}

export function writeLiveAssets(snapshot,outputDir,{expectedLogin}={}){
  const output=resolve(outputDir);
  const stills=buildLiveAssets(snapshot,{expectedLogin}),animated=buildAnimatedLiveAssets(snapshot,{expectedLogin});
  const built={...stills,files:[...stills.files,...animated.files]};
  mkdirSync(output,{recursive:true});
  for(const f of built.files)writeFileSync(join(output,f.name),f.content,"utf8");
  return built;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  const args=process.argv.slice(2);
  if(args.length>2)throw Error("Usage: node scripts/generate-live.mjs [snapshot.json] [output-directory]");
  const input=resolve(args[0]??join(projectRoot,"data/live-public-activity.json"));
  const target=resolve(args[1]??join(projectRoot,"exports"));
  const snapshot=JSON.parse(readFileSync(input,"utf8"));
  const result=writeLiveAssets(snapshot,target,{expectedLogin:process.env.CODE_FACTORY_LIVE_USERNAME});
  console.log(`Generated ${result.files.length} live public SVGs for @${result.username}; ${result.events} observed records; selected week ${result.weekIndex} at ${result.generatedAt}.`);
}
