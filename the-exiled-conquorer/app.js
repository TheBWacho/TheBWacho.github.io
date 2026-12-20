/**
 * THE EXILED CONQUEROR — app.js
 * Incremental empire-building game inspired by Universal Paperclips & Conan Exiles.
 */
(function () {
    'use strict';

    // ==========================================
    // DOM CACHE & DIRTY-CHECK HELPERS
    // ==========================================
    const DOM = {};
    const _textCache = new Map();
    const _disabledCache = new Map();
    const _visibleCache = new Map();
    const _widthCache = new Map();
    const sigilStones = [];
    let _lastWheelAngle = -1;

    function $(id) {
        return DOM[id] || (DOM[id] = document.getElementById(id));
    }

    function setText(id, val) {
        if (_textCache.get(id) === val) return;
        _textCache.set(id, val);
        const el = $(id);
        if (el) el.textContent = val;
    }

    function setDisabled(id, isDisabled) {
        const flag = Boolean(isDisabled);
        if (_disabledCache.get(id) === flag) return;
        _disabledCache.set(id, flag);
        const el = $(id);
        if (el) el.disabled = flag;
    }

    function setVisible(id, isVisible) {
        const flag = Boolean(isVisible);
        if (_visibleCache.get(id) === flag) return;
        _visibleCache.set(id, flag);
        const el = $(id);
        if (el) el.classList.toggle("hidden", !flag);
    }

    function setWidthPct(id, pct) {
        const clamped = Math.max(0, Math.min(100, pct)).toFixed(2) + "%";
        if (_widthCache.get(id) === clamped) return;
        _widthCache.set(id, clamped);
        const el = $(id);
        if (el) el.style.width = clamped;
    }

    function isAnyModalOpen() {
        const saveModal = $("save-modal");
        const ascModal = $("ascension-modal");
        return Boolean(
            (saveModal && !saveModal.classList.contains("hidden")) ||
            (ascModal && !ascModal.classList.contains("hidden"))
        );
    }

    // ==========================================
    // AUDIO SYNTHESIZER (TONE.JS)
    // ==========================================
    const SOUND_PREF_KEY = "exiled_conqueror_sound_v1";
    let soundEnabled = true;
    try {
        const savedSound = localStorage.getItem(SOUND_PREF_KEY);
        if (savedSound === "false") soundEnabled = false;
    } catch (e) {}

    let audioReady = false;
    let membraneSynth = null;
    let metalSynth = null;
    let lastSfxTime = 0;

    function initAudio() {
        if (audioReady || typeof Tone === "undefined") return;
        try {
            Tone.start().catch(() => {});
            membraneSynth = new Tone.MembraneSynth({
                pitchDecay: 0.04,
                octaves: 3,
                envelope: { attack: 0.005, decay: 0.16, sustain: 0.01, release: 0.2 }
            }).toDestination();
            membraneSynth.volume.value = -10;

            metalSynth = new Tone.MetalSynth({
                frequency: 240,
                envelope: { attack: 0.002, decay: 0.12, release: 0.1 },
                harmonicity: 5.1,
                modulationIndex: 18,
                resonance: 2400,
                octaves: 1.2
            }).toDestination();
            metalSynth.volume.value = -16;
            audioReady = true;
        } catch (e) {}
    }

    function playSfx(type) {
        if (!soundEnabled) return;
        const nowMs = performance.now();
        if (nowMs - lastSfxTime < 45) return;
        lastSfxTime = nowMs;

        if (!audioReady) initAudio();
        if (!audioReady) return;
        try {
            const now = Tone.now();
            if (type === "wheel") {
                membraneSynth.triggerAttackRelease("G1", "16n", now);
            } else if (type === "coin") {
                metalSynth.triggerAttackRelease("C6", "32n", now);
            } else if (type === "edict") {
                membraneSynth.triggerAttackRelease("C2", "8n", now);
                metalSynth.triggerAttackRelease("G5", "16n", now + 0.05);
            } else if (type === "purge") {
                membraneSynth.triggerAttackRelease("D1", "4n", now);
            }
        } catch (e) {}
    }

    // ==========================================
    // CHRONICLE LOGGING & OFFLINE BANNER
    // ==========================================
    const logHistory = [
        "You awaken nailed to a weathered cross in the scorching Exiled Lands...",
        "Your iron bracelet hums with ancient Stygian sorcery.",
        "Turn the Wheel of Pain. Break the weak. Forge your dominion."
    ];

    function addLog(msg) {
        if (logHistory[logHistory.length - 1] === msg) return;
        logHistory.push(msg);
        if (logHistory.length > 3) logHistory.shift();
        const box = $("chronicle-box");
        if (!box) return;
        box.textContent = "";
        logHistory.forEach((line, idx) => {
            const div = document.createElement("div");
            div.className = idx === logHistory.length - 1 ? "chronicle-line latest" : "chronicle-line";
            div.textContent = line;
            box.appendChild(div);
        });
    }

    function formatDuration(seconds) {
        const s = Math.floor(seconds);
        if (s < 60) return `${s}s`;
        const m = Math.floor(s / 60);
        const remS = s % 60;
        if (m < 60) return `${m}m ${remS}s`;
        const h = Math.floor(m / 60);
        const remM = m % 60;
        return `${h}h ${remM}m`;
    }

    function showOfflineBanner(elapsedSec, gained) {
        const unit = state.stage === 1 ? "thralls" : (state.stage === 2 ? "legionaries" : "conquest force");
        const msg = `While you walked the wastes (${formatDuration(elapsedSec)}), your empire forged +${fmt(gained)} ${unit}!`;
        setText("offline-summary-text", msg);
        setVisible("offline-banner", true);
        addLog(msg);
    }

    // ==========================================
    // GAME STATE & PERSISTENCE
    // ==========================================
    const SAVE_KEY = "exiled_conqueror_save_v1";
    const MAX_GRUEL_COST = 500;
    const MAX_VAULT_RELICS = 1e15;
    const OFFERINGS_GOLD_COST = 5000;
    const NAVIGATOR_BRIBE_COST = 10000;

    const DEFAULT_STATE = {
        stage: 1,
        totalThralls: 0,
        unsoldThralls: 0,
        funds: 0,
        price: 1,
        criersLevel: 1,
        criersCost: 1000,
        gruel: 1000,
        gruelCost: 200,
        lesserWheels: 0,
        lesserWheelCost: 100,
        greaterWheels: 0,
        greaterWheelCost: 10000,
        greaterWheelsUnlocked: false,
        wheelMultiplier: 1.0,
        autoRestockGruel: false,

        t4Champions: 0,
        t4Timer: 0,

        commandUnlocked: false,
        discipline: 0,
        cunning: 0,
        taskmasters: 1,
        slavers: 1,

        ringUnlocked: false,
        sigilCount: 1,
        sigilCharges: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        sigilCost: 500,

        treasuryUnlocked: false,
        vaultCash: 0,
        vaultRelics: 0,
        vaultTier: 1,
        vaultUpgradeCost: 100,
        riskMode: "med",

        arenaUnlocked: false,
        renown: 0,
        boutActive: false,
        boutCost: 1000,
        champHp: 100,
        horrorHp: 100,
        autoBout: false,
        autoBoutUnlocked: false,
        stanceMode: "BERSERK",

        altarsUnlocked: false,
        activeAvatar: null,
        avatarTimer: 0,

        purgeActive: false,
        purgeTimer: 0,
        purgeMaxTimer: 22,
        purgeGoldCost: 200,
        purgeDiscCost: 150,
        purgeCooldown: 45,

        stoneRemaining: 100.0,
        legions: 0,
        quarries: 0,
        quarryCost: 1000,
        caravans: 0,
        caravanCost: 5000,
        citadels: 0,
        citadelCost: 50000,
        doctrineSlider: 50,
        covenUnlocked: false,
        covenTributes: 0,
        bloodChannelLevel: 0,
        bloodChannelCost: 5000,

        hyboriaConquered: 0.0,
        galleys: 1,
        galleyCost: 100000,
        warlords: 0,
        driftAlert: 0,

        cromMarks: 0,
        completedEdicts: [],
        wheelAngle: 0,
        lastTick: Date.now()
    };

    let state = JSON.parse(JSON.stringify(DEFAULT_STATE));
    let lastThrallsPerSec = 0;
    let lastEdictSignature = "";

    // ==========================================
    // NUMBER FORMATTING & MATH HELPERS
    // ==========================================
    const SUFFIXES = ["", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc"];

    function fmt(n) {
        if (!Number.isFinite(n) || n < 0) return "0";
        if (n < 1000) return Math.floor(n).toLocaleString();
        const tier = Math.min(SUFFIXES.length - 1, Math.floor(Math.log10(n) / 3));
        const scale = Math.pow(10, tier * 3);
        const scaled = n / scale;
        return scaled.toFixed(scaled < 10 ? 2 : 1) + SUFFIXES[tier];
    }

    function fmtGold(n) {
        if (!Number.isFinite(n) || n <= 0) return "0";
        return Math.floor(n).toLocaleString();
    }

    function calcBulkCost(baseCost, growth, count) {
        if (count <= 0) return 0;
        return Math.floor(baseCost * ((Math.pow(growth, count) - 1) / (growth - 1)));
    }

    function calcMaxAffordable(currency, baseCost, growth) {
        if (currency < baseCost) return 0;
        let raw = Math.floor(Math.log(1 + (currency * (growth - 1)) / baseCost) / Math.log(growth));
        while (raw > 0 && calcBulkCost(baseCost, growth, raw) > currency) {
            raw--;
        }
        return Math.max(0, raw);
    }

    function getCromMultiplier() {
        return 1 + (state.cromMarks * 0.25);
    }

    // Officer cost scales per stage; Stage 3 uses Imperial Force (totalThralls)
    function getOfficerCost(count) {
        const base = state.stage === 1 ? 100 : (state.stage === 2 ? 1000 : 25000);
        return Math.floor(base * Math.pow(1.45, Math.max(0, count - 1)));
    }

    function getOfficerCurrency() {
        if (state.stage === 1) return state.funds;
        if (state.stage === 2) return state.legions;
        return state.totalThralls;
    }

    function spendOfficerCurrency(cost) {
        if (state.stage === 1) state.funds -= cost;
        else if (state.stage === 2) state.legions -= cost;
        else state.totalThralls -= cost;
    }

    function getDemand() {
        return Math.max(8, Math.min(250, Math.floor((110 / Math.pow(state.price, 1.12)) + (state.criersLevel - 1) * 14 + Math.sqrt(state.renown) * 1.5)));
    }

    function getSalesRate() {
        const demand = getDemand();
        const penScale = Math.pow(Math.max(1, state.unsoldThralls), 0.35);
        return (demand / 18) * (1 + (state.criersLevel - 1) * 0.45) * penScale;
    }

    function getWheelMultiplier() {
        let mult = state.wheelMultiplier * getCromMultiplier();
        if (state.t4Champions > 0 && state.t4Timer > 0) mult *= 1.25;
        if (state.activeAvatar && state.avatarTimer > 0) mult *= 5.0;
        return mult;
    }

    // ==========================================
    // WARLORD EDICTS (PROJECTS & UPGRADES)
    // ==========================================
    const EDICTS = [
        {
            id: "ed_command",
            title: "Appoint Warlord Command",
            costText: "50 Broken Thralls",
            desc: "Unlock Discipline, Cunning, and ruthless Taskmasters to oversee your growing empire.",
            req: () => !state.commandUnlocked && state.totalThralls >= 25,
            canAfford: () => state.totalThralls >= 50,
            buy: () => {
                state.commandUnlocked = true;
                syncUnlockedPanels();
                addLog("Warlord Command established! Taskmasters and Slavers await your orders.");
            }
        },
        {
            id: "ed_iron_lash",
            title: "Hardened Iron Lashings",
            costText: "400 Discipline",
            desc: "Reinforce wheel spokes with black iron. Increases Wheel output by +50%.",
            req: () => state.commandUnlocked && state.stage === 1,
            canAfford: () => state.discipline >= 400,
            buy: () => {
                state.discipline -= 400;
                state.wheelMultiplier *= 1.5;
                addLog("Hardened iron lashings installed. The Wheels groan faster.");
            }
        },
        {
            id: "ed_serpent_ring",
            title: "Serpent Ring of Set",
            costText: "900 Discipline",
            desc: "Unlock sorcerous sigil stones that charge passively for massive Discipline surges.",
            req: () => state.commandUnlocked && !state.ringUnlocked,
            canAfford: () => state.discipline >= 900,
            buy: () => {
                state.discipline -= 900;
                state.ringUnlocked = true;
                initRingSigils();
                syncUnlockedPanels();
                addLog("The Serpent Ring of Set coils around your finger, pulsing with jade light.");
            }
        },
        {
            id: "ed_auto_gruel",
            title: "Conscripted Gruel Cooks",
            costText: "1,500 Gold Coins",
            desc: "Automatically restock Gruel whenever supplies run low.",
            req: () => state.lesserWheels >= 3 && !state.autoRestockGruel && state.stage === 1,
            canAfford: () => state.funds >= 1500,
            buy: () => {
                state.funds -= 1500;
                state.autoRestockGruel = true;
                addLog("Conscripted cooks now keep the gruel cauldrons boiling endlessly.");
            }
        },
        {
            id: "ed_greater_wheels",
            title: "Greater Wheels of Pain",
            costText: "1,200 Discipline",
            desc: "Unlock colossal 8-spoke Greater Wheels capable of breaking 15 thralls per second each.",
            req: () => state.commandUnlocked && !state.greaterWheelsUnlocked && state.stage === 1,
            canAfford: () => state.discipline >= 1200,
            buy: () => {
                state.discipline -= 1200;
                state.greaterWheelsUnlocked = true;
                syncUnlockedPanels();
                addLog("Architects unveil blueprints for the Greater Wheel of Pain!");
            }
        },
        {
            id: "ed_relic_treasury",
            title: "Relic Hunter Treasury",
            costText: "2,500 Cunning",
            desc: "Open black-market vaults in Sepermeru to compound passive Gold interest.",
            req: () => state.commandUnlocked && !state.treasuryUnlocked,
            canAfford: () => state.cunning >= 2500,
            buy: () => {
                state.cunning -= 2500;
                state.treasuryUnlocked = true;
                syncUnlockedPanels();
                addLog("Relic Hunters pledge their clandestine vaults to your treasury.");
            }
        },
        {
            id: "ed_dregs_pit",
            title: "The Dregs Blood-Pit",
            costText: "4,000 Cunning",
            desc: "Open the subterranean fighting pits to earn Arena Renown and boost Sepermeru demand.",
            req: () => state.commandUnlocked && !state.arenaUnlocked,
            canAfford: () => state.cunning >= 4000,
            buy: () => {
                state.cunning -= 4000;
                state.arenaUnlocked = true;
                syncUnlockedPanels();
                addLog("The Dregs Blood-Pit opens! Blood and Renown await the bold.");
            }
        },
        {
            id: "ed_named_taskmasters",
            title: "Named Darfari Taskmasters",
            costText: "3,500 Discipline",
            desc: "Cruel Named Overseers double the speed of all Wheels of Pain (2x).",
            req: () => state.greaterWheelsUnlocked && state.stage === 1,
            canAfford: () => state.discipline >= 3500,
            buy: () => {
                state.discipline -= 3500;
                state.wheelMultiplier *= 2.0;
                addLog("Named Darfari Taskmasters take the whip. Output doubles!");
            }
        },
        {
            id: "ed_auto_gladiators",
            title: "Pit-Master's Bell",
            costText: "300 Arena Renown",
            desc: "Automatically enter your champions into Blood-Pit bouts whenever Cunning allows.",
            req: () => state.arenaUnlocked && !state.autoBoutUnlocked,
            canAfford: () => state.renown >= 300,
            buy: () => {
                state.renown -= 300;
                state.autoBoutUnlocked = true;
                state.autoBout = true;
                addLog("The Pit-Master's Bell rings ceaselessly in the Dregs.");
            }
        },
        {
            id: "ed_tier3_altars",
            title: "Tier 3 Temples of Set, Yog & Mitra",
            costText: "1,000 Arena Renown",
            desc: "Construct towering god-altars to manifest True Name Avatars for 30s 5x surges.",
            req: () => state.arenaUnlocked && !state.altarsUnlocked,
            canAfford: () => state.renown >= 1000,
            buy: () => {
                state.renown -= 1000;
                state.altarsUnlocked = true;
                syncUnlockedPanels();
                addLog("Tier 3 Altars pierce the desert sky! The gods await blood sacrifice.");
            }
        },
        {
            id: "ed_sepermeru_hegemony",
            title: "Sepermeru Trade Hegemony",
            costText: "50,000 Gold Coins",
            desc: "Buy every magistrate in Relic Hunter City. Triples Wheel efficiency (3x).",
            req: () => state.treasuryUnlocked && state.stage === 1,
            canAfford: () => state.funds >= 50000,
            buy: () => {
                state.funds -= 50000;
                state.wheelMultiplier *= 3.0;
                addLog("Sepermeru bows to your gold! Trade caravans flood your coffers.");
            }
        },
        {
            id: "ed_bracelet_override",
            title: "Override the Slave Bracelets",
            costText: "15,000 Disc & 25,000 Cunning",
            desc: "Reprogram every iron bracelet in the Exiled Lands to obey YOU. Subjugate the entire realm (Stage II)!",
            req: () => state.stage === 1 && state.commandUnlocked,
            canAfford: () => state.discipline >= 15000 && state.cunning >= 25000,
            buy: () => {
                state.discipline -= 15000;
                state.cunning -= 25000;
                enterStage2();
            }
        },
        {
            id: "ed_kurak_coven",
            title: "Kurak's Blood-Coven Sorcery",
            costText: "30,000 Cunning",
            desc: "Harness sacrificial blood-magic to generate Sorcerous Tributes that multiply Realm & Armada output.",
            req: () => state.stage >= 2 && !state.covenUnlocked,
            canAfford: () => state.cunning >= 30000,
            buy: () => {
                state.cunning -= 30000;
                state.covenUnlocked = true;
                state.bloodChannelLevel = 1;
                syncUnlockedPanels();
                addLog("Kurak's Blood-Coven awakens! Dark sorcery fuels your war machine.");
            }
        },
        {
            id: "ed_black_ice_forges",
            title: "Frost-Temple Black Ice Forges",
            costText: "45,000 Discipline",
            desc: "Equip all Quarry Legions and Citadels with star-metal tools (3x production).",
            req: () => state.stage === 2,
            canAfford: () => state.discipline >= 45000,
            buy: () => {
                state.discipline -= 45000;
                state.wheelMultiplier *= 3.0;
                addLog("Black Ice weaponry forged in the Frozen North triples legion output!");
            }
        },
        {
            id: "ed_shatter_ghost_fence",
            title: "Shatter the Cursed Ghost Fence",
            costText: "100,000 Cunning & 10,000 Renown",
            desc: "Combine the Keystone artifacts to bring down the green barrier and invade Hyboria (Stage III)!",
            req: () => state.stage === 2 && state.stoneRemaining <= 35,
            canAfford: () => state.cunning >= 100000 && state.renown >= 10000,
            buy: () => {
                state.cunning -= 100000;
                state.renown -= 10000;
                enterStage3();
            }
        },
        {
            id: "ed_hyborian_war_stances",
            title: "Imperial Hyborian War-Stances",
            costText: "250,000 Cunning",
            desc: "Drill your War-Galleys in ancient Acheronian tactics (2x Conquest & suppresses Vanguard Drift).",
            req: () => state.stage === 3,
            canAfford: () => state.cunning >= 250000,
            buy: () => {
                state.cunning -= 250000;
                state.wheelMultiplier *= 2.0;
                state.driftAlert = Math.max(0, state.driftAlert - 25);
                addLog("Acheronian battle formations double your armada's conquest rate!");
            }
        },
        {
            id: "ed_crown_of_acheron",
            title: "Reforge the Crown of Acheron",
            costText: "1,000,000 Cunning & 50,000 Renown",
            desc: "Command dead kings and living legions alike (5x Conquest speed across all Hyboria).",
            req: () => state.stage === 3,
            canAfford: () => state.cunning >= 1000000 && state.renown >= 50000,
            buy: () => {
                state.cunning -= 1000000;
                state.renown -= 50000;
                state.wheelMultiplier *= 5.0;
                addLog("The Crown of Acheron rests upon your brow! Kingdoms crumble before you!");
            }
        }
    ];

    // ==========================================
    // STAGE TRANSITIONS & PANEL VISIBILITY
    // ==========================================
    function syncUnlockedPanels() {
        const hasCmd = state.commandUnlocked;
        const showEdicts = hasCmd || state.totalThralls >= 25;
        setVisible("col-command", hasCmd);
        setVisible("command-module", hasCmd);
        setVisible("col-edicts", showEdicts);
        setVisible("edicts-module", showEdicts);

        const grid = $("game-grid");
        if (grid) {
            grid.classList.toggle("single-col", !hasCmd && !showEdicts);
            grid.classList.toggle("two-col", !hasCmd && showEdicts);
        }

        setVisible("greater-wheel-row", state.greaterWheelsUnlocked);
        setVisible("ring-sorcery-section", state.ringUnlocked);
        setVisible("treasury-module", state.treasuryUnlocked);
        setVisible("arena-module", state.arenaUnlocked);
        setVisible("avatar-summon-section", state.altarsUnlocked);
        setVisible("coven-sorcery-section", state.covenUnlocked);
        setVisible("crom-marks-badge", state.cromMarks > 0);
    }

    function syncStageUI() {
        document.body.classList.remove("stage-2-theme", "stage-3-theme");
        const prodHeader = $("production-header");

        if (state.stage === 1) {
            setText("stage-badge", "STAGE I: THE WHEEL OF PAIN");
            setText("hero-label", "Broken Thralls Forged");
            setText("production-title-text", "Wheels of Pain");
            setText("turn-wheel-btn", "TURN WHEEL OF PAIN [Space]");
            if (prodHeader) prodHeader.setAttribute("data-tooltip", "Stockpile Gruel and construct Lesser and Greater Wheels of Pain to automatically break captured thralls.");
            setVisible("trade-module", true);
            setVisible("stage1-production", true);
            setVisible("stage2-production", false);
            setVisible("stage3-production", false);
        } else if (state.stage === 2) {
            document.body.classList.add("stage-2-theme");
            setText("stage-badge", "STAGE II: SUBJUGATED REALM");
            setText("hero-label", "Total Subjugated Thralls");
            setText("production-title-text", "Subjugated Exiled Lands");
            setText("turn-wheel-btn", "COMMAND LEGIONS [Space]");
            if (prodHeader) prodHeader.setAttribute("data-tooltip", "Balance Conscription (boosts Legions & Command rate) vs Siege (quarries Exiled Stone faster toward the 35% Ghost Fence gate).");
            setVisible("trade-module", false);
            setVisible("stage1-production", false);
            setVisible("stage2-production", true);
            setVisible("stage3-production", false);
        } else if (state.stage === 3) {
            document.body.classList.add("stage-3-theme");
            setText("stage-badge", "STAGE III: HYBORIAN CONQUEST");
            setText("hero-label", "Imperial Legion Strength");
            setText("production-title-text", "Hyborian War-Armada");
            setText("turn-wheel-btn", "LAUNCH INVASION [Space]");
            if (prodHeader) prodHeader.setAttribute("data-tooltip", "Construct Stygian War-Galleys, appoint Warlord Officers to suppress Vanguard Drift, and conquer 100% of Hyboria.");
            setVisible("trade-module", false);
            setVisible("stage1-production", false);
            setVisible("stage2-production", false);
            setVisible("stage3-production", true);
        }

        syncUnlockedPanels();
    }

    function enterStage2() {
        state.stage = 2;
        state.purgeActive = false;
        state.legions = Math.max(100, Math.floor(state.totalThralls * 0.25));
        state.quarries = Math.max(1, state.lesserWheels);
        state.citadels = state.greaterWheels;
        setVisible("purge-banner", false);
        syncStageUI();
        playSfx("edict");
        addLog("THE BRACELETS OBEY! Every exile from the Desert to the Volcano kneels to your will!");
    }

    function enterStage3() {
        state.stage = 3;
        state.purgeActive = false;
        state.warlords = state.taskmasters + state.slavers;
        setVisible("purge-banner", false);
        syncStageUI();
        playSfx("edict");
        addLog("THE GHOST FENCE SHATTERS IN EMERALD LIGHT! Your Stygian War-Galleys set sail to conquer Hyboria!");
    }

    // ==========================================
    // SERPENT RING OF SET INITIALIZATION
    // ==========================================
    function initRingSigils() {
        const grid = $("ring-grid");
        if (!grid) return;
        grid.innerHTML = "";
        sigilStones.length = 0;
        for (let i = 0; i < 10; i++) {
            const stone = document.createElement("div");
            stone.className = "sigil-stone";
            stone.id = `sigil-stone-${i}`;
            grid.appendChild(stone);
            sigilStones.push(stone);
        }
    }

    // ==========================================
    // CORE SIMULATION STEP (ACTIVE & OFFLINE)
    // ==========================================
    function simulateStep(dt, isOfflineCatchup = false) {
        const wheelMult = getWheelMultiplier();

        if (state.t4Champions > 0 && state.t4Timer > 0) {
            state.t4Timer = Math.max(0, state.t4Timer - dt);
            if (state.t4Timer === 0) {
                state.t4Champions = 0;
                if (!isOfflineCatchup) addLog("Your T4 Named Champion's frenzy subsides.");
            }
        }

        if (state.activeAvatar && state.avatarTimer > 0) {
            state.avatarTimer = Math.max(0, state.avatarTimer - dt);
            if (state.avatarTimer === 0) {
                if (!isOfflineCatchup) addLog(`The Avatar of ${state.activeAvatar} dissolves back into the ether.`);
                state.activeAvatar = null;
            }
        }

        // Purges never advance or spawn during offline / background catch-up
        if (!isOfflineCatchup) {
            if (state.purgeActive) {
                state.purgeTimer -= dt;
                if (state.purgeTimer <= 0) {
                    state.purgeActive = false;
                    const lostThralls = Math.floor(state.unsoldThralls * 0.35);
                    const lostGruel = Math.floor(state.gruel * 0.4);
                    state.unsoldThralls = Math.max(0, state.unsoldThralls - lostThralls);
                    state.gruel = Math.max(0, state.gruel - lostGruel);
                    setVisible("purge-banner", false);
                    addLog(`THE PURGE BREACHED YOUR GATES! Lost ${fmt(lostThralls)} penned thralls and ${fmt(lostGruel)} gruel!`);
                }
            } else if (state.stage === 1 && state.totalThralls >= 150) {
                state.purgeCooldown -= dt;
                if (state.purgeCooldown <= 0) {
                    triggerPurge();
                }
            }
        }

        if (state.stage === 1) {
            const rawWheelRate = (state.lesserWheels * 1.2 + state.greaterWheels * 15) * wheelMult;
            let actualBroken = 0;

            if (rawWheelRate > 0) {
                const gruelNeeded = rawWheelRate * dt * 0.5;
                if (state.autoRestockGruel && state.gruel < Math.max(150, gruelNeeded) && state.funds >= state.gruelCost) {
                    const targetGruel = Math.max(150, gruelNeeded);
                    const batchesNeeded = Math.max(1, Math.ceil((targetGruel - state.gruel) / 1000));
                    const maxAffordable = Math.floor(state.funds / state.gruelCost);
                    const batchesToBuy = Math.min(batchesNeeded, maxAffordable);
                    if (batchesToBuy > 0) {
                        state.funds -= batchesToBuy * state.gruelCost;
                        state.gruel += batchesToBuy * 1000;
                        if (!isOfflineCatchup) addLog(`Conscripted cooks restocked +${fmt(batchesToBuy * 1000)} Gruel.`);
                    }
                }

                if (state.gruel >= gruelNeeded) {
                    state.gruel -= gruelNeeded;
                    actualBroken = rawWheelRate * dt;
                } else if (state.gruel > 0) {
                    const ratio = state.gruel / gruelNeeded;
                    state.gruel = 0;
                    actualBroken = rawWheelRate * dt * ratio;
                    if (!isOfflineCatchup) addLog("WARNING: Gruel exhausted! Wheels of Pain have ground to a halt.");
                }
            }

            lastThrallsPerSec = dt > 0 ? (actualBroken / dt) : 0;
            state.totalThralls += actualBroken;
            state.unsoldThralls += actualBroken;

            if (state.unsoldThralls > 0) {
                const salesRate = getSalesRate();
                const sold = Math.min(state.unsoldThralls, salesRate * dt);
                state.unsoldThralls -= sold;
                state.funds += sold * state.price;
            }
        } else if (state.stage === 2) {
            if (state.covenUnlocked && state.bloodChannelLevel > 0) {
                state.covenTributes += state.bloodChannelLevel * 2.5 * getCromMultiplier() * dt;
            }

            // Genuine tradeoff: Conscription boosts Legions & Command rate; Siege accelerates Stone quarrying
            const siegeRatio = state.doctrineSlider / 100;
            const conscriptionRatio = 1 - siegeRatio;
            const covenMult = 1 + state.covenTributes * 0.002;
            const caravanMult = 1 + state.caravans * 0.12;
            const sharedMult = wheelMult * covenMult * caravanMult;

            let rate = 0;
            if (state.stoneRemaining > 0) {
                const baseHarvest = (state.quarries * 18 + state.citadels * 260) * sharedMult;
                const stoneBurn = baseHarvest * 0.000018 * (0.3 + siegeRatio * 1.4) * dt;
                state.stoneRemaining = Math.max(0, state.stoneRemaining - stoneBurn);
                rate = baseHarvest * (0.4 + conscriptionRatio * 1.1);
            } else if (state.quarries > 0 || state.citadels > 0) {
                rate = (state.quarries * 4 + state.citadels * 65) * sharedMult * (0.4 + conscriptionRatio * 1.1);
            }

            lastThrallsPerSec = rate;
            state.legions += rate * dt;
            state.totalThralls += rate * dt;
        } else if (state.stage === 3) {
            if (state.covenUnlocked && state.bloodChannelLevel > 0) {
                state.covenTributes += state.bloodChannelLevel * 2.5 * getCromMultiplier() * dt;
            }
            const covenMult = 1 + Math.log10(state.covenTributes + 1) * 0.15;
            const driftPenalty = state.driftAlert > 50 ? Math.max(0.35, 1 - (state.driftAlert - 50) / 100) : 1.0;
            const rate = state.galleys * 15000 * wheelMult * covenMult * (1 + state.warlords * 0.04) * driftPenalty;
            lastThrallsPerSec = rate;
            state.totalThralls += rate * dt;

            if (state.hyboriaConquered < 100) {
                const conquestGain = state.galleys * 0.0006 * wheelMult * covenMult * (1 + state.warlords * 0.02) * driftPenalty * dt;
                state.hyboriaConquered = Math.min(100, state.hyboriaConquered + conquestGain);
            }

            state.driftAlert = Math.min(100, Math.max(0, state.driftAlert + (state.galleys * 0.14 - state.warlords * 0.25) * dt));
        }

        if (state.commandUnlocked) {
            const conscriptionBonus = state.stage === 2 ? (1 + ((100 - state.doctrineSlider) / 100) * 0.5) : 1.0;
            const discCap = state.taskmasters * 1000;
            const discRate = state.taskmasters * 4.5 * getCromMultiplier() * conscriptionBonus;
            if (state.discipline < discCap) {
                state.discipline = Math.min(discCap, state.discipline + discRate * dt);
            } else {
                const cunningRate = state.slavers * 3.8 * getCromMultiplier() * conscriptionBonus;
                state.cunning += cunningRate * dt;
            }
        }

        if (state.ringUnlocked) {
            for (let i = 0; i < state.sigilCount; i++) {
                if (state.sigilCharges[i] < 100) {
                    state.sigilCharges[i] = Math.min(100, state.sigilCharges[i] + (14 + i * 1.5) * dt);
                }
            }
        }

        if (state.treasuryUnlocked) {
            updateTreasury(dt, isOfflineCatchup);
        }

        if (state.arenaUnlocked) {
            updateArena(dt, isOfflineCatchup);
        }
    }

    function runOfflineCatchup(elapsedSec) {
        const capped = Math.min(14400, Math.max(0, elapsedSec));
        if (capped <= 5) return;

        const beforeThralls = state.totalThralls;
        const steps = Math.max(1, Math.min(1800, Math.ceil(capped)));
        const stepDt = capped / steps;
        for (let i = 0; i < steps; i++) {
            simulateStep(stepDt, true);
        }
        const gained = state.totalThralls - beforeThralls;
        if (gained >= 1) {
            showOfflineBanner(capped, gained);
        }
    }

    function triggerPurge() {
        const factions = [
            { name: "Darfari Cannibals", desc: "Darfari raiders swarm your outer palisades!" },
            { name: "Black Hand Corsairs", desc: "Pirate captains from the Black Galleon strike your pens!" },
            { name: "Relic Hunter Slavers", desc: "Mercenaries from Sepermeru attempt to reclaim your thralls!" },
            { name: "Cimmerian Berserkers", desc: "Steel-clad northmen charge your Wheel platforms!" }
        ];
        const f = factions[Math.floor(Math.random() * factions.length)];
        state.purgeActive = true;
        state.purgeTimer = 22;
        state.purgeMaxTimer = 22;
        state.purgeGoldCost = Math.max(50, Math.floor(state.funds * 0.2));
        state.purgeDiscCost = Math.max(120, Math.floor(state.taskmasters * 120));
        state.purgeCooldown = 75 + Math.random() * 45;

        setText("purge-title", `⚔️ PURGE: ${f.name.toUpperCase()}!`);
        setText("purge-desc", f.desc);
        setVisible("purge-banner", true);
        playSfx("purge");
        addLog(`WARNING: A Purge of ${f.name} attacks your stronghold!`);
    }

    function updateTreasury(dt, isOfflineCatchup = false) {
        const risk = state.riskMode || $("risk-select").value || "med";
        const tierMult = 1 + (state.vaultTier - 1) * 0.35;

        if (state.vaultCash >= 10) {
            const convert = state.vaultCash * Math.min(1, 0.22 * dt);
            state.vaultCash -= convert;
            state.vaultRelics += convert;
        }

        if (state.vaultRelics > 0) {
            let rate = 0.008;
            let vol = 0.002;
            if (risk === "med") { rate = 0.022; vol = 0.014; }
            if (risk === "high") { rate = 0.055; vol = 0.045; }

            const drift = rate * tierMult * dt;
            const noise = isOfflineCatchup ? 0 : (Math.random() - 0.46) * vol * Math.sqrt(dt);
            const clampedExp = Math.min(20, drift + noise);
            const factor = Math.max(0.5, Math.exp(clampedExp));
            const nextRelics = state.vaultRelics * factor;
            state.vaultRelics = Number.isFinite(nextRelics)
                ? Math.min(MAX_VAULT_RELICS, Math.max(0, nextRelics))
                : MAX_VAULT_RELICS;
        }
    }

    function updateArena(dt, isOfflineCatchup = false) {
        if (!state.boutActive) {
            if (state.autoBout && state.cunning >= state.boutCost) {
                startArenaBout(true);
            }
            return;
        }

        const stance = state.stanceMode || $("stance-select").value || "BERSERK";
        let champDmg = 24;
        let horrorDmg = 18;
        if (stance === "BERSERK") { champDmg = 34; horrorDmg = 26; }
        else if (stance === "PHALANX") { champDmg = 21; horrorDmg = 10; }
        else if (stance === "AMBUSH") { champDmg = 30; horrorDmg = 18; }
        else if (stance === "BLOODLUST") { champDmg = 36; horrorDmg = 25; }

        state.horrorHp = Math.max(0, state.horrorHp - (champDmg + Math.random() * 14) * dt);
        state.champHp = Math.max(0, state.champHp - (horrorDmg + Math.random() * 12) * dt);

        if (state.horrorHp <= 0) {
            state.boutActive = false;
            const stanceRenownMult = stance === "BERSERK" ? 1.4 : (stance === "PHALANX" ? 0.9 : 1.0);
            const renownGain = Math.floor((35 + state.vaultTier * 15) * stanceRenownMult * getCromMultiplier());
            state.renown += renownGain;

            let extraLoot = "";
            if (stance === "AMBUSH") {
                const goldLoot = Math.floor((150 + state.funds * 0.03) * getCromMultiplier());
                state.funds += goldLoot;
                extraLoot = ` & looted ${fmtGold(goldLoot)} Gold`;
            } else if (stance === "BLOODLUST") {
                const cunningLoot = Math.floor(350 * getCromMultiplier());
                state.cunning += cunningLoot;
                if (state.covenUnlocked) state.covenTributes += 15 * getCromMultiplier();
                extraLoot = ` & harvested +${fmt(cunningLoot)} Cunning`;
            }

            if (!isOfflineCatchup) {
                setText("pit-status-text", `Victory (${stance})! Slew Horror (+${fmt(renownGain)} Renown${extraLoot}).`);
                if (!state.autoBout) addLog(`Blood-Pit Victory (${stance})! Earned ${fmt(renownGain)} Renown${extraLoot}.`);
            }
        } else if (state.champHp <= 0) {
            state.boutActive = false;
            const consolation = Math.floor(8 * getCromMultiplier());
            state.renown += consolation;
            if (!isOfflineCatchup) {
                setText("pit-status-text", `Defeat in the sands... Salvaged +${fmt(consolation)} Renown.`);
            }
        }
    }

    function startArenaBout(silent = false) {
        if (state.boutActive || state.cunning < state.boutCost) return;
        state.cunning -= state.boutCost;
        state.boutActive = true;
        state.champHp = 100;
        state.horrorHp = 100;
        if (!silent) {
            setText("pit-status-text", "Steel clashes against chitin in the blood-soaked sands!");
            playSfx("wheel");
        }
    }

    // ==========================================
    // UI RENDERING LOOP
    // ==========================================
    function updateBulkRow(prefix, currency, baseCost, growth) {
        const cost10 = calcBulkCost(baseCost, growth, 10);
        const maxCount = calcMaxAffordable(currency, baseCost, growth);
        setDisabled(`${prefix}-btn`, currency < baseCost);
        setDisabled(`${prefix}-10-btn`, currency < cost10);
        setDisabled(`${prefix}-max-btn`, maxCount < 1);
        setText(`${prefix}-max-btn`, `Max Buy (${maxCount})`);
    }

    function renderUI() {
        syncUnlockedPanels();
        setText("total-thralls", fmt(state.totalThralls));
        const rateUnit = state.stage === 1 ? "Thralls / sec" : (state.stage === 2 ? "Legions / sec" : "Conquest Force / sec");
        setText("thralls-per-sec", `${fmt(lastThrallsPerSec)} ${rateUnit}`);

        const roundedAngle = Math.round(state.wheelAngle);
        if (roundedAngle !== _lastWheelAngle) {
            _lastWheelAngle = roundedAngle;
            const wheelSvg = $("wheel-svg");
            if (wheelSvg) wheelSvg.style.transform = `rotate(${roundedAngle}deg)`;
        }

        if (state.stage === 1 || state.t4Champions > 0) {
            setText("hero-status-prefix", "Active T4 Champion: ");
            setText("t4-count-display", `${state.t4Champions} / 1`);
        } else {
            setText("hero-status-prefix", "Imperial Surge: ");
            setText("t4-count-display", state.activeAvatar ? "5.0x Avatar" : `${getCromMultiplier().toFixed(2)}x Crom`);
        }

        if (state.stage === 1) {
            if (!state.commandUnlocked) {
                setText("milestone-hint", "Goal: Forge 50 Broken Thralls to unlock Warlord Command");
            } else if (!state.greaterWheelsUnlocked) {
                setText("milestone-hint", "Goal: Reach 1,200 Discipline for Greater Wheels of Pain");
            } else {
                setText("milestone-hint", "Stage II Gate: 15K Discipline & 25K Cunning (Override Bracelets)");
            }
        } else if (state.stage === 2) {
            if (state.stoneRemaining > 35) {
                setText("milestone-hint", `Stage III Gate: Harvest Exiled Stone below 35% (${state.stoneRemaining.toFixed(1)}% left)`);
            } else {
                setText("milestone-hint", "Stage III Gate: 100K Cunning & 10K Renown (Shatter Ghost Fence)");
            }
        } else {
            if (state.hyboriaConquered < 100) {
                setText("milestone-hint", "Final Goal: Conquer 100% of Hyboria to ascend Crom's Mountain");
            } else {
                setText("milestone-hint", "Hyboria Conquered! Ascend to Crom's Mountain for a permanent Mark");
            }
        }

        const hasT4 = state.t4Champions > 0 && state.t4Timer > 0;
        setVisible("t4-timer-badge", hasT4);
        if (hasT4) {
            setText("t4-timer-text", `${state.t4Timer.toFixed(1)}s`);
            setWidthPct("t4-timer-fill", (state.t4Timer / 10) * 100);
        }

        const hasAvatar = Boolean(state.activeAvatar && state.avatarTimer > 0);
        setVisible("avatar-active-badge", hasAvatar);
        if (hasAvatar) setText("avatar-active-badge", `Avatar of ${state.activeAvatar}: ${state.avatarTimer.toFixed(0)}s (5x)`);

        if (state.cromMarks > 0) {
            setText("crom-marks-badge", `Marks of Crom: ${state.cromMarks} (+${state.cromMarks * 25}%)`);
        }

        if (state.purgeActive) {
            setText("purge-gold-cost", fmtGold(state.purgeGoldCost));
            setText("purge-disc-cost", fmt(state.purgeDiscCost));
            setDisabled("purge-defend-gold-btn", state.funds < state.purgeGoldCost);
            setDisabled("purge-defend-disc-btn", state.discipline < state.purgeDiscCost);
            setWidthPct("purge-timer-fill", (state.purgeTimer / state.purgeMaxTimer) * 100);
        }

        setText("wheel-speed-badge", `${getWheelMultiplier().toFixed(1)}x Speed`);

        if (state.stage === 1) {
            setText("funds-display", `${fmtGold(state.funds)} Gold Coins`);
            setText("unsold-thralls", fmt(state.unsoldThralls));
            setText("price-display", `${fmtGold(state.price)} ${state.price === 1 ? "Gold Coin" : "Gold Coins"}`);
            setText("demand-display", `${getDemand()}%`);

            const actualSalesPerSec = state.unsoldThralls > 0 ? Math.min(state.unsoldThralls * 10, getSalesRate()) : 0;
            const estIncomePerSec = actualSalesPerSec * state.price;
            setText("income-rate-display", `${fmtGold(estIncomePerSec)} Gold / sec`);

            setText("criers-level", String(state.criersLevel));
            setText("criers-cost", fmtGold(state.criersCost));
            setDisabled("lower-price-btn", state.price <= 1);
            setDisabled("buy-criers-btn", state.funds < state.criersCost);

            setText("gruel-cost", fmtGold(state.gruelCost));
            setDisabled("buy-gruel-btn", state.funds < state.gruelCost);

            // Single dirty-checked update for gruel-display
            const rawWheelRate = (state.lesserWheels * 1.2 + state.greaterWheels * 15) * getWheelMultiplier();
            const gruelBurnRate = state.gruel > 0 ? (rawWheelRate * 0.5) : 0;
            const gruelEl = $("gruel-display");
            if (state.gruel <= 0 && rawWheelRate > 0) {
                setText("gruel-display", "0 Gruel (STARVING!)");
                if (gruelEl) gruelEl.classList.add("blood");
            } else {
                const burnStr = gruelBurnRate > 0 ? ` (-${gruelBurnRate.toFixed(1)}/s)` : " (Idle)";
                setText("gruel-display", `${fmt(state.gruel)} Gruel${burnStr}`);
                if (gruelEl) gruelEl.classList.remove("blood");
            }

            setText("lesser-wheels-count", String(state.lesserWheels));
            setText("lesser-wheel-cost", fmtGold(state.lesserWheelCost));
            updateBulkRow("buy-lesser-wheel", state.funds, state.lesserWheelCost, 1.10);

            if (state.greaterWheelsUnlocked) {
                setText("greater-wheels-count", String(state.greaterWheels));
                setText("greater-wheel-cost", fmtGold(state.greaterWheelCost));
                updateBulkRow("buy-greater-wheel", state.funds, state.greaterWheelCost, 1.15);
            }
        } else if (state.stage === 2) {
            setText("stone-display", `${state.stoneRemaining.toFixed(2)}%`);
            setText("legions-display", fmt(state.legions));
            setText("quarry-count", String(state.quarries));
            setText("quarry-cost", fmt(state.quarryCost));
            updateBulkRow("buy-quarry", state.legions, state.quarryCost, 1.12);

            setText("caravan-count", String(state.caravans));
            setText("caravan-cost", fmt(state.caravanCost));
            updateBulkRow("buy-caravan", state.legions, state.caravanCost, 1.15);

            setText("citadel-count", String(state.citadels));
            setText("citadel-cost", fmt(state.citadelCost));
            updateBulkRow("buy-citadel", state.legions, state.citadelCost, 1.18);

            const siegePct = Number(state.doctrineSlider) || 0;
            setText("doctrine-split-display", `${100 - siegePct}% Conscription / ${siegePct}% Siege`);
            setText("stage2-gold-display", fmtGold(state.funds));
            setDisabled("fund-offerings-btn", state.funds < OFFERINGS_GOLD_COST);
        } else if (state.stage === 3) {
            setText("hyboria-pct", `${state.hyboriaConquered.toFixed(4)}%`);
            setWidthPct("hyboria-bar", state.hyboriaConquered);
            setText("galleys-display", fmt(state.galleys));
            setText("warlords-display", fmt(state.warlords));
            setText("drift-display", `${Math.floor(state.driftAlert)}%`);
            setWidthPct("drift-bar", state.driftAlert);
            setText("galley-cost", fmt(state.galleyCost));
            setDisabled("build-galley-btn", state.totalThralls < state.galleyCost);
            setText("stage3-gold-display", fmtGold(state.funds));
            setDisabled("bribe-navigators-btn", state.funds < NAVIGATOR_BRIBE_COST);
            setVisible("ascension-box", state.hyboriaConquered >= 100);
        }

        if (state.commandUnlocked) {
            const discCap = state.taskmasters * 1000;
            setText("command-cap", `${state.taskmasters + state.slavers} Officers`);
            setText("discipline-display", fmt(state.discipline));
            setText("discipline-cap", fmt(discCap));
            setText("cunning-display", fmt(state.cunning));
            setText("taskmasters-count", String(state.taskmasters));
            setText("slavers-count", String(state.slavers));

            const tmCost = getOfficerCost(state.taskmasters);
            const slCost = getOfficerCost(state.slavers);
            const costUnit = state.stage === 1 ? "Gold" : (state.stage === 2 ? "Legions" : "Force");
            const officerCurrency = getOfficerCurrency();
            setText("taskmaster-cost", `${fmt(tmCost)} ${costUnit}`);
            setText("slaver-cost", `${fmt(slCost)} ${costUnit}`);
            setDisabled("add-taskmaster-btn", officerCurrency < tmCost);
            setDisabled("add-slaver-btn", officerCurrency < slCost);

            if (state.ringUnlocked) {
                let chargedCount = 0;
                for (let i = 0; i < 10; i++) {
                    const isActive = i < state.sigilCount;
                    const isCharged = isActive && state.sigilCharges[i] >= 100;
                    if (isCharged) chargedCount++;
                    const st = sigilStones[i];
                    if (st) st.classList.toggle("charged", isCharged);
                }
                const discGain = chargedCount * 350 * getCromMultiplier();
                setText("ring-bonus-preview", `+${fmt(discGain)}`);
                setDisabled("channel-ring-btn", chargedCount === 0);
                setText("sigil-count", String(state.sigilCount));
                setText("sigil-cost", state.sigilCount >= 10 ? "MAX" : fmt(state.sigilCost));
                setDisabled("buy-sigil-btn", state.sigilCount >= 10 || state.cunning < state.sigilCost);
            }

            if (state.covenUnlocked) {
                setText("coven-tributes-display", fmt(state.covenTributes));
                setText("blood-channel-level", String(state.bloodChannelLevel));
                setText("blood-channel-cost", fmt(state.bloodChannelCost));
                setDisabled("upgrade-blood-channel-btn", state.cunning < state.bloodChannelCost);
            }

            if (state.altarsUnlocked) {
                const canSummon = state.renown >= 1500 && !state.activeAvatar;
                setDisabled("summon-set-btn", !canSummon);
                setDisabled("summon-yog-btn", !canSummon);
                setDisabled("summon-mitra-btn", !canSummon);
            }
        }

        if (state.treasuryUnlocked) {
            const totalVault = state.vaultCash + state.vaultRelics;
            setText("vault-total", `${fmtGold(totalVault)} Gold`);
            setText("vault-cash", `${fmtGold(state.vaultCash)} Gold`);
            setText("vault-relics", `${fmtGold(state.vaultRelics)} Gold`);

            const risk = state.riskMode || "med";
            const baseRate = risk === "low" ? 0.008 : (risk === "high" ? 0.055 : 0.022);
            const tierMult = 1 + (state.vaultTier - 1) * 0.35;
            const estYield = state.vaultRelics * baseRate * tierMult;
            setText("vault-yield-display", `+${fmtGold(estYield)} Gold / sec`);

            setText("vault-tier", String(state.vaultTier));
            setText("vault-upgrade-cost", fmt(state.vaultUpgradeCost));
            setDisabled("deposit-btn", state.funds < 10);
            setDisabled("withdraw-btn", totalVault < 1);
            setDisabled("upgrade-vault-btn", state.renown < state.vaultUpgradeCost);
        }

        if (state.arenaUnlocked) {
            setText("renown-display", `${fmt(state.renown)} Arena Renown`);
            setText("bout-cost", fmt(state.boutCost));
            setDisabled("run-bout-btn", state.boutActive || state.cunning < state.boutCost);
            setText("champ-hp-text", `${Math.ceil(state.champHp)}%`);
            setText("horror-hp-text", `${Math.ceil(state.horrorHp)}%`);
            setWidthPct("champ-hp-bar", state.champHp);
            setWidthPct("horror-hp-bar", state.horrorHp);
            setDisabled("toggle-auto-bout-btn", !state.autoBoutUnlocked);
            setText("toggle-auto-bout-btn", state.autoBoutUnlocked ? (state.autoBout ? "ON" : "OFF") : "LOCKED");
        }

        renderEdicts();
    }

    function renderEdicts() {
        if (!state.commandUnlocked && state.totalThralls < 25) return;
        const list = $("edicts-list");
        if (!list) return;

        const available = EDICTS.filter(e => !state.completedEdicts.includes(e.id) && e.req());
        setText("edicts-count", `${available.length} Available`);

        const sig = available.map(e => `${e.id}:${e.canAfford() ? 1 : 0}`).join("|");
        if (sig === lastEdictSignature) return;
        lastEdictSignature = sig;

        list.innerHTML = "";
        if (available.length === 0) {
            list.innerHTML = `<div style="font-size:0.84rem; color:var(--text-muted); font-style:italic; padding:6px;">No new edicts available right now. Expand your dominion to unlock more schemes.</div>`;
            return;
        }

        const frag = document.createDocumentFragment();
        available.forEach(edict => {
            const affordable = edict.canAfford();
            const card = document.createElement("div");
            card.className = "edict-item";
            card.innerHTML = `
                <div class="edict-header">
                    <span class="edict-title">${edict.title}</span>
                    <span class="edict-cost">${edict.costText}</span>
                </div>
                <div class="edict-desc">${edict.desc}</div>
                <div style="display:flex; justify-content:flex-end; margin-top:4px;">
                    <button class="action-btn mini" ${affordable ? "" : "disabled"}>Enact Edict</button>
                </div>
            `;
            const btn = card.querySelector("button");
            btn.addEventListener("click", () => {
                if (edict.canAfford() && !state.completedEdicts.includes(edict.id)) {
                    state.completedEdicts.push(edict.id);
                    edict.buy();
                    playSfx("edict");
                    lastEdictSignature = "";
                    renderUI();
                }
            });
            frag.appendChild(card);
        });
        list.appendChild(frag);
    }

    // ==========================================
    // EVENT BINDINGS
    // ==========================================
    function bindBulkGroup(prefix, getCurrency, getCost, growth, onBuy) {
        $(`${prefix}-btn`).addEventListener("click", () => {
            const cost = getCost();
            if (getCurrency() >= cost) onBuy(1, cost);
        });
        $(`${prefix}-10-btn`).addEventListener("click", () => {
            const cost = calcBulkCost(getCost(), growth, 10);
            if (getCurrency() >= cost) onBuy(10, cost);
        });
        $(`${prefix}-max-btn`).addEventListener("click", () => {
            const base = getCost();
            const count = calcMaxAffordable(getCurrency(), base, growth);
            if (count >= 1) onBuy(count, calcBulkCost(base, growth, count));
        });
    }

    function resetControlInputsToState() {
        if ($("doctrine-slider")) $("doctrine-slider").value = state.doctrineSlider;
        if ($("risk-select")) $("risk-select").value = state.riskMode || "med";
        if ($("stance-select")) $("stance-select").value = state.stanceMode || "BERSERK";
        setText("pit-status-text", "Pit awaits a blood wager...");
    }

    function bindEvents() {
        // Early Web Audio unlock on first pointer or key interaction
        window.addEventListener("pointerdown", initAudio, { once: true });
        window.addEventListener("keydown", initAudio, { once: true });

        $("dismiss-offline-btn").addEventListener("click", () => setVisible("offline-banner", false));

        $("turn-wheel-btn").addEventListener("click", () => {
            initAudio();
            playSfx("wheel");
            state.wheelAngle = (state.wheelAngle + 28) % 360;

            if (state.stage === 1) {
                const hasRations = state.gruel >= 1;
                if (hasRations) state.gruel = Math.max(0, state.gruel - 1);
                const multFactor = hasRations ? 1 : 0.5;
                const gain = Math.max(1, Math.floor(getWheelMultiplier() * multFactor));
                state.totalThralls += gain;
                state.unsoldThralls += gain;

                if (state.t4Champions === 0 && Math.random() < 0.045) {
                    state.t4Champions = 1;
                    state.t4Timer = 10;
                    addLog("LEGENDARY CAPTURE! A T4 Named Champion turns your Wheel (+25% output for 10s)!");
                }
            } else if (state.stage === 2) {
                const gain = Math.max(25, Math.floor(25 * getWheelMultiplier()));
                state.legions += gain;
                state.totalThralls += gain;
            } else if (state.stage === 3) {
                const gain = Math.max(5000, Math.floor(5000 * getWheelMultiplier()));
                state.totalThralls += gain;
                state.hyboriaConquered = Math.min(100, state.hyboriaConquered + 0.12 * getCromMultiplier());
                state.driftAlert = Math.max(0, state.driftAlert - 5);
            }

            renderUI();
        });

        $("lower-price-btn").addEventListener("click", () => {
            if (state.price > 1) {
                state.price = Math.max(1, Math.floor(state.price - 1));
                renderUI();
            }
        });

        $("raise-price-btn").addEventListener("click", () => {
            state.price = Math.floor(state.price + 1);
            renderUI();
        });

        $("buy-criers-btn").addEventListener("click", () => {
            if (state.funds >= state.criersCost) {
                state.funds -= state.criersCost;
                state.criersLevel += 1;
                state.criersCost = Math.floor(state.criersCost * 1.65);
                playSfx("coin");
                addLog(`Hired Tavern Criers (Level ${state.criersLevel}) in Sepermeru!`);
                renderUI();
            }
        });

        $("buy-gruel-btn").addEventListener("click", () => {
            if (state.funds >= state.gruelCost) {
                state.funds -= state.gruelCost;
                state.gruel += 1000;
                state.gruelCost = Math.min(MAX_GRUEL_COST, Math.floor(state.gruelCost * 1.05));
                playSfx("coin");
                renderUI();
            }
        });

        bindBulkGroup("buy-lesser-wheel", () => state.funds, () => state.lesserWheelCost, 1.10, (n, cost) => {
            state.funds -= cost;
            state.lesserWheels += n;
            state.lesserWheelCost = Math.ceil(state.lesserWheelCost * Math.pow(1.10, n));
            playSfx("coin");
            renderUI();
        });

        bindBulkGroup("buy-greater-wheel", () => state.funds, () => state.greaterWheelCost, 1.15, (n, cost) => {
            state.funds -= cost;
            state.greaterWheels += n;
            state.greaterWheelCost = Math.ceil(state.greaterWheelCost * Math.pow(1.15, n));
            playSfx("coin");
            renderUI();
        });

        bindBulkGroup("buy-quarry", () => state.legions, () => state.quarryCost, 1.12, (n, cost) => {
            state.legions -= cost;
            state.quarries += n;
            state.quarryCost = Math.ceil(state.quarryCost * Math.pow(1.12, n));
            playSfx("wheel");
            renderUI();
        });

        bindBulkGroup("buy-caravan", () => state.legions, () => state.caravanCost, 1.15, (n, cost) => {
            state.legions -= cost;
            state.caravans += n;
            state.caravanCost = Math.ceil(state.caravanCost * Math.pow(1.15, n));
            playSfx("wheel");
            renderUI();
        });

        bindBulkGroup("buy-citadel", () => state.legions, () => state.citadelCost, 1.18, (n, cost) => {
            state.legions -= cost;
            state.citadels += n;
            state.citadelCost = Math.ceil(state.citadelCost * Math.pow(1.18, n));
            playSfx("edict");
            renderUI();
        });

        $("doctrine-slider").addEventListener("input", (e) => {
            state.doctrineSlider = Number(e.target.value);
            renderUI();
        });

        // Stage II Gold sink: convert Gold into Cunning & Renown
        $("fund-offerings-btn").addEventListener("click", () => {
            if (state.funds >= OFFERINGS_GOLD_COST) {
                state.funds -= OFFERINGS_GOLD_COST;
                const cunningGain = Math.floor(2500 * getCromMultiplier());
                const renownGain = Math.floor(75 * getCromMultiplier());
                state.cunning += cunningGain;
                state.renown += renownGain;
                playSfx("coin");
                addLog(`Funded Blood-Coven Offerings (+${fmt(cunningGain)} Cunning, +${fmt(renownGain)} Renown)!`);
                renderUI();
            }
        });

        // Stage III Gold sink: bribe navigators to cut Vanguard Drift & gain Renown
        $("bribe-navigators-btn").addEventListener("click", () => {
            if (state.funds >= NAVIGATOR_BRIBE_COST) {
                state.funds -= NAVIGATOR_BRIBE_COST;
                const renownGain = Math.floor(250 * getCromMultiplier());
                state.driftAlert = Math.max(0, state.driftAlert - 20);
                state.renown += renownGain;
                playSfx("coin");
                addLog(`Bribed Stygian Navigators (-20% Vanguard Drift, +${fmt(renownGain)} Renown)!`);
                renderUI();
            }
        });

        $("build-galley-btn").addEventListener("click", () => {
            if (state.totalThralls >= state.galleyCost) {
                state.totalThralls -= state.galleyCost;
                state.galleys += 1;
                state.galleyCost = Math.ceil(state.galleyCost * 1.22);
                playSfx("edict");
                renderUI();
            }
        });

        $("add-taskmaster-btn").addEventListener("click", () => {
            const cost = getOfficerCost(state.taskmasters);
            if (getOfficerCurrency() < cost) return;
            spendOfficerCurrency(cost);
            state.taskmasters += 1;
            if (state.stage === 3) state.warlords += 1;
            playSfx("coin");
            renderUI();
        });

        $("add-slaver-btn").addEventListener("click", () => {
            const cost = getOfficerCost(state.slavers);
            if (getOfficerCurrency() < cost) return;
            spendOfficerCurrency(cost);
            state.slavers += 1;
            if (state.stage === 3) state.warlords += 1;
            playSfx("coin");
            renderUI();
        });

        $("channel-ring-btn").addEventListener("click", () => {
            let chargedCount = 0;
            for (let i = 0; i < state.sigilCount; i++) {
                if (state.sigilCharges[i] >= 100) {
                    chargedCount++;
                    state.sigilCharges[i] = 0;
                }
            }
            if (chargedCount > 0) {
                const gain = chargedCount * 350 * getCromMultiplier();
                const discCap = state.taskmasters * 1000;
                state.discipline = Math.min(discCap, state.discipline + gain);
                playSfx("edict");
                addLog(`Channeled ${chargedCount} Serpent Ring sigils for +${fmt(gain)} Discipline!`);
                renderUI();
            }
        });

        $("buy-sigil-btn").addEventListener("click", () => {
            if (state.sigilCount < 10 && state.cunning >= state.sigilCost) {
                state.cunning -= state.sigilCost;
                state.sigilCount += 1;
                state.sigilCost = Math.floor(state.sigilCost * 1.85);
                playSfx("edict");
                renderUI();
            }
        });

        $("upgrade-blood-channel-btn").addEventListener("click", () => {
            if (state.cunning >= state.bloodChannelCost) {
                state.cunning -= state.bloodChannelCost;
                state.bloodChannelLevel += 1;
                state.bloodChannelCost = Math.floor(state.bloodChannelCost * 1.75);
                playSfx("edict");
                renderUI();
            }
        });

        const summonAvatar = (name) => {
            if (state.renown >= 1500 && !state.activeAvatar) {
                state.renown -= 1500;
                state.activeAvatar = name;
                state.avatarTimer = 30;
                playSfx("edict");
                addLog(`THE EARTH TREMBLES! The True Name Avatar of ${name} manifests (5x output for 30s)!`);
                renderUI();
            }
        };
        $("summon-set-btn").addEventListener("click", () => summonAvatar("SET"));
        $("summon-yog-btn").addEventListener("click", () => summonAvatar("YOG"));
        $("summon-mitra-btn").addEventListener("click", () => summonAvatar("MITRA"));

        $("deposit-btn").addEventListener("click", () => {
            const wholeGold = Math.floor(state.funds);
            if (wholeGold >= 10) {
                state.vaultCash += wholeGold;
                state.funds -= wholeGold;
                playSfx("coin");
                renderUI();
            }
        });

        $("withdraw-btn").addEventListener("click", () => {
            const total = Math.floor(state.vaultCash + state.vaultRelics);
            if (total >= 1) {
                state.funds += total;
                state.vaultCash = 0;
                state.vaultRelics = 0;
                playSfx("coin");
                addLog(`Withdrew ${fmtGold(total)} Gold Coins from the Relic Hunter Treasury.`);
                renderUI();
            }
        });

        $("upgrade-vault-btn").addEventListener("click", () => {
            if (state.renown >= state.vaultUpgradeCost) {
                state.renown -= state.vaultUpgradeCost;
                state.vaultTier += 1;
                state.vaultUpgradeCost = Math.floor(state.vaultUpgradeCost * 2.1);
                playSfx("edict");
                renderUI();
            }
        });

        $("risk-select").addEventListener("change", (e) => {
            state.riskMode = e.target.value;
            renderUI();
        });

        $("stance-select").addEventListener("change", (e) => {
            state.stanceMode = e.target.value;
        });

        $("run-bout-btn").addEventListener("click", () => {
            startArenaBout(false);
            renderUI();
        });

        $("toggle-auto-bout-btn").addEventListener("click", () => {
            if (!state.autoBoutUnlocked) return;
            state.autoBout = !state.autoBout;
            renderUI();
        });

        $("purge-defend-gold-btn").addEventListener("click", () => {
            if (state.purgeActive && state.funds >= state.purgeGoldCost) {
                state.funds -= state.purgeGoldCost;
                state.purgeActive = false;
                setVisible("purge-banner", false);
                state.renown += 25;
                playSfx("coin");
                addLog("Hired Sepermeru mercenaries shattered the Purge vanguard (+25 Renown)!");
                renderUI();
            }
        });

        $("purge-defend-disc-btn").addEventListener("click", () => {
            if (state.purgeActive && state.discipline >= state.purgeDiscCost) {
                state.discipline -= state.purgeDiscCost;
                state.purgeActive = false;
                setVisible("purge-banner", false);
                state.t4Champions = 1;
                state.t4Timer = 10;
                playSfx("edict");
                addLog("Your Taskmasters crushed the Purge and captured their T4 War-Chief (+25% output for 10s)!");
                renderUI();
            }
        });

        $("open-ascension-btn").addEventListener("click", () => setVisible("ascension-modal", true));
        $("close-ascension-modal-btn").addEventListener("click", () => setVisible("ascension-modal", false));
        $("ascension-modal").addEventListener("click", (e) => {
            if (e.target === $("ascension-modal")) setVisible("ascension-modal", false);
        });

        $("confirm-ascension-btn").addEventListener("click", () => {
            const nextMarks = state.cromMarks + 1;
            state = JSON.parse(JSON.stringify(DEFAULT_STATE));
            simulationAccumulator = 0;
            state.cromMarks = nextMarks;
            state.lastTick = Date.now();
            lastEdictSignature = "";
            setVisible("ascension-modal", false);
            setVisible("purge-banner", false);
            setVisible("offline-banner", false);
            resetControlInputsToState();
            syncStageUI();
            saveGame();
            playSfx("edict");
            addLog(`CROM LAUGHS FROM HIS MOUNTAIN! Reborn with ${nextMarks} Mark(s) of Crom (+${nextMarks * 25}% permanent power)!`);
            renderUI();
        });

        $("mute-btn").addEventListener("click", () => {
            soundEnabled = !soundEnabled;
            try { localStorage.setItem(SOUND_PREF_KEY, String(soundEnabled)); } catch (e) {}
            setText("mute-btn", soundEnabled ? "🔊 Sound: ON" : "🔇 Sound: OFF");
        });

        let saveBtnFeedbackTimer = null;
        $("save-btn").addEventListener("click", () => {
            saveGame();
            setText("save-btn", "Saved ✓");
            clearTimeout(saveBtnFeedbackTimer);
            saveBtnFeedbackTimer = setTimeout(() => {
                setText("save-btn", "Save Progress");
            }, 1500);
            addLog("Imperial chronicle etched into permanent memory.");
        });

        $("export-import-btn").addEventListener("click", () => {
            saveGame();
            const jsonStr = JSON.stringify(state);
            const encoded = btoa(encodeURIComponent(jsonStr).replace(/%([0-9A-F]{2})/g, (_, p1) => String.fromCharCode(parseInt(p1, 16))));
            $("save-code-area").value = encoded;
            setVisible("save-modal", true);
        });

        $("copy-save-code-btn").addEventListener("click", () => {
            const area = $("save-code-area");
            area.select();
            const fallbackCopy = () => {
                try { document.execCommand("copy"); } catch (e) {}
                addLog("Save scroll cipher copied to clipboard!");
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(area.value).then(() => {
                    addLog("Save scroll cipher copied to clipboard!");
                }).catch(fallbackCopy);
            } else {
                fallbackCopy();
            }
        });

        $("import-save-code-btn").addEventListener("click", () => {
            try {
                const raw = $("save-code-area").value.trim();
                const binary = atob(raw);
                const pctEncoded = Array.from(binary, ch => "%" + ch.charCodeAt(0).toString(16).padStart(2, "0")).join("");
                const decoded = decodeURIComponent(pctEncoded);
                const parsed = JSON.parse(decoded);
                const validated = normalizeSaveData(parsed);
                const previousSave = localStorage.getItem(SAVE_KEY);
                const previousState = state;
                const previousAccumulator = simulationAccumulator;
                try {
                    localStorage.setItem(SAVE_KEY, JSON.stringify(validated));
                    state = validated;
                    simulationAccumulator = 0;
                    if (!loadGame()) throw new Error("The imported save could not be loaded.");
                } catch (loadError) {
                    state = previousState;
                    simulationAccumulator = previousAccumulator;
                    if (previousSave === null) localStorage.removeItem(SAVE_KEY);
                    else localStorage.setItem(SAVE_KEY, previousSave);
                    throw loadError;
                }
                syncStageUI();
                renderUI();
                setVisible("save-modal", false);
                addLog("Empire restored from ancient Save Scroll!");
            } catch (e) {
                console.warn("Save Scroll import rejected; the previous save was retained.", e);
                addLog("ERROR: That runic save cipher is invalid or incompatible. Your previous save was kept.");
            }
        });

        $("close-save-modal-btn").addEventListener("click", () => setVisible("save-modal", false));
        $("save-modal").addEventListener("click", (e) => {
            if (e.target === $("save-modal")) setVisible("save-modal", false);
        });

        let resetConfirmArmed = false;
        let resetArmTimer = null;
        $("reset-btn").addEventListener("click", () => {
            if (!resetConfirmArmed) {
                resetConfirmArmed = true;
                setText("reset-btn", "Click Again to Wipe Save!");
                clearTimeout(resetArmTimer);
                resetArmTimer = setTimeout(() => {
                    resetConfirmArmed = false;
                    setText("reset-btn", "New Exile (Reset)");
                }, 4000);
                return;
            }
            clearTimeout(resetArmTimer);
            localStorage.removeItem(SAVE_KEY);
            state = JSON.parse(JSON.stringify(DEFAULT_STATE));
            simulationAccumulator = 0;
            state.lastTick = Date.now();
            resetConfirmArmed = false;
            lastEdictSignature = "";
            setText("reset-btn", "New Exile (Reset)");
            setVisible("purge-banner", false);
            setVisible("offline-banner", false);
            resetControlInputsToState();
            syncStageUI();
            addLog("The slate is wiped clean. You awaken once more upon the Cross of the Broken River.");
            renderUI();
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") {
                if (isAnyModalOpen()) {
                    setVisible("save-modal", false);
                    setVisible("ascension-modal", false);
                }
                return;
            }

            // Prevent background shortcuts while a modal is open
            if (isAnyModalOpen()) return;

            const tag = document.activeElement ? document.activeElement.tagName : "";
            if (tag === "TEXTAREA" || tag === "INPUT" || tag === "SELECT") return;
            if (e.code === "Space" && document.activeElement !== $("turn-wheel-btn")) {
                e.preventDefault();
                $("turn-wheel-btn").click();
            } else if (e.key && e.key.toLowerCase() === "c" && state.ringUnlocked && !$("channel-ring-btn").disabled) {
                $("channel-ring-btn").click();
            }
        });
    }

    // ==========================================
    // SAVE / LOAD & OFFLINE CATCH-UP
    // ==========================================
    function normalizeSaveData(saved) {
        if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
            throw new Error("Save data must be an object.");
        }
        if (!Number.isFinite(Number(saved.totalThralls)) || Number(saved.totalThralls) < 0) {
            throw new Error("Save data is missing a valid progression value.");
        }

        const normalized = Object.assign({}, DEFAULT_STATE);
        for (const key of Object.keys(DEFAULT_STATE)) {
            if (!Object.prototype.hasOwnProperty.call(saved, key)) continue;
            const fallback = DEFAULT_STATE[key];
            const value = saved[key];
            if (typeof fallback === "number") {
                const numeric = Number(value);
                normalized[key] = Number.isFinite(numeric) && numeric >= 0 ? numeric : fallback;
            } else if (typeof fallback === "boolean") {
                normalized[key] = typeof value === "boolean" ? value : fallback;
            } else if (typeof fallback === "string") {
                normalized[key] = typeof value === "string" ? value : fallback;
            } else if (fallback === null) {
                normalized[key] = value === null || typeof value === "string" ? value : null;
            } else if (Array.isArray(fallback)) {
                normalized[key] = Array.isArray(value) ? value.slice() : fallback.slice();
            }
        }

        if (![1, 2, 3].includes(normalized.stage)) normalized.stage = 1;
        normalized.price = Math.max(1, Math.floor(normalized.price));
        normalized.gruelCost = Math.min(MAX_GRUEL_COST, Math.max(50, Math.floor(normalized.gruelCost)));
        normalized.vaultRelics = Math.min(MAX_VAULT_RELICS, normalized.vaultRelics);
        normalized.sigilCount = Math.min(10, Math.max(1, Math.floor(normalized.sigilCount)));
        normalized.stoneRemaining = Math.min(100, Math.max(0, normalized.stoneRemaining));
        normalized.hyboriaConquered = Math.min(100, Math.max(0, normalized.hyboriaConquered));
        normalized.doctrineSlider = Math.min(100, Math.max(0, normalized.doctrineSlider));
        normalized.champHp = Math.min(100, Math.max(0, normalized.champHp));
        normalized.horrorHp = Math.min(100, Math.max(0, normalized.horrorHp));
        normalized.riskMode = ["low", "med", "high"].includes(normalized.riskMode) ? normalized.riskMode : "med";
        normalized.stanceMode = ["BERSERK", "PHALANX", "AMBUSH", "BLOODLUST"].includes(normalized.stanceMode) ? normalized.stanceMode : "BERSERK";
        normalized.sigilCharges = Array.from({ length: 10 }, (_, i) => {
            const charge = Number(normalized.sigilCharges[i]);
            return Number.isFinite(charge) ? Math.min(100, Math.max(0, charge)) : 0;
        });
        normalized.completedEdicts = normalized.completedEdicts.filter(item => typeof item === "string");
        normalized.lastTick = Number.isFinite(Number(normalized.lastTick)) && Number(normalized.lastTick) > 0
            ? Number(normalized.lastTick) : Date.now();
        return normalized;
    }

    function saveGame() {
        try {
            state.lastTick = Date.now();
            localStorage.setItem(SAVE_KEY, JSON.stringify(state));
        } catch (e) {
            console.warn("The Exiled Conqueror could not write its save.", e);
        }
    }

    function loadGame() {
        try {
            const raw = localStorage.getItem(SAVE_KEY);
            if (!raw) return false;
            const saved = JSON.parse(raw);
            state = normalizeSaveData(saved);

            state.purgeActive = false;
            setVisible("purge-banner", false);
            lastEdictSignature = "";

            if ($("doctrine-slider")) $("doctrine-slider").value = state.doctrineSlider;
            if ($("risk-select")) $("risk-select").value = state.riskMode || "med";
            if ($("stance-select")) $("stance-select").value = state.stanceMode || "BERSERK";

            if (state.ringUnlocked) initRingSigils();
            syncStageUI();

            const now = Date.now();
            const elapsedSec = Math.max(0, (now - (state.lastTick || now)) / 1000);
            if (elapsedSec > 5) {
                runOfflineCatchup(elapsedSec);
            }
            state.lastTick = now;
            return true;
        } catch (e) {
            console.warn("The Exiled Conqueror could not load its save; starting with the current in-memory state.", e);
            return false;
        }
    }

    // ==========================================
    // MAIN GAME LOOP
    // ==========================================
    let simulationAccumulator = 0;
    const SIMULATION_STEP = 0.1;
    const MAX_STEPS_PER_TICK = 50;

    function gameTick() {
        const now = Date.now();
        const elapsed = Math.max(0, (now - state.lastTick) / 1000);
        state.lastTick = now;

        // Route long background-tab sleeps through safe offline catch-up so Purges never instant-breach
        if (elapsed > 5) {
            simulationAccumulator = 0;
            runOfflineCatchup(elapsed);
            renderUI();
            return;
        }

        simulationAccumulator += elapsed;

        let steps = 0;
        while (simulationAccumulator >= SIMULATION_STEP && steps < MAX_STEPS_PER_TICK) {
            simulateStep(SIMULATION_STEP, false);
            simulationAccumulator -= SIMULATION_STEP;
            steps++;
        }

        renderUI();
    }

    window.addEventListener("DOMContentLoaded", () => {
        setText("mute-btn", soundEnabled ? "🔊 Sound: ON" : "🔇 Sound: OFF");
        initRingSigils();
        bindEvents();
        loadGame();
        lastEdictSignature = "";
        renderUI();

        setInterval(gameTick, 100);
        setInterval(saveGame, 10000);

        window.addEventListener("beforeunload", saveGame);
        document.addEventListener("visibilitychange", () => {
            if (document.hidden) saveGame();
        });
    });
})();