import { readFileSync, readdirSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildLiveAssets, buildAnimatedLiveAssets } from "./generate-live.mjs";

const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
const snapshot=JSON.parse(readFileSync(join(root,"data/live-public-activity.json"),"utf8"));
const options={expectedLogin:"AdityaSreevatsaK"};
const result=buildLiveAssets(snapshot,options);
const files=[...result.files,...buildAnimatedLiveAssets(snapshot,options).files];
const expected=files.map(f=>f.name).sort(),published=readdirSync(join(root,"exports")).filter(name=>name.startsWith("live-")).sort();
if(published.join()!==expected.join())throw Error("Unexpected live file list: "+published.join(", "));
for(const {name,content} of files){
  const actual=readFileSync(join(root,"exports",name),"utf8").replace(/\r\n/g,"\n");
  if(actual!==content.replace(/\r\n/g,"\n")){
    throw Error("Outdated live SVG: "+name+". Regenerate from data/live-public-activity.json.");
  }
}
console.log(`Verified ${files.length} live account SVGs: ${result.events} observed public events at ${result.generatedAt}; week ${result.weekIndex}.`);
