import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LIVE_ASSETS,LIVE_ANIMATED_ASSETS,buildLiveAssets,buildAnimatedLiveAssets } from "../scripts/generate-live.mjs";
import { selectedModel } from "../calendar-factory.mjs";
const publicSource=JSON.parse(readFileSync(new URL("../fixtures/adityasreevatsak-public-activity.json",import.meta.url),"utf8"));

test("live outputs are deterministic, all static, with four distinct names",()=>{
  const first=buildLiveAssets(publicSource,{expectedLogin:"AdityaSreevatsaK"});
  const second=buildLiveAssets(structuredClone(publicSource),{expectedLogin:"adityasreevatsak"});
  assert.deepEqual(first,second);
  assert.deepEqual(first.files.map(f=>f.name),LIVE_ASSETS);
  assert.deepEqual(LIVE_ASSETS,["live-isometric-dark-still.svg","live-isometric-light-still.svg","live-pixel-dark-still.svg","live-pixel-light-still.svg"]);
  assert.ok(first.files.every(f=>f.content.includes("@AdityaSreevatsaK")));
  assert.ok(first.files.every(f=>!/<style|<animate|@keyframes|class="travelling"/.test(f.content)));
  assert.ok(first.files.every(f=>f.content.length<180000));
});
test("animated live outputs have exact names, honour reduced motion and move only recorded work",()=>{
  const {files}=buildAnimatedLiveAssets(publicSource),stills=buildLiveAssets(publicSource).files;
  assert.deepEqual(files.map(f=>f.name),LIVE_ANIMATED_ASSETS);
  assert.deepEqual(LIVE_ANIMATED_ASSETS,["live-isometric-dark.svg","live-isometric-light.svg","live-pixel-dark.svg","live-pixel-light.svg"]);
  const cargo=svg=>[...svg.matchAll(/data-package="[^>]+/g)].map(m=>m[0]);
  files.forEach(({content},i)=>{
    assert.deepEqual(cargo(content),cargo(stills[i].content));
    assert.equal((content.match(/class="travelling"/g)||[]).length,cargo(content).length);
    assert.doesNotMatch(content,/<script|<foreignObject|href=/);
    assert.ok(Buffer.byteLength(content)<180000);
    // Every animated class must be switched off, and nothing hidden, for reduced motion.
    const css=content.match(/<style>([\s\S]*?)<\/style>/)[1],reduced=[...css.matchAll(/@media\(prefers-reduced-motion:reduce\)\{([^}]+)\}/g)].map(m=>m[1]).join();
    for(const [,name] of css.matchAll(/(\.[\w-]+)\{animation:cf/g))assert.ok(reduced.includes(name),name);
    assert.doesNotMatch(css,/display:none/);
  });
});
test("the scheduled workflow publishes exactly the snapshot and the eight live SVGs",()=>{
  const workflow=readFileSync(new URL("../.github/workflows/refresh-activity.yml",import.meta.url),"utf8");
  const added=workflow.match(/git add -- ((?:[^\n]*\\\r?\n)*[^\n]*)/)[1].replace(/\\\r?\n/g," ").trim().split(/\s+/);
  assert.deepEqual(added.sort(),["data/live-public-activity.json",...[...LIVE_ASSETS,...LIVE_ANIMATED_ASSETS].map(n=>"exports/"+n)].sort());
});
test("live view selects the latest active week, not frozen week 51",()=>{
  const data=structuredClone(publicSource);
  data.generated_at="2026-11-18T10:00:00Z";
  data.activity.push({...data.activity[0],id:"new-live-commit",repo_full_name:data.activity[0].repo_full_name,
    kind:"commit",occurred_at:"2026-11-18T09:00:00Z",count:1,url:"https://github.com/"+data.activity[0].repo_full_name+"/commit/abc123"});
  const selected=selectedModel(data);
  assert.equal(selected.defaultWeek,52);
  const rendered=buildLiveAssets(data);
  assert.equal(rendered.weekIndex,52);
  assert.equal(rendered.generatedAt,data.generated_at);
  assert.ok(rendered.files[0].content.includes('data-day="2026-11-18"'));
});
test("live publication rejects demo or wrong-user snapshots",()=>{
  const fake=structuredClone(publicSource);fake.source="demo";
  assert.throws(()=>buildLiveAssets(fake),/requires a public GitHub snapshot/);
  assert.throws(()=>buildLiveAssets(publicSource,{expectedLogin:"unrelated-user"}),/does not match/);
});
test("live publication rejects missing provenance and URLs",()=>{
  const missing=structuredClone(publicSource);delete missing.coverage;
  assert.throws(()=>buildLiveAssets(missing),/provenance/);
  const invalid=structuredClone(publicSource);invalid.activity[0].url="https://private.example/missing";
  assert.throws(()=>buildLiveAssets(invalid),/source-linked/);
});
