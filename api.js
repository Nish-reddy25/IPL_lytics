/* IPLytics API bridge: loads the existing Flask/MySQL backend into the frontend data model. */
(() => {
  const savedBase = localStorage.getItem("iplytics-api-url");
  const API_BASE = (savedBase || "http://127.0.0.1:5000/api").replace(/\/$/, "");
  window.IPLYTICS_API_BASE = API_BASE;

  async function get(path) {
    const response = await fetch(`${API_BASE}${path}`);
    const body = await response.json();
    if (!response.ok || body.status === "error") {
      throw new Error(body.message || `API request failed: ${path}`);
    }
    return body.data;
  }

  function shortName(name, fallback = "IPL") {
    return String(name || fallback).replace(/[^A-Za-z]/g, "").slice(0, 4).toUpperCase();
  }

  window.IPLYTICS_API_READY = (async () => {
    const notice = document.getElementById("apiNotice");
    try {
      const [stats, teams, players, matches, venues, championships, runLeaders, wicketLeaders, seasonAnalytics] = await Promise.all([
        get("/dashboard/stats"), get("/teams"), get("/players"), get("/matches"),
        get("/venues"), get("/championships"), get("/leaderboard?category=runs"),
        get("/leaderboard?category=wickets"), get("/analytics/seasons")
      ]);
      const D = window.IPLYTICS_DATA;
      const oldTeams = [...D.championships, ...D.teams];
      const visualFor = (name, short) => oldTeams.find(t => t.short === short || t.team === name) || {};

      const titleMap = new Map();
      (championships || []).forEach(row => {
        const key = row.winner_team || "Unknown";
        if (!titleMap.has(key)) titleMap.set(key, []);
        titleMap.get(key).push(Number(row.season));
      });
      D.championships = (teams || []).map(t => {
        const name = t.team_name;
        const short = t.short_name || shortName(name);
        const visual = visualFor(name, short);
        const years = (titleMap.get(name) || []).sort((a,b) => a-b);
        return { team:name, short, logo:visual.logo || "", titles:years.length, years,
          color:visual.color || "#64748b", active:true, matches:Number(t.match_count || 0),
          wins:0, losses:0, winRate:0 };
      });

      const teamById = new Map((teams || []).map(t => [Number(t.team_id), t]));
      D.batters = (runLeaders || []).map(p => ({
        name:p.player_name, team:shortName(p.team_name), runs:Number(p.runs || 0),
        average:null, strike:null, high:null
      }));
      D.bowlers = (wicketLeaders || []).map(p => ({
        name:p.player_name, team:shortName(p.team_name), wickets:Number(p.wickets || 0),
        economy:null, average:null, best:null
      }));
      D.matches = (matches || []).map(m => ({
        id:String(m.match_id), date:m.match_date || "", season:Number(m.season),
        teamA:shortName(m.team1_name), teamB:shortName(m.team2_name),
        teamAName:m.team1_name || "Team 1", teamBName:m.team2_name || "Team 2",
        scoreA:"—", scoreB:"—", venue:m.venue || "Venue not recorded",
        result:m.winner_name ? `${m.winner_name} won` : (m.result || "Result unavailable"),
        winner:m.winner_name || "", tossDecision:m.toss_decision || ""
      }));
      D.venues = (venues || []).map(v => ({
        name:v.name, city:v.city || "", matches:Number(v.match_count || 0), score:null, second:null
      }));

      D.seasons = (seasonAnalytics || []).map(row => Number(row.season));
      D.runs = (seasonAnalytics || []).map(row => Number(row.total_runs || 0));

      const setText = (id, value) => { const el=document.getElementById(id); if(el) el.textContent=Number(value || 0).toLocaleString("en-IN"); };
      setText("kpiMatches", stats.matches);
      setText("kpiTeams", stats.teams);
      setText("kpiRuns", stats.total_runs);
      setText("kpiWickets", stats.total_wickets);
      if (notice) notice.innerHTML = `<b>Live database connected:</b> ${Number(stats.matches).toLocaleString("en-IN")} matches, ${Number(stats.players).toLocaleString("en-IN")} players and ${Number(stats.total_runs).toLocaleString("en-IN")} runs loaded from your MySQL database. Some advanced metrics require additional queries.`;
      return { connected:true, stats };
    } catch (error) {
      console.warn("IPLytics API unavailable; using bundled preview data.", error);
      if (notice) notice.innerHTML = `<b>Backend not connected:</b> Showing the included preview data. Start the Flask backend and make sure MySQL is running to load database records. <span>${error.message}</span>`;
      return { connected:false, error };
    }
  })();
})();
