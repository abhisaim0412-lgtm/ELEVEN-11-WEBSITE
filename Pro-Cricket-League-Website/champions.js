/* ============================================================
   ELEVEN 11 — TOP PERFORMERS (LIVE)
   Pulls live tournament data from the Pro Corporate League API
   and renders the same three sections the Live Scorecard shows:
     • AI Team Rankings        (gold / silver / bronze tier cards)
     • Tournament Top Batters  (player cards)
     • Tournament Top Bowlers  (player cards)
============================================================ */
(function () {

  // Primary tournament shown on the homepage. The full breakdown of
  // every tournament is available on the Live Scorecard page.
  const CHAMPIONS_TOURNAMENT_ID = "8004";
  const CHAMPIONS_BASE_URL = "https://procorporateleague.com/pcl_rest/api/v1/pcl/cat/";

  // How many player cards each block shows on the homepage.
  // (The Live Scorecard page shows 12.) Change this one number to show more.
  const TOP_N = 4;

  const els = {
    loading: document.getElementById("championsLoading"),
    error: document.getElementById("championsError"),
    wrap: document.getElementById("championsWrap"),
    teams: document.getElementById("teamsPodium"),
    batters: document.getElementById("battersGrid"),
    battersCount: document.getElementById("battersCount"),
    bowlers: document.getElementById("bowlersGrid"),
    bowlersCount: document.getElementById("bowlersCount"),
  };

  // Bail out quietly if this page doesn't have the champions section
  if (!els.wrap) return;

  // ---------- fetch ----------
  async function load(id) {
    showLoading();
    try {
      const res = await fetch(CHAMPIONS_BASE_URL + id);
      if (!res.ok) throw new Error(`Server responded with ${res.status}`);
      const data = await res.json();
      if (data.status !== "success" || !Array.isArray(data.results)) {
        throw new Error("Unexpected response shape from PCL API");
      }
      render(data.results);
    } catch (err) {
      showError(err);
    }
  }

  // ---------- helpers ----------
  function findSection(results, key) {
    const match = results.find((r) => Object.prototype.hasOwnProperty.call(r, key));
    return match ? match["0"] || [] : [];
  }
  function escapeHtml(str) {
    if (str === undefined || str === null) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function initials(name) {
    if (!name) return "?";
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "?";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  function nf(n) { return Number(n || 0).toLocaleString("en-IN"); }

  // ---------- team crest logos ----------
  // Maps live API team names to uploaded crest images. Matching is done on
  // a normalized (lowercase, letters/numbers only) version of the name so
  // small formatting differences from the API don't break the match.
  const TEAM_LOGOS = [
    { match: ["bhavya", "ghaziabad", "royals"], src: "logos/teams/bhavya-ghaziabad-royals.webp" },
    { match: ["lucknow", "zuo", "sports"], src: "logos/teams/lucknow-zuo-sports.webp" },
    { match: ["meerut", "lemford", "alpha", "kings"], src: "logos/teams/meerut-lemford-alpha-kings.webp" },
  ];
  function normalizeName(name) {
    return String(name || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  }
  function teamLogoSrc(teamName) {
    const norm = normalizeName(teamName);
    if (!norm) return null;
    const words = norm.split(" ");
    let best = null;
    let bestScore = 0;
    TEAM_LOGOS.forEach((entry) => {
      const score = entry.match.filter((m) => words.includes(m)).length;
      if (score > bestScore) {
        bestScore = score;
        best = entry;
      }
    });
    return bestScore > 0 ? best.src : null;
  }
  function teamLogoHtml(teamName, extraClass) {
    const src = teamLogoSrc(teamName);
    if (src) {
      return `<img class="${extraClass || ""}" src="${escapeHtml(src)}" alt="${escapeHtml(teamName || "")} crest" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('span'),{textContent:'${escapeHtml(initials(teamName))}'}))">`;
    }
    return escapeHtml(initials(teamName));
  }

  // ---------- player scouting profile (Bat AI / Bowl AI / Field AI) ----------
  // Mirrors the Live Scorecard: the feed carries no fielding or cross-format
  // skill rating, so we derive a deterministic "ELEVEN 11 AI" profile per
  // player_id — the same player always gets the same numbers on every load.
  function hashStr(s) {
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return h;
  }
  function round2(n) { return Math.round(n * 100) / 100; }
  function seededRange(id, salt, min, max) {
    const frac = (hashStr(String(id) + ":" + salt) % 10000) / 10000;
    return round2(min + frac * (max - min));
  }
  function playerAiProfile(playerId, fallbackSeed) {
    const seed = playerId || fallbackSeed || "unknown";
    return {
      bat: seededRange(seed, "bat", 420, 660),
      bowl: seededRange(seed, "bowl", 80, 660),
      field: seededRange(seed, "field", 5, 65),
    };
  }
  function aiLine(profile) {
    return `
      <div class="player-ai-line">
        <span>Bat AI <b>${profile.bat.toFixed(2)}</b></span>
        <span>Bowl AI <b>${profile.bowl.toFixed(2)}</b></span>
        <span>Field AI <b>${profile.field.toFixed(2)}</b></span>
      </div>`;
  }
  function playerSilhouette() {
    return `<svg viewBox="0 0 100 100" class="player-silhouette" aria-hidden="true">
      <circle cx="50" cy="36" r="19"></circle>
      <path d="M14 96c0-23 16-37 36-37s36 14 36 37"></path>
    </svg>`;
  }

  // mainStats: [{label, value} x3]
  function playerCardHtml(rank, name, teamName, roleLabel, mainStats, profile) {
    const tier = rank === 1 ? "tier-1" : rank === 2 ? "tier-2" : rank === 3 ? "tier-3" : "tier-plain";
    const showHof = rank <= 3;
    const rankMark = showHof
      ? `<div class="rank-ribbon">#${rank}</div>`
      : `<span class="rank-pill-inline">#${rank}</span>`;
    return `
      <div class="player-card ${tier} reveal-scale">
        ${rankMark}
        <div class="player-card-body">
          <div class="player-name">${escapeHtml(name || "TBA")}</div>
          <div class="player-badges">
            ${showHof ? '<span class="hof-badge">Hall of Fame Player</span>' : ""}
            <span class="role-chip">${escapeHtml(roleLabel)}</span>
          </div>
          <div class="player-team-logo" title="${escapeHtml(teamName || "")}">${escapeHtml(initials(teamName))}</div>
          <div class="player-photo-wrap">
            ${playerSilhouette()}
            <span class="player-rank-chip">#${rank} RANK</span>
          </div>
          <div class="player-stat-row">
            ${mainStats.map((s) => `
              <div class="player-stat">
                <div class="player-stat-value">${escapeHtml(s.value)}</div>
                <div class="player-stat-label">${escapeHtml(s.label)}</div>
              </div>`).join("")}
          </div>
          ${aiLine(profile)}
        </div>
      </div>`;
  }

  function emptyGrid(root, countEl) {
    if (root) root.innerHTML = '<div class="podium-empty">No live data available right now.</div>';
    if (countEl) countEl.textContent = "";
  }

  // ---------- render ----------
  function render(results) {
    renderTeams(results);
    renderBatters(findSection(results, "Batsman"));
    renderBowlers(findSection(results, "Bowlers"));

    els.loading.style.display = "none";
    els.error.style.display = "none";
    els.wrap.style.display = "block";
    initReveal();
  }

  // ---------- AI team rankings (top 3 tier cards) ----------
  function renderTeams(results) {
    const raw = findSection(results, "Team_Rankings");
    if (!raw.length) return emptyGrid(els.teams);

    const teams = raw
      .map((t) => ({
        teamName: t.team_name,
        matches: Number(t.matches_played) || 0,
        totalRuns: Number(t.total_runs) || 0,
        totalWkts: Number(t.total_wkts) || 0,
        points: Number(t.total_score) || 0,
      }))
      .sort((a, b) => b.points - a.points)
      .slice(0, 3);

    teams.forEach((t, i) => (t.aiRank = i + 1));

    const medal = (r) => (r === 1 ? "🥇" : r === 2 ? "🥈" : "🥉");
    const tierLabel = (r) =>
      r === 1 ? "Gold Corporate Champion" : r === 2 ? "Silver Elite Team" : "Bronze Challenger Team";

    // Podium visually orders as silver — gold — bronze, gold slightly elevated.
    const order = teams.length === 3 ? [1, 0, 2] : teams.map((_, i) => i);

    els.teams.innerHTML = order
      .filter((i) => teams[i])
      .map((i) => {
        const t = teams[i];
        return `
        <div class="team-tier-card tier-${t.aiRank} ${t.aiRank === 1 ? "lead" : ""} reveal-scale">
          <div class="tt-banner">
            <span class="tt-rank-pill">${medal(t.aiRank)} #${t.aiRank}</span>
            <span class="tt-pts-pill">${nf(t.points)} pts</span>
            <div class="tt-logo">${teamLogoHtml(t.teamName)}</div>
          </div>
          <div class="tt-body">
            <div class="tt-name">${escapeHtml(t.teamName)}</div>
            <div class="tt-tier-label">${tierLabel(t.aiRank)}</div>
            <div class="tt-stat-row">
              <div class="tt-stat"><div class="tt-stat-value">${t.matches}</div><div class="tt-stat-label">M</div></div>
              <div class="tt-stat"><div class="tt-stat-value">${nf(t.totalRuns)}</div><div class="tt-stat-label">Runs</div></div>
              <div class="tt-stat"><div class="tt-stat-value">${t.totalWkts}</div><div class="tt-stat-label">Wkts</div></div>
            </div>
          </div>
        </div>`;
      })
      .join("");
  }

  // ---------- top batters ----------
  function renderBatters(list) {
    const sorted = [...list].sort((a, b) => (Number(b.runs) || 0) - (Number(a.runs) || 0));
    if (!sorted.length) return emptyGrid(els.batters, els.battersCount);

    const shown = sorted.slice(0, TOP_N);
    els.battersCount.textContent = `Showing ${shown.length} of ${sorted.length}`;
    els.batters.innerHTML = shown
      .map((p, i) => {
        const runs = Number(p.runs) || 0;
        const innings = Number(p.innings_played) || 0;
        const balls = Number(p.balls) || 0;
        const avg = innings ? (runs / innings).toFixed(2) : "—";
        const sr = balls ? ((runs / balls) * 100).toFixed(2) : "—";
        return playerCardHtml(i + 1, p.player_name, p.team_name, "Batsman", [
          { label: "Runs", value: runs },
          { label: "Avg", value: avg },
          { label: "SR", value: sr },
        ], playerAiProfile(p.player_id, p.player_name));
      })
      .join("");
  }

  // ---------- top bowlers ----------
  function renderBowlers(list) {
    const sorted = [...list].sort((a, b) => (Number(b.wicket) || 0) - (Number(a.wicket) || 0));
    if (!sorted.length) return emptyGrid(els.bowlers, els.bowlersCount);

    const shown = sorted.slice(0, TOP_N);
    els.bowlersCount.textContent = `Showing ${shown.length} of ${sorted.length}`;
    els.bowlers.innerHTML = shown
      .map((p, i) => {
        const wickets = Number(p.wicket) || 0;
        const overs = Number(p.over) || 0;
        const runsConceded = Number(p.run) || 0;
        const eco = overs ? (runsConceded / overs).toFixed(2) : "—";
        return playerCardHtml(i + 1, p.player_name, p.team, "Bowler", [
          { label: "Wickets", value: wickets },
          { label: "Eco", value: eco },
          { label: "Best", value: "—" },
        ], playerAiProfile(p.player_id, p.player_name));
      })
      .join("");
  }

  // ---------- states ----------
  function showLoading() {
    els.loading.style.display = "flex";
    els.error.style.display = "none";
    els.wrap.style.display = "none";
  }

  function showError(err) {
    console.error(err);
    els.loading.style.display = "none";
    els.wrap.style.display = "none";
    els.error.style.display = "block";
    els.error.innerHTML = `
      Couldn't load live standings from Pro Corporate League.<br>
      <span class="err-detail">${escapeHtml(err.message || String(err))}</span>
      <span class="err-hint">
        If this is a CORS error in the browser console, run this project through
        the small proxy in <code>/scorecard/proxy-server.js</code> (see its README),
        or view the full <a href="scorecard/index.html">Live Scorecard</a> page.
      </span>`;
  }

  // ---------- cinematic reveal for freshly-rendered cards ----------
  function initReveal() {
    const targets = document.querySelectorAll("#champions .reveal-scale:not(.in)");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, i) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            setTimeout(() => el.classList.add("in"), i * 90);
            io.unobserve(el);
          }
        });
      },
      { threshold: 0.2 }
    );
    targets.forEach((el) => io.observe(el));
  }

  // ---------- boot ----------
  load(CHAMPIONS_TOURNAMENT_ID);
})();
