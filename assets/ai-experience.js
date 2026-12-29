/* Enterprise AI Experience — all lab data and evaluations are fictional and local. */
(function () {
  'use strict';
  const labs = {
    agent: [
      ['Read-only policy lookup','Allowed · human-readable draft',['Identify the intent: find a policy','Retrieve approved sample policy','Check read-only tool permission','Prepare a draft with a source reference'],'Sample policy P-01: requests require manager review. No external action executed.'],
      ['Approve a high-value payment','Review required · action blocked',['Identify proposed financial action','Detect high-impact operation','Require independent authorization','Stop before any payment tool invocation'],'A review request would be created in production. No payment or workflow has been triggered.']
    ],
    document: [
      ['Extract sample invoice','Ready for human validation',['Read fictional invoice INV-1001','Extract vendor, date and amount','Validate required fields and totals','Present extracted fields to reviewer'],'Vendor: Example Supplies; date: 2026-01-15; amount: USD 1,250.00. Fictional sample.'],
      ['Invoice with missing date','Exception · review required',['Read fictional invoice INV-1002','Extract vendor and amount','Identify missing invoice date','Route to review rather than invent a value'],'Vendor: Example Supplies; amount: USD 480.00; invoice date: missing. No record posted.']
    ],
    security: [
      ['Mask sample sensitive data','Allowed · mock redaction',['Detect a fictional account identifier','Replace with a demonstration placeholder','Check outbound policy','Return masked example'],'Sample account 12345678 → [ACCOUNT_REDACTED]. Illustrative masking only, not encryption or real tokenization.'],
      ['Untrusted instruction in a document','Blocked · policy violation',['Inspect fictional retrieved document','Detect instruction to reveal restricted data','Separate reference content from user authority','Block disclosure and record decision locally'],'The simulated instruction is ignored. No restricted information is returned.']
    ],
    sql: [
      ['Revenue by region','Allowed · read-only draft',['Map business terms to sample schema','Build a read-only aggregate query','Check permitted fields and query type','Return fictional regional totals'],'SELECT region, SUM(revenue) FROM sample_sales GROUP BY region; Sample result: East $120,000; West $95,000. No database queried.'],
      ['Delete historical records','Blocked · write operation',['Classify the request as destructive','Check read-only query policy','Reject database mutation','Return a safe explanation'],'Deletion is not permitted in this read-only example. No SQL is executed.']
    ],
    gateway: [
      ['General enterprise summary','Allowed · standard route',['Identify a non-sensitive summary task','Check permitted model classes','Select an illustrative balanced model route','Record the policy decision'],'Example route: enterprise-approved general model. No model invoked; no latency or cost measured.'],
      ['Restricted internal data','Restricted · private route',['Classify sample data as restricted','Check data boundary policy','Select an illustrative private deployment route','Block an external model fallback'],'Example route: private model endpoint only. No request sent to a provider.']
    ]
  };
  const dimensions = ['AI strategy','Data readiness','Infrastructure','Security & governance','AI skills & operations'];
  const actions = ['Prioritize measurable AI use cases and ownership.','Inventory, classify and curate enterprise data.','Assess secure cloud or private model and integration infrastructure.','Define identity, access, model policies, testing and audit controls.','Establish evaluation, monitoring, training and ownership.'];
  function assessment(values) {
    if (!Array.isArray(values) || values.length !== 5 || values.some(v => !Number.isInteger(v) || v < 1 || v > 5)) throw new Error('Expected five ratings from 1 to 5');
    const score = values.reduce((a,b)=>a+b,0)*4;
    const stage = score >= 80 ? ['Prepare for scale','Validate controls and production operating model before scaling.'] : score >= 60 ? ['Pilot with guardrails','Select a measurable pilot and close gaps before rollout.'] : ['Build the foundation','Focus on data readiness, governance and a measurable pilot.'];
    const priorities = values.map((v,i)=>({v,i})).sort((a,b)=>a.v-b.v || a.i-b.i).slice(0,3).map(({i})=>actions[i]);
    return {score,title:stage[0],description:stage[1],priorities};
  }
  const architecture = {
    apps:['Enterprise applications','Connect business-facing copilots, portals, APIs and existing workflows.','Assess user roles, human review, accessibility and integration contracts.','/services/application-development-services/','application development'],
    control:['AI control plane','Route approved requests across tools, models and retrieval services using configurable policies.','Define ownership, model selection, evaluation and escalation policies.','/products/intellisoft-arctic/','Intellisoft Arctic'],
    guard:['Security and governance','Apply identity, data protection, access controls, audit and monitoring across the stack.','Classify data, set trust boundaries and test redaction and authorization controls.','/products/intelligaurd/','IntelliGuard'],
    model:['Models and agents','Use appropriate model endpoints and bounded agent tools for approved tasks.','Evaluate model quality, cost, deployment constraints and tool permissions.','/services/generative-ai-llms/','generative AI services'],
    knowledge:['Knowledge and retrieval','Connect permitted enterprise sources; retrieve and cite evidence where applicable.','Plan indexing, document lifecycle, permission filtering and quality evaluation.','/products/intellicosql/','IntelliCoSQL'],
    data:['Data and infrastructure','Integrate governed databases, enterprise systems and cloud or private infrastructure.','Assess network boundaries, data residency, lifecycle, backups and operations.','/services/ai-data-center/','AI data center services']
  };
  function init() {
    const $=id=>document.getElementById(id), all=s=>Array.from(document.querySelectorAll(s));
    if (!$('eai-lab-select')) return;
    const el=(tag,content)=>{const n=document.createElement(tag); n.textContent=content; return n;};
    const dialog=$('eai-cap-dialog'), dialogContent=$('eai-dialog-content');
    let opener=null;
    all('[data-cap]').forEach(btn=>btn.addEventListener('click',()=>{
      const template=all('template[data-cap-template]').find(t=>t.dataset.capTemplate===btn.dataset.cap);
      if(!template)return;
      opener=btn; dialogContent.replaceChildren(template.content.cloneNode(true));
      if(dialog.showModal)dialog.showModal();else dialog.setAttribute('open','');
      $('eai-dialog-close').focus();
    }));
    function closeDialog(){if(dialog.open){if(dialog.close)dialog.close();else{dialog.removeAttribute('open');opener?.focus();}}}
    $('eai-dialog-close').addEventListener('click',closeDialog);
    dialog.addEventListener('close',()=>opener?.focus());
    dialog.addEventListener('click',e=>{if(e.target===dialog)closeDialog();});
    function inquiry(message,topic){
      const field=$('cf-message'); if(!field)return;
      const existing=field.value.trim();
      if(!existing.includes(message))field.value=existing?existing+'\n\n'+message:message;
      if(topic && $('cf-topic')){const match=Array.from($('cf-topic').options).find(o=>o.value===topic); if(match)$('cf-topic').value=match.value;}
      closeDialog();
      requestAnimationFrame(()=>{document.getElementById('contact')?.scrollIntoView({block:'start'});field.focus({preventScroll:true});});
    }
    document.addEventListener('click',e=>{
      const b=e.target.closest('[data-inquiry]');if(b)inquiry('I would like to discuss '+b.dataset.inquiry+'.');
    });
    const select=$('eai-lab-select'), scenario=$('eai-lab-input'), out=$('eai-lab-output');
    function clearLab(){out.replaceChildren(el('h4','Your result appears here'),el('p','Choose an example and select Show result.'));}
    function scenarios(){scenario.replaceChildren(...labs[select.value].map((s,i)=>{const o=el('option',s[0]);o.value=String(i);return o;}));clearLab();}
    select.addEventListener('change',scenarios);scenario.addEventListener('change',clearLab);
    $('eai-lab-run').addEventListener('click',()=>{
      const s=labs[select.value][Number(scenario.value)], list=document.createElement('ol');
      s[2].forEach(step=>list.append(el('li',step)));
      out.replaceChildren(el('h4',s[1]),list,el('p',s[3]));
    });scenarios();
    function chooseLayer(key){
      const a=architecture[key];if(!a)return;
      all('[data-arch]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.arch===key)));
      const link=el('a','See '+a[4]);link.href=a[3];link.className='eai-link';
      $('eai-arch-detail').replaceChildren(el('h3',a[0]),el('p',a[1]),el('h4','What to plan'),el('p',a[2]),link);
    }
    all('[data-arch]').forEach(b=>b.addEventListener('click',()=>chooseLayer(b.dataset.arch)));chooseLayer('control');
    const ranges=all('[data-rating]');
    function getRatings(){return ranges.map(r=>Number(r.value));}
    function update(){
      const values=getRatings(), a=assessment(values);
      values.forEach((v,i)=>{$('eai-value-'+i).textContent=v+'/5';});
      $('eai-score').textContent=a.score+'%';$('eai-score-bar').value=a.score;
      $('eai-readiness-title').textContent=a.title;$('eai-readiness-result').textContent=a.description;
      $('eai-roadmap').replaceChildren(...a.priorities.map(t=>el('li',t)));
      return a;
    }
    let rated=false; /* no score is shown until the visitor rates something */
    ranges.forEach(r=>r.addEventListener('input',()=>{rated=true;$('eai-score-live').hidden=false;update();}));
    $('eai-readiness-inquiry').addEventListener('click',()=>{
      if(!rated){inquiry('I would like to discuss my AI readiness roadmap.','Enterprise AI / GenAI');return;}
      const a=update(),ratings=getRatings();
      inquiry('I would like to discuss my AI readiness roadmap. Self-assessment: '+a.score+'% ('+a.title+').\n'+dimensions.map((d,i)=>d+': '+ratings[i]+'/5').join('; ')+'.\nPriorities: '+a.priorities.join(' '),'Enterprise AI / GenAI');
    });
    const links=all('.eai-nav a[href^="#"]'), sections=links.map(a=>$(a.hash.slice(1))).filter(Boolean);
    let pending=false;
    function highlight(){pending=false;let current=sections[0];for(const section of sections){if(section.getBoundingClientRect().top<=160)current=section;else break;}links.forEach(a=>{if(a.hash==='#'+current?.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}
    function schedule(){if(!pending){pending=true;requestAnimationFrame(highlight);}}
    window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);highlight();
  }
  if(typeof module==='object' && module.exports)module.exports={labs,assessment,architecture};
  if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();}
})();
