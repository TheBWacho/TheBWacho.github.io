window.WOV_DATA = {
  "meta": {
    "title": "Wings of Valhalla",
    "version": "1.2.3 (Enhanced) / v1.2.2 & v1.2.0 Systems",
    "author": "WingedV Studios (since 2023; original baseline by Sarpendon)",
    "workshopId": "3719965485",
    "workshopUrl": "https://steamcommunity.com/sharedfiles/filedetails/?id=3719965485",
    "equipmentModId": "3721036709",
    "roadmapUrl": "https://wings-of-valhalla.com",
    "discordUrl": "https://discord.gg/kBHWcJCvBg",
    "hubShortcut": "Shift + P"
  },
  "overview": {
    "about": "Wings of Valhalla (WoV, formerly VAM) is a multi-system overhaul mod for Conan Exiles featuring deeper progression up to Level 600, 23 gameplay-driven professions, 15 weapon arsenals, RNG crafting, Valkyrian thrall factions, breedable Rocknoses & Dragons, an auto-sorting Dump Chest system, and Kaupangr Market.",
    "liveFeatures": [
      {
        "cat": "Progression",
        "items": [
          "Custom Level Curve up to Level 600 (server-configurable Max Player Level 60–600).",
          "23 Professions across 4 categories (Gathering, Combat, Armour, Crafting) with 10 feat tiers each.",
          "Level Rewards ladder (12 rungs) that rescales automatically to the server's cap.",
          "Bounty System: 26 boss/named-enemy bounties (13 Vanilla + 13 WoV) with Rank 1–60 & 21-item Token Shop.",
          "Thrall Leveling up to Level 100 with extra Perks every 10 levels & Training Regimen Scrolls."
        ]
      },
      {
        "cat": "Hub & UI",
        "items": [
          "Open the WoV Hub anytime with Shift + P.",
          "Welcome Screen showing server name, current Max Player Level, and quick info.",
          "Unified Hub Tabs: Profession, Rewards, Bounty, Currency, and Settings."
        ]
      },
      {
        "cat": "Weapons & Combat",
        "items": [
          "15 Weapon Arsenals (14 items each): Ancient Copper, Bronze, Iron, Steel, Silver, Nordic, Bone, Chitin Scale, Lysanthir, Unholy Ice, Pure Jade, Lava Stone, Urghat, Holy Serpent, Vanir Steel.",
          "24 unique admin-spawnable weapons + Elder Weapons with random Tier 1–5 stats.",
          "Dual wielding for all vanilla swords; RNG Crafting with random affixes & quality tiers."
        ]
      },
      {
        "cat": "Armor, Creatures & Storage",
        "items": [
          "Valkyrian Armor in 7 variants (Silver, Gold, Fallen, Desert, Jungle, Mountain, Lava) plus Lava Legion, Mythical Crystal, Infused Crystal, Kaali, Shadow Twin & Rainbow sets.",
          "24 breedable Rocknoses (Crystal, Essence, Coal/Ice, Sarp & Iris) and 14 breedable Dragons (Normal & Water).",
          "Dump Chest (100m default range) auto-routing into 20 specialized Sort Chests under the Wings of Valhalla Decoration tab."
        ]
      },
      {
        "cat": "Tools, World & Admin",
        "items": [
          "7 Mythical Crystal Tool Sets + Elder Tools + 15 new resources in the Mythical Mine.",
          "Kaupangr Market (moved to its own WoV_Market region in v1.2.2), Portal Room, Resource Mines, Admin Temple.",
          "6 Torch Bracelets, Volcano Forge, Frost Smithy, Market Stall, Server Rule Stone, Thespian Book Costume."
        ]
      }
    ],
    "changelogHighlights": [
      {
        "ver": "v1.2.2 (3 Oct 2026)",
        "notes": [
          "Kaupangr Market & Mine moved off Exiled Lands into their own region (WoV_Market) with Market Square respawn.",
          "Mythical Mining Permits (5 / 10 / 15 min) restored with buff bar icon and auto-return.",
          "Dump Chest default range increased 50m -> 100m (admin 10–200m), only sorts into storage (never benches/pens), never deletes unmatched items.",
          "Food Storage strictly accepts food, fish, drinks, ice & spoiled food (potions/liquids go to their own chests).",
          "New admin console command: DataCmd wovprofession addxp|setlevel <profession> <amount> [player].",
          "Server startup optimization: animal food check runs once at startup instead of per animal spawn."
        ]
      },
      {
        "ver": "v1.2.0 (14 Sep 2026)",
        "notes": [
          "Complete Professions rework on a new component — all professions reset to Level 1 automatically (existing feats kept).",
          "Tool AND target must now agree (closes old cleaver-on-rock Butcher exploit).",
          "Attributes no longer boost profession XP speed; everyone levels at the same rate.",
          "Server Max Level (60–600) moved to Admin Panel -> Server tab; professions & rewards rescale automatically."
        ]
      },
      {
        "ver": "v1.1.0",
        "notes": [
          "Runes changed from compounding multiplication to flat additive bonuses (5-slot cap, lane gating).",
          "Enchant Kits limited to 1 kit per item (use Gem Prying Kit to remove).",
          "Bounty Board Rank properly capped at 60; server-side tab enforcement.",
          "Crafting Bench Settings rebuilt (all benches start at Burn 1.0, Result 1.0, Craft Time 0.25, Material 1.0)."
        ]
      }
    ]
  },
  "players": {
    "factions": [
      {
        "name": "Skjaldmær (Shield-Maidens)",
        "role": "Defensive tanks — hold the line",
        "camp": "Mountain Camp"
      },
      {
        "name": "Seiðkonur (Spell-Weavers)",
        "role": "Magic-wielders",
        "camp": "Fallen Camp (Frost Temple portal)"
      },
      {
        "name": "Líknarmær (Soul-Tenders)",
        "role": "Healers & sustainers (absorbed Plague)",
        "camp": "Jungle Camp & Plague Portal"
      },
      {
        "name": "Eldmær (Emberkin)",
        "role": "Aggressive all-offense burners (absorbed Blood)",
        "camp": "Volcano Camp & Blood Portal"
      },
      {
        "name": "Runmær (Runecasters)",
        "role": "Crafters & runesmiths",
        "camp": "Desert Camp"
      },
      {
        "name": "Gullmær (Gilded)",
        "role": "The radiant high order",
        "camp": "Classic Camp near Asagarth"
      }
    ],
    "ranks": [
      {
        "rank": "Fledglings (Yngri)",
        "desc": "Young and untested; easiest to fell."
      },
      {
        "rank": "Faction Rank-and-File (Normal)",
        "desc": "Standard camp defenders bearing the faction title."
      },
      {
        "rank": "The Chosen (Kappi / Primarch)",
        "desc": "Proven champions (~15% stronger than normal followers)."
      },
      {
        "rank": "Named Valkyries (Dis)",
        "desc": "Unique leaders with custom war-gear, amulets, and finest loot."
      }
    ],
    "claimingSteps": [
      "Break her — beat her down with a truncheon (Runeforged Truncheon + Concussion Runes recommended) until she falls.",
      "Bind and haul — attach bindings and drag her to any Wheel of Pain (Rune Prison holds up to 12 at once, no longer required just for Valkyries).",
      "Turn her — place crafters on benches for mastery bonuses or deploy fighters/archers as guards."
    ],
    "faq": [
      {
        "q": "What's the max level on this server?",
        "a": "Shown on the General (welcome) screen in the WoV Hub (Shift + P) as Max Player Level (server configurable 60–600, default 600)."
      },
      {
        "q": "The admin lowered the cap — did I lose my level or XP?",
        "a": "No. Your level and XP stay intact. Over-cap characters simply freeze (stop gaining levels) until the cap is raised back above them."
      },
      {
        "q": "I was above the cap and I ascended — what happens?",
        "a": "Ascension resets you to Level 1 as usual, and you climb back up under the current server cap."
      },
      {
        "q": "Do I need to redo professions or rewards when the cap changes?",
        "a": "No. Profession feat tiers and the 12-rung Level Rewards ladder rescale automatically."
      },
      {
        "q": "How do attributes work now?",
        "a": "Your character attributes run on Conan Exiles' native system — no custom overlay. Attributes no longer alter profession XP gain."
      }
    ]
  },
  "professions": {
    "categories": [
      {
        "name": "Gathering (5)",
        "list": [
          "Forester",
          "Miner",
          "Planter",
          "Skinner",
          "Butcher"
        ]
      },
      {
        "name": "Combat (9)",
        "list": [
          "Sword Master",
          "Spear Master",
          "Bow Master",
          "Mace Master",
          "Hammer Master",
          "Dagger Master",
          "Throwing Master",
          "Axe Master",
          "Shield Master"
        ]
      },
      {
        "name": "Armour (3)",
        "list": [
          "Light Armor Expert",
          "Medium Armor Expert",
          "Heavy Armor Expert"
        ]
      },
      {
        "name": "Crafting (6)",
        "list": [
          "Weaponsmith",
          "Armorsmith",
          "Alchemist",
          "Headhunter",
          "Toolsmith",
          "Animal Breeder"
        ]
      }
    ],
    "mechanics": [
      "Tool AND target must agree: pickaxe on rock -> Miner; hatchet on tree -> Forester; cleaver on corpse -> Butcher; skinning knife on corpse -> Skinner.",
      "Multitool on a tree grants BOTH Forester and Miner XP on the same hit.",
      "Combat XP is a flat amount per hit (50 x Global Rate x Profession Rate). Arrows earn the same as sword swings; multi-shot bows grant XP per hit landed.",
      "Thrown weapons (e.g. thrown axe) level Throwing Master.",
      "Two-handers share the one-hander's profession (2H Spear -> Spear Master, 2H Sword -> Sword Master), EXCEPT 2H Maces level Hammer Master.",
      "Crossbows have NO profession attached and level nothing.",
      "Armour professions level from damage taken while wearing that weight: (Damage / 10, min 1) x Global Rate x Profession Rate (default rate 10.0).",
      "Shield Master levels from blocking hits with a raised shield (default rate 10.0).",
      "Crafting levels the matching smith (Blacksmith -> Weaponsmith, Armorer's Bench -> Armorsmith, Pick -> Toolsmith, Elixir -> Alchemist, Animal Pen -> Animal Breeder, Human kills -> Headhunter).",
      "All 10 feat tiers are taught automatically on login and profession level-up when BOTH Profession Level >= k * MaxProf / 10 AND Character Level >= k * ServerMax / 10."
    ],
    "pacingTable": [
      {
        "prof": "Miner",
        "grantsMin": "20 - 75",
        "hours": "~4 h (2-7h)",
        "notes": "Crystal clusters (~75 grants/min) vs lone rocks (~20/min)."
      },
      {
        "prof": "Forester",
        "grantsMin": "~20",
        "hours": "~7 h",
        "notes": "1 grant per swing; multitool levels Forester + Miner together."
      },
      {
        "prof": "Planter",
        "grantsMin": "15 - 20",
        "hours": "~7-9 h",
        "notes": "One-hit bushes; pace is walking between them."
      },
      {
        "prof": "Skinner",
        "grantsMin": "~10",
        "hours": "~14 h",
        "notes": "Kill first, then 5-10 hits per corpse. Half the time is fighting."
      },
      {
        "prof": "Butcher",
        "grantsMin": "~10",
        "hours": "~14 h",
        "notes": "Same corpse, same fight (share corpse with Skinner to save ~10h)."
      }
    ],
    "xpMilestones": [
      {
        "lvl": 10,
        "xp": 11250,
        "defGrants": 225,
        "recGrants": 75,
        "cluster": "~1 min",
        "lone": "~4 min"
      },
      {
        "lvl": 20,
        "xp": 47500,
        "defGrants": 950,
        "recGrants": 317,
        "cluster": "~4 min",
        "lone": "~16 min"
      },
      {
        "lvl": 30,
        "xp": 108750,
        "defGrants": 2175,
        "recGrants": 725,
        "cluster": "~10 min",
        "lone": "~36 min"
      },
      {
        "lvl": 50,
        "xp": 306250,
        "defGrants": 6125,
        "recGrants": 2042,
        "cluster": "~27 min",
        "lone": "~1h 40m"
      },
      {
        "lvl": 70,
        "xp": 603750,
        "defGrants": 12075,
        "recGrants": 4025,
        "cluster": "~54 min",
        "lone": "~3h 20m"
      },
      {
        "lvl": 100,
        "xp": 1237500,
        "defGrants": 24750,
        "recGrants": 8250,
        "cluster": "~1h 50m",
        "lone": "~7 h"
      }
    ]
  },
  "thralls": {
    "camps": [
      {
        "name": "Desert Camp (Runmær)",
        "type": "Overworld",
        "notes": "Runecasters, Iris, Barbosu"
      },
      {
        "name": "Jungle Camp (Líknarmær)",
        "type": "Overworld",
        "notes": "Soul-Tenders, Equivocus the Scribe, Beastmaster"
      },
      {
        "name": "Volcano Camp (Eldmær)",
        "type": "Overworld",
        "notes": "Emberkin"
      },
      {
        "name": "Mountain Camp (Skjaldmær)",
        "type": "Overworld",
        "notes": "Shield-Maidens, Sarpendon, Kaali the Translucent"
      },
      {
        "name": "Classic Camp near Asagarth (Gullmær)",
        "type": "Overworld",
        "notes": "Gilded, Guardians, Switchn the Scribe"
      },
      {
        "name": "Fallen Camp (Seiðkonur)",
        "type": "Frost Temple Portal",
        "notes": "Spell-Weavers, Mistress Deia, Elena"
      },
      {
        "name": "Plague Camp (Líknarmær)",
        "type": "Frost Temple Portal",
        "notes": "Plague Valkyries, Carmen the Plague Mistress (Grim Reaper Scythe)"
      },
      {
        "name": "Blood Camp (Eldmær)",
        "type": "Frost Temple Portal",
        "notes": "Blood Valkyries, Sema, Gabriella, Shadow Twins Maria & Andreea"
      }
    ],
    "uniqueWorkers": [
      {
        "name": "Sarpendon",
        "row": "Skjaldmaer_Dis_Sarpendon",
        "bench": "Elder Weaponsmith's Bench",
        "bonus": "Unlocks crystal transmute recipes; drops Sarpendon's Amulet & Sarp Rocknose Egg"
      },
      {
        "name": "Kaali the Translucent",
        "row": "Skjaldmaer_Dis_Kaali",
        "bench": "Crystal Fusion Altar",
        "bonus": "Upgrades crystal recipes for faster craft & reduced cost"
      },
      {
        "name": "Shadow Twin Maria",
        "row": "Eldmaer_Dis_Maria",
        "bench": "Elder Weaponsmith's Bench",
        "bonus": "Unlocks Elder Gear Recipes & Magic Wings"
      },
      {
        "name": "Shadow Twin Andreea",
        "row": "Eldmaer_Dis_Andreea",
        "bench": "Elder Weaponsmith's Bench",
        "bonus": "Unlocks Elder Tools"
      },
      {
        "name": "Elena",
        "row": "VAM_Miner_Elena",
        "bench": "Mythical Mining Station",
        "bonus": "Significantly reduces craft cost"
      },
      {
        "name": "Iris",
        "row": "VAM_Rune_Master_Iris",
        "bench": "Rune Forge",
        "bonus": "Unlocks Greater Runes, Bow Kits III, and Purify Bag; drops Iris Rocknose Egg"
      },
      {
        "name": "Switchn the Scribe",
        "row": "Gullmaer_Queen",
        "bench": "Mythical Scribe Table",
        "bonus": "Allows crafting a blueprint of your choice"
      },
      {
        "name": "Equivocus the Scribe",
        "row": "Liknarmaer_Dis_Equivocus",
        "bench": "Mythical Scribe Table",
        "bonus": "Allows crafting a blueprint of your choice; drops Sarpendon's Amulet"
      },
      {
        "name": "Beastmaster",
        "row": "Liknarmaer_Beastmaster",
        "bench": "Animal Breeding Cage & Dragon Lair",
        "bonus": "5x faster breeding & production time"
      }
    ],
    "trainingScrolls": [
      "Normal Training Regimen Scroll grants +1 thrall level; Mighty grants +2 levels.",
      "WARNING: Do NOT use a Training Scroll to cross a perk level (10, 20, 30, ..., 100) or the perk will break! Stop at 9, 19, 29, etc., and kill mobs for the perk level.",
      "Perks can be rerolled with a vanilla Elixir of Rebirth. Tears of Gullah potion gives thralls +15% damage."
    ],
    "crosswalk": [
      {
        "faction": "RÚNMÆR (was Desert)",
        "oldRow": "Desert_Alchemist",
        "display": "Kira",
        "newRow": "Runmaer_Alchemist",
        "tag": ""
      },
      {
        "faction": "RÚNMÆR (was Desert)",
        "oldRow": "Desert_Armorer",
        "display": "Martan",
        "newRow": "Runmaer_Armorer",
        "tag": ""
      },
      {
        "faction": "RÚNMÆR (was Desert)",
        "oldRow": "Desert_Blacksmith",
        "display": "Nila",
        "newRow": "Runmaer_Blacksmith",
        "tag": ""
      },
      {
        "faction": "RÚNMÆR (was Desert)",
        "oldRow": "Desert_Carpenter",
        "display": "Andramyr",
        "newRow": "Runmaer_Carpenter",
        "tag": ""
      },
      {
        "faction": "RÚNMÆR (was Desert)",
        "oldRow": "Desert_Cook",
        "display": "Dawshar",
        "newRow": "Runmaer_Cook",
        "tag": ""
      },
      {
        "faction": "RÚNMÆR (was Desert)",
        "oldRow": "Desert_Smelter",
        "display": "Sehraphin",
        "newRow": "Runmaer_Smelter",
        "tag": ""
      },
      {
        "faction": "RÚNMÆR (was Desert)",
        "oldRow": "Desert_Tanner",
        "display": "Deathwing",
        "newRow": "Runmaer_Tanner",
        "tag": ""
      },
      {
        "faction": "RÚNMÆR (was Desert)",
        "oldRow": "Desert_Taskmaster",
        "display": "Gendalf",
        "newRow": "Runmaer_Taskmaster",
        "tag": ""
      },
      {
        "faction": "RÚNMÆR (was Desert)",
        "oldRow": "Desert_Dancer",
        "display": "Faya Theo",
        "newRow": "Runmaer_Dancer",
        "tag": ""
      },
      {
        "faction": "RÚNMÆR (was Desert)",
        "oldRow": "Desert_Valkyrie",
        "display": "Desert Valkyrie",
        "newRow": "Runmaer_Normal",
        "tag": ""
      },
      {
        "faction": "RÚNMÆR (was Desert)",
        "oldRow": "Desert_Valkyrie_Primarch",
        "display": "Desert Primarch",
        "newRow": "Runmaer_Kappi",
        "tag": ""
      },
      {
        "faction": "RÚNMÆR (was Desert)",
        "oldRow": "(none - VEE lesser pool)",
        "display": "",
        "newRow": "Runmaer_Yngri",
        "tag": "NET-NEW"
      },
      {
        "faction": "RÚNMÆR (was Desert)",
        "oldRow": "(none - no old Barbosu row)",
        "display": "",
        "newRow": "Runmaer_Dis_Barbosu",
        "tag": "NEW IDENTITY"
      },
      {
        "faction": "SEIÐKONUR (was Fallen)",
        "oldRow": "Fallen_Alchemist",
        "display": "Blackshad",
        "newRow": "Seidkonur_Alchemist",
        "tag": ""
      },
      {
        "faction": "SEIÐKONUR (was Fallen)",
        "oldRow": "Fallen_Armorer",
        "display": "N'yrentyl",
        "newRow": "Seidkonur_Armorer",
        "tag": ""
      },
      {
        "faction": "SEIÐKONUR (was Fallen)",
        "oldRow": "Fallen_Blacksmith",
        "display": "Minerador Exilado",
        "newRow": "Seidkonur_Blacksmith",
        "tag": ""
      },
      {
        "faction": "SEIÐKONUR (was Fallen)",
        "oldRow": "Fallen_Carpenter",
        "display": "Vali Zum",
        "newRow": "Seidkonur_Carpenter",
        "tag": ""
      },
      {
        "faction": "SEIÐKONUR (was Fallen)",
        "oldRow": "Fallen_Cook",
        "display": "Luna Negra",
        "newRow": "Seidkonur_Cook",
        "tag": ""
      },
      {
        "faction": "SEIÐKONUR (was Fallen)",
        "oldRow": "Fallen_Smelter",
        "display": "Maya Papaya",
        "newRow": "Seidkonur_Smelter",
        "tag": ""
      },
      {
        "faction": "SEIÐKONUR (was Fallen)",
        "oldRow": "Fallen_Tanner",
        "display": "Sinnea",
        "newRow": "Seidkonur_Tanner",
        "tag": ""
      },
      {
        "faction": "SEIÐKONUR (was Fallen)",
        "oldRow": "Fallen_Taskmaster",
        "display": "Em",
        "newRow": "Seidkonur_Taskmaster",
        "tag": ""
      },
      {
        "faction": "SEIÐKONUR (was Fallen)",
        "oldRow": "Fallen_Dancer",
        "display": "Freya Play Thing",
        "newRow": "Seidkonur_Dancer",
        "tag": ""
      },
      {
        "faction": "SEIÐKONUR (was Fallen)",
        "oldRow": "Fallen_Valkyrie",
        "display": "Fallen Valkyrie",
        "newRow": "Seidkonur_Normal",
        "tag": ""
      },
      {
        "faction": "SEIÐKONUR (was Fallen)",
        "oldRow": "Fallen_Valkyrie_Primarch",
        "display": "Fallen Primarch",
        "newRow": "Seidkonur_Kappi",
        "tag": ""
      },
      {
        "faction": "SEIÐKONUR (was Fallen)",
        "oldRow": "(none - VEE lesser pool)",
        "display": "",
        "newRow": "Seidkonur_Yngri",
        "tag": "NET-NEW"
      },
      {
        "faction": "SEIÐKONUR (was Fallen)",
        "oldRow": "Valkyrie_Boss_Deia",
        "display": "Mistress Deia",
        "newRow": "Seidkonur_Dis_Deia",
        "tag": ""
      },
      {
        "faction": "LÍKNARMÆR (was Jungle + Plague absorbed)",
        "oldRow": "Jungle_Alchemist",
        "display": "Ronzor",
        "newRow": "Liknarmaer_Alchemist",
        "tag": ""
      },
      {
        "faction": "LÍKNARMÆR (was Jungle + Plague absorbed)",
        "oldRow": "Jungle_Armorer",
        "display": "Carpeiste",
        "newRow": "Liknarmaer_Armorer",
        "tag": ""
      },
      {
        "faction": "LÍKNARMÆR (was Jungle + Plague absorbed)",
        "oldRow": "Jungle_Blacksmith",
        "display": "Darkwynn",
        "newRow": "Liknarmaer_Blacksmith",
        "tag": ""
      },
      {
        "faction": "LÍKNARMÆR (was Jungle + Plague absorbed)",
        "oldRow": "Jungle_Carpenter",
        "display": "Sifamora",
        "newRow": "Liknarmaer_Carpenter",
        "tag": ""
      },
      {
        "faction": "LÍKNARMÆR (was Jungle + Plague absorbed)",
        "oldRow": "Jungle_Cook",
        "display": "Kaptanego",
        "newRow": "Liknarmaer_Cook",
        "tag": ""
      },
      {
        "faction": "LÍKNARMÆR (was Jungle + Plague absorbed)",
        "oldRow": "Jungle_Smelter",
        "display": "Nooxy",
        "newRow": "Liknarmaer_Smelter",
        "tag": ""
      },
      {
        "faction": "LÍKNARMÆR (was Jungle + Plague absorbed)",
        "oldRow": "Jungle_Tanner",
        "display": "Vikram",
        "newRow": "Liknarmaer_Tanner",
        "tag": ""
      },
      {
        "faction": "LÍKNARMÆR (was Jungle + Plague absorbed)",
        "oldRow": "Jungle_Taskmaster",
        "display": "Tecno",
        "newRow": "Liknarmaer_Taskmaster",
        "tag": ""
      },
      {
        "faction": "LÍKNARMÆR (was Jungle + Plague absorbed)",
        "oldRow": "Jungle_Dancer",
        "display": "Nabby",
        "newRow": "Liknarmaer_Dancer",
        "tag": ""
      },
      {
        "faction": "LÍKNARMÆR (was Jungle + Plague absorbed)",
        "oldRow": "Jungle_Valkyrie",
        "display": "Jungle Valkyrie",
        "newRow": "Liknarmaer_Normal",
        "tag": ""
      },
      {
        "faction": "LÍKNARMÆR (was Jungle + Plague absorbed)",
        "oldRow": "Jungle_Valkyrie_Primarch",
        "display": "Jungle Primarch",
        "newRow": "Liknarmaer_Kappi",
        "tag": ""
      },
      {
        "faction": "LÍKNARMÆR (was Jungle + Plague absorbed)",
        "oldRow": "(none - VEE lesser pool)",
        "display": "",
        "newRow": "Liknarmaer_Yngri",
        "tag": "NET-NEW"
      },
      {
        "faction": "LÍKNARMÆR (was Jungle + Plague absorbed)",
        "oldRow": "Equivocus",
        "display": "Equivocus the Scribe",
        "newRow": "Liknarmaer_Dis_Equivocus",
        "tag": ""
      },
      {
        "faction": "LÍKNARMÆR (was Jungle + Plague absorbed)",
        "oldRow": "Plague_Valkyrie",
        "display": "Plague Valkyrie",
        "newRow": "Liknarmaer_Normal_Plague",
        "tag": "PLAGUE ABSORBED"
      },
      {
        "faction": "LÍKNARMÆR (was Jungle + Plague absorbed)",
        "oldRow": "Valkyrie_Boss_Carmen",
        "display": "Carmen the Plague Mistress",
        "newRow": "Liknarmaer_Dis_Carmen",
        "tag": "PLAGUE ABSORBED"
      },
      {
        "faction": "LÍKNARMÆR (was Jungle + Plague absorbed)",
        "oldRow": "Valkyrian_Beastmaster",
        "display": "Valkyrian Beastmaster",
        "newRow": "Liknarmaer_Beastmaster",
        "tag": ""
      },
      {
        "faction": "ELDMÆR (was Lava + Blood absorbed)",
        "oldRow": "Lava_Alchemist",
        "display": "Darinth",
        "newRow": "Eldmaer_Alchemist",
        "tag": ""
      },
      {
        "faction": "ELDMÆR (was Lava + Blood absorbed)",
        "oldRow": "Lava_Armorer",
        "display": "Keylimepie",
        "newRow": "Eldmaer_Armorer",
        "tag": ""
      },
      {
        "faction": "ELDMÆR (was Lava + Blood absorbed)",
        "oldRow": "Lava_Blacksmith",
        "display": "Lunaris",
        "newRow": "Eldmaer_Blacksmith",
        "tag": ""
      },
      {
        "faction": "ELDMÆR (was Lava + Blood absorbed)",
        "oldRow": "Lava_Carpenter",
        "display": "Sibercat",
        "newRow": "Eldmaer_Carpenter",
        "tag": ""
      },
      {
        "faction": "ELDMÆR (was Lava + Blood absorbed)",
        "oldRow": "Lava_Cook",
        "display": "Aeter",
        "newRow": "Eldmaer_Cook",
        "tag": ""
      },
      {
        "faction": "ELDMÆR (was Lava + Blood absorbed)",
        "oldRow": "Lava_Smelter",
        "display": "Kita Joe",
        "newRow": "Eldmaer_Smelter",
        "tag": ""
      },
      {
        "faction": "ELDMÆR (was Lava + Blood absorbed)",
        "oldRow": "Lava_Tanner",
        "display": "Lomeq",
        "newRow": "Eldmaer_Tanner",
        "tag": ""
      },
      {
        "faction": "ELDMÆR (was Lava + Blood absorbed)",
        "oldRow": "Lava_Taskmaster",
        "display": "Taci",
        "newRow": "Eldmaer_Taskmaster",
        "tag": ""
      },
      {
        "faction": "ELDMÆR (was Lava + Blood absorbed)",
        "oldRow": "Lava_Dancer",
        "display": "Demrey",
        "newRow": "Eldmaer_Dancer",
        "tag": ""
      },
      {
        "faction": "ELDMÆR (was Lava + Blood absorbed)",
        "oldRow": "Lava_Valkyrie",
        "display": "Lava Valkyrie",
        "newRow": "Eldmaer_Normal",
        "tag": ""
      },
      {
        "faction": "ELDMÆR (was Lava + Blood absorbed)",
        "oldRow": "Lava_Valkyrie_Primarch",
        "display": "Lava Primarch",
        "newRow": "Eldmaer_Kappi",
        "tag": ""
      },
      {
        "faction": "ELDMÆR (was Lava + Blood absorbed)",
        "oldRow": "(none - VEE lesser pool)",
        "display": "",
        "newRow": "Eldmaer_Yngri",
        "tag": "NET-NEW"
      },
      {
        "faction": "ELDMÆR (was Lava + Blood absorbed)",
        "oldRow": "Shadow_Twin_Andreea",
        "display": "Shadow Twin Andreea",
        "newRow": "Eldmaer_Dis_Andreea",
        "tag": ""
      },
      {
        "faction": "ELDMÆR (was Lava + Blood absorbed)",
        "oldRow": "Shadow_Twin_Maria",
        "display": "Shadow Twin Maria",
        "newRow": "Eldmaer_Dis_Maria",
        "tag": ""
      },
      {
        "faction": "ELDMÆR (was Lava + Blood absorbed)",
        "oldRow": "Blood_Valkyrie",
        "display": "Blood Valkyrie",
        "newRow": "Eldmaer_Normal_Blood",
        "tag": "BLOOD ABSORBED"
      },
      {
        "faction": "ELDMÆR (was Lava + Blood absorbed)",
        "oldRow": "Valkyrie_Boss_Sema",
        "display": "Sema the Blood Primarch",
        "newRow": "Eldmaer_Dis_Sema",
        "tag": "BLOOD ABSORBED"
      },
      {
        "faction": "ELDMÆR (was Lava + Blood absorbed)",
        "oldRow": "Valkyrie_Boss_Gabriella",
        "display": "Gabriella the Blood Mistress",
        "newRow": "Eldmaer_Dis_Gabriella",
        "tag": "BLOOD ABSORBED"
      },
      {
        "faction": "SKJALDMÆR (was Mountain)",
        "oldRow": "Mountain_Alchemist",
        "display": "Garret Xavior",
        "newRow": "Skjaldmaer_Alchemist",
        "tag": ""
      },
      {
        "faction": "SKJALDMÆR (was Mountain)",
        "oldRow": "Mountain_Armorer",
        "display": "Laizze",
        "newRow": "Skjaldmaer_Armorer",
        "tag": ""
      },
      {
        "faction": "SKJALDMÆR (was Mountain)",
        "oldRow": "Mountain_Blacksmith",
        "display": "Ciet",
        "newRow": "Skjaldmaer_Blacksmith",
        "tag": ""
      },
      {
        "faction": "SKJALDMÆR (was Mountain)",
        "oldRow": "Mountain_Blacksmith2",
        "display": "Rhathgar",
        "newRow": "Skjaldmaer_Blacksmith2",
        "tag": ""
      },
      {
        "faction": "SKJALDMÆR (was Mountain)",
        "oldRow": "Mountain_Carpenter",
        "display": "Dflee",
        "newRow": "Skjaldmaer_Carpenter",
        "tag": ""
      },
      {
        "faction": "SKJALDMÆR (was Mountain)",
        "oldRow": "Mountain_Cook",
        "display": "Enesk",
        "newRow": "Skjaldmaer_Cook",
        "tag": ""
      },
      {
        "faction": "SKJALDMÆR (was Mountain)",
        "oldRow": "Mountain_Smelter",
        "display": "Cybersoc",
        "newRow": "Skjaldmaer_Smelter",
        "tag": ""
      },
      {
        "faction": "SKJALDMÆR (was Mountain)",
        "oldRow": "Mountain_Tanner",
        "display": "Bulvei",
        "newRow": "Skjaldmaer_Tanner",
        "tag": ""
      },
      {
        "faction": "SKJALDMÆR (was Mountain)",
        "oldRow": "Mountain_Taskmaster",
        "display": "Nevarth",
        "newRow": "Skjaldmaer_Taskmaster",
        "tag": ""
      },
      {
        "faction": "SKJALDMÆR (was Mountain)",
        "oldRow": "Mountain_Dancer",
        "display": "Rsolo",
        "newRow": "Skjaldmaer_Dancer",
        "tag": ""
      },
      {
        "faction": "SKJALDMÆR (was Mountain)",
        "oldRow": "Mountain_Valkyrie",
        "display": "Mountain Valkyrie",
        "newRow": "Skjaldmaer_Normal",
        "tag": ""
      },
      {
        "faction": "SKJALDMÆR (was Mountain)",
        "oldRow": "Mountain_Valkyrie_Primarch",
        "display": "Mountain Primarch",
        "newRow": "Skjaldmaer_Kappi",
        "tag": ""
      },
      {
        "faction": "SKJALDMÆR (was Mountain)",
        "oldRow": "(none - VEE lesser pool)",
        "display": "",
        "newRow": "Skjaldmaer_Yngri",
        "tag": "NET-NEW"
      },
      {
        "faction": "SKJALDMÆR (was Mountain)",
        "oldRow": "Sarpendon",
        "display": "Sarpendon",
        "newRow": "Skjaldmaer_Dis_Sarpendon",
        "tag": ""
      },
      {
        "faction": "SKJALDMÆR (was Mountain)",
        "oldRow": "Kaali",
        "display": "Kaali the Translucent",
        "newRow": "Skjaldmaer_Dis_Kaali",
        "tag": ""
      },
      {
        "faction": "GULLMÆR (was City / Valkyrie line)",
        "oldRow": "Valkyrie",
        "display": "Valkyrie",
        "newRow": "Gullmaer_Normal",
        "tag": ""
      },
      {
        "faction": "GULLMÆR (was City / Valkyrie line)",
        "oldRow": "Valkyrie_Guardian",
        "display": "Guardian",
        "newRow": "Gullmaer_Guardian",
        "tag": ""
      },
      {
        "faction": "GULLMÆR (was City / Valkyrie line)",
        "oldRow": "Valkyrie_Primarch",
        "display": "Valkyrie Primarch",
        "newRow": "Gullmaer_Kappi",
        "tag": ""
      },
      {
        "faction": "GULLMÆR (was City / Valkyrie line)",
        "oldRow": "(none - VEE lesser pool)",
        "display": "",
        "newRow": "Gullmaer_Yngri",
        "tag": "NET-NEW"
      },
      {
        "faction": "GULLMÆR (was City / Valkyrie line)",
        "oldRow": "Switchn",
        "display": "the Queen",
        "newRow": "Gullmaer_Queen",
        "tag": ""
      },
      {
        "faction": "GULLMÆR (was City / Valkyrie line)",
        "oldRow": "Happiness",
        "display": "Odin's Happiness",
        "newRow": "Gullmaer_Dis_Happiness",
        "tag": ""
      },
      {
        "faction": "GULLMÆR (was City / Valkyrie line)",
        "oldRow": "Innocence",
        "display": "Odin's Innocence",
        "newRow": "Gullmaer_Dis_Innocence",
        "tag": ""
      },
      {
        "faction": "GULLMÆR (was City / Valkyrie line)",
        "oldRow": "Passion",
        "display": "Odin's Passion",
        "newRow": "Gullmaer_Dis_Passion",
        "tag": ""
      },
      {
        "faction": "GULLMÆR (was City / Valkyrie line)",
        "oldRow": "Serenity",
        "display": "Odin's Serenity",
        "newRow": "Gullmaer_Dis_Serenity",
        "tag": ""
      },
      {
        "faction": "GULLMÆR (was City / Valkyrie line)",
        "oldRow": "Sorrow",
        "display": "Odin's Sorrow",
        "newRow": "Gullmaer_Dis_Sorrow",
        "tag": ""
      },
      {
        "faction": "GULLMÆR (was City / Valkyrie line)",
        "oldRow": "Strengh",
        "display": "Odin's Strengh",
        "newRow": "Gullmaer_Dis_Strength",
        "tag": ""
      },
      {
        "faction": "KEPT AS-IS (not renamed)",
        "oldRow": "VAM_Rune_Master_Iris",
        "display": "Iris",
        "newRow": "VAM_Rune_Master_Iris",
        "tag": ""
      },
      {
        "faction": "KEPT AS-IS (not renamed)",
        "oldRow": "VAM_Miner_Elena",
        "display": "Elena",
        "newRow": "VAM_Miner_Elena",
        "tag": ""
      }
    ],
    "deletedRows": [
      {
        "oldRow": "Bounty_Hunter",
        "display": "Bounty Hunter",
        "status": "DELETED"
      },
      {
        "oldRow": "Dogs_Keeper_1_Kushite",
        "display": "",
        "status": "DELETED"
      },
      {
        "oldRow": "Dogs_Keeper_1_Zamorian",
        "display": "",
        "status": "DELETED"
      },
      {
        "oldRow": "Dogs_Keeper_1_Shemite",
        "display": "",
        "status": "DELETED"
      },
      {
        "oldRow": "Dogs_Keeper_1_Stygian",
        "display": "",
        "status": "DELETED"
      },
      {
        "oldRow": "Dogs_Keeper_2_Kushite",
        "display": "",
        "status": "DELETED"
      },
      {
        "oldRow": "Dogs_Keeper_2_Zamorian",
        "display": "",
        "status": "DELETED"
      },
      {
        "oldRow": "Dogs_Keeper_2_Shemite",
        "display": "",
        "status": "DELETED"
      },
      {
        "oldRow": "Dogs_Keeper_2_Stygian",
        "display": "",
        "status": "DELETED"
      },
      {
        "oldRow": "Dogs_Keeper_3_Kushite",
        "display": "",
        "status": "DELETED"
      },
      {
        "oldRow": "Dogs_Keeper_3_Zamorian",
        "display": "",
        "status": "DELETED"
      },
      {
        "oldRow": "Dogs_Keeper_3_Shemite",
        "display": "",
        "status": "DELETED"
      },
      {
        "oldRow": "Dogs_Keeper_3_Stygian",
        "display": "",
        "status": "DELETED"
      }
    ]
  },
  "benches": {
    "list": [
      {
        "id": 1,
        "name": "Armorer Bench",
        "feat": "Simple VAM Workbenches (60)",
        "thrall": "Armorer",
        "adv": "Yes (300)",
        "use": "All armorer crafts with WoV cost reductions"
      },
      {
        "id": 2,
        "name": "Religion Bench",
        "feat": "Simple VAM Workbenches (60)",
        "thrall": "Vanilla Archepriest",
        "adv": "No",
        "use": "Any craft from any T1 to T3 temple"
      },
      {
        "id": 3,
        "name": "Stove",
        "feat": "Simple VAM Workbenches (60)",
        "thrall": "Cook",
        "adv": "Yes (300)",
        "use": "All cooking recipes"
      },
      {
        "id": 4,
        "name": "WoV Farmland (Planter)",
        "feat": "Simple VAM Workbenches (60)",
        "thrall": "None",
        "adv": "No",
        "use": "2x results for ALL plants compared to vanilla"
      },
      {
        "id": 5,
        "name": "Magic Table",
        "feat": "Simple VAM Workbenches (60)",
        "thrall": "AoC Keeper",
        "adv": "No",
        "use": "Craft all AoC Magic (when AoC is installed)"
      },
      {
        "id": 6,
        "name": "Alchemy Bench",
        "feat": "Simple VAM Workbenches (60)",
        "thrall": "Alchemist",
        "adv": "Yes (300)",
        "use": "All vanilla Alchemy + EEWA Witchbowl cauldron; 5x seed crafts"
      },
      {
        "id": 7,
        "name": "Furnace",
        "feat": "Simple VAM Workbenches (60)",
        "thrall": "Smelter",
        "adv": "Yes (300)",
        "use": "All furnace jobs + WoV crystals from dust"
      },
      {
        "id": 8,
        "name": "Blacksmith Bench",
        "feat": "Simple VAM Workbenches (60)",
        "thrall": "Blacksmith",
        "adv": "Yes (300)",
        "use": "All weapon & metal crafts"
      },
      {
        "id": 9,
        "name": "Tannery",
        "feat": "Simple VAM Workbenches (60)",
        "thrall": "Tanner",
        "adv": "Yes (300)",
        "use": "All tanning & leather crafts"
      },
      {
        "id": 10,
        "name": "Carpenter Bench",
        "feat": "Simple VAM Workbenches (60)",
        "thrall": "Carpenter",
        "adv": "Yes (300)",
        "use": "All carpentry & bow crafts"
      },
      {
        "id": 12,
        "name": "Grinder & Fluid Press",
        "feat": "Simple VAM Workbenches (60)",
        "thrall": "None",
        "adv": "No",
        "use": "2 separate stations (Grinder for power dust, Fluid Press)"
      },
      {
        "id": 13,
        "name": "Repair Anvil",
        "feat": "Repair Anvil (Weaponsmith)",
        "thrall": "None",
        "adv": "No",
        "use": "Repairs your entire hotbar on click (fuel: Fragments of Power)"
      },
      {
        "id": 14,
        "name": "Rune Forge",
        "feat": "Rune Apprentice (Weaponsmith)",
        "thrall": "Iris",
        "adv": "No",
        "use": "Add rune slots (max 5), craft/remove runes, craft Enchant Gems & Kits"
      },
      {
        "id": 15,
        "name": "Elder Weaponsmith's Bench",
        "feat": "Elder Forging (Armor/Weaponsmith)",
        "thrall": "Sarpendon / Twin Maria / Twin Andreea",
        "adv": "No",
        "use": "Elder Weapons & Armors (RNG stats), Elder Tools, Crystal transmutes, Magic Wings, Volcano/Frost Forges"
      },
      {
        "id": 16,
        "name": "Crystal Fusion Altar",
        "feat": "Crystal Fusion Altar (Weaponsmith)",
        "thrall": "Kaali the Translucent",
        "adv": "No",
        "use": "Fuse WoV crystals + power dust into Mythical Power Crystals"
      },
      {
        "id": 17,
        "name": "Volcanic Forge",
        "feat": "Crafted at Elder Forge (req. Coal Rocknose)",
        "thrall": "None",
        "adv": "No",
        "use": "Portable volcanic forge; also heats Dragon Eggs"
      },
      {
        "id": 18,
        "name": "Frost Smithy Temple",
        "feat": "Crafted at Elder Forge (req. Ice Rocknose)",
        "thrall": "None",
        "adv": "No",
        "use": "Portable frost smithy"
      },
      {
        "id": 19,
        "name": "Scribe Table",
        "feat": "Apprentice Scribe (60)",
        "thrall": "Equivocus / Switchn",
        "adv": "No",
        "use": "Craft blueprints and rune papers"
      },
      {
        "id": 20,
        "name": "Inventory Table",
        "feat": "Simple VAM Workbenches (60)",
        "thrall": "None",
        "adv": "No",
        "use": "Craft anything you would normally handcraft"
      },
      {
        "id": 21,
        "name": "Mythical Mining Station",
        "feat": "Mythical Mining (Miner)",
        "thrall": "Elena",
        "adv": "Yes (upgrade on bench)",
        "use": "Order/generate WoV ores"
      },
      {
        "id": 22,
        "name": "Artisan Bench",
        "feat": "Simple VAM Workbenches (60)",
        "thrall": "Carpenter / Blacksmith / Armorer / Tanner",
        "adv": "Yes (300)",
        "use": "Regroups all DLC Artisan benches"
      },
      {
        "id": 23,
        "name": "Rune Prison",
        "feat": "Rune Enhanced Enslaving (Headhunter)",
        "thrall": "Taskmaster",
        "adv": "No",
        "use": "Tame up to 12 thralls at once"
      },
      {
        "id": 24,
        "name": "Animal Breeding Cage",
        "feat": "VAM Animal Breeding (Animal Breeder)",
        "thrall": "Beastmaster",
        "adv": "No",
        "use": "Animal Pen, 5x faster with Beastmaster"
      },
      {
        "id": 25,
        "name": "Rocknose Farm",
        "feat": "Rocknose Farmer (Animal Breeder)",
        "thrall": "Beastmaster",
        "adv": "No",
        "use": "Breed/produce up to 5 Rocknoses or pets at once"
      },
      {
        "id": 26,
        "name": "Dragon Lair",
        "feat": "Dragon Breeder (Animal Breeder)",
        "thrall": "Beastmaster",
        "adv": "No",
        "use": "Dedicated breeding pen for Dragons"
      },
      {
        "id": 27,
        "name": "Elder Dismantling Bench",
        "feat": "Simple VAM Workbenches (60)",
        "thrall": "None",
        "adv": "No",
        "use": "Much faster dismantling with better material yields"
      }
    ],
    "crafts": [
      {
        "name": "Fragment of Power",
        "feat": "Any Profession 'Apprentice'",
        "desc": "Crafted from glowing pink dust on Alchemy Bench."
      },
      {
        "name": "WoV Seeds, Reagents & Essences",
        "feat": "Grandmaster Alchemist (58)",
        "desc": "Craft WoV seeds from plants (5x with WoV thrall; never use a dryer). Harvest seedlings (kappa spawns) for starter seeds."
      },
      {
        "name": "Repairing Armor Stand",
        "feat": "Repair Anvil Stone",
        "desc": "Fueled with Fragments of Power; repairs all equipped armor on click."
      },
      {
        "name": "Special Storages (20 Sort Chests)",
        "feat": "Specialist Storage (Toolsmith)",
        "desc": "Arrows, Bones, Bounties, Bricks, Currency, Dust, Dye, Food, Gems, Keys, Leather, Liquids, Lore, Ingots, Ore, Pets, Plants, Potions, Seeds, Wood. Paired with the Dump Chest."
      },
      {
        "name": "Torch Bracelets (6 Colors)",
        "feat": "Torch Bracelets / Adv. (Light Armor Expert)",
        "desc": "White, Green, Blue, Pink, Orange, Red. Equip as accessory (passive) or hotbar (on demand) without using hand slots."
      },
      {
        "name": "Magic Wings (4 Colors)",
        "feat": "No feat (requires Twin Maria on Elder Bench)",
        "desc": "Blue, Green, Purple, Red cosmetic accessory wings (can also be equipped on thralls)."
      },
      {
        "name": "WoV Rings",
        "feat": "Crystals / Rings of Power / Mythical (Heavy Armor Expert)",
        "desc": "Green (+10% Agi/Str dmg), Blue (+15%), Red (+20%), Concussion (+10%), Fortification (+40 Armor), Range (+5% Agi), Melee (+5% Str), Leadership (+5% Follower), Mythical (+25% Agi/Str/Follower dmg)."
      },
      {
        "name": "Display Racks",
        "feat": "Display Racks (14)",
        "desc": "4 WoV glass displays added to vanilla feat (tall rack accepts spears)."
      }
    ]
  },
  "weapons": {
    "arsenals": [
      {
        "name": "Ancient Copper",
        "effect": "Increase Weight carried by 45 for 2h",
        "stacks": "1",
        "dot": "-"
      },
      {
        "name": "Ancient Bronze",
        "effect": "DoT (10s duration)",
        "stacks": "10",
        "dot": "253"
      },
      {
        "name": "Ancient Iron",
        "effect": "DoT (10s duration)",
        "stacks": "10",
        "dot": "316"
      },
      {
        "name": "Ancient Steel",
        "effect": "Target Gains Corruption",
        "stacks": "9",
        "dot": "-"
      },
      {
        "name": "Ancient Silver",
        "effect": "DoT (10s duration)",
        "stacks": "9",
        "dot": "432"
      },
      {
        "name": "Ancient Nordic",
        "effect": "Reduce Armor up to 56%",
        "stacks": "5",
        "dot": "-"
      },
      {
        "name": "Ancient Bone",
        "effect": "Target Gains Corruption",
        "stacks": "-",
        "dot": "-"
      },
      {
        "name": "Chitin Scale",
        "effect": "Reduce speed by 25% + DoT",
        "stacks": "9",
        "dot": "405"
      },
      {
        "name": "Vanir Steel",
        "effect": "Hard Cripple (-90% move speed for 2s)",
        "stacks": "-",
        "dot": "-"
      },
      {
        "name": "Urghat",
        "effect": "Reduce Armor up to 131%",
        "stacks": "5",
        "dot": "-"
      },
      {
        "name": "Holy Serpent",
        "effect": "DoT (works on bosses)",
        "stacks": "9",
        "dot": "351"
      },
      {
        "name": "Pure Jade",
        "effect": "DoT",
        "stacks": "9",
        "dot": "513"
      },
      {
        "name": "Lysanthir",
        "effect": "DoT",
        "stacks": "9",
        "dot": "486"
      },
      {
        "name": "Lava Stone",
        "effect": "DoT",
        "stacks": "9",
        "dot": "567"
      },
      {
        "name": "Unholy Ice",
        "effect": "DoT",
        "stacks": "9",
        "dot": "675"
      }
    ],
    "elderWeapons": [
      {
        "type": "GreatAxe",
        "t1": "24 - 58",
        "t5": "120 - 290",
        "pen5": "0 - 50%"
      },
      {
        "type": "GreatSword",
        "t1": "24 - 58",
        "t5": "120 - 290",
        "pen5": "0 - 75%"
      },
      {
        "type": "Hammer",
        "t1": "24 - 50",
        "t5": "120 - 250",
        "pen5": "25 - 125%"
      },
      {
        "type": "Pike",
        "t1": "24 - 50",
        "t5": "120 - 250",
        "pen5": "25 - 75%"
      },
      {
        "type": "WarAxe",
        "t1": "26 - 45",
        "t5": "130 - 225",
        "pen5": "0 - 75%"
      },
      {
        "type": "Mace",
        "t1": "24 - 45",
        "t5": "120 - 225",
        "pen5": "50 - 125%"
      },
      {
        "type": "Sword",
        "t1": "24 - 45",
        "t5": "120 - 225",
        "pen5": "25 - 75%"
      },
      {
        "type": "Shield",
        "t1": "10 - 45",
        "t5": "50 - 225",
        "pen5": "0 - 25%"
      },
      {
        "type": "Katana",
        "t1": "23 - 40",
        "t5": "115 - 200",
        "pen5": "25 - 75%"
      },
      {
        "type": "Short Sword",
        "t1": "14 - 35",
        "t5": "70 - 175",
        "pen5": "25 - 75%"
      },
      {
        "type": "Daggers",
        "t1": "15 - 30",
        "t5": "75 - 150",
        "pen5": "25 - 75%"
      },
      {
        "type": "Bow",
        "t1": "7 - 30",
        "t5": "35 - 150",
        "pen5": "0 - 60%"
      }
    ],
    "tools": [
      "7 Mythical Crystal Tool Sets (White -> Yellow -> Green -> Blue -> Red -> Pink -> Purple). Required to harvest WoV bosses, mine ores, and meteors.",
      "Elder Tools (Pick, Hatchet, Sickle, Skinning Knife, Cleaver, Pickaxe) crafted with Shadow Twin Andreea: Tier 1 harvests 15–30 up to Tier 5 harvesting 75–150 per hit (at 1x server rate). Repair on Repair Anvil.",
      "Grim Reaper Scythe: Rare drop from Carmen the Plague Mistress. Applies a non-fading DoT stacking to 50 (cure with Set Antidote or Violet Curative)."
    ]
  },
  "armors": {
    "specialSets": [
      {
        "name": "Crystal Infused (White & Yellow)",
        "source": "Player Craftable",
        "armor": "Heavy - 2820 (Max Temp Resist)",
        "bonuses": "+10 Agi (Helm), +10 Vit (Chest), +10 Str (Gloves), +10 Grit (Legs); Water Breathing, Crystal Regen 2/s, Valkyrian Agility +15%, Speed -15%"
      },
      {
        "name": "Mythical Crystal Armor",
        "source": "Admin Spawn / Bounty Board",
        "armor": "Heavy - 3180 (Max Temp Resist)",
        "bonuses": "Same attribute & active effects as Crystal Infused"
      },
      {
        "name": "Lava Legion Armor",
        "source": "Valkyrian Armor Crate / Bounty Board",
        "armor": "Heavy - 3180 (Max Temp Resist)",
        "bonuses": "+10 Agi/Vit/Str/Grit; Crystal Regen 2/s on any piece (non-cumulative)"
      },
      {
        "name": "Shadow Twin / Elder Armors",
        "source": "Elder Bench (Twin Maria) / Bounty Board",
        "armor": "Heavy - RNG 100–2000 per piece",
        "bonuses": "+20 Grit (Boots), +20 Auth (Chest), +20 Str (Gloves), +20 Exp (Legs); Water Breathing, Regen 2/s, Agility +15%, Speed -15%"
      }
    ],
    "stats": [
      {
        "set": "Silver",
        "piece": "Head",
        "weight": "Medium",
        "build": "Crafter",
        "buff": "Karmic",
        "attr": "Expertise +5",
        "tempRes": "2+2",
        "armor": "310.0"
      },
      {
        "set": "Silver",
        "piece": "Chest",
        "weight": "Medium",
        "build": "Crafter",
        "buff": "-",
        "attr": "Expertise +5",
        "tempRes": "2+2",
        "armor": "425.0"
      },
      {
        "set": "Silver",
        "piece": "Gloves",
        "weight": "Medium",
        "build": "Crafter",
        "buff": "-",
        "attr": "Expertise +5",
        "tempRes": "2+2",
        "armor": "220.0"
      },
      {
        "set": "Silver",
        "piece": "Legs",
        "weight": "Medium",
        "build": "Crafter",
        "buff": "-",
        "attr": "Expertise +5",
        "tempRes": "2+2",
        "armor": "375.0"
      },
      {
        "set": "Silver",
        "piece": "Boots",
        "weight": "Medium",
        "build": "Crafter",
        "buff": "-",
        "attr": "Expertise +5",
        "tempRes": "2+2",
        "armor": "220.0"
      },
      {
        "set": "Gold",
        "piece": "Head",
        "weight": "Heavy",
        "build": "Tank / Commander",
        "buff": "Dmg reduced by 10% /  Follower Dmg +12%",
        "attr": "Grit +5",
        "tempRes": "3+3",
        "armor": "930.0"
      },
      {
        "set": "Gold",
        "piece": "Chest",
        "weight": "Heavy",
        "build": "Tank / Commander",
        "buff": "Dmg reduced by 10% /  Crystal Regen 5hp/s /  Berserker Protection",
        "attr": "Vit +10",
        "tempRes": "3+3",
        "armor": "1275.0"
      },
      {
        "set": "Gold",
        "piece": "Gloves",
        "weight": "Heavy",
        "build": "Tank / Commander",
        "buff": "Dmg reduced by 10% /  Concussive Dmg +15%",
        "attr": "Grit +5",
        "tempRes": "3+3",
        "armor": "660.0"
      },
      {
        "set": "Gold",
        "piece": "Legs",
        "weight": "Heavy",
        "build": "Tank / Commander",
        "buff": "Dmg reduced by 10% /  Anti-poison /  Speed Reduced by 10%",
        "attr": "Vit +10",
        "tempRes": "3+3",
        "armor": "1125.0"
      },
      {
        "set": "Gold",
        "piece": "Boots",
        "weight": "Heavy",
        "build": "Tank / Commander",
        "buff": "Dmg reduced by 10% /  Anti-Bleed /  Speed Reduced by 10%",
        "attr": "Grit +5",
        "tempRes": "3+3",
        "armor": "660.0"
      },
      {
        "set": "Mountain",
        "piece": "Head",
        "weight": "Medium",
        "build": "Fighter",
        "buff": "UW Breathing",
        "attr": "Str +5",
        "tempRes": "2+5",
        "armor": "620.0"
      },
      {
        "set": "Mountain",
        "piece": "Chest",
        "weight": "Medium",
        "build": "Fighter",
        "buff": "Crystal Regen 5hp/s",
        "attr": "Vit +10",
        "tempRes": "2+5",
        "armor": "850.0"
      },
      {
        "set": "Mountain",
        "piece": "Gloves",
        "weight": "Medium",
        "build": "Fighter",
        "buff": "Valk Strenght",
        "attr": "Str +5",
        "tempRes": "2+5",
        "armor": "440.0"
      },
      {
        "set": "Mountain",
        "piece": "Legs",
        "weight": "Medium",
        "build": "Fighter",
        "buff": "Corruption Remover",
        "attr": "Auth +5",
        "tempRes": "2+5",
        "armor": "750.0"
      },
      {
        "set": "Mountain",
        "piece": "Boots",
        "weight": "Medium",
        "build": "Fighter",
        "buff": "Valkyrian speed 10%",
        "attr": "Grit +5",
        "tempRes": "2+5",
        "armor": "440.0"
      },
      {
        "set": "Lava",
        "piece": "Head",
        "weight": "Heavy",
        "build": "Tank / Commander",
        "buff": "Dmg reduced by 10% /  Follower Dmg +12%",
        "attr": "Grit +5",
        "tempRes": "5+2",
        "armor": "930.0"
      },
      {
        "set": "Lava",
        "piece": "Chest",
        "weight": "Heavy",
        "build": "Tank / Commander",
        "buff": "Dmg reduced by 10% /  Crystal Regen 5hp/s /  Berserker Protection",
        "attr": "Vit +10",
        "tempRes": "5+2",
        "armor": "1275.0"
      },
      {
        "set": "Lava",
        "piece": "Gloves",
        "weight": "Heavy",
        "build": "Tank / Commander",
        "buff": "Dmg reduced by 10% /  Concussive Dmg +15%",
        "attr": "Grit +5",
        "tempRes": "5+2",
        "armor": "660.0"
      },
      {
        "set": "Lava",
        "piece": "Legs",
        "weight": "Heavy",
        "build": "Tank / Commander",
        "buff": "Dmg reduced by 10% /  Anti-poison /  Speed Reduced by 10%",
        "attr": "Auth +10",
        "tempRes": "5+2",
        "armor": "1125.0"
      },
      {
        "set": "Lava",
        "piece": "Boots",
        "weight": "Heavy",
        "build": "Tank / Commander",
        "buff": "Dmg reduced by 10% /  Anti-Bleed /  Speed Reduced by 10%",
        "attr": "Grit +5",
        "tempRes": "5+2",
        "armor": "660.0"
      },
      {
        "set": "Desert",
        "piece": "Head",
        "weight": "Medium",
        "build": "Fighter",
        "buff": "UW Breathing",
        "attr": "Str +5",
        "tempRes": "5+2",
        "armor": "620.0"
      },
      {
        "set": "Desert",
        "piece": "Chest",
        "weight": "Medium",
        "build": "Fighter",
        "buff": "Crystal Regen 5hp/s",
        "attr": "Vit +10",
        "tempRes": "5+2",
        "armor": "850.0"
      },
      {
        "set": "Desert",
        "piece": "Gloves",
        "weight": "Medium",
        "build": "Fighter",
        "buff": "Valk Strenght",
        "attr": "Str +5",
        "tempRes": "5+2",
        "armor": "440.0"
      },
      {
        "set": "Desert",
        "piece": "Legs",
        "weight": "Medium",
        "build": "Fighter",
        "buff": "Corruption Remover",
        "attr": "Auth +5",
        "tempRes": "5+2",
        "armor": "750.0"
      },
      {
        "set": "Desert",
        "piece": "Boots",
        "weight": "Medium",
        "build": "Fighter",
        "buff": "Valkyrian speed 10%",
        "attr": "Grit +5",
        "tempRes": "5+2",
        "armor": "440.0"
      },
      {
        "set": "Jungle",
        "piece": "Head",
        "weight": "Medium",
        "build": "Archer",
        "buff": "UW Breathing",
        "attr": "Agi +5",
        "tempRes": "5+2",
        "armor": "620.0"
      },
      {
        "set": "Jungle",
        "piece": "Chest",
        "weight": "Medium",
        "build": "Archer",
        "buff": "Crystal Regen 5hp/s",
        "attr": "Vit +10",
        "tempRes": "5+2",
        "armor": "850.0"
      },
      {
        "set": "Jungle",
        "piece": "Gloves",
        "weight": "Medium",
        "build": "Archer",
        "buff": "Valk Stam",
        "attr": "Agi +5",
        "tempRes": "5+2",
        "armor": "440.0"
      },
      {
        "set": "Jungle",
        "piece": "Legs",
        "weight": "Medium",
        "build": "Archer",
        "buff": "Corruption Remover",
        "attr": "Auth +5",
        "tempRes": "5+2",
        "armor": "750.0"
      },
      {
        "set": "Jungle",
        "piece": "Boots",
        "weight": "Medium",
        "build": "Archer",
        "buff": "Valkyrian speed 10%",
        "attr": "Grit +5",
        "tempRes": "5+2",
        "armor": "440.0"
      },
      {
        "set": "Fallen",
        "piece": "Head",
        "weight": "Light",
        "build": "Sorcerer",
        "buff": "Corruption Remover",
        "attr": "Agi +5",
        "tempRes": "3+3",
        "armor": "270.0"
      },
      {
        "set": "Fallen",
        "piece": "Chest",
        "weight": "Light",
        "build": "Sorcerer",
        "buff": "Crystak Regen 5hp/s",
        "attr": "Vit +10",
        "tempRes": "3+3",
        "armor": "370.0"
      },
      {
        "set": "Fallen",
        "piece": "Gloves",
        "weight": "Light",
        "build": "Sorcerer",
        "buff": "Valk Agility",
        "attr": "Agi +5",
        "tempRes": "3+3",
        "armor": "270.0"
      },
      {
        "set": "Fallen",
        "piece": "Legs",
        "weight": "Light",
        "build": "Sorcerer",
        "buff": "Valk Stam",
        "attr": "Auth +5",
        "tempRes": "3+3",
        "armor": "325.0"
      },
      {
        "set": "Fallen",
        "piece": "Boots",
        "weight": "Light",
        "build": "Sorcerer",
        "buff": "Valkyrian speed 10%",
        "attr": "Agi +5",
        "tempRes": "3+3",
        "armor": "245.0"
      },
      {
        "set": "Kaali",
        "piece": "Head",
        "weight": "Medium",
        "build": "Archer",
        "buff": "UW Breathing",
        "attr": "Agi +5",
        "tempRes": "2+5",
        "armor": "620.0"
      },
      {
        "set": "Kaali",
        "piece": "Chest",
        "weight": "Medium",
        "build": "Archer",
        "buff": "Crystal Regen 5hp/s",
        "attr": "Vit +10",
        "tempRes": "2+5",
        "armor": "850.0"
      },
      {
        "set": "Kaali",
        "piece": "Gloves",
        "weight": "Medium",
        "build": "Archer",
        "buff": "Valk Stam",
        "attr": "Agi +5",
        "tempRes": "2+5",
        "armor": "440.0"
      },
      {
        "set": "Kaali",
        "piece": "Legs",
        "weight": "Medium",
        "build": "Archer",
        "buff": "Corruption Remover",
        "attr": "Auth +5",
        "tempRes": "2+5",
        "armor": "750.0"
      },
      {
        "set": "Kaali",
        "piece": "Boots",
        "weight": "Medium",
        "build": "Archer",
        "buff": "Valkyrian speed 10%",
        "attr": "Grit +5",
        "tempRes": "2+5",
        "armor": "440.0"
      },
      {
        "set": "Twin",
        "piece": "Head",
        "weight": "Medium",
        "build": "Poly",
        "buff": "UW Breathing",
        "attr": "Agi +5",
        "tempRes": "3+3",
        "armor": "620.0"
      },
      {
        "set": "Twin",
        "piece": "Chest",
        "weight": "Medium",
        "build": "Poly",
        "buff": "Crystal Regen 5hp/s",
        "attr": "Vit +10",
        "tempRes": "3+3",
        "armor": "850.0"
      },
      {
        "set": "Twin",
        "piece": "Gloves",
        "weight": "Medium",
        "build": "Poly",
        "buff": "Valkyrian agility 15%",
        "attr": "Str +5",
        "tempRes": "3+3",
        "armor": "440.0"
      },
      {
        "set": "Twin",
        "piece": "Legs",
        "weight": "Medium",
        "build": "Poly",
        "buff": "-",
        "attr": "Auth +5",
        "tempRes": "3+3",
        "armor": "750.0"
      },
      {
        "set": "Twin",
        "piece": "Boots",
        "weight": "Medium",
        "build": "Poly",
        "buff": "Valkyrian speed 10%",
        "attr": "Grit +10",
        "tempRes": "3+3",
        "armor": "440.0"
      },
      {
        "set": "Rainbow",
        "piece": "Head (Helmet)",
        "weight": "Medium",
        "build": "Poly",
        "buff": "UW Breathing",
        "attr": "Vit +5",
        "tempRes": "3+3",
        "armor": "620.0"
      },
      {
        "set": "Rainbow",
        "piece": "Head (Mask)",
        "weight": "Medium",
        "build": "Poly",
        "buff": "UW Breathing",
        "attr": "Str +5",
        "tempRes": "3+3",
        "armor": "620.0"
      },
      {
        "set": "Rainbow",
        "piece": "Head (Circlet)",
        "weight": "Medium",
        "build": "Poly",
        "buff": "UW Breathing",
        "attr": "Agi +5",
        "tempRes": "3+3",
        "armor": "620.0"
      },
      {
        "set": "Rainbow",
        "piece": "Chest",
        "weight": "Medium",
        "build": "Poly",
        "buff": "Crystal Regen 5hp/s",
        "attr": "Vit +10",
        "tempRes": "3+3",
        "armor": "850.0"
      },
      {
        "set": "Rainbow",
        "piece": "Chest",
        "weight": "Medium",
        "build": "Poly",
        "buff": "Crystal Regen 5hp/s",
        "attr": "Vit +10",
        "tempRes": "3+3",
        "armor": "850.0"
      },
      {
        "set": "Rainbow",
        "piece": "Gloves Spike",
        "weight": "Medium",
        "build": "Poly",
        "buff": "Valk Agility",
        "attr": "Agi +5",
        "tempRes": "3+3",
        "armor": "440.0"
      },
      {
        "set": "Rainbow",
        "piece": "Gloves",
        "weight": "Medium",
        "build": "Poly",
        "buff": "Strenght Bonus",
        "attr": "Str +5",
        "tempRes": "3+3",
        "armor": "440.0"
      },
      {
        "set": "Rainbow",
        "piece": "Legs",
        "weight": "Medium",
        "build": "Poly",
        "buff": "Valk Stam",
        "attr": "Auth +5",
        "tempRes": "3+3",
        "armor": "750.0"
      },
      {
        "set": "Rainbow",
        "piece": "Boots",
        "weight": "Medium",
        "build": "Poly",
        "buff": "Valkyrian speed 10%",
        "attr": "Grit+10",
        "tempRes": "3+3",
        "armor": "440.0"
      }
    ]
  },
  "runes": {
    "rules": [
      "Slot Cap: Maximum 5 rune slots per item. Freshly crafted weapons have 0 slots — add slots at the Rune Forge first!",
      "Lane Gating: Every rune is tagged Armour, Weapon, or Tool and will be refused on the wrong item type.",
      "Additive Bonuses (v1.1.0+): Bonuses add together as flat values rather than compounding multiplicatively.",
      "Bows & Crossbows: No runes and no enchant gems yet; Clan Armor set is not runeable.",
      "Thrall Warning: Do NOT equip runed melee weapons on thralls — they may consume/delete the weapon. Unruned melee or bows are safe."
    ],
    "runeTypes": [
      {
        "name": "Damage Rune",
        "target": "Weapons / Shields",
        "effect": "Adds flat Damage (3 potencies: Crude, Enhanced, Supreme)"
      },
      {
        "name": "Penetration Rune",
        "target": "Weapons / Shields",
        "effect": "Adds Armor Penetration"
      },
      {
        "name": "Reaper Rune",
        "target": "Weapons / Shields",
        "effect": "Adds both Damage and Armor Penetration"
      },
      {
        "name": "Heavy Attack Rune",
        "target": "Weapons / Shields",
        "effect": "Increases Heavy Attack damage, reduces Light Attack damage"
      },
      {
        "name": "Light Attack Rune",
        "target": "Weapons / Shields",
        "effect": "Increases Light Attack damage, reduces Heavy Attack damage"
      },
      {
        "name": "Durability Rune",
        "target": "Weapons / Shields",
        "effect": "Adds Durability"
      },
      {
        "name": "Stamina-Damage Rune",
        "target": "Weapons / Shields",
        "effect": "Adds Stamina Damage"
      },
      {
        "name": "Stamina-Reduction Rune",
        "target": "Weapons / Shields",
        "effect": "Reduces Stamina Cost"
      },
      {
        "name": "Weight-Reduction Rune",
        "target": "Weapons / Shields",
        "effect": "Reduces Item Weight"
      },
      {
        "name": "Harvesting Rune",
        "target": "Tools",
        "effect": "Adds Harvest efficiency (+3 per Greater Rune on iron ore)"
      },
      {
        "name": "Concussion Rune",
        "target": "Runeforged Truncheon",
        "effect": "Adds Concussion (KO) Damage"
      },
      {
        "name": "Bow Kits (Shaft / String)",
        "target": "Non-WoV Bows (max 1)",
        "effect": "Adds Damage (Shaft) or Armor Pen (String)"
      },
      {
        "name": "Runeforged Armor Plating",
        "target": "Armors (max 1/piece)",
        "effect": "Adds Armor Value (Rune Armor Smith I–III)"
      }
    ],
    "gems": [
      {
        "gem": "Strength Enchant Gem",
        "attr": "+3 Strength",
        "reagent": "5x Mjolnir Spark"
      },
      {
        "gem": "Agility Enchant Gem",
        "attr": "+3 Agility",
        "reagent": "5x Lightmark of Sol"
      },
      {
        "gem": "Grit Enchant Gem",
        "attr": "+3 Grit",
        "reagent": "5x Frostling Shard"
      },
      {
        "gem": "Vitality Enchant Gem",
        "attr": "+3 Vitality",
        "reagent": "5x Yggdrasil Splinter"
      },
      {
        "gem": "Expertise Enchant Gem",
        "attr": "+3 Expertise",
        "reagent": "5x Mimir's Tear"
      },
      {
        "gem": "Authority Enchant Gem",
        "attr": "+3 Authority",
        "reagent": "5x Valkyrie's Heart"
      }
    ],
    "gemRecipes": [
      "Any Enchant Gem: 5x Reagent + 25x Fragment of Power + 250x WoV Potin (at Rune Forge; reagents drop from crystal nodes).",
      "WoV Enchant Kit (holds 5 gems): 1x Odin's Eye Fragment + 50x Fragment of Power + 500x WoV Potin.",
      "Gem Prying Kit: 25x Sacred Valkyrian Blood + 1x Odin's Eye Fragment + 10x Mythical Power Crystal + 100x WoV Potin.",
      "One Kit Per Item (v1.1.0+): Pry off an existing kit before applying a new one. Pull individual gems via the RuneForge Gems tab."
    ]
  },
  "bosses": {
    "worldBosses": [
      {
        "name": "Rocknose King (Rockslide)",
        "loc": "D7 (1 natural spot)",
        "notes": "Rare drop: Crystal Rocknose Egg. Harvest with WoV pick."
      },
      {
        "name": "Rocknoses 'Avalanche'",
        "loc": "F-G11 (group spawn)",
        "notes": "Rare drop: Crystal Rocknose Egg."
      },
      {
        "name": "Holy Serpent",
        "loc": "D6 (Unnamed City) & H6 (Arena)",
        "notes": "May appear as Scorpion; drops Serpent loot. Vulnerable to Holy Serpent DoT."
      },
      {
        "name": "Ancient Reaper Queen",
        "loc": "3 Natural Spots (Hive Queen)",
        "notes": "Vulnerable to Holy Serpent DoT."
      },
      {
        "name": "Ancient Dragon",
        "loc": "H6 (Sinkhole)",
        "notes": "May appear as Crocodile; drops Dragon loot."
      },
      {
        "name": "Rotbranch",
        "loc": "C8, A12, C10, G9-10, J5",
        "notes": "5 natural spawn spots."
      }
    ],
    "summoningPool": "Located at the end of Gallaman's Tomb (H4). Place boss figurines looted from world bosses onto the pillar to summon them (random size 1–3). Summoned bosses do not drop heads/boxes, but can be harvested for WoV materials.",
    "bountyBoard": {
      "summary": "Turn in boss & named-enemy heads (requiring Headhunter 'Bounty Hunter' feat) for Bounty XP (Rank 1–60) and Bounty Tokens (spent in the 21-item Shop).",
      "payouts": [
        {
          "cat": "Vanilla Boss Heads",
          "count": 13,
          "xp": 10,
          "tokens": 1
        },
        {
          "cat": "WoV Boss Heads",
          "count": 13,
          "xp": 40,
          "tokens": 4
        }
      ],
      "economyNotes": [
        "Rank 1 -> 60 climb earns ~984 tokens (~246 WoV kills). Buying the entire 21-item shop costs ~8,000 tokens.",
        "Token payouts NEVER stop at Rank 60! Excess XP is discarded cleanly, while tokens keep paying out.",
        "Shop tiers: Consumables (~20 tokens), Tool Sets (ramp by color), Epic Armor Sets (600 flat), Legendary Weapon (900, requires Rank 50).",
        "Use 'Turn In All' to submit every eligible head in your inventory at once."
      ]
    }
  },
  "pets": {
    "rocknoses": [
      {
        "egg": "Vanilla Rocknose Egg (Shawna, 10g)",
        "food": "Glowing White/Yellow/Green/Blue/Red/Pink/Purple Crystal",
        "chance": "80% Normal / 20% Crystal Rocknose",
        "produce": "Stone (85%), Raw Gem (10%), Crystal (5%) from classic stone"
      },
      {
        "egg": "Vanir / Urghat / Jade / Lysanthir / Lava / Unholy Ice Egg",
        "food": "Matching Essence (25% boss drop)",
        "chance": "50% Normal / 50% Essence Rocknose",
        "produce": "Stone (90%), Ore (5%), Essence (5%)"
      },
      {
        "egg": "Sarp / Iris Rocknose Egg",
        "food": "Mythical Power Crystal",
        "chance": "100% Sarp / Iris Rocknose",
        "produce": "Companion / Combat"
      },
      {
        "egg": "Vanilla Rocknose Egg (Utility)",
        "food": "Coal / Ice",
        "chance": "30% Normal / 20% Coal or Ice",
        "produce": "100% Coal or Ice from classic stone"
      }
    ],
    "dragons": [
      {
        "food": "Exotic Flesh / Unappetizing Fish",
        "type": "Normal / Water",
        "odds": "Red 25% | Blue 25% | Green 25% | Pink 25%"
      },
      {
        "food": "Exquisite Meat / Savory Fish",
        "type": "Normal / Water",
        "odds": "Red 25% | Blue 25% | White 25% | Black 25%"
      },
      {
        "food": "Feral Flesh / Exotic Fish",
        "type": "Normal / Water",
        "odds": "Red 40% | Blue 40% | Green 10% | Pink 10%"
      },
      {
        "food": "Savoury Flesh / Unappetizing Shellfish",
        "type": "Normal / Water",
        "odds": "Red 25% | Blue 25% | White 25% | Black 25%"
      },
      {
        "food": "Human Flesh / Savoury Shellfish",
        "type": "Normal / Water",
        "odds": "Red 20% | Blue 20% | Green 30% | Pink 30%"
      },
      {
        "food": "Abyssal Flesh / Exotic Shellfish",
        "type": "Normal / Water",
        "odds": "Red 10% | Blue 10% | White 40% | Black 40%"
      },
      {
        "food": "Raw Pork",
        "type": "Normal Only",
        "odds": "Red 5% | Blue 5% | Purple 60% | Black 30%"
      }
    ],
    "otherPets": [
      "Valkyrian Pet Cage (rare Valkyrie drop): Place directly for a random Jungle Jaguar, Fallen Leopard, Desert Lynx, Lava Cat, or Mountain Sabre.",
      "Sema's Lion: Drops from Sema in the Blood Portal. Deia's Wolf: Admin spawn only.",
      "Abyssal Steed Mounts ('Abyssal Steed Breeder' feat): Feed a Sturdy Foal any colored crystal for a permanent colored Abyssal Steed (no saddle needed)."
    ]
  },
  "map": {
    "market": [
      "Region: Kaupangr Market (WoV_Market) — moved off the Exiled Lands map in v1.2.2.",
      "Getting There: Take the Dregs portal OR the Portal Room's Market portal. You can also respawn at MARKET SQUARE (even new characters).",
      "Getting Back: The Market exit returns you to the Portal Room.",
      "Known Issue: The old Valkyrian Market marker still appears on the Exiled Lands map, but the Market is no longer there."
    ],
    "mine": [
      "Layer 1 (Upper): Accessible with Mythical Mining Permits (5, 10, or 15 min). Contains crystal, copper, and tin nodes.",
      "Layer 2 (Deep): Requires BOTH a Mining Permit AND the Rusty Mine Key (admin spawn). Contains all other WoV ore nodes.",
      "Use one Mining Permit at a time; a buff icon tracks active time and teleports you back to the Market when expired."
    ]
  },
  "admin": {
    "maxLevel": [
      "Location: Admin Panel -> Server tab -> Server Max Level (60–600, default 600).",
      "Takes effect on next server restart or player relog.",
      "Non-destructive Freeze Rule: Lowering the cap never deletes levels or XP; over-cap players freeze until raised or until they choose to Ascend.",
      "Profession feat tiers and the 12-rung Level Rewards ladder rescale automatically."
    ],
    "professionsConfig": [
      {
        "setting": "Maximum Profession Level",
        "default": "100",
        "rec": "100",
        "range": "20 - 1000"
      },
      {
        "setting": "Curve Shape",
        "default": "1.0",
        "rec": "1.0",
        "range": "0.5 - 3.0 (linear at 1.0)"
      },
      {
        "setting": "XP for Level 1",
        "default": "250",
        "rec": "250",
        "range": "1 - 100000"
      },
      {
        "setting": "Global XP Rate",
        "default": "1.0",
        "rec": "1.0",
        "range": "0 - 100"
      },
      {
        "setting": "19 Non-Armour Professions",
        "default": "1.0 (3.0 in v1.2.2)",
        "rec": "3.0",
        "range": "0 - 100 (~7h lone nodes)"
      },
      {
        "setting": "Light/Medium/Heavy Armor & Shield Master",
        "default": "10.0",
        "rec": "10.0",
        "range": "Keep at 10.0 (damage-taken scaling)"
      }
    ],
    "benchDefaults": [
      {
        "bench": "Advanced Furnace",
        "burn": "5.0",
        "result": "2.0",
        "time": "0.15",
        "mat": "1.0"
      },
      {
        "bench": "All Other Advanced Benches",
        "burn": "2.0",
        "result": "2.0",
        "time": "0.15",
        "mat": "1.0"
      },
      {
        "bench": "Simple Furnace",
        "burn": "2.0",
        "result": "1.0",
        "time": "0.25",
        "mat": "1.0"
      },
      {
        "bench": "Simple Armorer & Simple Blacksmith",
        "burn": "1.0",
        "result": "1.0",
        "time": "0.25",
        "mat": "0.5"
      },
      {
        "bench": "Everything Else (v1.1.0 reset baseline)",
        "burn": "1.0",
        "result": "1.0",
        "time": "0.25",
        "mat": "1.0"
      }
    ],
    "commands": [
      {
        "label": "Grant Profession XP (rates apply)",
        "cmd": "DataCmd wovprofession addxp Miner 500"
      },
      {
        "label": "Grant Profession XP to Player",
        "cmd": "DataCmd wovprofession addxp Miner 500 Astrid"
      },
      {
        "label": "Set Profession Level (no spaces in name)",
        "cmd": "DataCmd wovprofession setlevel SwordMaster 40"
      },
      {
        "label": "Set Player Profession Level",
        "cmd": "DataCmd wovprofession setlevel Headhunter 40 Old Bjorn"
      },
      {
        "label": "Teleport to Kaupangr Market Square",
        "cmd": "TeleportPlayer -13668 -1613460 -31900"
      },
      {
        "label": "Check Current Region (prints WoV_Market)",
        "cmd": "CheckWhichRegion"
      },
      {
        "label": "Spawn Mining Permit (5 min)",
        "cmd": "SpawnItem 91009327 1"
      },
      {
        "label": "Spawn Mining Permit (10 min)",
        "cmd": "SpawnItem 91009321 1"
      },
      {
        "label": "Spawn Mining Permit (15 min)",
        "cmd": "SpawnItem 91009328 1"
      }
    ],
    "storageAndStartup": [
      "Admin Panel -> Storage tab -> Sorting -> Dump chest sort range (metres): default 100, range 10–200.",
      "Debug tab -> Professions: logs every [WoV:Professions] XP grant (turn off after diagnosing).",
      "v1.2.2 Startup Optimization: Animal food-list check now runs once on server startup instead of per animal spawn, drastically reducing heavily modded boot times."
    ]
  },
  "galleries": {
    "thralls": [
      {
        "src": "assets/thralls_camps_map.png",
        "cap": "Valkyrie Camps Map & Locations"
      },
      {
        "src": "assets/thralls_frost_temple_portals.png",
        "cap": "Frost Temple Portals (Fallen, Plague, Blood)"
      },
      {
        "src": "assets/thralls_valkyrian_perks.png",
        "cap": "Valkyrian Thrall Perks Overview"
      },
      {
        "src": "assets/thralls_training_scroll.png",
        "cap": "Training Regimen Scroll"
      }
    ],
    "benches": {
      "1": "assets/bench_01_armorer.png",
      "2": "assets/bench_02_religion.png",
      "3": "assets/bench_03_stove.png",
      "4": "assets/bench_04_farmland.png",
      "5": "assets/bench_05_magic_table.png",
      "6": "assets/bench_06_alchemy.png",
      "7": "assets/bench_07_furnace.png",
      "8": "assets/bench_08_blacksmith.png",
      "9": "assets/bench_09_tannery.png",
      "10": "assets/bench_10_carpenter.png",
      "12": "assets/bench_12_grinder_fluid.png",
      "13": "assets/bench_13_repair_anvil.png",
      "14": "assets/bench_14_rune_forge.png",
      "15": "assets/bench_15_elder_weaponsmith.png",
      "16": "assets/bench_16_crystal_fusion.png",
      "17": "assets/bench_17_volcanic_forge.png",
      "18": "assets/bench_18_frost_smithy.png",
      "19": "assets/bench_19_scribe_table.png",
      "20": "assets/bench_20_inventory_table.png",
      "21": "assets/bench_21_mining_station.png",
      "22": "assets/bench_22_artisan.png",
      "23": "assets/bench_23_rune_prison.png",
      "24": "assets/bench_24_animal_cage.png",
      "25": "assets/bench_25_rocknose_farm.png",
      "26": "assets/bench_26_dragon_lair.png",
      "27": "assets/bench_27_elder_dismantling.png"
    },
    "crafts": [
      {
        "src": "assets/craft_special_storages.png",
        "cap": "Special Storage Chests (20 Sort Chests)"
      },
      {
        "src": "assets/craft_torch_bracelets.png",
        "cap": "Torch Bracelets (6 Colors)"
      },
      {
        "src": "assets/craft_display_wings.png",
        "cap": "Display Racks & Magic Wings"
      },
      {
        "src": "assets/craft_enslaver_gear.png",
        "cap": "Enslaver Gear & Rune Prison"
      },
      {
        "src": "assets/craft_repair_armor_stand.png",
        "cap": "Repairing Armor Stand"
      }
    ],
    "weapons": [
      {
        "src": "assets/tools_mythical_set.png",
        "cap": "7 Mythical Crystal Tool Sets"
      },
      {
        "src": "assets/weapon_grim_reaper_scythe.png",
        "cap": "Grim Reaper Scythe (Carmen Drop)"
      }
    ],
    "armors": [
      {
        "src": "assets/armor_crystal_infused.png",
        "cap": "Crystal Infused Armor"
      },
      {
        "src": "assets/armor_mythical_crystal.png",
        "cap": "Mythical Crystal Armor"
      },
      {
        "src": "assets/armor_valkyrian.png",
        "cap": "Valkyrian Armor Variants"
      },
      {
        "src": "assets/armor_lava_legion.png",
        "cap": "Lava Legion Armor"
      },
      {
        "src": "assets/armor_kaali_valkyrian.png",
        "cap": "Kaali Valkyrian Armor"
      },
      {
        "src": "assets/armor_shadow_twin.png",
        "cap": "Shadow Twin / Elder Armor"
      },
      {
        "src": "assets/armor_light_valkyrian.png",
        "cap": "Light Valkyrian Armor"
      },
      {
        "src": "assets/armor_heavy_valkyrian.png",
        "cap": "Heavy Valkyrian Armor"
      }
    ],
    "runes": [
      {
        "src": "assets/runes_forge_ui.png",
        "cap": "RuneForge Modification UI"
      },
      {
        "src": "assets/runes_potencies.png",
        "cap": "Runes & Potency Tiers"
      },
      {
        "src": "assets/runes_bow_armor_kits.png",
        "cap": "Bow Kits & Armor Platings"
      }
    ],
    "bosses": [
      {
        "src": "assets/boss_rocknose_king.png",
        "cap": "Rocknose King (Rockslide) — D7"
      },
      {
        "src": "assets/boss_avalanche.png",
        "cap": "Rocknoses 'Avalanche' — F-G11"
      },
      {
        "src": "assets/boss_holy_serpent.png",
        "cap": "Holy Serpent — D6 & H6"
      },
      {
        "src": "assets/boss_reaper_queen.png",
        "cap": "Ancient Reaper Queen"
      },
      {
        "src": "assets/boss_ancient_dragon.png",
        "cap": "Ancient Dragon — Sinkhole H6"
      },
      {
        "src": "assets/boss_rotbranch.png",
        "cap": "Rotbranch — 5 Natural Spots"
      },
      {
        "src": "assets/boss_summoning_pool.png",
        "cap": "Summoning Pool — Gallaman's Tomb H4"
      },
      {
        "src": "assets/bounty_board_ui.png",
        "cap": "Bounty Board UI"
      }
    ],
    "pets": [
      {
        "src": "assets/pets_rocknoses_1.png",
        "cap": "Crystal & Essence Rocknoses"
      },
      {
        "src": "assets/pets_rocknoses_2.png",
        "cap": "Rocknose Breeding & Production"
      },
      {
        "src": "assets/pets_dragons.png",
        "cap": "Breedable Dragons"
      },
      {
        "src": "assets/pets_deia_sema.png",
        "cap": "Deia's Wolf & Sema's Lion"
      },
      {
        "src": "assets/pets_valkyrian_cage.png",
        "cap": "Valkyrian Pet Cage Companions"
      },
      {
        "src": "assets/pets_bears.png",
        "cap": "WoV Bears"
      },
      {
        "src": "assets/pets_abyssal_steeds_1.png",
        "cap": "Abyssal Steed Mounts (Colors)"
      },
      {
        "src": "assets/pets_abyssal_steeds_2.png",
        "cap": "Abyssal Steed Mounts"
      }
    ],
    "map": [
      {
        "src": "assets/map_dregs_portals.png",
        "cap": "Dregs Entrance Portals"
      },
      {
        "src": "assets/map_portal_room.png",
        "cap": "Portal Room"
      },
      {
        "src": "assets/map_market_mine.png",
        "cap": "Kaupangr Market & Mythical Mine"
      }
    ]
  }
};
