// Auto-generated from design/backgrounds0341.json by scripts/build_player_species01.py
window.HOLOCRAWL_BACKGROUNDS = {
  "version": "1.0.0",
  "dcss_version": "0.34.1",
  "total_backgrounds": 26,
  "design_policy": "1:1 DCSS 0.34.1 active job parity (A-plan): intuitive RPG titles with Hololive world flavor, Zealot starting gods mapped to design/gods0341.json, and recommended_species remapped strictly to the 15 locked species in design/species0341.json.",
  "groups": [
    {
      "id": "warrior",
      "name_en": "Warrior",
      "name_ko": "전사 계열",
      "order": 1,
      "jobs": [
        "JOB_FIGHTER",
        "JOB_GLADIATOR",
        "JOB_MONK",
        "JOB_HUNTER",
        "JOB_BRIGAND"
      ]
    },
    {
      "id": "zealot",
      "name_en": "Zealot",
      "name_ko": "신앙 시작 계열",
      "order": 2,
      "jobs": [
        "JOB_BERSERKER",
        "JOB_CINDER_ACOLYTE",
        "JOB_CHAOS_KNIGHT"
      ]
    },
    {
      "id": "warrior_mage",
      "name_en": "Warrior-mage",
      "name_ko": "마검사 계열",
      "order": 3,
      "jobs": [
        "JOB_WARPER",
        "JOB_HEXSLINGER",
        "JOB_ENCHANTER",
        "JOB_REAVER"
      ]
    },
    {
      "id": "mage",
      "name_en": "Mage",
      "name_ko": "순수 마법사 계열",
      "order": 4,
      "jobs": [
        "JOB_HEDGE_WIZARD",
        "JOB_CONJURER",
        "JOB_SUMMONER",
        "JOB_FORGEWRIGHT",
        "JOB_NECROMANCER",
        "JOB_FIRE_ELEMENTALIST",
        "JOB_ICE_ELEMENTALIST",
        "JOB_AIR_ELEMENTALIST",
        "JOB_EARTH_ELEMENTALIST",
        "JOB_ALCHEMIST"
      ]
    },
    {
      "id": "adventurer",
      "name_en": "Adventurer",
      "name_ko": "모험가 · 변칙 계열",
      "order": 5,
      "jobs": [
        "JOB_ARTIFICER",
        "JOB_SHAPESHIFTER",
        "JOB_WANDERER",
        "JOB_DELVER"
      ]
    }
  ],
  "backgrounds": [
    {
      "id": 1,
      "group": "warrior",
      "dcss_enum": "JOB_FIGHTER",
      "abbrev": "Fi",
      "name_en": "Fighter",
      "name_ko": "전사",
      "holo_subtitle": "잔향도시 정면 돌파 탱커",
      "stats": {
        "str": 8,
        "int": 0,
        "dex": 4
      },
      "weapon_choice": "good",
      "starting_god_id": null,
      "starting_piety": 0,
      "special_rules": [
        "felid_unarmed_bonus:+2"
      ],
      "recommended_species": [
        "danin",
        "watamate",
        "pebble",
        "human"
      ],
      "starting_spells": [],
      "starting_equipment": [
        "scale mail",
        "buckler",
        "potion of might q:2"
      ],
      "starting_skills": {
        "SK_ARMOUR": 3,
        "SK_FIGHTING": 3,
        "SK_SHIELDS": 3,
        "SK_WEAPON": 2
      }
    },
    {
      "id": 2,
      "group": "warrior",
      "dcss_enum": "JOB_GLADIATOR",
      "abbrev": "Gl",
      "name_en": "Gladiator",
      "name_ko": "검투사",
      "holo_subtitle": "투기장 회피·투척 전술가",
      "stats": {
        "str": 6,
        "int": 0,
        "dex": 6
      },
      "weapon_choice": "good",
      "starting_god_id": null,
      "starting_piety": 0,
      "special_rules": [
        "bonus_throwing_ammo"
      ],
      "recommended_species": [
        "danin",
        "watamate",
        "pebble",
        "otomo",
        "nekko"
      ],
      "starting_spells": [],
      "starting_equipment": [
        "leather armour",
        "helmet",
        "throwing net q:3"
      ],
      "starting_skills": {
        "SK_DODGING": 3,
        "SK_FIGHTING": 2,
        "SK_THROWING": 2,
        "SK_WEAPON": 3
      }
    },
    {
      "id": 3,
      "group": "warrior",
      "dcss_enum": "JOB_MONK",
      "abbrev": "Mo",
      "name_en": "Monk",
      "name_ko": "수도승",
      "holo_subtitle": "22신 첫 신앙 고속 개방 수행자",
      "stats": {
        "str": 3,
        "int": 2,
        "dex": 7
      },
      "weapon_choice": "plain",
      "starting_god_id": null,
      "starting_piety": 0,
      "special_rules": [
        "first_god_bonus_piety"
      ],
      "recommended_species": [
        "danin",
        "pebble",
        "human",
        "watamate",
        "poyoyo"
      ],
      "starting_spells": [],
      "starting_equipment": [
        "robe",
        "potion of ambrosia",
        "orb ego:light"
      ],
      "starting_skills": {
        "SK_DODGING": 3,
        "SK_FIGHTING": 3,
        "SK_WEAPON": 3
      }
    },
    {
      "id": 4,
      "group": "warrior",
      "dcss_enum": "JOB_HUNTER",
      "abbrev": "Hu",
      "name_en": "Hunter",
      "name_ko": "사냥꾼",
      "holo_subtitle": "원거리 저격수 (오토모는 쌍슬링 자동 지급)",
      "stats": {
        "str": 3,
        "int": 1,
        "dex": 8
      },
      "weapon_choice": "none",
      "starting_god_id": null,
      "starting_piety": 0,
      "special_rules": [
        "coglin_dual_slings"
      ],
      "recommended_species": [
        "watamate",
        "nousagi",
        "otomo",
        "boros",
        "human"
      ],
      "starting_spells": [],
      "starting_equipment": [
        "shortbow",
        "leather armour",
        "scroll of butterflies no_exclude"
      ],
      "starting_skills": {
        "SK_DODGING": 2,
        "SK_FIGHTING": 2,
        "SK_STEALTH": 1,
        "SK_WEAPON": 4
      }
    },
    {
      "id": 5,
      "group": "warrior",
      "dcss_enum": "JOB_BRIGAND",
      "abbrev": "Br",
      "name_en": "Brigand",
      "name_ko": "암살자",
      "holo_subtitle": "은신·독침 기습 암행가",
      "stats": {
        "str": 3,
        "int": 3,
        "dex": 6
      },
      "weapon_choice": "none",
      "starting_god_id": null,
      "starting_piety": 0,
      "special_rules": [],
      "recommended_species": [
        "nousagi",
        "nekko",
        "yorick",
        "boros"
      ],
      "starting_spells": [],
      "starting_equipment": [
        "dagger plus:2",
        "robe",
        "cloak",
        "dart ego:poisoned q:9",
        "dart ego:curare q:3"
      ],
      "starting_skills": {
        "SK_DODGING": 1,
        "SK_FIGHTING": 2,
        "SK_STEALTH": 4,
        "SK_THROWING": 2,
        "SK_WEAPON": 2
      }
    },
    {
      "id": 6,
      "group": "zealot",
      "dcss_enum": "JOB_BERSERKER",
      "abbrev": "Be",
      "name_en": "Berserker",
      "name_ko": "광전사",
      "holo_subtitle": "코로네 신앙 · 꺾이지 않는 근성 육탄 돌파",
      "stats": {
        "str": 9,
        "int": -1,
        "dex": 4
      },
      "weapon_choice": "plain",
      "starting_god_id": "korone",
      "dcss_vanilla_god": "GOD_TROG",
      "starting_piety": 35,
      "special_rules": [
        "armor_or_dodge_bonus:+2"
      ],
      "recommended_species": [
        "danin",
        "poyoyo",
        "watamate",
        "pebble"
      ],
      "starting_spells": [],
      "starting_equipment": [
        "animal skin"
      ],
      "starting_skills": {
        "SK_DODGING": 2,
        "SK_FIGHTING": 3,
        "SK_WEAPON": 3
      }
    },
    {
      "id": 7,
      "group": "zealot",
      "dcss_enum": "JOB_CINDER_ACOLYTE",
      "abbrev": "CA",
      "name_en": "Cinder Acolyte",
      "name_ko": "불씨 신도",
      "holo_subtitle": "메라 신앙 · 불조심의 가호·불씨 반격 화염 전사",
      "stats": {
        "str": 6,
        "int": 6,
        "dex": 0
      },
      "weapon_choice": "plain",
      "starting_god_id": "mela",
      "dcss_vanilla_god": "GOD_IGNIS",
      "starting_piety": 150,
      "special_rules": [
        "starting_weapon_ego:SPWPN_FLAMING:-1"
      ],
      "recommended_species": [
        "danin",
        "poyoyo",
        "35p",
        "human"
      ],
      "starting_spells": [
        "SPELL_SCORCH"
      ],
      "starting_equipment": [
        "robe"
      ],
      "starting_skills": {
        "SK_FIGHTING": 3,
        "SK_FIRE_MAGIC": 3,
        "SK_SPELLCASTING": 1,
        "SK_WEAPON": 3
      }
    },
    {
      "id": 8,
      "group": "zealot",
      "dcss_enum": "JOB_CHAOS_KNIGHT",
      "abbrev": "CK",
      "name_en": "Chaos Knight",
      "name_ko": "혼돈 기사",
      "holo_subtitle": "폴카 신앙 · 오늘의 공연 서커스 변칙 기사",
      "stats": {
        "str": 4,
        "int": 4,
        "dex": 4
      },
      "weapon_choice": "plain",
      "starting_god_id": "polka",
      "dcss_vanilla_god": "GOD_XOM",
      "starting_piety": 100,
      "special_rules": [
        "starting_weapon_ego:SPWPN_CHAOS:0",
        "armor_or_dodge_apt_bonus:+1"
      ],
      "recommended_species": [
        "nousagi",
        "watamate",
        "human",
        "poyoyo"
      ],
      "starting_spells": [],
      "starting_equipment": [
        "leather armour plus:2",
        "scroll of butterflies no_exclude"
      ],
      "starting_skills": {
        "SK_ARMOUR": 1,
        "SK_DODGING": 1,
        "SK_FIGHTING": 3,
        "SK_WEAPON": 3
      }
    },
    {
      "id": 9,
      "group": "warrior_mage",
      "dcss_enum": "JOB_WARPER",
      "abbrev": "Wr",
      "name_en": "Warper",
      "name_ko": "공간술사",
      "holo_subtitle": "점멸·위치 교환 공간 기동 마검사",
      "stats": {
        "str": 3,
        "int": 5,
        "dex": 4
      },
      "weapon_choice": "plain",
      "starting_god_id": null,
      "starting_piety": 0,
      "special_rules": [],
      "recommended_species": [
        "chattini",
        "nousagi",
        "otomo",
        "human"
      ],
      "starting_spells": [
        "SPELL_BLINK",
        "SPELL_BECKONING",
        "SPELL_TELEPORT_OTHER",
        "SPELL_PILEDRIVER",
        "SPELL_ELECTRIC_CHARGE"
      ],
      "starting_equipment": [
        "leather armour",
        "scroll of blinking",
        "dart ego:disjunction q:4"
      ],
      "starting_skills": {
        "SK_ARMOUR": 1,
        "SK_DODGING": 2,
        "SK_FIGHTING": 2,
        "SK_SPELLCASTING": 2,
        "SK_THROWING": 1,
        "SK_TRANSLOCATIONS": 3,
        "SK_WEAPON": 2
      }
    },
    {
      "id": 10,
      "group": "warrior_mage",
      "dcss_enum": "JOB_HEXSLINGER",
      "abbrev": "Hs",
      "name_en": "Hexslinger",
      "name_ko": "저주사수",
      "holo_subtitle": "저주 탄환·속박 원거리 마검사",
      "stats": {
        "str": 0,
        "int": 5,
        "dex": 7
      },
      "weapon_choice": "none",
      "starting_god_id": null,
      "starting_piety": 0,
      "special_rules": [],
      "recommended_species": [
        "sukonbu",
        "nousagi",
        "human",
        "yorick"
      ],
      "starting_spells": [
        "SPELL_JINXBITE",
        "SPELL_SIGIL_OF_BINDING",
        "SPELL_INNER_FLAME",
        "SPELL_CAUSE_FEAR",
        "SPELL_DIMENSIONAL_BULLSEYE"
      ],
      "starting_equipment": [
        "robe",
        "scroll of poison",
        "sling plus:1"
      ],
      "starting_skills": {
        "SK_DODGING": 2,
        "SK_FIGHTING": 1,
        "SK_FIRE_MAGIC": 1,
        "SK_HEXES": 3,
        "SK_SPELLCASTING": 1,
        "SK_WEAPON": 2
      }
    },
    {
      "id": 11,
      "group": "warrior_mage",
      "dcss_enum": "JOB_ENCHANTER",
      "abbrev": "En",
      "name_en": "Enchanter",
      "name_ko": "현혹술사",
      "holo_subtitle": "수면·혼란·투명 상태이상 암살술사",
      "stats": {
        "str": 0,
        "int": 7,
        "dex": 5
      },
      "weapon_choice": "none",
      "starting_god_id": null,
      "starting_piety": 0,
      "special_rules": [],
      "recommended_species": [
        "sukonbu",
        "chattini",
        "nousagi",
        "boros",
        "yorick"
      ],
      "starting_spells": [
        "SPELL_HIBERNATION",
        "SPELL_CONFUSING_TOUCH",
        "SPELL_TUKIMAS_DANCE",
        "SPELL_GLOOM"
      ],
      "starting_equipment": [
        "dagger plus:1",
        "robe",
        "potion of invisibility q:2"
      ],
      "starting_skills": {
        "SK_DODGING": 2,
        "SK_HEXES": 3,
        "SK_SPELLCASTING": 2,
        "SK_STEALTH": 3,
        "SK_WEAPON": 1
      }
    },
    {
      "id": 12,
      "group": "warrior_mage",
      "dcss_enum": "JOB_REAVER",
      "abbrev": "Re",
      "name_en": "Reaver",
      "name_ko": "약탈마검사",
      "holo_subtitle": "검기·근접 파괴술 하이브리드 전사",
      "stats": {
        "str": 4,
        "int": 5,
        "dex": 3
      },
      "weapon_choice": "plain",
      "starting_god_id": null,
      "starting_piety": 0,
      "special_rules": [],
      "recommended_species": [
        "duck",
        "danin",
        "nekko",
        "human"
      ],
      "starting_spells": [
        "SPELL_KISS_OF_DEATH",
        "SPELL_MOMENTUM_STRIKE",
        "SPELL_HAILSTORM",
        "SPELL_RENDING_BLADE"
      ],
      "starting_equipment": [
        "leather armour"
      ],
      "starting_skills": {
        "SK_CONJURATIONS": 3,
        "SK_DODGING": 2,
        "SK_FIGHTING": 2,
        "SK_SPELLCASTING": 2,
        "SK_WEAPON": 3
      }
    },
    {
      "id": 13,
      "group": "mage",
      "dcss_enum": "JOB_HEDGE_WIZARD",
      "abbrev": "HW",
      "name_en": "Hedge Wizard",
      "name_ko": "만능 마법사",
      "holo_subtitle": "다학파 입문 주문 밸런스 술사",
      "stats": {
        "str": 2,
        "int": 6,
        "dex": 4
      },
      "weapon_choice": "none",
      "starting_god_id": null,
      "starting_piety": 0,
      "special_rules": [],
      "recommended_species": [
        "sukonbu",
        "boros",
        "takodachi",
        "human",
        "35p"
      ],
      "starting_spells": [
        "SPELL_MAGIC_DART",
        "SPELL_BLINK",
        "SPELL_CALL_IMP",
        "SPELL_GRAVE_CLAW",
        "SPELL_MEPHITIC_CLOUD"
      ],
      "starting_equipment": [
        "dagger",
        "robe",
        "hat",
        "potion of magic"
      ],
      "starting_skills": {
        "SK_CONJURATIONS": 2,
        "SK_DODGING": 2,
        "SK_NECROMANCY": 1,
        "SK_SPELLCASTING": 3,
        "SK_STEALTH": 2,
        "SK_SUMMONINGS": 1,
        "SK_TRANSLOCATIONS": 1
      }
    },
    {
      "id": 14,
      "group": "mage",
      "dcss_enum": "JOB_CONJURER",
      "abbrev": "Cj",
      "name_en": "Conjurer",
      "name_ko": "파괴술사",
      "holo_subtitle": "순수 화력 마력탄·프리즘 포격술사",
      "stats": {
        "str": -1,
        "int": 10,
        "dex": 3
      },
      "weapon_choice": "none",
      "starting_god_id": null,
      "starting_piety": 0,
      "special_rules": [],
      "recommended_species": [
        "sukonbu",
        "boros",
        "duck",
        "35p"
      ],
      "starting_spells": [
        "SPELL_MAGIC_DART",
        "SPELL_SEARING_RAY",
        "SPELL_FULMINANT_PRISM",
        "SPELL_ISKENDERUNS_MYSTIC_BLAST"
      ],
      "starting_equipment": [
        "robe",
        "potion of magic"
      ],
      "starting_skills": {
        "SK_CONJURATIONS": 4,
        "SK_DODGING": 2,
        "SK_SPELLCASTING": 2,
        "SK_STEALTH": 2
      }
    },
    {
      "id": 15,
      "group": "mage",
      "dcss_enum": "JOB_SUMMONER",
      "abbrev": "Su",
      "name_en": "Summoner",
      "name_ko": "소환술사",
      "holo_subtitle": "사역마 군단 지휘 소환사",
      "stats": {
        "str": 0,
        "int": 7,
        "dex": 5
      },
      "weapon_choice": "none",
      "starting_god_id": null,
      "starting_piety": 0,
      "special_rules": [],
      "recommended_species": [
        "sukonbu",
        "poyoyo",
        "nekko",
        "duck"
      ],
      "starting_spells": [
        "SPELL_SUMMON_SMALL_MAMMAL",
        "SPELL_CALL_IMP",
        "SPELL_CALL_CANINE_FAMILIAR",
        "SPELL_SURPRISING_CROCODILE",
        "SPELL_SUMMON_SEISMOSAURUS_EGG"
      ],
      "starting_equipment": [
        "robe",
        "potion of magic"
      ],
      "starting_skills": {
        "SK_DODGING": 2,
        "SK_SPELLCASTING": 2,
        "SK_STEALTH": 2,
        "SK_SUMMONINGS": 4
      }
    },
    {
      "id": 16,
      "group": "mage",
      "dcss_enum": "JOB_FORGEWRIGHT",
      "abbrev": "Fw",
      "name_en": "Forgewright",
      "name_ko": "대장장이 술사",
      "holo_subtitle": "태엽벌·골렘·번개첨탑 공방 포탑술사",
      "stats": {
        "str": 2,
        "int": 7,
        "dex": 3
      },
      "weapon_choice": "none",
      "starting_god_id": null,
      "starting_piety": 0,
      "special_rules": [],
      "recommended_species": [
        "danin",
        "otomo",
        "human",
        "nekko"
      ],
      "starting_spells": [
        "SPELL_KINETIC_GRAPNEL",
        "SPELL_SPIKE_LAUNCHER",
        "SPELL_CLOCKWORK_BEE",
        "SPELL_FORGE_BLAZEHEART_GOLEM",
        "SPELL_FORGE_LIGHTNING_SPIRE"
      ],
      "starting_equipment": [
        "mace tile:wpn_hammer wtile:hammer itemname:hammer",
        "robe",
        "potion of magic"
      ],
      "starting_skills": {
        "SK_DODGING": 2,
        "SK_FORGECRAFT": 4,
        "SK_SPELLCASTING": 2,
        "SK_STEALTH": 2
      }
    },
    {
      "id": 17,
      "group": "mage",
      "dcss_enum": "JOB_NECROMANCER",
      "abbrev": "Ne",
      "name_en": "Necromancer",
      "name_ko": "강령술사",
      "holo_subtitle": "영혼 흡수·언데드 사역 술사",
      "stats": {
        "str": 0,
        "int": 7,
        "dex": 5
      },
      "weapon_choice": "none",
      "starting_god_id": null,
      "starting_piety": 0,
      "special_rules": [],
      "recommended_species": [
        "sukonbu",
        "35p",
        "danin",
        "yorick"
      ],
      "starting_spells": [
        "SPELL_SOUL_SPLINTER",
        "SPELL_GRAVE_CLAW",
        "SPELL_VAMPIRIC_DRAINING",
        "SPELL_ANIMATE_DEAD",
        "SPELL_CURSE_OF_AGONY"
      ],
      "starting_equipment": [
        "dagger",
        "robe",
        "potion of magic"
      ],
      "starting_skills": {
        "SK_DODGING": 2,
        "SK_NECROMANCY": 4,
        "SK_SPELLCASTING": 2,
        "SK_STEALTH": 2
      }
    },
    {
      "id": 18,
      "group": "mage",
      "dcss_enum": "JOB_FIRE_ELEMENTALIST",
      "abbrev": "FE",
      "name_en": "Fire Elementalist",
      "name_ko": "화염술사",
      "holo_subtitle": "여우불·화염파 작열 마법사",
      "stats": {
        "str": 0,
        "int": 7,
        "dex": 5
      },
      "weapon_choice": "none",
      "starting_god_id": null,
      "starting_piety": 0,
      "special_rules": [],
      "recommended_species": [
        "sukonbu",
        "danin",
        "boros",
        "duck",
        "pebble",
        "35p"
      ],
      "starting_spells": [
        "SPELL_FOXFIRE",
        "SPELL_SCORCH",
        "SPELL_BLASTMOTE",
        "SPELL_INNER_FLAME",
        "SPELL_FLAME_WAVE"
      ],
      "starting_equipment": [
        "robe",
        "potion of magic"
      ],
      "starting_skills": {
        "SK_CONJURATIONS": 1,
        "SK_DODGING": 2,
        "SK_FIRE_MAGIC": 3,
        "SK_SPELLCASTING": 2,
        "SK_STEALTH": 2
      }
    },
    {
      "id": 19,
      "group": "mage",
      "dcss_enum": "JOB_ICE_ELEMENTALIST",
      "abbrev": "IE",
      "name_en": "Ice Elementalist",
      "name_ko": "냉기술사",
      "holo_subtitle": "만년설 동결·얼음성벽 수비형 마법사",
      "stats": {
        "str": 0,
        "int": 7,
        "dex": 5
      },
      "weapon_choice": "none",
      "starting_god_id": null,
      "starting_piety": 0,
      "special_rules": [],
      "recommended_species": [
        "pebble",
        "35p",
        "sukonbu",
        "boros"
      ],
      "starting_spells": [
        "SPELL_FREEZE",
        "SPELL_FROZEN_RAMPARTS",
        "SPELL_OZOCUBUS_ARMOUR",
        "SPELL_SUMMON_ICE_BEAST"
      ],
      "starting_equipment": [
        "robe",
        "potion of magic"
      ],
      "starting_skills": {
        "SK_DODGING": 2,
        "SK_ICE_MAGIC": 4,
        "SK_SPELLCASTING": 2,
        "SK_STEALTH": 2
      }
    },
    {
      "id": 20,
      "group": "mage",
      "dcss_enum": "JOB_AIR_ELEMENTALIST",
      "abbrev": "AE",
      "name_en": "Air Elementalist",
      "name_ko": "바람술사",
      "holo_subtitle": "전격·신속·공습 고기동 뇌전술사",
      "stats": {
        "str": 0,
        "int": 7,
        "dex": 5
      },
      "weapon_choice": "none",
      "starting_god_id": null,
      "starting_piety": 0,
      "special_rules": [],
      "recommended_species": [
        "sukonbu",
        "duck",
        "boros",
        "nekko",
        "35p"
      ],
      "starting_spells": [
        "SPELL_SHOCK",
        "SPELL_DISCHARGE",
        "SPELL_SWIFTNESS",
        "SPELL_AIRSTRIKE"
      ],
      "starting_equipment": [
        "robe",
        "potion of magic"
      ],
      "starting_skills": {
        "SK_AIR_MAGIC": 3,
        "SK_CONJURATIONS": 1,
        "SK_DODGING": 2,
        "SK_SPELLCASTING": 2,
        "SK_STEALTH": 2
      }
    },
    {
      "id": 21,
      "group": "mage",
      "dcss_enum": "JOB_EARTH_ELEMENTALIST",
      "abbrev": "EE",
      "name_en": "Earth Elementalist",
      "name_ko": "대지술사",
      "holo_subtitle": "석화·벽통과·거석 포격 대지술사",
      "stats": {
        "str": 0,
        "int": 7,
        "dex": 5
      },
      "weapon_choice": "none",
      "starting_god_id": null,
      "starting_piety": 0,
      "special_rules": [],
      "recommended_species": [
        "sukonbu",
        "nousagi",
        "pebble",
        "takodachi"
      ],
      "starting_spells": [
        "SPELL_SANDBLAST",
        "SPELL_PASSWALL",
        "SPELL_STONE_ARROW",
        "SPELL_PETRIFY",
        "SPELL_BOULDER"
      ],
      "starting_equipment": [
        "robe",
        "potion of magic"
      ],
      "starting_skills": {
        "SK_CONJURATIONS": 1,
        "SK_DODGING": 2,
        "SK_EARTH_MAGIC": 3,
        "SK_SPELLCASTING": 2,
        "SK_STEALTH": 2
      }
    },
    {
      "id": 22,
      "group": "mage",
      "dcss_enum": "JOB_ALCHEMIST",
      "abbrev": "Al",
      "name_en": "Alchemist",
      "name_ko": "연금술사",
      "holo_subtitle": "독안개·수은·유독가스 광역 제압 술사",
      "stats": {
        "str": 0,
        "int": 7,
        "dex": 5
      },
      "weapon_choice": "none",
      "starting_god_id": null,
      "starting_piety": 0,
      "special_rules": [],
      "recommended_species": [
        "sukonbu",
        "nousagi",
        "boros",
        "takodachi",
        "35p"
      ],
      "starting_spells": [
        "SPELL_POISONOUS_VAPOURS",
        "SPELL_MERCURY_ARROW",
        "SPELL_MEPHITIC_CLOUD",
        "SPELL_OLGREBS_TOXIC_RADIANCE",
        "SPELL_STICKY_FLAME"
      ],
      "starting_equipment": [
        "robe",
        "potion of magic"
      ],
      "starting_skills": {
        "SK_ALCHEMY": 3,
        "SK_CONJURATIONS": 1,
        "SK_DODGING": 2,
        "SK_SPELLCASTING": 2,
        "SK_STEALTH": 2
      }
    },
    {
      "id": 23,
      "group": "adventurer",
      "dcss_enum": "JOB_ARTIFICER",
      "abbrev": "Ar",
      "name_en": "Artificer",
      "name_ko": "마도공학자",
      "holo_subtitle": "완드 3종 발동술 만능 기믹 전술가",
      "stats": {
        "str": 4,
        "int": 3,
        "dex": 5
      },
      "weapon_choice": "none",
      "starting_god_id": null,
      "starting_piety": 0,
      "special_rules": [
        "armor_or_dodge_apt_bonus:+1"
      ],
      "recommended_species": [
        "nousagi",
        "otomo",
        "human",
        "danin"
      ],
      "starting_spells": [],
      "starting_equipment": [
        "club",
        "leather armour",
        "wand of flame charges:15",
        "wand of charming charges:15 no_exclude",
        "wand of iceblast charges:5 no_exclude"
      ],
      "starting_skills": {
        "SK_ARMOUR": 1,
        "SK_DODGING": 1,
        "SK_EVOCATIONS": 3,
        "SK_FIGHTING": 1,
        "SK_STEALTH": 1
      }
    },
    {
      "id": 24,
      "group": "adventurer",
      "dcss_enum": "JOB_SHAPESHIFTER",
      "abbrev": "Sh",
      "name_en": "Shapeshifter",
      "name_ko": "변신술사",
      "holo_subtitle": "탈리스만 변신·맨손 격투 특화 (전용 폼 도트 대상)",
      "stats": {
        "str": 6,
        "int": 2,
        "dex": 4
      },
      "weapon_choice": "none",
      "starting_god_id": null,
      "starting_piety": 0,
      "special_rules": [
        "requires_talisman_form_tiles"
      ],
      "recommended_species": [
        "boros",
        "takodachi",
        "chattini",
        "poyoyo"
      ],
      "starting_spells": [],
      "starting_equipment": [
        "animal skin",
        "flux bauble q:3",
        "potion of lignification",
        "quill talisman",
        "protean talisman"
      ],
      "starting_skills": {
        "SK_DODGING": 2,
        "SK_FIGHTING": 2,
        "SK_SHAPESHIFTING": 3,
        "SK_UNARMED_COMBAT": 3
      }
    },
    {
      "id": 25,
      "group": "adventurer",
      "dcss_enum": "JOB_WANDERER",
      "abbrev": "Wn",
      "name_en": "Wanderer",
      "name_ko": "방랑자",
      "holo_subtitle": "랜덤 스탯·장비·스킬 로그라이크 자유 시작",
      "stats": {
        "str": 0,
        "int": 0,
        "dex": 0
      },
      "weapon_choice": "none",
      "starting_god_id": null,
      "starting_piety": 0,
      "special_rules": [
        "procedural_random_start"
      ],
      "recommended_species": [
        "danin",
        "human",
        "watamate",
        "nekko"
      ],
      "starting_spells": [],
      "starting_equipment": [],
      "starting_skills": {}
    },
    {
      "id": 26,
      "group": "adventurer",
      "dcss_enum": "JOB_DELVER",
      "abbrev": "De",
      "name_en": "Delver",
      "name_ko": "심층 탐험가",
      "holo_subtitle": "D:5(굿즈 상점가) 즉발 시작 · 은신 탈출 마스터",
      "stats": {
        "str": 4,
        "int": 2,
        "dex": 6
      },
      "weapon_choice": "plain",
      "starting_god_id": null,
      "starting_piety": 0,
      "special_rules": [
        "start_depth:D:5"
      ],
      "recommended_species": [
        "chattini",
        "nousagi",
        "yorick",
        "boros"
      ],
      "starting_spells": [],
      "starting_equipment": [
        "leather armour",
        "scroll of fog",
        "scroll of revelation",
        "scroll of fear",
        "potion of haste",
        "wand of digging charges:3"
      ],
      "starting_skills": {
        "SK_DODGING": 2,
        "SK_FIGHTING": 3,
        "SK_STEALTH": 5,
        "SK_WEAPON": 2
      }
    }
  ]
};
