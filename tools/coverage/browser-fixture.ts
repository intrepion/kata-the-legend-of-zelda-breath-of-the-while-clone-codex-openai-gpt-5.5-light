import {test as base} from "@playwright/test";
import {writeFileSync} from "node:fs";
import {randomUUID} from "node:crypto";
import {join} from "node:path";

type Snapshot=Record<string,unknown>;
export const test=base.extend<{coverageSnapshot:void}>({
  coverageSnapshot:[async ({page},use)=>{
    const dir=process.env.WILDREACH_COVERAGE_DIR;
    if(!dir) {await use(); return;}
    await page.addInitScript(()=>{
      window.addEventListener("pagehide",()=>{
        const current=(globalThis as typeof globalThis & {__coverage__?:Snapshot}).__coverage__;
        if(!current) return;
        const old=JSON.parse(sessionStorage.getItem("wildreach-coverage") || "[]") as Snapshot[];
        sessionStorage.setItem("wildreach-coverage",JSON.stringify([...old,current]));
      });
    });
    await use();
    const snapshots=await page.evaluate(()=>{
      const old=JSON.parse(sessionStorage.getItem("wildreach-coverage") || "[]") as Snapshot[];
      const current=(globalThis as typeof globalThis & {__coverage__?:Snapshot}).__coverage__;
      return current ? [...old,current] : old;
    });
    writeFileSync(join(dir,randomUUID()+".json"),JSON.stringify(snapshots));
  },{auto:true}]
});
