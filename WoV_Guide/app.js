(function () {
  const D = window.WOV_DATA;
  const container = document.getElementById("contentContainer");
  const sidebar = document.getElementById("sidebar");
  const menuToggle = document.getElementById("menuToggle");
  const searchInput = document.getElementById("globalSearch");
  const searchClear = document.getElementById("searchClear");
  const toastEl = document.getElementById("toast");

  let currentSection = "overview";
  let toastTimer = null;

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCap = document.getElementById("lightboxCaption");

  function openLightbox(src, cap) {
    lightboxImg.src = src;
    lightboxImg.alt = cap || "";
    lightboxCap.textContent = cap || "";
    lightbox.classList.add("open");
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
    lightboxImg.src = "";
  }

  document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox.classList.contains("open")) closeLightbox();
  });

  function renderGallery(items, title) {
    if (!items || !items.length) return "";
    return `
      <div class="card">
        <h2>${esc(title)}</h2>
        <div class="gallery-grid">
          ${items.map((it) => `
            <div class="img-card" data-zoom="${esc(it.src)}" data-cap="${esc(it.cap)}">
              <img src="${esc(it.src)}" alt="${esc(it.cap)}" loading="lazy" />
              <div class="img-cap">${esc(it.cap)}</div>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast("Copied: " + text));
    } else {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showToast("Copied: " + text);
    }
  }

  function setActiveNav(sec) {
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.section === sec);
    });
  }

  function navigate(sec) {
    currentSection = sec;
    setActiveNav(sec);
    if (location.hash !== "#" + sec) {
      history.replaceState(null, "", "#" + sec);
    }
    sidebar.classList.remove("open");
    renderSection(sec);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  // Renderers
  function renderOverview() {
    const m = D.meta;
    const o = D.overview;
    return `
      <section class="hero">
        <div class="hero-eyebrow">Conan Exiles Overhaul Mod &bull; Workshop ID ${esc(m.workshopId)}</div>
        <h1>${esc(m.title)}</h1>
        <p>${esc(o.about)}</p>
        <div class="stat-strip">
          <div class="stat-box"><div class="stat-val">Lvl 60–600</div><div class="stat-lbl">Configurable Cap</div></div>
          <div class="stat-box"><div class="stat-val">23</div><div class="stat-lbl">Gameplay Professions</div></div>
          <div class="stat-box"><div class="stat-val">87</div><div class="stat-lbl">Valkyrie Thrall Rows</div></div>
          <div class="stat-box"><div class="stat-val">15</div><div class="stat-lbl">Weapon Arsenals</div></div>
          <div class="stat-box"><div class="stat-val">27</div><div class="stat-lbl">Workbenches</div></div>
          <div class="stat-box"><div class="stat-val">Shift + P</div><div class="stat-lbl">In-Game WoV Hub</div></div>
        </div>
      </section>

      <div class="callout info">
        <strong>Mod Identity &amp; Companion Mod:</strong> Maintained by <strong>${esc(m.author)}</strong>.
        Requires companion mod <strong>Wings Of Valhalla Equipment</strong> (Workshop ID <code>${esc(m.equipmentModId)}</code>).
        Note: Legacy references to "VAM" in older guides refer to the predecessor name of Wings of Valhalla (WoV).
      </div>

      <div class="grid-2">
        ${o.liveFeatures.map((grp) => `
          <div class="card">
            <h3>${esc(grp.cat)}</h3>
            <ul>${grp.items.map((it) => `<li>${esc(it)}</li>`).join("")}</ul>
          </div>
        `).join("")}
      </div>

      <div class="card">
        <h2>Recent Version Highlights (v1.1.0 &rarr; v1.2.2)</h2>
        ${o.changelogHighlights.map((rel) => `
          <div style="margin-bottom:1rem;">
            <span class="badge badge-gold">${esc(rel.ver)}</span>
            <ul>${rel.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>
          </div>
        `).join("")}
      </div>
    `;
  }

  function renderPlayers() {
    const p = D.players;
    return `
      <div class="section-header">
        <h1>Player's Guide &amp; The Valkyrie Order</h1>
        <p>The Valkyries have been rebuilt as proper Conan Exiles thralls across six factions, four strength ranks, and native Conan attributes.</p>
      </div>

      <div class="grid-2">
        <div class="card">
          <h2>The Six Valkyrie Factions</h2>
          <table>
            <thead><tr><th>Faction</th><th>Role</th><th>Camp</th></tr></thead>
            <tbody>
              ${p.factions.map((f) => `<tr><td><strong>${esc(f.name)}</strong></td><td>${esc(f.role)}</td><td>${esc(f.camp)}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>

        <div class="card">
          <h2>Ranks &amp; Claiming a Valkyrie</h2>
          <ul>
            ${p.ranks.map((r) => `<li><strong>${esc(r.rank)}:</strong> ${esc(r.desc)}</li>`).join("")}
          </ul>
          <h3 style="margin-top:1rem;">How to Capture</h3>
          <ol>
            ${p.claimingSteps.map((s) => `<li>${esc(s)}</li>`).join("")}
          </ol>
        </div>
      </div>

      <div class="card">
        <h2>Player FAQ — Max Level, Ascension &amp; Attributes</h2>
        ${p.faq.map((item) => `
          <div style="margin-bottom:0.85rem;">
            <div style="color:var(--gold-bright);font-weight:600;">${esc(item.q)}</div>
            <div style="color:var(--text-secondary);">${esc(item.a)}</div>
          </div>
        `).join("")}
      </div>
    `;
  }

  function renderProfessions() {
    const pr = D.professions;
    return `
      <div class="section-header">
        <h1>Professions &amp; XP Curve (v1.2.0+)</h1>
        <p>23 professions across Gathering, Combat, Armour, and Crafting. Open the WoV Hub with <code>Shift + P</code> (4th tab).</p>
      </div>

      <div class="callout warn">
        <strong>v1.2.0 Reset &amp; Anti-Exploit:</strong> All professions reset to Level 1 on the v1.2.0 update (previously earned feats are kept). Tool AND target must now agree — swinging a cleaver at a rock no longer levels Butcher.
      </div>

      <div class="grid-2">
        ${pr.categories.map((c) => `
          <div class="card">
            <h3>${esc(c.name)}</h3>
            <div class="chip-group">
              ${c.list.map((n) => `<span class="badge badge-gold">${esc(n)}</span>`).join("")}
            </div>
          </div>
        `).join("")}
      </div>

      <div class="card">
        <h2>How Professions Level Now</h2>
        <ul>
          ${pr.mechanics.map((m) => `<li>${esc(m)}</li>`).join("")}
        </ul>
      </div>

      <div class="card">
        <h2>Interactive Feat Tier &amp; XP Calculator</h2>
        <p style="color:var(--text-secondary);margin-bottom:0.8rem;">Simulate your server's exact settings. Both Profession Level AND Character Level must be met to unlock each tier.</p>
        <div class="calc-grid">
          <div class="calc-field"><label for="calcServerMax">Server Max Level (60–600)</label><input id="calcServerMax" type="number" min="60" max="600" value="600" /></div>
          <div class="calc-field"><label for="calcProfMax">Max Profession Level (20–1000)</label><input id="calcProfMax" type="number" min="20" max="1000" value="100" /></div>
          <div class="calc-field"><label for="calcXpLvl1">XP for Level 1 (default 250)</label><input id="calcXpLvl1" type="number" min="1" max="100000" value="250" /></div>
          <div class="calc-field"><label for="calcGlobalRate">Global XP Rate</label><input id="calcGlobalRate" type="number" step="0.5" min="0.1" max="100" value="1" /></div>
          <div class="calc-field"><label for="calcProfRate">Profession Rate (rec. 3 / armor 10)</label><input id="calcProfRate" type="number" step="0.5" min="0.1" max="100" value="3" /></div>
        </div>
        <div class="table-wrap" style="margin-bottom:0;">
          <table>
            <thead><tr><th>Tier</th><th>Prof Level</th><th>Char Level Gate</th><th>XP From Lvl 1</th><th>Grants Needed (50 &times; rates)</th></tr></thead>
            <tbody id="calcTableBody"></tbody>
          </table>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <h2>Gathering Pacing (at Recommended Rate 3.0)</h2>
          <p style="color:var(--text-secondary);font-size:0.86rem;">Hours AT THE NODE. All 5 sequentially: ~45h; played smart (Multitool on trees + Skinner/Butcher sharing corpses): ~35h.</p>
          <table>
            <thead><tr><th>Profession</th><th>Grants/min</th><th>Hours to 100</th><th>Notes</th></tr></thead>
            <tbody>
              ${pr.pacingTable.map((r) => `<tr><td><strong>${esc(r.prof)}</strong></td><td>${esc(r.grantsMin)}</td><td>${esc(r.hours)}</td><td>${esc(r.notes)}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>

        <div class="card">
          <h2>XP Milestones (XP for Lvl 1 = 250)</h2>
          <table>
            <thead><tr><th>Tier</th><th>Lvl</th><th>Total XP</th><th>Grants (1x)</th><th>Grants (3x)</th><th>Cluster / Lone (3x)</th></tr></thead>
            <tbody>
              ${pr.xpMilestones.map((r) => `<tr><td>${Math.floor(r.lvl/10)}</td><td>${r.lvl}</td><td>${r.xp.toLocaleString()}</td><td>${r.defGrants.toLocaleString()}</td><td>${r.recGrants.toLocaleString()}</td><td>${esc(r.cluster)} / ${esc(r.lone)}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function bindProfCalc() {
    const ids = ["calcServerMax", "calcProfMax", "calcXpLvl1", "calcGlobalRate", "calcProfRate"];
    const tbody = document.getElementById("calcTableBody");
    if (!tbody) return;
    function recalc() {
      const sMax = Math.max(60, Math.min(600, Number(document.getElementById("calcServerMax").value) || 600));
      const pMax = Math.max(20, Math.min(1000, Number(document.getElementById("calcProfMax").value) || 100));
      const xp1 = Math.max(1, Number(document.getElementById("calcXpLvl1").value) || 250);
      const gRate = Math.max(0.01, Number(document.getElementById("calcGlobalRate").value) || 1);
      const pRate = Math.max(0.01, Number(document.getElementById("calcProfRate").value) || 3);
      const grant = 50 * gRate * pRate;
      let html = "";
      for (let k = 1; k <= 10; k++) {
        const pLvl = Math.round((k * pMax) / 10);
        const cLvl = Math.round((k * sMax) / 10);
        // sum of bars 1..(pLvl-1): xp1 * (pLvl-1)*pLvl/2
        const totalXp = Math.round(xp1 * ((pLvl - 1) * pLvl) / 2);
        const grants = Math.ceil(totalXp / grant);
        html += `<tr><td><span class="badge badge-gold">Tier ${k}</span></td><td>${pLvl}</td><td>${cLvl}</td><td>${totalXp.toLocaleString()}</td><td>${grants.toLocaleString()}</td></tr>`;
      }
      tbody.innerHTML = html;
    }
    ids.forEach((id) => document.getElementById(id)?.addEventListener("input", recalc));
    recalc();
  }

  function renderThralls() {
    const t = D.thralls;
    const factions = ["All", ...new Set(t.crosswalk.map((r) => r.faction))];
    return `
      <div class="section-header">
        <h1>Thralls, Valkyrie Camps &amp; Master Crosswalk</h1>
        <p>87 active WoV Valkyrie rows across 6 orders (plus 2 kept legacy rows and 13 deleted humanoid rows). Click any Row Name to copy it.</p>
      </div>

      <div class="grid-2">
        <div class="card">
          <h2>Valkyrian Camps</h2>
          <table>
            <thead><tr><th>Camp</th><th>Location</th><th>Notable Thralls</th></tr></thead>
            <tbody>
              ${t.camps.map((c) => `<tr><td><strong>${esc(c.name)}</strong></td><td>${esc(c.type)}</td><td>${esc(c.notes)}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>

        <div class="card">
          <h2>Training Scrolls &amp; Perks</h2>
          <ul>
            ${t.trainingScrolls.map((s) => `<li>${esc(s)}</li>`).join("")}
          </ul>
          <h3 style="margin-top:1rem;">Unique Specialist Workers</h3>
          <div style="max-height:240px;overflow-y:auto;">
            <table>
              <thead><tr><th>Name</th><th>Bench</th><th>Bonus</th></tr></thead>
              <tbody>
                ${t.uniqueWorkers.map((w) => `<tr><td><strong>${esc(w.name)}</strong><br><code style="font-size:0.75rem;color:var(--ice);">${esc(w.row)}</code></td><td>${esc(w.bench)}</td><td>${esc(w.bonus)}</td></tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="card">
        <h2>Valkyrie Master Crosswalk (87 Active Rows)</h2>
        <div class="filter-bar">
          <input id="thrallSearch" class="filter-input" type="search" placeholder="Filter by name, old row, or new WoV row..." style="min-width:260px;" />
          <select id="thrallFaction" class="filter-select">
            ${factions.map((f) => `<option value="${esc(f)}">${esc(f)}</option>`).join("")}
          </select>
        </div>
        <div class="table-wrap" style="margin-bottom:0;">
          <table>
            <thead><tr><th>Faction</th><th>Display Name</th><th>Old Row</th><th>New WoV Row (Click to Copy)</th><th>Status</th></tr></thead>
            <tbody id="thrallTableBody"></tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <h3>Deleted Humanoid Thralls (13 Removed — No WoV Counterpart)</h3>
        <div class="chip-group">
          ${t.deletedRows.map((d) => `<span class="badge badge-ember">${esc(d.oldRow)}</span>`).join("")}
        </div>
      </div>

      ${renderGallery(D.galleries.thralls, "Maps, Portals & Thrall Visuals")}
    `;
  }

  function bindThrallFilters() {
    const searchEl = document.getElementById("thrallSearch");
    const facEl = document.getElementById("thrallFaction");
    const tbody = document.getElementById("thrallTableBody");
    if (!tbody) return;

    function update() {
      const q = (searchEl.value || "").toLowerCase().trim();
      const fac = facEl.value;
      const rows = D.thralls.crosswalk.filter((r) => {
        if (fac !== "All" && r.faction !== fac) return false;
        if (!q) return true;
        return (
          r.faction.toLowerCase().includes(q) ||
          r.display.toLowerCase().includes(q) ||
          r.oldRow.toLowerCase().includes(q) ||
          r.newRow.toLowerCase().includes(q) ||
          r.tag.toLowerCase().includes(q)
        );
      });
      tbody.innerHTML = rows.map((r) => {
        let badge = "";
        if (r.tag === "NET-NEW") badge = `<span class="badge badge-emerald">NET-NEW</span>`;
        else if (r.tag === "NEW IDENTITY") badge = `<span class="badge badge-ice">NEW IDENTITY</span>`;
        else if (r.tag) badge = `<span class="badge badge-violet">${esc(r.tag)}</span>`;
        return `<tr>
          <td>${esc(r.faction)}</td>
          <td><strong>${esc(r.display || "—")}</strong></td>
          <td><code>${esc(r.oldRow)}</code></td>
          <td><button class="copy-btn" data-copy="${esc(r.newRow)}">${esc(r.newRow)}</button></td>
          <td>${badge}</td>
        </tr>`;
      }).join("");
      tbody.querySelectorAll("[data-copy]").forEach((btn) => {
        btn.addEventListener("click", () => copyText(btn.dataset.copy));
      });
    }
    searchEl.addEventListener("input", update);
    facEl.addEventListener("change", update);
    update();
  }

  function renderBenches() {
    const b = D.benches;
    return `
      <div class="section-header">
        <h1>Workbenches &amp; Special Crafts</h1>
        <p>27 WoV benches (all-in-one stations with reduced material costs) plus Alchemy, Storages, Rings, Torch Bracelets, and Magic Wings.</p>
      </div>

      <div class="card">
        <h2>Workbenches (27)</h2>
        <div class="filter-bar">
          <input id="benchSearch" class="filter-input" type="search" placeholder="Filter benches, thralls, or feats..." style="min-width:260px;" />
        </div>
        <div class="table-wrap" style="margin-bottom:0;">
          <table>
            <thead><tr><th>#</th><th>Preview</th><th>Bench</th><th>Feat Required</th><th>Thrall</th><th>Adv.</th><th>Use</th></tr></thead>
            <tbody id="benchTableBody"></tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <h2>Special Crafts &amp; Storage</h2>
        <table>
          <thead><tr><th>Craft / System</th><th>Feat / Requirement</th><th>Details</th></tr></thead>
          <tbody>
            ${b.crafts.map((c) => `<tr><td><strong>${esc(c.name)}</strong></td><td>${esc(c.feat)}</td><td>${esc(c.desc)}</td></tr>`).join("")}
          </tbody>
        </table>
      </div>

      ${renderGallery(D.galleries.crafts, "Special Crafts & Storage Previews")}
    `;
  }

  function bindBenchFilter() {
    const searchEl = document.getElementById("benchSearch");
    const tbody = document.getElementById("benchTableBody");
    if (!tbody) return;
    function update() {
      const q = (searchEl.value || "").toLowerCase().trim();
      const rows = D.benches.list.filter((r) => !q || `${r.name} ${r.feat} ${r.thrall} ${r.use}`.toLowerCase().includes(q));
      tbody.innerHTML = rows.map((r) => {
        const img = D.galleries.benches[String(r.id)];
        const thumb = img ? `<img class="thumb-img" src="${esc(img)}" alt="${esc(r.name)}" loading="lazy" data-zoom="${esc(img)}" data-cap="${esc(r.name)}" />` : "—";
        return `
        <tr>
          <td>${r.id}</td>
          <td>${thumb}</td>
          <td><strong>${esc(r.name)}</strong></td>
          <td>${esc(r.feat)}</td>
          <td>${esc(r.thrall)}</td>
          <td>${esc(r.adv)}</td>
          <td>${esc(r.use)}</td>
        </tr>
      `;
      }).join("");
      tbody.querySelectorAll("[data-zoom]").forEach((el) => {
        el.addEventListener("click", () => openLightbox(el.dataset.zoom, el.dataset.cap));
      });
    }
    searchEl.addEventListener("input", update);
    update();
  }

  function renderWeapons() {
    const w = D.weapons;
    return `
      <div class="section-header">
        <h1>Tools &amp; Weapons</h1>
        <p>15 Weapon Arsenals (14 items each), Reforged Arsenals, Elder RNG Weapons, and 7 Mythical Crystal Tool Sets.</p>
      </div>

      <div class="callout warn">
        <strong>Thrall Weapon Warning:</strong> Do NOT equip runed melee weapons on thralls — they may eat/delete the weapon. Unruned weapons or bows are safe.
      </div>

      <div class="card">
        <h2>15 Weapon Arsenals</h2>
        <p style="color:var(--text-secondary);font-size:0.86rem;">Each arsenal includes Bow, Arrows, Claws, Daggers, Great-Axe, Hammer, Mace, Spear, Sword (+dual), 2H Sword, War-Axe (+dual), and 3 Shield sizes. All accept up to 5 runes. DoT lasts 10s (does not apply to undead or bosses except Holy Serpent &amp; Reaper Queen).</p>
        <table>
          <thead><tr><th>Arsenal</th><th>Effect</th><th>Max Stacks</th><th>Full-Stack DoT</th></tr></thead>
          <tbody>
            ${w.arsenals.map((a) => `<tr><td><strong>${esc(a.name)}</strong></td><td>${esc(a.effect)}</td><td>${esc(a.stacks)}</td><td>${esc(a.dot)}</td></tr>`).join("")}
          </tbody>
        </table>
      </div>

      <div class="grid-2">
        <div class="card">
          <h2>Elder Weapons (Random RNG Stats)</h2>
          <p style="color:var(--text-secondary);font-size:0.85rem;">Crafted on Elder Weaponsmith's Bench. Durability scales 1x to 10x across Tiers 1–5. Dismantle unwanted rolls to recover mats.</p>
          <table>
            <thead><tr><th>Type</th><th>Tier 1 Dmg</th><th>Tier 5 Dmg</th><th>Tier 5 Armor Pen</th></tr></thead>
            <tbody>
              ${w.elderWeapons.map((e) => `<tr><td><strong>${esc(e.type)}</strong></td><td>${esc(e.t1)}</td><td>${esc(e.t5)}</td><td>${esc(e.pen5)}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>

        <div class="card">
          <h2>Tools &amp; Special Weapons</h2>
          <ul>
            ${w.tools.map((t) => `<li>${esc(t)}</li>`).join("")}
          </ul>
          <h3 style="margin-top:1rem;">Reforged Arsenals</h3>
          <p style="color:var(--text-secondary);font-size:0.88rem;">Stronger versions of the 15 arsenals. Unlock via hidden feat scrolls (Valkyrie drops or Death Token Shop) and craft using reforged bars from dismantling normal WoV weapons.</p>
        </div>
      </div>

      ${renderGallery(D.galleries.weapons, "Mythical Tools & Special Weapons")}
    `;
  }

  function renderArmors() {
    const a = D.armors;
    const sets = ["All", ...new Set(a.stats.map((r) => r.set))];
    return `
      <div class="section-header">
        <h1>Armors &amp; Piece-by-Piece Stats</h1>
        <p>Attribute bonuses and active effects are per-piece — mix and match sets freely! Each piece accepts 1 Runeforged Armor Plating.</p>
      </div>

      <div class="grid-2">
        ${a.specialSets.map((s) => `
          <div class="card">
            <h3>${esc(s.name)}</h3>
            <div><span class="badge badge-gold">${esc(s.armor)}</span> <span class="badge badge-ice">${esc(s.source)}</span></div>
            <p style="color:var(--text-secondary);margin-top:0.6rem;font-size:0.88rem;">${esc(s.bonuses)}</p>
          </div>
        `).join("")}
      </div>

      <div class="card">
        <h2>Valkyrian Armor Stats Table (${a.stats.length} Pieces)</h2>
        <div class="filter-bar">
          <select id="armorSetFilter" class="filter-select">
            ${sets.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join("")}
          </select>
          <select id="armorWeightFilter" class="filter-select">
            <option value="All">All Weights</option>
            <option value="Light">Light</option>
            <option value="Medium">Medium</option>
            <option value="Heavy">Heavy</option>
          </select>
          <input id="armorSearch" class="filter-input" type="search" placeholder="Search buff or attribute..." />
        </div>
        <div class="table-wrap" style="margin-bottom:0;">
          <table>
            <thead><tr><th>Set</th><th>Piece</th><th>Weight</th><th>Build</th><th>Buff</th><th>Attr Bonus</th><th>Temp (H+C)</th><th>Armor</th></tr></thead>
            <tbody id="armorTableBody"></tbody>
          </table>
        </div>
      </div>

      ${renderGallery(D.galleries.armors, "Armor Set Visuals")}
    `;
  }

  function bindArmorFilters() {
    const setEl = document.getElementById("armorSetFilter");
    const wtEl = document.getElementById("armorWeightFilter");
    const qEl = document.getElementById("armorSearch");
    const tbody = document.getElementById("armorTableBody");
    if (!tbody) return;
    function update() {
      const s = setEl.value;
      const w = wtEl.value;
      const q = (qEl.value || "").toLowerCase().trim();
      const rows = D.armors.stats.filter((r) => {
        if (s !== "All" && r.set !== s) return false;
        if (w !== "All" && r.weight !== w) return false;
        if (q && !`${r.set} ${r.piece} ${r.build} ${r.buff} ${r.attr}`.toLowerCase().includes(q)) return false;
        return true;
      });
      tbody.innerHTML = rows.map((r) => `
        <tr>
          <td><strong>${esc(r.set)}</strong></td>
          <td>${esc(r.piece)}</td>
          <td>${esc(r.weight)}</td>
          <td>${esc(r.build)}</td>
          <td>${esc(r.buff)}</td>
          <td>${esc(r.attr)}</td>
          <td>${esc(r.tempRes)}</td>
          <td><strong>${esc(r.armor)}</strong></td>
        </tr>
      `).join("");
    }
    setEl.addEventListener("change", update);
    wtEl.addEventListener("change", update);
    qEl.addEventListener("input", update);
    update();
  }

  function renderRunes() {
    const ru = D.runes;
    return `
      <div class="section-header">
        <h1>Runes, Rarity &amp; Enchant Gems</h1>
        <p>Runes boost the weapon/tool; Enchant Gems boost your character's attributes while equipped. Both stack on the same item!</p>
      </div>

      <div class="card">
        <h2>Core Rules &amp; Rarity</h2>
        <ul>
          ${ru.rules.map((r) => `<li>${esc(r)}</li>`).join("")}
        </ul>
      </div>

      <div class="grid-2">
        <div class="card">
          <h2>Runes, Bow Kits &amp; Platings</h2>
          <table>
            <thead><tr><th>Rune / Kit</th><th>Target</th><th>Effect</th></tr></thead>
            <tbody>
              ${ru.runeTypes.map((t) => `<tr><td><strong>${esc(t.name)}</strong></td><td>${esc(t.target)}</td><td>${esc(t.effect)}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>

        <div class="card">
          <h2>Enchant Gems (+3 Attribute Each, Max 5 per Kit)</h2>
          <table>
            <thead><tr><th>Gem</th><th>Bonus</th><th>Recipe Reagent</th></tr></thead>
            <tbody>
              ${ru.gems.map((g) => `<tr><td><strong>${esc(g.gem)}</strong></td><td><span class="badge badge-emerald">${esc(g.attr)}</span></td><td>${esc(g.reagent)}</td></tr>`).join("")}
            </tbody>
          </table>
          <h3 style="margin-top:1rem;">Rune Forge Recipes</h3>
          <ul>
            ${ru.gemRecipes.map((r) => `<li>${esc(r)}</li>`).join("")}
          </ul>
        </div>
      </div>

      ${renderGallery(D.galleries.runes, "RuneForge & Modification Previews")}
    `;
  }

  function renderBosses() {
    const b = D.bosses;
    return `
      <div class="section-header">
        <h1>World Bosses &amp; Bounty Board</h1>
        <p>Hunt WoV world bosses for crafting essences, figurines, and heads to turn in at the Bounty Board.</p>
      </div>

      <div class="grid-2">
        <div class="card">
          <h2>World Boss Locations</h2>
          <table>
            <thead><tr><th>Boss</th><th>Spawn Location</th><th>Notes</th></tr></thead>
            <tbody>
              ${b.worldBosses.map((w) => `<tr><td><strong>${esc(w.name)}</strong></td><td>${esc(w.loc)}</td><td>${esc(w.notes)}</td></tr>`).join("")}
            </tbody>
          </table>
          <p style="color:var(--text-secondary);margin-top:0.75rem;font-size:0.88rem;"><strong>Summoning Pool:</strong> ${esc(b.summoningPool)}</p>
        </div>

        <div class="card">
          <h2>Bounty Board (26 Bounties &bull; 21 Shop Items)</h2>
          <p style="color:var(--text-secondary);">${esc(b.bountyBoard.summary)}</p>
          <table>
            <thead><tr><th>Head Category</th><th>Count</th><th>Bounty XP</th><th>Tokens</th></tr></thead>
            <tbody>
              ${b.bountyBoard.payouts.map((p) => `<tr><td><strong>${esc(p.cat)}</strong></td><td>${p.count}</td><td>${p.xp}</td><td>${p.tokens}</td></tr>`).join("")}
            </tbody>
          </table>
          <ul style="margin-top:0.75rem;">
            ${b.bountyBoard.economyNotes.map((n) => `<li>${esc(n)}</li>`).join("")}
          </ul>
        </div>
      </div>

      ${renderGallery(D.galleries.bosses, "World Bosses, Summoning Pool & Bounty Board")}
    `;
  }

  function renderPets() {
    const p = D.pets;
    return `
      <div class="section-header">
        <h1>Pets, Rocknoses, Dragons &amp; Mounts</h1>
        <p>Breedable Rocknoses (24 variants) and Dragons (14 variants) grow and produce 5x faster with a Beastmaster thrall.</p>
      </div>

      <div class="card">
        <h2>Rocknoses (Crystal, Essence, Coal/Ice &amp; Specials)</h2>
        <table>
          <thead><tr><th>Egg Source</th><th>Growing Food</th><th>Growth Odds</th><th>Production (Stone)</th></tr></thead>
          <tbody>
            ${p.rocknoses.map((r) => `<tr><td><strong>${esc(r.egg)}</strong></td><td>${esc(r.food)}</td><td>${esc(r.chance)}</td><td>${esc(r.produce)}</td></tr>`).join("")}
          </tbody>
        </table>
      </div>

      <div class="card">
        <h2>Dragons (Heat Egg in Volcanic Forge &rarr; Hatch &rarr; Dragon Lair)</h2>
        <table>
          <thead><tr><th>Food Type</th><th>Dragon Type</th><th>Color Odds</th></tr></thead>
          <tbody>
            ${p.dragons.map((d) => `<tr><td><strong>${esc(d.food)}</strong></td><td>${esc(d.type)}</td><td>${esc(d.odds)}</td></tr>`).join("")}
          </tbody>
        </table>
      </div>

      <div class="card">
        <h2>Other Companions &amp; Abyssal Steed Mounts</h2>
        <ul>
          ${p.otherPets.map((o) => `<li>${esc(o)}</li>`).join("")}
        </ul>
      </div>

      ${renderGallery(D.galleries.pets, "Pets, Rocknoses, Dragons & Mounts")}
    `;
  }

  function renderMap() {
    const m = D.map;
    return `
      <div class="section-header">
        <h1>Kaupangr Market &amp; Mythical Mine (v1.2.2)</h1>
        <p>The Market and its two-layer Mine now reside in their own dedicated region (<code>WoV_Market</code>).</p>
      </div>

      <div class="grid-2">
        <div class="card">
          <h2>Kaupangr Market</h2>
          <ul>
            ${m.market.map((i) => `<li>${esc(i)}</li>`).join("")}
          </ul>
        </div>

        <div class="card">
          <h2>Two-Layer Mythical Mine</h2>
          <ul>
            ${m.mine.map((i) => `<li>${esc(i)}</li>`).join("")}
          </ul>
        </div>
      </div>

      ${renderGallery(D.galleries.map, "Portals, Portal Room & Kaupangr Market")}
    `;
  }

  function renderAdmin() {
    const a = D.admin;
    return `
      <div class="section-header">
        <h1>Server Admin Setup &amp; Console Commands</h1>
        <p>Configuration guide for Max Player Level (60–600), Professions XP Rates, Bench Multipliers, Dump Chest Range, and v1.2.2 Console Commands.</p>
      </div>

      <div class="grid-2">
        <div class="card">
          <h2>Server Max Level (60–600)</h2>
          <ul>
            ${a.maxLevel.map((i) => `<li>${esc(i)}</li>`).join("")}
          </ul>
        </div>

        <div class="card">
          <h2>Storage &amp; Startup (v1.2.2)</h2>
          <ul>
            ${a.storageAndStartup.map((i) => `<li>${esc(i)}</li>`).join("")}
          </ul>
        </div>
      </div>

      <div class="card">
        <h2>Professions Tab — Recommended Settings</h2>
        <p style="color:var(--text-secondary);font-size:0.86rem;">Tune per-profession rates (3.0) rather than Global Rate so Armour/Shield rows stay at 10.0.</p>
        <table>
          <thead><tr><th>Setting</th><th>Default</th><th>Recommended</th><th>Range / Notes</th></tr></thead>
          <tbody>
            ${a.professionsConfig.map((c) => `<tr><td><strong>${esc(c.setting)}</strong></td><td>${esc(c.default)}</td><td><span class="badge badge-emerald">${esc(c.rec)}</span></td><td>${esc(c.range)}</td></tr>`).join("")}
          </tbody>
        </table>
      </div>

      <div class="card">
        <h2>Crafting Bench Stock Defaults (Pre-v1.1.0 Reference)</h2>
        <table>
          <thead><tr><th>Bench</th><th>Burn Time</th><th>Craft Result</th><th>Craft Time</th><th>Material Used</th></tr></thead>
          <tbody>
            ${a.benchDefaults.map((b) => `<tr><td><strong>${esc(b.bench)}</strong></td><td>${esc(b.burn)}</td><td>${esc(b.result)}</td><td>${esc(b.time)}</td><td>${esc(b.mat)}</td></tr>`).join("")}
          </tbody>
        </table>
      </div>

      <div class="card">
        <h2>Admin Console Commands (Click to Copy)</h2>
        ${a.commands.map((c) => `
          <div style="margin-bottom:0.6rem;">
            <div style="font-size:0.8rem;color:var(--text-secondary);">${esc(c.label)}</div>
            <div class="cmd-row">
              <code>${esc(c.cmd)}</code>
              <button class="copy-btn" data-copy="${esc(c.cmd)}">Copy</button>
            </div>
          </div>
        `).join("")}
      </div>
    `;
  }

  function renderSearch(query) {
    const q = query.toLowerCase().trim();
    const hits = [];

    D.thralls.crosswalk.forEach((r) => {
      if (`${r.faction} ${r.display} ${r.oldRow} ${r.newRow}`.toLowerCase().includes(q)) {
        hits.push({ sec: "thralls", type: "Valkyrie", title: `${r.display || r.newRow}`, sub: `${r.faction} • ${r.oldRow} -> ${r.newRow}` });
      }
    });
    D.benches.list.forEach((b) => {
      if (`${b.name} ${b.thrall} ${b.use} ${b.feat}`.toLowerCase().includes(q)) {
        hits.push({ sec: "benches", type: "Bench", title: b.name, sub: `${b.thrall} — ${b.use}` });
      }
    });
    D.weapons.arsenals.forEach((a) => {
      if (`${a.name} ${a.effect}`.toLowerCase().includes(q)) {
        hits.push({ sec: "weapons", type: "Arsenal", title: a.name, sub: a.effect });
      }
    });
    D.armors.stats.forEach((a) => {
      if (`${a.set} ${a.piece} ${a.buff} ${a.attr} ${a.build}`.toLowerCase().includes(q)) {
        hits.push({ sec: "armors", type: "Armor", title: `${a.set} ${a.piece} (${a.weight})`, sub: `${a.attr} • ${a.buff} • Armor ${a.armor}` });
      }
    });
    D.runes.runeTypes.forEach((r) => {
      if (`${r.name} ${r.target} ${r.effect}`.toLowerCase().includes(q)) {
        hits.push({ sec: "runes", type: "Rune", title: r.name, sub: `${r.target} — ${r.effect}` });
      }
    });
    D.runes.gems.forEach((g) => {
      if (`${g.gem} ${g.attr} ${g.reagent}`.toLowerCase().includes(q)) {
        hits.push({ sec: "runes", type: "Enchant Gem", title: g.gem, sub: `${g.attr} (${g.reagent})` });
      }
    });
    D.bosses.worldBosses.forEach((b) => {
      if (`${b.name} ${b.loc} ${b.notes}`.toLowerCase().includes(q)) {
        hits.push({ sec: "bosses", type: "Boss", title: b.name, sub: `${b.loc} — ${b.notes}` });
      }
    });
    D.admin.commands.forEach((c) => {
      if (`${c.label} ${c.cmd}`.toLowerCase().includes(q)) {
        hits.push({ sec: "admin", type: "Command", title: c.label, sub: c.cmd });
      }
    });

    container.innerHTML = `
      <div class="section-header">
        <h1>Search Results for "${esc(query)}"</h1>
        <p>Found ${hits.length} matching entries across the Wings of Valhalla guide.</p>
      </div>
      ${hits.length === 0 ? `<div class="card">No matches found. Try searching for a faction, profession, armor set, rune, boss, or spawn ID.</div>` : `
        <div class="card">
          <table>
            <thead><tr><th>Category</th><th>Entry</th><th>Details</th><th>Go</th></tr></thead>
            <tbody>
              ${hits.slice(0, 80).map((h) => `
                <tr>
                  <td><span class="badge badge-gold">${esc(h.type)}</span></td>
                  <td><strong>${esc(h.title)}</strong></td>
                  <td style="color:var(--text-secondary);">${esc(h.sub)}</td>
                  <td><button class="copy-btn" data-go="${esc(h.sec)}">Open</button></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `}
    `;
    container.querySelectorAll("[data-go]").forEach((btn) => {
      btn.addEventListener("click", () => {
        searchInput.value = "";
        searchClear.classList.remove("visible");
        navigate(btn.dataset.go);
      });
    });
  }

  function renderSection(sec) {
    const map = {
      overview: renderOverview,
      players: renderPlayers,
      professions: renderProfessions,
      thralls: renderThralls,
      benches: renderBenches,
      weapons: renderWeapons,
      armors: renderArmors,
      runes: renderRunes,
      bosses: renderBosses,
      pets: renderPets,
      map: renderMap,
      admin: renderAdmin
    };
    const fn = map[sec] || renderOverview;
    container.innerHTML = fn();

    if (sec === "professions") bindProfCalc();
    if (sec === "thralls") bindThrallFilters();
    if (sec === "benches") bindBenchFilter();
    if (sec === "armors") bindArmorFilters();

    container.querySelectorAll("[data-copy]").forEach((btn) => {
      btn.addEventListener("click", () => copyText(btn.dataset.copy));
    });
    container.querySelectorAll("[data-zoom]").forEach((el) => {
      el.addEventListener("click", () => openLightbox(el.dataset.zoom, el.dataset.cap));
    });
  }

  // Event wiring
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      searchInput.value = "";
      searchClear.classList.remove("visible");
      navigate(btn.dataset.section);
    });
  });

  document.getElementById("brandHome").addEventListener("click", () => {
    searchInput.value = "";
    searchClear.classList.remove("visible");
    navigate("overview");
  });

  menuToggle.addEventListener("click", () => {
    sidebar.classList.toggle("open");
  });

  searchInput.addEventListener("input", () => {
    const v = searchInput.value;
    searchClear.classList.toggle("visible", v.length > 0);
    if (v.trim().length > 0) {
      renderSearch(v);
    } else {
      renderSection(currentSection);
    }
  });

  searchClear.addEventListener("click", () => {
    searchInput.value = "";
    searchClear.classList.remove("visible");
    renderSection(currentSection);
  });

  const initial = (location.hash || "").replace("#", "");
  navigate(initial || "overview");
})();
