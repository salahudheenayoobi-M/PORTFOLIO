'use strict';
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const root = document.documentElement;
const themeButton = $('#theme-toggle');
let currentTheme = 'light';
try { currentTheme = localStorage.getItem('sa-theme') || 'light'; } catch {}
function setTheme(theme) {
  root.dataset.theme = theme;
  themeButton.querySelector('span').textContent = theme === 'dark' ? '☀' : '☾';
  themeButton.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#101d18' : '#f4f4ee';
  try { localStorage.setItem('sa-theme', theme); } catch {}
}
setTheme(currentTheme);
themeButton.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

const menuButton = $('#menu-button');
const nav = $('#nav');
function closeMenu() {
  nav.classList.remove('open'); menuButton.setAttribute('aria-expanded','false');
  menuButton.setAttribute('aria-label','Open menu');
}
menuButton.addEventListener('click', () => {
  if (nav.classList.contains('open')) closeMenu();
  else { nav.classList.add('open'); menuButton.setAttribute('aria-expanded','true'); menuButton.setAttribute('aria-label','Close menu'); }
});
$$('#nav a').forEach(a => a.addEventListener('click', closeMenu));
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

const topics = {
  banking: {
    kicker: 'FEATURED PROJECT / BANKING', metric: '10,000', suffix: '+',
    label: 'Customer records analyzed', tag: 'Churn modeling',
    steps: [['▤','Raw data'],['◫','ETL'],['✳','Model'],['▥','Dashboard']],
    insight: 'Identified Germany and customers aged 45–60 as high-churn segments.',
    pipeline: 'ETL • EDA • ML'
  },
  retail: {
    kicker: 'FEATURED PROJECT / RETAIL', metric: '6', suffix: '',
    label: 'Plotly visualizations', tag: 'Sales intelligence',
    steps: [['▤','Sales data'],['◫','Segmentation'],['▥','Pareto'],['✳','Insights']],
    insight: 'Used Pareto analysis and a quadrant matrix to identify underperforming product lines.',
    pipeline: 'ETL • PARETO • BI'
  },
  healthcare: {
    kicker: 'IN PROGRESS / HEALTHCARE', metric: '~9,000', suffix: '',
    label: 'Simulated ER events', tag: 'Process mining',
    steps: [['▤','BigQuery'],['◫','dbt models'],['✳','PM4Py'],['▥','Power BI']],
    insight: 'Analyzing bottlenecks and rework loops, including X-Ray-to-Triage returns.',
    pipeline: 'BIGQUERY • DBT • BI'
  }
};
const tabs = $$('.panel-tab');
function renderTopic(topicKey) {
  const topic = topics[topicKey];
  if (!topic) return;
  tabs.forEach(t => {
    const selected = t.dataset.topic === topicKey;
    t.classList.toggle('selected', selected);
    t.setAttribute('aria-selected', String(selected));
    t.tabIndex = selected ? 0 : -1;
  });
  $('#panel-content').setAttribute('aria-labelledby', 'tab-' + topicKey);
  $('.panel-kicker').textContent = topic.kicker;
  const metric = $('#panel-metric');
  metric.replaceChildren(document.createTextNode(topic.metric));
  if(topic.suffix) { const suffix = document.createElement('span'); suffix.textContent = topic.suffix; metric.append(suffix); }
  $('#panel-label').textContent = topic.label;
  $('#panel-tag').textContent = topic.tag;
  $('#panel-insight').textContent = topic.insight;
  $('.panel-chart-caption span:last-child').textContent = topic.pipeline;
  const chart = document.createElement('div');
  chart.className = 'workflow-chart';
  chart.setAttribute('aria-label', 'Workflow: ' + topic.steps.map(s => s[1]).join(', '));
  topic.steps.forEach(([symbol, label], i) => {
    if (i) { const connector = document.createElement('div'); connector.className = 'workflow-connector'; connector.setAttribute('aria-hidden','true'); chart.append(connector); }
    const step = document.createElement('div'); step.className='workflow-step';
    const icon = document.createElement('div'); icon.className='workflow-icon'; icon.textContent=symbol; icon.setAttribute('aria-hidden','true');
    const text = document.createElement('span'); text.className='workflow-text'; text.textContent=label;
    step.append(icon,text); chart.append(step);
  });
  $('#panel-chart').replaceChildren(chart);
}
tabs.forEach((tab,i)=> {
  tab.addEventListener('click',()=>renderTopic(tab.dataset.topic));
  tab.addEventListener('keydown', event => {
    let index;
    if(event.key==='ArrowRight') index=(i+1)%tabs.length;
    else if(event.key==='ArrowLeft') index=(i+tabs.length-1)%tabs.length;
    else if(event.key==='Home') index=0;
    else if(event.key==='End') index=tabs.length-1;
    else return;
    event.preventDefault(); renderTopic(tabs[index].dataset.topic); tabs[index].focus();
  });
});
renderTopic('banking');

const filterButtons = $$('.filter');
const cards = $$('.project-card');
filterButtons.forEach(button => button.addEventListener('click', () => {
  const active = button.dataset.filter;
  $('#project-grid').classList.toggle('filtered', active !== 'all');
  filterButtons.forEach(b => { const selected = b === button; b.classList.toggle('active',selected); b.setAttribute('aria-pressed',String(selected)); });
  let count=0;
  cards.forEach(card => { const match = active==='all' || card.dataset.categories.split(' ').includes(active); card.hidden=!match; if(match) count++; });
  $('#project-count').textContent = 'Showing ' + count + ' project' + (count===1?'':'s');
}));

const projects = {
churn:{
 label:'BANKING / CUSTOMER ANALYTICS', title:'Customer Churn Analysis',
 intro:'An end-to-end analytics app for understanding customer churn and identifying high-risk, high-value customer segments in European banking.',
 stack:['Python','Pandas','NumPy','Plotly','scikit-learn','Streamlit Cloud'],
 approach:['Cleaned and transformed more than 10,000 banking customer records with Python-based ETL pipelines.','Applied statistical profiling and customer segmentation to explore churn patterns.','Trained a Random Forest model to flag high-risk groups.','Built a cloud-deployed dashboard with KPI cards, sidebar filters and drill-down analysis.'],
 result:'The analysis identified Germany and customers between 45 and 60 years old as high-churn segments. The live dashboard makes the findings explorable.',
 link:'https://european-bank-churn-analysis-ndxwwurgkkchvbldtdyzpd.streamlit.app/'
},
coffee:{
 label:'RETAIL / BUSINESS INTELLIGENCE', title:'Coffee Shop Sales BI Dashboard',
 intro:'An interactive sales analytics dashboard for a multi-location coffee business, built to explore sales performance and product contribution.',
 stack:['Python','Plotly','Streamlit','ETL','Pareto analysis'],
 approach:['Prepared sales data for multi-location analysis.','Used Pareto analysis and revenue segmentation to highlight high-contribution products.','Developed a quadrant matrix to identify underperforming product lines.','Created six Plotly visualizations and interactive KPI reporting.'],
 result:'The project highlights top-performing and underperforming product lines and provides a cloud-deployed interface for exploring sales KPIs.',
 link:'https://salahudheenayoobi-m-afficionado-coffee-roasters-app-uakpuq.streamlit.app/'
},
care:{
 label:'HEALTHCARE / DATA ENGINEERING / IN PROGRESS', title:'CareFlow Process Mining',
 intro:'A clinical pathway process-mining project based on simulated emergency-room event logs, covering 1,500 patients, approximately 9,000 events and seven activities. This is an ongoing internship project, not analysis of real patient data.',
 stack:['Google BigQuery','dbt','PM4Py','Power BI','Data quality testing'],
 approach:['Designed the data model and introduced realistic data-quality issues including duplicates, missing IDs, inconsistent activity names and null timestamps.','Loaded raw event data into Google BigQuery.','Developed dbt staging and fact models for events, cases and quality logs; automated tests passed.','Using PM4Py and Power BI for process discovery, bottleneck analysis and rework-loop visualization.'],
 result:'Current work focuses on understanding clinical pathway performance and rework, including X-Ray-to-Triage returns.'
},
phish:{
 label:'CYBERSECURITY / MACHINE LEARNING', title:'PhishInspect: ML Cybersecurity Platform',
 intro:'A machine learning web application engineered to detect malicious URLs, supported by a secure Django backend.',
 stack:['Python','Django','scikit-learn','Machine learning'],
 approach:['Engineered a web application for malicious URL detection.','Integrated machine learning with a Django-based backend.','Designed the application around URL classification.'],
 result:'Combines predictive modeling and backend development in a cybersecurity use case.'
}
};
const dialog = $('#project-dialog');
let lastTrigger = null;
function element(tag, cls, text) {
 const el=document.createElement(tag);
 if(cls) el.className=cls;
 if(text!==undefined) el.textContent=text;
 return el;
}
function showProject(key, trigger) {
 const project = projects[key]; if(!project) return;
 lastTrigger=trigger;
 const content=$('#modal-content');
 const kicker=element('div','modal-kicker',project.label);
 const title=element('h2','',project.title); title.id='modal-title';
 const intro=element('p','lead',project.intro);
 const chips=element('div','chips'); project.stack.forEach(s => chips.append(element('span','',s)));
 const sections=element('div','modal-sections');
 const approach=element('div'); approach.append(element('h3','','My approach'));
 const list=element('ul'); project.approach.forEach(s => list.append(element('li','',s))); approach.append(list);
 const result=element('div'); result.append(element('h3','',key==='care'?'Current focus':'Key outcome'),element('p','',project.result));
 sections.append(approach,result);
 const links=element('div','modal-links');
 if(project.link){ const link=element('a','button primary','Open live application'); link.href=project.link; link.target='_blank'; link.rel='noopener noreferrer'; links.append(link); }
 const gh=element('a','button secondary','View GitHub profile'); gh.href='https://github.com/salahudheenayoobi-M'; gh.target='_blank'; gh.rel='noopener noreferrer'; links.append(gh);
 content.replaceChildren(kicker,title,intro,chips,sections,links);
 dialog.showModal(); $('#modal-close').focus(); document.body.style.overflow='hidden';
}
$$('[data-project]').forEach(btn=>btn.addEventListener('click',()=>showProject(btn.dataset.project,btn)));
$('#modal-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{ if(e.target===dialog) dialog.close(); });
dialog.addEventListener('close',()=>{ document.body.style.overflow=''; if(lastTrigger) lastTrigger.focus(); });

const email='salahudheenayoobi.m786@gmail.com';
$('#copy-email').addEventListener('click',async()=>{
 const status=$('#copy-status');
 try {
  if(navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(email);
  else { const el=document.createElement('textarea'); el.value=email; el.style.position='fixed'; el.style.opacity='0'; document.body.append(el); el.select(); if(!document.execCommand('copy')) throw new Error('copy not available'); el.remove(); }
  status.textContent='Email copied to clipboard.';
  $('#copy-email').textContent='Copied!';
  setTimeout(()=>{$('#copy-email').textContent='Copy'; status.textContent='';},2500);
 } catch {status.textContent='Please select and copy the email address.';}
});

const navLinks = $$('#nav a');
const sections = navLinks.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
function updateNav() {
 let active = sections[0];
 for (const section of sections) {
  if (section.getBoundingClientRect().top <= 155) active = section;
 }
 navLinks.forEach(a=>{
  const current=a.getAttribute('href')==='#'+active.id;
  a.classList.toggle('active',current);
  if(current) a.setAttribute('aria-current','location'); else a.removeAttribute('aria-current');
 });
}
let ticking=false;
window.addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(()=>{updateNav();ticking=false;});ticking=true;}},{passive:true});
window.addEventListener('resize',updateNav); updateNav();
