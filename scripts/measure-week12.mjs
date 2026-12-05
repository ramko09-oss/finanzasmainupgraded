import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
const phase=process.argv[2];if(!['antes','despues'].includes(phase))throw new Error('Indica antes o despues');
const dir=process.env.EVIDENCE_DIR||'docs/semana-12/evidencias';await fs.mkdir(dir,{recursive:true});
const results=[];
for(const route of ['inicio','about'])for(let run=1;run<=3;run++){
  const url=`http://127.0.0.1:3000/${route==='inicio'?'':route}`;
  const output=`${dir}/${phase}-${route}-${run}`;
  await new Promise((resolve,reject)=>{
    const child=spawn(process.execPath,['node_modules/lighthouse/cli/index.js',url,'--only-categories=performance,accessibility,best-practices,seo','--output=html','--output=json',`--output-path=${output}`,'--chrome-flags=--headless=new','--quiet'],{stdio:'inherit',env:{...process.env,CHROME_PATH:'C:/Program Files/Google/Chrome/Application/chrome.exe'}});
    child.on('exit',code=>code===0?resolve():reject(new Error(`Lighthouse ${code}`)));
  });
  const r=JSON.parse(await fs.readFile(output+'.report.json','utf8'));
  const row={phase,route,run,url,fetchTime:r.fetchTime,lighthouse:r.lighthouseVersion,chrome:r.environment.hostUserAgent,profile:r.configSettings.formFactor,throttling:r.configSettings.throttling,score:r.categories.performance.score*100,accessibility:r.categories.accessibility.score*100,lcp:r.audits['largest-contentful-paint'].numericValue,cls:r.audits['cumulative-layout-shift'].numericValue,tbt:r.audits['total-blocking-time'].numericValue};
  results.push(row);await fs.writeFile(`${dir}/mediciones-${phase}.json`,JSON.stringify(results,null,2));console.log(JSON.stringify(row));
}
