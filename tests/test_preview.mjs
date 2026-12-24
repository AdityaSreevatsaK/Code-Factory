import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {spawnSync} from "node:child_process";
const html=readFileSync(new URL("../preview.html",import.meta.url),"utf8");
test("local snapshot picker and still download are accessible",()=>{
 assert.match(html,/id="fileInput" type="file" accept="\.json,application\/json"/);
 assert.match(html,/id="downloadSvg" disabled/);
 assert.match(html,/data source|Activity source/);
 assert.match(html,/calendarModel\(incoming\)/);
 assert.match(html,/new Blob\(\[content\]/);
});
test("browser ES module has valid modern JavaScript syntax",()=>{
 const matched=html.match(/<script type="module">([\s\S]*?)<\/script>/);
 assert.ok(matched,"browser ES module must be present");
 const checked=spawnSync(process.execPath,["--check","--input-type=module"],{input:matched[1],encoding:"utf8"});
 assert.equal(checked.status,0,checked.stderr);
});


test("inline interactive SVG exposes its calendar controls and mobile buttons can wrap",()=>{
 assert.match(html,/scene\.querySelector\("svg"\)\?\.setAttribute\("role","group"\)/);
 assert.match(html,/\.week-jump\{display:flex;flex-wrap:wrap;/);
 assert.match(html,/event\.key==="ArrowLeft"/);
 assert.match(html,/event\.key==="ArrowRight"/);
 assert.match(html,/role="status"/);
});


test("all machine groups are available through native ledger disclosures",()=>{
 assert.match(html,/stageList\(grouped\.slice\(0,4\)\)/);
 assert.match(html,/stageList\(grouped\.slice\(4\)\)/);
 assert.match(html,/document\.createElement\("details"\)/);
 assert.match(html,/document\.createElement\("summary"\)/);
 assert.match(html,/\.stage-overflow summary:focus-visible/);
});
