/* ================= FUNNEL SIMULATION ================= */
const svgNS="http://www.w3.org/2000/svg";
const dotsG=document.getElementById('dots');
let mode='before';
let counters={in:0,lost:0,booked:0};
let dots=[];

function setMode(m){
  mode=m;
  document.getElementById('btnBefore').className = m==='before'?'active-before':'';
  document.getElementById('btnAfter').className  = m==='after' ?'active-after' :'';
  document.getElementById('patches').setAttribute('opacity', m==='after'?'1':'0');
  document.getElementById('leaks').setAttribute('opacity', m==='after'?'0':'1');
  counters={in:0,lost:0,booked:0};
  updateStats();
  document.getElementById('simNote').innerHTML = m==='after'
    ? '✅ Leaks sealed. Same leads, same ad spend — <b>way more booked calls.</b>'
    : '😬 This is what most accounts look like when I open them. Click <b>“After Ahmad.”</b>';
}

function spawnDot(){
  const c=document.createElementNS(svgNS,'circle');
  c.setAttribute('r','5');
  c.setAttribute('fill', mode==='after' ? '#0E7C6B' : '#F0760A');
  const x = 90 + Math.random()*280;
  c.setAttribute('cx',x); c.setAttribute('cy',34);
  dotsG.appendChild(c);
  counters.in++;
  // leak probability
  const leakChance = mode==='before' ? 0.62 : 0.08;
  const willLeak = Math.random() < leakChance;
  const leakY = 70 + Math.random()*90;
  dots.push({el:c, x, y:34, targetX: 230 + (x-230)*0.25, willLeak, leakY, leaked:false, vy:1.1+Math.random()*0.7, done:false});
  updateStats();
}

function step(){
  dots.forEach(d=>{
    if(d.done) return;
    d.y += d.vy;
    // converge toward center as it descends
    const t = Math.min((d.y-34)/140, 1);
    const cx = d.x + (d.targetX - d.x)*t;
    d.el.setAttribute('cy', d.y);
    d.el.setAttribute('cx', cx);
    if(d.willLeak && !d.leaked && d.y >= d.leakY){
      d.leaked = true; d.done = true;
      d.el.setAttribute('fill','#E0442E');
      // fling out sideways + fade
      const dir = cx < 230 ? -1 : 1;
      d.el.animate(
        [{transform:'translate(0,0)',opacity:1},{transform:`translate(${dir*70}px,40px)`,opacity:0}],
        {duration:700,easing:'ease-in',fill:'forwards'}
      );
      counters.lost++; updateStats();
      setTimeout(()=>d.el.remove(),750);
    } else if(d.y >= 205){
      d.done = true;
      d.el.setAttribute('cy',209);
      d.el.animate([{opacity:1},{opacity:0}],{duration:900,delay:400,fill:'forwards'});
      counters.booked++; updateStats();
      setTimeout(()=>d.el.remove(),1400);
    }
  });
  dots = dots.filter(d=>!d.done || d.el.isConnected);
  requestAnimationFrame(step);
}

function updateStats(){
  document.getElementById('statIn').textContent = counters.in;
  document.getElementById('statLost').textContent = counters.lost;
  document.getElementById('statBooked').textContent = counters.booked;
}

setInterval(spawnDot, 650);
requestAnimationFrame(step);

/* ================= KPI COUNT-UP ================= */
const io = new IntersectionObserver(entries=>{
  entries.forEach(e=>{
    if(!e.isIntersecting) return;
    const el=e.target, target=+el.dataset.count;
    const dur=1200, t0=performance.now();
    (function tick(now){
      const p=Math.min((now-t0)/dur,1);
      el.textContent = Math.round(target * (1-Math.pow(1-p,3)));
      if(p<1) requestAnimationFrame(tick);
    })(t0);
    io.unobserve(el);
  });
},{threshold:.6});
document.querySelectorAll('[data-count]').forEach(el=>io.observe(el));

/* ================= BAR CHART ================= */
const barData=[
  {label:'Speed to lead', before:'4 hrs', after:'10 sec', bh:22, ah:145},
  {label:'Show-up rate', before:'54%', after:'86%', bh:78, ah:128},
  {label:'Leads followed up', before:'40%', after:'100%', bh:58, ah:150},
  {label:'Hours saved / wk', before:'0', after:'15+', bh:6, ah:120},
];
const barsEl=document.getElementById('bars');
barData.forEach((d,i)=>{
  const col=document.createElement('div'); col.className='bar-col';
  col.innerHTML=`
    <div class="bar-val">${d.after}</div>
    <div class="bar-pair">
      <div class="bar before" data-h="${d.bh}" title="Before: ${d.before}"></div>
      <div class="bar after" data-h="${d.ah}" title="After: ${d.after}"></div>
    </div>
    <div class="bar-label">${d.label}</div>`;
  col.onclick=()=>toast(`${d.label}: ${d.before} → ${d.after} after the rebuild`);
  barsEl.appendChild(col);
});
const barIO=new IntersectionObserver(es=>{
  es.forEach(e=>{
    if(!e.isIntersecting) return;
    e.target.querySelectorAll('.bar').forEach((b,j)=>{
      setTimeout(()=>b.style.height=b.dataset.h+'px', j*80);
    });
    barIO.unobserve(e.target);
  });
},{threshold:.4});
barIO.observe(barsEl);

/* ================= DONUT ================= */
const donutData=[
  {label:'Building & automating', val:45, color:'#F0760A'},
  {label:'Auditing & strategy', val:25, color:'#0E7C6B'},
  {label:'Testing every path', val:20, color:'#33241D'},
  {label:'Reporting to you', val:10, color:'#F3CBB6'},
];
const g=document.querySelector('#donut g');
const R=70, r=46;
let a0=-Math.PI/2;
donutData.forEach(d=>{
  const a1=a0 + d.val/100*Math.PI*2;
  const large = (a1-a0)>Math.PI?1:0;
  const p=document.createElementNS(svgNS,'path');
  const x0=Math.cos(a0)*R, y0=Math.sin(a0)*R, x1=Math.cos(a1)*R, y1=Math.sin(a1)*R;
  const xi=Math.cos(a1)*r, yi=Math.sin(a1)*r, xj=Math.cos(a0)*r, yj=Math.sin(a0)*r;
  p.setAttribute('d',`M${x0} ${y0} A${R} ${R} 0 ${large} 1 ${x1} ${y1} L${xi} ${yi} A${r} ${r} 0 ${large} 0 ${xj} ${yj} Z`);
  p.setAttribute('fill',d.color);
  p.style.cursor='pointer';
  p.style.transition='transform .2s';
  p.onmouseenter=()=>p.style.transform='scale(1.05)';
  p.onmouseleave=()=>p.style.transform='scale(1)';
  p.onclick=()=>selectSlice(d);
  g.appendChild(p);
  a0=a1;
});
const legend=document.getElementById('donutLegend');
donutData.forEach(d=>{
  const li=document.createElement('li');
  li.innerHTML=`<span class="sw" style="background:${d.color}"></span>${d.label}`;
  li.onclick=()=>selectSlice(d);
  legend.appendChild(li);
});
function selectSlice(d){
  document.getElementById('donutVal').textContent=d.val+'%';
  document.getElementById('donutLabel').textContent=d.label;
}
selectSlice(donutData[0]);

/* ================= PROCESS STEPPER ================= */
const stepsData=[
  {
    num:'01', title:'Understand', mini:'Your business first, tools second',
    heading:'I learn how you actually make money',
    sub:'Before touching a single workflow, I map your real sales process — not the one in the CRM, the one that happens in real life.',
    checks:[
      '<b>30-min deep-dive call:</b> where do leads come from, who talks to them, where do deals die?',
      '<b>I ask the uncomfortable questions:</b> "What happens to a lead nobody replies to?" Usually: nothing. That\'s the leak.',
      '<b>You get a plain-English summary</b> of your funnel — most clients see their own leaks for the first time right here.',
    ]
  },
  {
    num:'02', title:'Audit', mini:'Every workflow, every trigger',
    heading:'I open the hood on your entire system',
    sub:'A full teardown of your current setup. You get a scored audit report — the same one I\'d want if I were hiring me.',
    checks:[
      '<b>Pipeline & stage logic:</b> do stages match reality, or is everything stuck in "New Lead"?',
      '<b>Automation health check:</b> broken triggers, double-fires, dead ends, and workflows silently doing nothing.',
      '<b>Speed-to-lead test:</b> I submit a test lead and time exactly how long until a human (or bot) responds.',
      '<b>Deliverability & tech:</b> Twilio/A2P status, email domain health, calendar conflicts, integration failures.',
    ]
  },
  {
    num:'03', title:'Build', mini:'Systems, not patches',
    heading:'I rebuild it so it runs without you',
    sub:'Everything from the audit becomes a prioritized build plan — quick wins first, revenue impact ranked.',
    checks:[
      '<b>Funnels & pages</b> rebuilt for conversion — every form feeding the right pipeline automatically.',
      '<b>AI chatbot & missed-call text-back</b> so no lead ever waits more than 10 seconds for a reply.',
      '<b>Nurture, reminder & no-show sequences</b> that follow up so your team doesn\'t have to remember.',
      '<b>Everything tested end-to-end</b> — I run fake leads through every path before you see it.',
    ]
  },
  {
    num:'04', title:'Optimize', mini:'Numbers, not vibes',
    heading:'We watch the data and tighten the screws',
    sub:'Launch isn\'t the finish line. I track the KPIs that matter and iterate until the numbers say the leaks are gone.',
    checks:[
      '<b>Weekly KPI snapshot:</b> speed-to-lead, booking rate, show-up rate, pipeline velocity.',
      '<b>A/B on the weak points:</b> if a step underperforms, we test copy, timing, and channel until it doesn\'t.',
      '<b>Loom video walkthroughs</b> of everything I build — your team owns the system, not me.',
    ]
  },
];
const stepsEl=document.getElementById('steps');
const panelEl=document.getElementById('stepPanel');
stepsData.forEach((s,i)=>{
  const b=document.createElement('button');
  b.className='step'+(i===0?' active':'');
  b.innerHTML=`<span class="s-num">${s.num}</span><span><span class="s-title">${s.title}</span><br><span class="s-mini">${s.mini}</span></span>`;
  b.onclick=()=>{
    document.querySelectorAll('.step').forEach(x=>x.classList.remove('active'));
    b.classList.add('active');
    renderStep(i);
  };
  stepsEl.appendChild(b);
});
function renderStep(i){
  const s=stepsData[i];
  panelEl.innerHTML=`
    <h3>${s.heading}</h3>
    <p class="sp-sub">${s.sub}</p>
    <div class="check-list">
      ${s.checks.map((c,j)=>`<div class="check" style="animation-delay:${j*0.12}s"><span class="tick">✓</span><span>${c}</span></div>`).join('')}
    </div>`;
}
renderStep(0);

/* ================= CRM MODAL ================= */
const crms=[
  {n:'GoHighLevel',star:true},{n:'HubSpot',star:true},{n:'Salesforce',star:true},{n:'Podio',star:true},
  {n:'Zoho CRM'},{n:'Pipedrive'},{n:'ActiveCampaign'},{n:'Keap / Infusionsoft'},{n:'Close'},
  {n:'Monday.com CRM'},{n:'Airtable'},{n:'Ontraport'},{n:'Copper'},{n:'Freshsales'},
  {n:'Nimble'},{n:'Insightly'},{n:'Capsule'},{n:'Streak'},{n:'Bitrix24'},{n:'SugarCRM'},
  {n:'Nutshell'},{n:'Less Annoying CRM'},{n:'Vtiger'},{n:'EngageBay'},{n:'Agile CRM'},
  {n:'SharpSpring'},{n:'Salesflare'},{n:'Follow Up Boss'},{n:'kvCORE'},{n:'Chime / Lofty'},
  {n:'Wise Agent'},{n:'LionDesk'},{n:'Jobber'},{n:'ServiceTitan'},{n:'Housecall Pro'},
  {n:'Clio'},{n:'Dubsado'},{n:'HoneyBook'},
];
function openModal(){
  const grid=document.getElementById('crmGrid');
  grid.innerHTML='';
  crms.forEach((c,i)=>{
    const chip=document.createElement('span');
    chip.className='crm-chip'+(c.star?' star':'');
    chip.style.animationDelay=(i*0.03)+'s';
    chip.textContent=(c.star?'⭐ ':'')+c.n;
    grid.appendChild(chip);
  });
  document.getElementById('modalBackdrop').classList.add('show');
}
function closeModal(){
  document.getElementById('modalBackdrop').classList.remove('show');
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});

/* ================= TOAST ================= */
let toastTimer;
function toast(msg){
  const t=document.getElementById('toast');
  t.textContent=msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>t.classList.remove('show'),3200);
}
