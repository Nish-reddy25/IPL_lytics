(async () => {
  const D = window.IPLYTICS_DATA;
  const apiStatus = await (window.IPLYTICS_API_READY || Promise.resolve({connected:false}));
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const charts = {};
  const chartText = () => getComputedStyle(document.documentElement).getPropertyValue('--muted').trim();
  const gridColor = () => getComputedStyle(document.documentElement).getPropertyValue('--line').trim();
  const teamLookup = Object.fromEntries(D.teams.map(t=>[t.short,t]));
  const toast = msg => { const el=$("#toast"); el.textContent=msg; el.classList.add("show"); setTimeout(()=>el.classList.remove("show"),2400); };
  const rankRows = () => {
    let last=null, rank=0;
    return [...D.championships].sort((a,b)=>b.titles-a.titles||a.team.localeCompare(b.team)).map((t,i)=>{if(t.titles!==last){rank=i+1;last=t.titles;}return {...t,rank};});
  };
  function renderChampions(){
    $("#championTable").innerHTML=rankRows().map(t=>`<tr class="champion-row ${t.short.toLowerCase()}" style="--team-color:${t.color};--team-ink:${t.short==='CSK'?'#241900':'#ffffff'}"><td>${t.rank}${D.championships.filter(x=>x.titles===t.titles).length>1?" (T)":""}</td><td><div class="team-cell"><span class="team-badge"><img src="${t.logo||''}" alt="${t.short} logo" onerror="this.parentElement.textContent='${t.short}'"></span><span>${t.team}${t.active?"":" <span class='muted'>(Historical)</span>"}</span></div></td><td>${t.years.join(", ")}</td><td class="right"><span class="title-pill"><span aria-hidden="true">🏆</span>${t.titles} ${t.titles===1?"title":"titles"}</span></td></tr>`).join("");
  }
  function renderTeams(){
    const q=($("#teamSearch")?.value||"").toLowerCase(), sort=$("#teamSort")?.value||"titles";
    let rows=[...D.championships].filter(t=>t.team.toLowerCase().includes(q)||t.short.toLowerCase().includes(q));
    if(sort==="titles") rows.sort((a,b)=>b.titles-a.titles||a.team.localeCompare(b.team)); else rows.sort((a,b)=>a.team.localeCompare(b.team));
    $("#teamCards").innerHTML=rows.map(t=>`<article class="team-card" style="--team-color:${t.color};--team-ink:${t.short==='CSK'?'#241900':'#ffffff'}"><div class="team-card-top"><span class="team-badge"><img src="${t.logo||''}" alt="${t.short} logo" onerror="this.parentElement.textContent='${t.short}'"></span><span class="chart-tag">${t.active?"CURRENT / ACTIVE":"HISTORICAL"}</span></div><h3>${t.team}</h3><p>IPL championship record</p><div class="team-stat">${t.titles} ${t.titles===1?"title":"titles"}</div><div class="team-years">${t.years.length?`Won in: ${t.years.join(" · ")}`:"No IPL title yet"}</div></article>`).join("")||"<p class='muted'>No teams found.</p>";
  }
  function renderPlayers(){
    const type=$("#playerType").value, q=$("#playerSearch").value.toLowerCase(), rows=(type==="batting"?D.batters:D.bowlers).filter(p=>p.name.toLowerCase().includes(q)||p.team.toLowerCase().includes(q));
    $("#playerTableTitle").textContent=type==="batting"?"Top run scorers":"Top wicket takers";
    $("#playerHead").innerHTML=type==="batting"?"<tr><th>PLAYER</th><th>TEAM</th><th class='right'>RUNS</th><th class='right'>AVERAGE</th><th class='right'>STRIKE RATE</th><th class='right'>HIGH SCORE</th></tr>":"<tr><th>PLAYER</th><th>TEAM</th><th class='right'>WICKETS</th><th class='right'>ECONOMY</th><th class='right'>AVERAGE</th><th class='right'>BEST</th></tr>";
    $("#playerBody").innerHTML=rows.map(p=>type==="batting"?`<tr><td><b>${p.name}</b></td><td>${p.team}</td><td class="right">${p.runs.toLocaleString()}</td><td class="right">${p.average}</td><td class="right">${p.strike}</td><td class="right">${p.high}</td></tr>`:`<tr><td><b>${p.name}</b></td><td>${p.team}</td><td class="right">${p.wickets}</td><td class="right">${p.economy}</td><td class="right">${p.average}</td><td class="right">${p.best}</td></tr>`).join("");
    if(!rows.length) $("#playerBody").innerHTML="<tr><td colspan='6'>No matching players.</td></tr>";
    drawPlayerChart(type);
  }
  function renderVenues(){
    const q=$("#venueSearch").value.toLowerCase(), sort=$("#venueSort").value;
    let rows=D.venues.filter(v=>(v.name+" "+v.city).toLowerCase().includes(q));
    rows.sort((a,b)=>sort==="score"?b.score-a.score:b.matches-a.matches);
    $("#venueCards").innerHTML=rows.map(v=>`<article class="venue-card"><h3>${v.name}</h3><p>${v.city}</p><div class="venue-meta"><div><b>${v.matches}</b><span>Matches (sample)</span></div><div><b>${v.score}</b><span>Avg 1st innings</span></div><div><b>${v.second}</b><span>Avg 2nd innings</span></div></div></article>`).join("");
  }
  function renderMatches(){
    const q=$("#matchSearch").value.toLowerCase(), season=$("#matchSeason").value;
    const rows=D.matches.filter(m=>(season==="all"||String(m.season)===season)&&(Object.values(m).join(" ").toLowerCase().includes(q)));
    $("#matchList").innerHTML=rows.map(m=>`<article class="match-card"><div class="match-date">${new Date(m.date+"T00:00:00").toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}<br><b>IPL ${m.season}</b></div><div><div class="match-teams"><span>${m.teamA} <small>${m.scoreA}</small></span><span class="vs">VS</span><span>${m.teamB} <small>${m.scoreB}</small></span></div><div class="match-meta">${m.venue} · ${m.result}</div></div><button class="result-btn" data-match="${m.id}">Scorecard ↗</button></article>`).join("")||"<div class='panel muted'>No matches match your search.</div>";
    $$("[data-match]").forEach(b=>b.addEventListener("click",()=>openScorecard(D.matches.find(m=>m.id===b.dataset.match))));
  }
  async function openScorecard(m){
    $("#modalTitle").textContent=`${m.teamAName || m.teamA} vs ${m.teamBName || m.teamB}`;
    let inningsMarkup = "<p class='muted tiny'>Innings details are unavailable until the database contains scorecard records.</p>";
    if (apiStatus.connected) {
      try {
        const response = await fetch(`${window.IPLYTICS_API_BASE}/matches/${encodeURIComponent(m.id)}/scorecard`);
        const payload = await response.json();
        if (response.ok && payload.status === "success" && payload.data.length) {
          inningsMarkup = payload.data.map(i => `<div class="score-row"><span>${i.batting_team || `Innings ${i.innings_number}`}</span><b>${i.total_runs ?? 0}/${i.total_wickets ?? 0}</b></div>`).join("");
        }
      } catch (error) { console.warn("Could not load scorecard", error); }
    }
    $("#modalContent").innerHTML=`<div class="score-row"><span>Season / Match ID</span><b>${m.season} · ${m.id}</b></div><div class="score-row"><span>Teams</span><b>${m.teamAName || m.teamA} vs ${m.teamBName || m.teamB}</b></div><div class="score-row"><span>Venue</span><b>${m.venue}</b></div><div class="score-row"><span>Result</span><b>${m.result}</b></div>${inningsMarkup}`;
    $("#scorecardModal").classList.remove("hidden");
  }
  function fillCompare(){
    const opts=D.championships.map(t=>`<option value="${t.short}">${t.team}</option>`).join("");
    $("#compareA").innerHTML=opts; $("#compareB").innerHTML=opts; $("#compareA").value="CSK";$("#compareB").value="MI";
  }
  function compareTeams(){
    const a=D.championships.find(t=>t.short===$("#compareA").value), b=D.championships.find(t=>t.short===$("#compareB").value);
    if(a.short===b.short){toast("Choose two different teams to compare.");return;}
    const max=Math.max(a.titles,b.titles,1);
    $("#compareResult").innerHTML=`<div class="compare-bars"><div class="compare-line"><b>${a.short}</b><div class="bar-bg"><div class="bar-fill" style="width:${a.titles/max*100}%"></div></div><strong>${a.titles}</strong></div><div class="compare-line"><b>${b.short}</b><div class="bar-bg"><div class="bar-fill" style="width:${b.titles/max*100}%"></div></div><strong>${b.titles}</strong></div></div><p class="muted tiny" style="margin-top:16px">${a.team}: ${a.years.join(", ")||"No titles"} · ${b.team}: ${b.years.join(", ")||"No titles"}</p>`;
  }
  function makeChart(id,type,data,options={}){
    const canvas=$("#"+id); if(!canvas)return;
    if(charts[id])charts[id].destroy();
    const common={responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{backgroundColor:"#111a26",padding:11,titleFont:{family:"DM Sans"},bodyFont:{family:"DM Sans"}}},scales:type==="doughnut"?{}:{x:{grid:{display:false},ticks:{color:chartText(),font:{size:10}},border:{display:false}},y:{grid:{color:gridColor()},ticks:{color:chartText(),font:{size:10}},border:{display:false}}}};
    charts[id]=new Chart(canvas,{type,data,options:{...common,...options}});
  }
  function drawBaseCharts(){
    const accent=getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
    makeChart("runsChart","line",{labels:D.seasons,datasets:[{label:"Runs",data:D.runs,borderColor:accent,backgroundColor:accent+"22",fill:true,tension:.35,pointRadius:3,pointBackgroundColor:accent}]});
    makeChart("winsChart","doughnut",{labels:["CSK","MI","KKR","RCB","Others"],datasets:[{data:[18,18,12,8,44],backgroundColor:["#f5c542","#3d8bd9","#8b6bc2","#d94d4d","#536579"],borderWidth:0,hoverOffset:7}]},{cutout:"72%",plugins:{legend:{display:false}}});
    $("#winsLegend").innerHTML=[["CSK","#f5c542"],["MI","#3d8bd9"],["KKR","#8b6bc2"],["RCB","#d94d4d"],["Others","#536579"]].map(x=>`<span class="legend-item"><i class="legend-dot" style="background:${x[1]}"></i>${x[0]}</span>`).join("");
    makeChart("titlesChart","bar",{labels:D.championships.map(t=>t.short),datasets:[{data:D.championships.map(t=>t.titles),backgroundColor:D.championships.map(t=>t.color),borderRadius:6,maxBarThickness:42}]},{scales:{x:{grid:{display:false},ticks:{color:chartText()},border:{display:false}},y:{beginAtZero:true,grid:{color:gridColor()},ticks:{stepSize:1,color:chartText()},border:{display:false}}}});
    drawPlayerChart("batting");
    makeChart("venueChart","bar",{labels:D.venues.map(v=>v.city),datasets:[{label:"Average first innings",data:D.venues.map(v=>v.score),backgroundColor:"#e99a3d",borderRadius:5}]});
    makeChart("tossDecisionChart","doughnut",{labels:["Field first","Bat first"],datasets:[{data:[62.4,37.6],backgroundColor:["#e99a3d","#526b83"],borderWidth:0}]},{cutout:"65%",plugins:{legend:{display:true,position:"bottom",labels:{color:chartText(),boxWidth:9,font:{size:10}}}}});
    makeChart("tossOutcomeChart","doughnut",{labels:["Won match","Lost match"],datasets:[{data:[51.8,48.2],backgroundColor:["#48c99a","#d66b6b"],borderWidth:0}]},{cutout:"65%",plugins:{legend:{display:true,position:"bottom",labels:{color:chartText(),boxWidth:9,font:{size:10}}}}});
  }
  function drawPlayerChart(type){
    const rows=type==="batting"?D.batters.slice(0,5):D.bowlers.slice(0,5);
    makeChart("playerChart","bar",{labels:rows.map(p=>p.name.split(" ")[0]),datasets:[{label:type==="batting"?"Runs":"Wickets",data:rows.map(p=>type==="batting"?p.runs:p.wickets),backgroundColor:"#e99a3d",borderRadius:5}]});
  }
  function go(page){
    $$(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+page));
    $$(".nav-item[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
    const label=({dashboard:"Overview",teams:"Team analytics",players:"Player analytics",venues:"Venue insights",toss:"Toss impact",matches:"Match explorer",compare:"Compare teams"})[page]||"Overview";
    $("#pageCrumb").textContent=label; $("#sidebar").classList.remove("open");
    if(page==="teams")renderTeams();if(page==="players")renderPlayers();if(page==="venues")renderVenues();if(page==="matches")renderMatches();
    window.scrollTo({top:0,behavior:"smooth"});
  }
  document.addEventListener("click",e=>{
    const nav=e.target.closest("[data-page]");if(nav){e.preventDefault();go(nav.dataset.page);}
    const goBtn=e.target.closest("[data-go]");if(goBtn)go(goBtn.dataset.go);
    if(e.target.matches("[data-close-modal]"))$("#scorecardModal").classList.add("hidden");
  });
  $("#themeToggle").addEventListener("click",()=>{
    const next=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=next;localStorage.setItem("iplytics-theme",next);drawBaseCharts();toast(`${next[0].toUpperCase()+next.slice(1)} theme enabled`);
  });
  $("#mobileMenu").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
  $("#teamSearch").addEventListener("input",renderTeams);$("#teamSort").addEventListener("change",renderTeams);
  $("#playerSearch").addEventListener("input",renderPlayers);$("#playerType").addEventListener("change",renderPlayers);
  $("#venueSearch").addEventListener("input",renderVenues);$("#venueSort").addEventListener("change",renderVenues);
  $("#matchSearch").addEventListener("input",renderMatches);$("#matchSeason").addEventListener("change",renderMatches);
  $("#compareBtn").addEventListener("click",compareTeams);
  $("#globalSeason").addEventListener("change",e=>toast(e.target.value==="all"?"Showing all available seasons":`Season filter selected: ${e.target.value}. Connect API filtering to apply globally.`));
  $("#refreshBtn").addEventListener("click",()=>{drawBaseCharts();toast("Dashboard preview refreshed.");});
  const saved=localStorage.getItem("iplytics-theme");if(saved)document.documentElement.dataset.theme=saved;
  renderChampions();renderTeams();renderPlayers();renderVenues();renderMatches();fillCompare();compareTeams();drawBaseCharts();
})();