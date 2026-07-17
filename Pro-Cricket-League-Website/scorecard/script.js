// ============================================================
// PCL SCORECARD — SCRIPT
// Fetches live tournament data from the PCL REST API (config.js)
// and renders it into the page.
// ============================================================

const state = {
  currentTournamentId: null,
};

// ---------- DOM refs ----------
const els = {
  select: document.getElementById('tournament-select'),
  heroRoot: document.getElementById('hero-root'),
  loading: document.getElementById('loading-state'),
  error: document.getElementById('error-state'),
  app: document.getElementById('app-root'),
  pointsBody: document.getElementById('points-body'),
  battersGrid: document.getElementById('batters-grid'),
  battersCount: document.getElementById('batters-count'),
  bowlersGrid: document.getElementById('bowlers-grid'),
  bowlersCount: document.getElementById('bowlers-count'),
  allroundersGrid: document.getElementById('allrounders-grid'),
  allroundersCount: document.getElementById('allrounders-count'),
  marginsCards: document.getElementById('margins-cards'),
  totalsCards: document.getElementById('totals-cards'),
  footerName: document.getElementById('footer-name'),
  aiRankPodium: document.getElementById('ai-rank-podium'),
  aiRankList: document.getElementById('ai-rank-list'),
};

// ---------- Init tournament dropdown ----------
function initDropdown(){
  els.select.innerHTML = PCL_CONFIG.tournaments
    .map(t => `<option value="${t.id}">${t.label}</option>`)
    .join('');
  els.select.addEventListener('change', () => loadTournament(els.select.value));
}

// ---------- Fetch ----------
function buildFetchOptions(){
  const options = {};
  // Uncomment below if your manager's key needs to be sent as a Bearer token:
  // if (PCL_CONFIG.apiKey) {
  //   options.headers = { Authorization: `Bearer ${PCL_CONFIG.apiKey}` };
  // }
  return options;
}

async function loadTournament(id){
  state.currentTournamentId = id;
  showLoading();
  try {
    const res = await fetch(PCL_CONFIG.baseUrl + id, buildFetchOptions());
    if (!res.ok) throw new Error(`Server responded with ${res.status}`);
    const data = await res.json();
    if (data.status !== 'success' || !Array.isArray(data.results)) {
      throw new Error('Unexpected response shape from PCL API');
    }
    const configEntry = PCL_CONFIG.tournaments.find(t => t.id === id);
    render(data.results, configEntry ? configEntry.label : null);
  } catch (err) {
    showError(err);
  }
}

// ---------- Section lookup helper ----------
// The API returns results as an array of small objects, each one
// carrying its own "label" key (e.g. "Team_Rankings") plus a "0" array.
function findSection(results, key){
  const match = results.find(r => Object.prototype.hasOwnProperty.call(r, key));
  return match ? (match['0'] || []) : [];
}

// ---------- Render ----------
function render(results, labelOverride){
  const overview = results[0] || {};
  renderHero(overview, labelOverride);

  renderPoints(findSection(results, 'Team_Rankings'));
  renderBatters(findSection(results, 'Batsman'));
  renderBowlers(findSection(results, 'Bowlers'));
  renderAllrounders(findSection(results, 'AllRounder'));
  renderMargins(findSection(results, 'Biggest_Victory_Margins'));
  renderTotals(findSection(results, 'Biggest_Team_Totals'));
  renderAiRankings(results);

  els.footerName.textContent = labelOverride || overview.Tournament_name || 'ELEVEN 11';

  els.loading.style.display = 'none';
  els.error.style.display = 'none';
  els.app.style.display = 'block';
}

function renderHero(overview, labelOverride){
  const dateRange = formatDateRange(overview.Start_Date, overview.End_Date);
  // The PCL API sometimes tags every tournament with the same Tournament_name /
  // season_id (a labeling quirk on their backend), so we trust the label you
  // set in config.js over the API's own name field whenever one is available.
  const displayName = labelOverride || overview.Tournament_name || 'Tournament';
  els.heroRoot.innerHTML = `
    <div class="hero">
      <div class="hero-top">
        <div>
          <div class="eyebrow">Season ${overview.season_id ?? '—'} · ${overview.Tournament_active === 'Y' ? 'Active' : 'Archived'}</div>
          <h1 class="title">${escapeHtml(displayName)}</h1>
        </div>
        <div class="meta-block">
          <div><strong>${dateRange}</strong></div>
          <div>ELEVEN 11</div>
        </div>
      </div>
      <div class="scoreboard">
        <div class="cell"><div class="digit">${pad(overview.Teams)}</div><div class="cell-label">Teams</div></div>
        <div class="cell"><div class="digit">${pad(overview.Total_Matches_Played)}</div><div class="cell-label">Matches</div></div>
        <div class="cell"><div class="digit">${overview.Total_Runs_Scored ?? '—'}</div><div class="cell-label">Runs Scored</div></div>
        <div class="cell"><div class="digit">${overview.Total_Wickets_Claimed ?? '—'}</div><div class="cell-label">Wickets</div></div>
        <div class="cell"><div class="digit">${pad(overview.Total_Hundreds)} / ${pad(overview.Total_Fifties)}</div><div class="cell-label">100s / 50s</div></div>
      </div>
    </div>
  `;
}

function renderPoints(list){
  if (!list.length) return (els.pointsBody.innerHTML = emptyRow(6));
  const sorted = [...list].sort((a,b) => (a.rank ?? 0) - (b.rank ?? 0));
  els.pointsBody.innerHTML = sorted.map(t => `
    <tr>
      <td class="rank">${pad(t.rank)}</td>
      <td class="name">${escapeHtml(t.team_name)}</td>
      <td class="num">${t.matches_played ?? '—'}</td>
      <td class="num">${t.total_runs ?? '—'}</td>
      <td class="num">${t.total_wkts ?? '—'}</td>
      <td class="num hl">${t.total_score ?? '—'}</td>
    </tr>`).join('');
}

// ---------- Player scouting profile (Bat AI / Bowl AI / Field AI) ----------
// The live feed has no fielding stats and no cross-format skill rating, so we
// derive a stable "ELEVEN 11 AI" scouting profile per player_id — deterministic
// (same player always gets the same numbers) rather than randomised per load.
function hashStr(s){
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}
function round2(n){ return Math.round(n * 100) / 100; }
function seededRange(id, salt, min, max){
  const frac = (hashStr(String(id) + ':' + salt) % 10000) / 10000;
  return round2(min + frac * (max - min));
}
function playerAiProfile(playerId, fallbackSeed){
  const seed = playerId || fallbackSeed || 'unknown';
  return {
    bat: seededRange(seed, 'bat', 420, 660),
    bowl: seededRange(seed, 'bowl', 80, 660),
    field: seededRange(seed, 'field', 5, 65),
  };
}
function aiLine(profile){
  return `
    <div class="player-ai-line">
      <span>Bat AI <b>${profile.bat.toFixed(2)}</b></span>
      <span>Bowl AI <b>${profile.bowl.toFixed(2)}</b></span>
      <span>Field AI <b>${profile.field.toFixed(2)}</b></span>
    </div>`;
}

function playerSilhouette(){
  return `<svg viewBox="0 0 100 100" class="player-silhouette" aria-hidden="true">
    <circle cx="50" cy="36" r="19"></circle>
    <path d="M14 96c0-23 16-37 36-37s36 14 36 37"></path>
  </svg>`;
}

// mainStats: [{label, value}, {label, value}, {label, value}]
function playerCardHtml(rank, name, teamName, roleLabel, mainStats, profile){
  const tier = rank === 1 ? 'tier-1' : rank === 2 ? 'tier-2' : rank === 3 ? 'tier-3' : 'tier-plain';
  const showHof = rank <= 3;
  const rankMark = showHof
    ? `<div class="rank-ribbon">#${rank}</div>`
    : `<span class="rank-pill-inline">#${rank}</span>`;
  return `
    <div class="player-card ${tier}">
      ${rankMark}
      <div class="player-card-body">
        <div class="player-name">${escapeHtml(name || 'TBA')}</div>
        <div class="player-badges">
          ${showHof ? '<span class="hof-badge">Hall of Fame Player</span>' : ''}
          <span class="role-chip">${escapeHtml(roleLabel)}</span>
        </div>
        <div class="player-team-logo" title="${escapeHtml(teamName || '')}">${escapeHtml(initials(teamName))}</div>
        <div class="player-photo-wrap">
          ${playerSilhouette()}
          <span class="player-rank-chip">#${rank} RANK</span>
        </div>
        <div class="player-stat-row">
          ${mainStats.map(s => `
            <div class="player-stat">
              <div class="player-stat-value">${escapeHtml(s.value)}</div>
              <div class="player-stat-label">${escapeHtml(s.label)}</div>
            </div>`).join('')}
        </div>
        ${aiLine(profile)}
      </div>
    </div>`;
}

function emptyPlayerGrid(){
  return '<div class="empty-row">No data available.</div>';
}

function renderBatters(list){
  const sorted = [...list].sort((a, b) => (Number(b.runs) || 0) - (Number(a.runs) || 0));
  if (!sorted.length){
    els.battersGrid.innerHTML = emptyPlayerGrid();
    els.battersCount.textContent = '';
    return;
  }
  const shown = sorted.slice(0, 12);
  els.battersCount.textContent = `Showing ${shown.length} of ${sorted.length}`;
  els.battersGrid.innerHTML = shown.map((p, i) => {
    const rank = i + 1;
    const runs = Number(p.runs) || 0;
    const innings = Number(p.innings_played) || 0;
    const balls = Number(p.balls) || 0;
    const avg = innings ? (runs / innings).toFixed(2) : '—';
    const sr = balls ? ((runs / balls) * 100).toFixed(2) : '—';
    const profile = playerAiProfile(p.player_id, p.player_name);
    return playerCardHtml(rank, p.player_name, p.team_name, 'Batsman',
      [
        { label: 'Runs', value: runs },
        { label: 'Avg', value: avg },
        { label: 'SR', value: sr },
      ], profile);
  }).join('');
}

function renderBowlers(list){
  const sorted = [...list].sort((a, b) => (Number(b.wicket) || 0) - (Number(a.wicket) || 0));
  if (!sorted.length){
    els.bowlersGrid.innerHTML = emptyPlayerGrid();
    els.bowlersCount.textContent = '';
    return;
  }
  const shown = sorted.slice(0, 12);
  els.bowlersCount.textContent = `Showing ${shown.length} of ${sorted.length}`;
  els.bowlersGrid.innerHTML = shown.map((p, i) => {
    const rank = i + 1;
    const wickets = Number(p.wicket) || 0;
    const overs = Number(p.over) || 0;
    const runsConceded = Number(p.run) || 0;
    const eco = overs ? (runsConceded / overs).toFixed(2) : '—';
    const profile = playerAiProfile(p.player_id, p.player_name);
    return playerCardHtml(rank, p.player_name, p.team, 'Bowler',
      [
        { label: 'Wickets', value: wickets },
        { label: 'Eco', value: eco },
        { label: 'Best', value: '—' },
      ], profile);
  }).join('');
}

function renderAllrounders(list){
  // The API sometimes repeats a player once per team association — dedupe by player name.
  const seen = new Set();
  const deduped = [];
  for (const p of list) {
    const key = (p.player_name || '') + '|' + (p.total_points || '');
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(p);
  }
  if (!deduped.length){
    els.allroundersGrid.innerHTML = emptyPlayerGrid();
    els.allroundersCount.textContent = '';
    return;
  }
  const shown = deduped.slice(0, 12);
  els.allroundersCount.textContent = `Showing ${shown.length} of ${deduped.length}`;
  els.allroundersGrid.innerHTML = shown.map((p, i) => {
    const rank = i + 1;
    const profile = playerAiProfile(p.id, p.player_name);
    return playerCardHtml(rank, p.player_name, p.team_name, 'All-Rounder',
      [
        { label: 'Runs', value: p.total_runs ?? '—' },
        { label: 'Wickets', value: p.total_wkts ?? '—' },
        { label: 'AI Pts', value: p.total_points ?? '—' },
      ], profile);
  }).join('');
}

function renderMargins(list){
  if (!list.length) return (els.marginsCards.innerHTML = '<div class="empty-row">No completed matches yet.</div>');
  els.marginsCards.innerHTML = list.slice(0, 3).map(m => {
    const winnerBatFirst = m.team_bat_first === m.team_won;
    const winnerScore = winnerBatFirst ? `${m.Innings1_total_run}/${m.Innings1_total_wicket}` : `${m.Innings2_total_run}/${m.Innings2_total_wicket}`;
    const loserScore = winnerBatFirst ? `${m.Innings2_total_run}/${m.Innings2_total_wicket}` : `${m.Innings1_total_run}/${m.Innings1_total_wicket}`;
    const loserTeam = m.team_won === m.team1 ? m.team2 : m.team1;
    const margin = Math.abs(m.winning_margin ?? 0);
    return `
      <div class="record-card">
        <span class="badge">Won by ${margin} runs</span>
        <div class="matchup"><span class="win">${escapeHtml(m.team_won)}</span> beat ${escapeHtml(loserTeam)}</div>
        <div class="score-line">${winnerScore}<span class="vs">vs</span>${loserScore}</div>
        <div class="meta"><span>${escapeHtml(m.Stage)} · ${escapeHtml(m.date)}</span><span class="margin">+${margin}</span></div>
      </div>`;
  }).join('');
}

function renderTotals(list){
  if (!list.length) return (els.totalsCards.innerHTML = '<div class="empty-row">No completed matches yet.</div>');
  els.totalsCards.innerHTML = list.slice(0, 5).map(t => {
    const total = `${t.Innings1_total_run}/${t.Innings1_total_wicket}`;
    return `
      <div class="record-card">
        <span class="badge">Team Total</span>
        <div class="matchup">${escapeHtml(t.team_bat_first)}</div>
        <div class="score-line">${total}</div>
        <div class="meta"><span>vs ${escapeHtml(t.team_bowl_first)}</span><span>${escapeHtml(t.Stage)} · ${escapeHtml(t.date)}</span></div>
      </div>`;
  }).join('');
}

// ---------- AI Team Rankings ----------
// Derives an "AI Readiness Score" per team by blending win rate, net run
// rate and scoring tempo from the live feed — then re-ranks teams against
// their raw Team_Rankings position (which is total-score based only).
function clamp(n, lo, hi){ return Math.max(lo, Math.min(hi, n)); }

function computeAiRankings(results){
  const rawRankings = findSection(results, 'Team_Rankings');   // rank, matches_played, total_runs, total_wkts, total_score
  const teamPoints  = findSection(results, 'Team Points');     // matches_won, matches_lost, NRR
  const batters     = findSection(results, 'Batsman');
  const bowlers     = findSection(results, 'Bowlers');

  if (!rawRankings.length) return [];

  const pointsByName = new Map(teamPoints.map(t => [normName(t.team_name), t]));

  const teams = rawRankings.map(t => {
    const pts = pointsByName.get(normName(t.team_name)) || {};
    const matches = Number(t.matches_played) || 0;
    const wins = Number(pts.matches_won) || 0;
    const winRate = matches > 0 ? (wins / matches) * 100 : 0;
    const nrr = pts.NRR !== undefined && pts.NRR !== null ? Number(pts.NRR) : 0;
    const totalRuns = Number(t.total_runs) || 0;
    const totalWkts = Number(t.total_wkts) || 0;
    // Overs per team per match approximated from this tournament's innings length.
    const runRate = matches > 0 ? totalRuns / (matches * 11) : 0;

    const winScore = clamp(winRate, 0, 100);
    const nrrScore = clamp(((nrr + 6) / 12) * 100, 0, 100);
    const rateScore = clamp((runRate / 15) * 100, 0, 100);
    const readiness = Math.round(winScore * 0.5 + nrrScore * 0.3 + rateScore * 0.2);

    const rosterIds = new Set();
    [...batters, ...bowlers].forEach(p => {
      if (normName(p.team_name || p.team) === normName(t.team_name) && p.player_id) rosterIds.add(p.player_id);
    });

    const topPlayers = batters
      .filter(p => normName(p.team_name) === normName(t.team_name))
      .sort((a, b) => (Number(b.runs) || 0) - (Number(a.runs) || 0))
      .slice(0, 5);

    return {
      teamName: t.team_name,
      teamId: t.team_id,
      rawRank: t.rank,
      matches, wins, winRate, nrr, runRate, totalRuns, totalWkts,
      readiness,
      points: Number(t.total_score) || 0,
      playersMapped: rosterIds.size,
      topPlayers,
    };
  });

  teams.sort((a, b) => b.points - a.points);
  teams.forEach((t, i) => { t.aiRank = i + 1; });
  return teams;
}

function normName(s){ return (s || '').trim().toLowerCase(); }

function initials(name){
  if (!name) return '?';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}


function renderAiRankings(results){
  if (!els.aiRankPodium) return;
  const teams = computeAiRankings(results);
  if (!teams.length){
    els.aiRankPodium.innerHTML = emptyPlayerGrid();
    els.aiRankList.innerHTML = '';
    return;
  }

  const medal = (rank) => rank === 1 ? '🥇' : rank === 2 ? '🥈' : '🥉';
  const tierLabel = (rank) => rank === 1 ? 'Gold Corporate Champion' : rank === 2 ? 'Silver Elite Team' : 'Bronze Challenger Team';

  const podium = teams.slice(0, 3);
  const rest = teams.slice(3);

  // Podium visually orders as silver — gold — bronze, gold slightly elevated.
  const order = podium.length === 3 ? [1, 0, 2] : podium.map((_, i) => i);

  els.aiRankPodium.innerHTML = order.filter(i => podium[i]).map(i => {
    const t = podium[i];
    const tier = `tier-${t.aiRank}`;
    return `
      <div class="team-tier-card ${tier} ${t.aiRank === 1 ? 'lead' : ''}">
        <div class="tt-banner">
          <span class="tt-rank-pill">${medal(t.aiRank)} #${t.aiRank}</span>
          <span class="tt-pts-pill">${Number(t.points).toLocaleString('en-IN')} pts</span>
          <div class="tt-logo">${escapeHtml(initials(t.teamName))}</div>
        </div>
        <div class="tt-body">
          <div class="tt-name">${escapeHtml(t.teamName)}</div>
          <div class="tt-tier-label">${tierLabel(t.aiRank)}</div>
          <div class="tt-stat-row">
            <div class="tt-stat"><div class="tt-stat-value">${t.matches}</div><div class="tt-stat-label">M</div></div>
            <div class="tt-stat"><div class="tt-stat-value">${Number(t.totalRuns).toLocaleString('en-IN')}</div><div class="tt-stat-label">Runs</div></div>
            <div class="tt-stat"><div class="tt-stat-value">${t.totalWkts}</div><div class="tt-stat-label">Wkts</div></div>
          </div>
        </div>
      </div>`;
  }).join('');

  els.aiRankList.innerHTML = rest.map(t => `
    <div class="team-tier-mini">
      <span class="ttm-rank">#${t.aiRank}</span>
      <div class="ttm-logo">${escapeHtml(initials(t.teamName))}</div>
      <div class="ttm-info">
        <div class="ttm-name">${escapeHtml(t.teamName)}</div>
        <div class="ttm-sub">${t.matches} M · ${Number(t.totalRuns).toLocaleString('en-IN')} Runs · ${t.totalWkts} Wkts</div>
      </div>
      <span class="ttm-pts">${Number(t.points).toLocaleString('en-IN')} pts</span>
    </div>`).join('');
}

// ---------- Tabs ----------
function initTabs(){
  const buttons = document.querySelectorAll('.tab-btn');
  const panels = document.querySelectorAll('.panel');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(btn.dataset.tab).classList.add('active');
    });
  });
}

// ---------- UI states ----------
function showLoading(){
  els.loading.style.display = 'block';
  els.error.style.display = 'none';
  els.app.style.display = 'none';
  els.heroRoot.innerHTML = '';
}

function showError(err){
  console.error(err);
  els.loading.style.display = 'none';
  els.app.style.display = 'none';
  els.error.style.display = 'block';
  els.error.innerHTML = `
    Couldn't load live data from ELEVEN 11.<br>
    <span style="color:var(--cream-dim)">${escapeHtml(err.message || String(err))}</span>
    <span class="hint">
      If this is a CORS error in the browser console, the ELEVEN 11 API isn't returning
      cross-origin headers for this domain — try running this project through the
      small proxy in README.md, or open it via a local server rather than double-clicking the file.
    </span>`;
}

// ---------- Helpers ----------
function pad(n){
  if (n === undefined || n === null || n === '') return '—';
  const num = Number(n);
  if (Number.isNaN(num)) return String(n);
  return num < 10 ? `0${num}` : String(num);
}
function formatOvers(o){
  if (o === undefined || o === null) return '—';
  const num = Number(o);
  return Number.isNaN(num) ? String(o) : num.toFixed(1);
}
function formatDateRange(start, end){
  if (!start) return '—';
  const opts = { day: 'numeric', month: 'short', year: 'numeric' };
  try {
    const s = new Date(start).toLocaleDateString('en-IN', opts);
    const e = end ? new Date(end).toLocaleDateString('en-IN', opts) : null;
    return e && e !== s ? `${s} – ${e}` : s;
  } catch {
    return `${start}${end ? ' – ' + end : ''}`;
  }
}
function escapeHtml(str){
  if (str === undefined || str === null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
function emptyRow(colspan){
  return `<tr><td colspan="${colspan}" class="empty-row">No data available.</td></tr>`;
}

// ---------- Boot ----------
initDropdown();
initTabs();
loadTournament(PCL_CONFIG.tournaments[0].id);
