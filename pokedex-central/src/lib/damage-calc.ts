import { TYPE_EFFECTIVENESS, NATURES, GAME_ITEMS, type Pokemon, type MoveDetail, type Nature, type GameItem } from "./pokeapi";

export interface StatSet {
  hp: number;
  attack: number;
  defense: number;
  "special-attack": number;
  "special-defense": number;
  speed: number;
  accuracy: number;
  evasion: number;
}


export const DEFAULT_EVS: StatSet = { hp: 0, attack: 0, defense: 0, "special-attack": 0, "special-defense": 0, speed: 0, accuracy: 0, evasion: 0 };
export const DEFAULT_IVS: StatSet = { hp: 31, attack: 31, defense: 31, "special-attack": 31, "special-defense": 31, speed: 31, accuracy: 0, evasion: 0 };
export const DEFAULT_STAGES: StatSet = { hp: 0, attack: 0, defense: 0, "special-attack": 0, "special-defense": 0, speed: 0, accuracy: 0, evasion: 0 };

export function getNatureMultiplier(nature: Nature, stat: string): number {
  if (stat === "hp") return 1;
  if (nature.plus === stat) return 1.1;
  if (nature.minus === stat) return 0.9;
  return 1;
}

export function calculateStat(
  base: number, iv: number, ev: number, level: number, natureMult: number, isHp: boolean
): number {
  const statPoints = ev;
  if (isHp) {
    if (base === 1) return 1; // Shedinja
    return Math.floor((2 * base + iv) * level / 100) + level + 10 + statPoints;
  }
  return Math.floor((Math.floor((2 * base + iv) * level / 100) + 5 + statPoints) * natureMult);
}

export function getStageMultiplier(stage: number): number {
  if (stage >= 0) return (2 + stage) / 2;
  return 2 / (2 - stage);
}

export function getTypeEffectiveness(moveType: string, defenderTypes: string[]): number {
  let mult = 1;
  defenderTypes.forEach((defType) => {
    const eff = TYPE_EFFECTIVENESS[moveType]?.[defType];
    if (eff !== undefined) mult *= eff;
  });
  return mult;
}

// --- Interfaces y tipos ---
export interface DamageCalcParams {
  attacker: Pokemon;
  defender: Pokemon;
  move: MoveDetail;
  attackerLevel: number;
  defenderLevel: number;
  attackerNature: Nature;
  defenderNature: Nature;
  attackerEvs: StatSet;
  defenderEvs: StatSet;
  attackerIvs: StatSet;
  defenderIvs: StatSet;
  attackerStages: StatSet;
  defenderStages: StatSet;
  attackerItem: GameItem;
  defenderItem: GameItem;
  isCritical: boolean;
  // Optional for status/accuracy logic
  attackerStatus?: string;
  defenderStatus?: string;
  attackerAccuracyStage?: number;
  defenderEvasionStage?: number;
  // Estados secundarios
  attackerSecondaryStatus?: string[];
  defenderSecondaryStatus?: string[];
  // Abilities
  attackerAbility?: string;
  defenderAbility?: string;
  // Weather
  weather?: string;
  // Terrain
  terrain?: string;
  // Translations
  t?: any;
}

export interface DamageResult {
  min: number;
  max: number;
  defenderMaxHp: number;
  minPercent: number;
  maxPercent: number;
  hitsToKo: number;
  effectiveness: number;
  attackerEffStat: number;
  defenderEffStat: number;
  hitChance: number; // Probability (0-1)
}

/**
 * Calculates damage and hit probability, including status effects like burn and stat drops.
 */
export function calculateDamage(params: DamageCalcParams): DamageResult {
  const {
    attacker, defender, move, attackerLevel, defenderLevel,
    attackerNature, defenderNature, attackerEvs, defenderEvs,
    attackerIvs, defenderIvs, attackerStages, defenderStages,
    attackerItem, defenderItem, isCritical,
    attackerStatus,
    defenderStatus,
    attackerAccuracyStage,
    defenderEvasionStage,
    // Nuevo: estados secundarios
    attackerSecondaryStatus,
    defenderSecondaryStatus,
    attackerAbility,
    defenderAbility,
    weather,
    terrain,
  } = params as any;

  let currentMove = { ...move };

    if (!currentMove.power || currentMove.power === 0) {
        const defenderHpBase = defender.stats.find((s) => s.stat.name === "hp")!.base_stat;
        const defenderMaxHp = calculateStat(defenderHpBase, defenderIvs.hp, defenderEvs.hp, defenderLevel, 1, true);
        return { min: 0, max: 0, defenderMaxHp, minPercent: 0, maxPercent: 0, hitsToKo: Infinity, effectiveness: 1, attackerEffStat: 0, defenderEffStat: 0, hitChance: 1 };
    }

  const isPhysical = currentMove.damage_class.name === "physical";
  const atkStatName = isPhysical ? "attack" : "special-attack";
  const defStatName = isPhysical ? "defense" : "special-defense";

  const atkBase = attacker.stats.find((s) => s.stat.name === atkStatName)!.base_stat;
  const defBase = defender.stats.find((s) => s.stat.name === defStatName)!.base_stat;
  const hpBase = defender.stats.find((s) => s.stat.name === "hp")!.base_stat;

  const atkNatureMult = getNatureMultiplier(attackerNature, atkStatName);
  const defNatureMult = getNatureMultiplier(defenderNature, defStatName);


    let atkStat = calculateStat(atkBase, attackerIvs[atkStatName], attackerEvs[atkStatName], attackerLevel, atkNatureMult, false);
    let defStat = calculateStat(defBase, defenderIvs[defStatName], defenderEvs[defStatName], defenderLevel, defNatureMult, false);
    const defenderMaxHp = calculateStat(hpBase, defenderIvs.hp, defenderEvs.hp, defenderLevel, 1, true);

    // Stat stages
    const atkStage = attackerStages[atkStatName];
    const defStage = defenderStages[defStatName];
    atkStat = Math.floor(atkStat * getStageMultiplier(isCritical ? Math.max(0, atkStage) : atkStage));
    defStat = Math.floor(defStat * getStageMultiplier(isCritical ? Math.min(0, defStage) : defStage));

    // Item modifiers on stats
    if (attackerItem.atkMod && isPhysical) atkStat = Math.floor(atkStat * attackerItem.atkMod);
    if (attackerItem.spaMod && !isPhysical) atkStat = Math.floor(atkStat * attackerItem.spaMod);
    if (defenderItem.defMod && isPhysical) defStat = Math.floor(defStat * defenderItem.defMod);
    if (defenderItem.spdMod && !isPhysical) defStat = Math.floor(defStat * defenderItem.spdMod);

    // --- Ability modifiers on stats ---
    const atkAbility = (attackerAbility || "").toLowerCase();
    const defAbility = (defenderAbility || "").toLowerCase();

    // Huge Power / Pure Power: ×2 physical Attack
    if ((atkAbility === "huge-power" || atkAbility === "pure-power") && isPhysical) {
      atkStat = Math.floor(atkStat * 2);
    }
    // Hustle: ×1.5 physical Attack
    if (atkAbility === "hustle" && isPhysical) {
      atkStat = Math.floor(atkStat * 1.5);
    }
    // Guts: ×1.5 Attack when statused (physical)
    if (atkAbility === "guts" && isPhysical && attackerStatus && attackerStatus !== "none") {
      atkStat = Math.floor(atkStat * 1.5);
    }
    // Marvel Scale: ×1.5 Defense when defender is statused
    if (defAbility === "marvel-scale" && isPhysical && defenderStatus && defenderStatus !== "none") {
      defStat = Math.floor(defStat * 1.5);
    }
    // Fur Coat: ×2 physical Defense
    if (defAbility === "fur-coat" && isPhysical) {
      defStat = Math.floor(defStat * 2);
    }
    // Ice Scales: ×0.5 special damage (halves special attack effectively)
    if (defAbility === "ice-scales" && !isPhysical) {
      defStat = Math.floor(defStat * 2);
    }

    // --- Weather stat modifiers ---
    const w = (weather || "none").toLowerCase();
    const defTypes = defender.types.map((t: any) => t.type.name);
    // Sandstorm: Rock-type defenders get ×1.5 SpDef
    if (w === "sand" && !isPhysical && defTypes.includes("rock")) {
      defStat = Math.floor(defStat * 1.5);
    }
    // Snow: Ice-type defenders get ×1.5 Def
    if (w === "snow" && isPhysical && defTypes.includes("ice")) {
      defStat = Math.floor(defStat * 1.5);
    }

    // Burn penalty (halve physical damage unless attacker has Guts ability)
    let burnPenalty = 1;
    if (isPhysical && attackerStatus === "burn" && atkAbility !== "guts") {
      burnPenalty = 0.5;
    }

    // Base damage — Gen 5+ standard formula:
    // floor( floor( (floor(2*L/5) + 2) * Power * Atk / Def ) / 50 ) + 2
    const levelFactor = Math.floor(2 * attackerLevel / 5) + 2;
    const baseDamage = Math.floor(Math.floor(levelFactor * currentMove.power * atkStat / defStat) / 50) + 2;


    // STAB
    const attackerTypes = attacker.types.map((t) => t.type.name);
    let stab = attackerTypes.includes(currentMove.type.name) ? 1.5 : 1;
    // Protean / Libero: always STAB
    if ((atkAbility === "protean" || atkAbility === "libero") && stab === 1) stab = 1.5;
    // Adaptability: STAB becomes 2.0
    if (atkAbility === "adaptability" && stab >= 1.5) stab = 2.0;

    // --- "ize" abilities: Normal-type moves become another type ---
    // Dragonize: Normal → Dragon (like Aerilate/Pixilate/Refrigerate/Galvanize)
    if (atkAbility === "dragonize" && currentMove.type.name === "normal") {
      currentMove = { ...currentMove, type: { ...currentMove.type, name: "dragon" } };
      stab = atkAbility === "adaptability" ? 2.0 : 1.2;  // 1.2× boost + STAB if Dragon type
      if (attackerTypes.includes("dragon")) stab = atkAbility === "adaptability" ? 2.0 : 1.5 * 1.2;
    }
    // Spicy Spray: Normal → Fire (same pattern)
    if (atkAbility === "spicy-spray" && currentMove.type.name === "normal") {
      currentMove = { ...currentMove, type: { ...currentMove.type, name: "fire" } };
      stab = 1.2;
      if (attackerTypes.includes("fire")) stab = 1.5 * 1.2;
    }

    // Type effectiveness
    const defenderTypes = defender.types.map((t) => t.type.name);
    let effectiveness = getTypeEffectiveness(currentMove.type.name, defenderTypes);

    // --- Ability immunities and type modifications ---
    // Levitate: immune to Ground
    if (defAbility === "levitate" && currentMove.type.name === "ground") effectiveness = 0;
    // Flash Fire: immune to Fire
    if (defAbility === "flash-fire" && currentMove.type.name === "fire") effectiveness = 0;
    // Water Absorb / Volt Absorb / Motor Drive / Lightning Rod / Storm Drain / Dry Skin (fire excluded)
    if ((defAbility === "water-absorb" || defAbility === "storm-drain") && currentMove.type.name === "water") effectiveness = 0;
    if ((defAbility === "volt-absorb" || defAbility === "lightning-rod" || defAbility === "motor-drive") && currentMove.type.name === "electric") effectiveness = 0;
    if (defAbility === "sap-sipper" && currentMove.type.name === "grass") effectiveness = 0;
    // Thick Fat: ×0.5 damage from Fire/Ice
    if (defAbility === "thick-fat" && (currentMove.type.name === "fire" || currentMove.type.name === "ice")) effectiveness *= 0.5;
    // Dry Skin: immune to Water, weak to Fire
    if (defAbility === "dry-skin" && currentMove.type.name === "water") effectiveness = 0;
    if (defAbility === "dry-skin" && currentMove.type.name === "fire") effectiveness *= 1.25;
    // Wonder Guard: only super effective moves hit
    if (defAbility === "wonder-guard" && effectiveness <= 1) effectiveness = 0;

    // Critical
    let critMod = isCritical ? 1.5 : 1;
    // Sniper: crits do ×2.25 instead of ×1.5
    if (atkAbility === "sniper" && isCritical) critMod = 2.25;

    // Item damage mods
    let itemDamageMod = 1;
    if (attackerItem.damageMod) itemDamageMod *= attackerItem.damageMod;
    if (attackerItem.physicalMod && isPhysical) itemDamageMod *= attackerItem.physicalMod;
    if (attackerItem.specialMod && !isPhysical) itemDamageMod *= attackerItem.specialMod;
    if (attackerItem.superEffectiveMod && effectiveness > 1) itemDamageMod *= attackerItem.superEffectiveMod;

    // --- Ability damage modifiers ---
    let abilityDamageMod = 1;
    // Technician: ×1.5 for moves with base power ≤60
    if (atkAbility === "technician" && currentMove.power && currentMove.power <= 60) abilityDamageMod *= 1.5;
    // Tinted Lens: not-very-effective moves deal ×2
    if (atkAbility === "tinted-lens" && effectiveness > 0 && effectiveness < 1) abilityDamageMod *= 2;
    // Sheer Force: ×1.3 for moves with secondary effects (meta.category includes "ailment" or has flinch/stat chances)
    const hasSecondaryEffect = currentMove.meta && (
      (currentMove.meta.ailment?.name && currentMove.meta.ailment.name !== "none") ||
      currentMove.meta.flinch_chance > 0 ||
      currentMove.meta.stat_chance > 0 ||
      (currentMove.stat_changes && currentMove.stat_changes.length > 0)
    );
    if (atkAbility === "sheer-force" && hasSecondaryEffect) abilityDamageMod *= 1.3;
    // Iron Fist: ×1.2 for punch moves
    const punchMoves = ["mega-punch","fire-punch","ice-punch","thunder-punch","mach-punch","focus-punch","comet-punch","dizzy-punch","drain-punch","dynamic-punch","bullet-punch","hammer-arm","power-up-punch","shadow-punch","sky-uppercut","meteor-mash","plasma-fists","surging-strikes","wicked-blow"];
    if (atkAbility === "iron-fist" && punchMoves.includes(currentMove.name)) abilityDamageMod *= 1.2;
    // Strong Jaw: ×1.5 for bite moves
    const biteMoves = ["bite","crunch","fire-fang","ice-fang","thunder-fang","poison-fang","hyper-fang","psychic-fangs","fishious-rend","jaw-lock"];
    if (atkAbility === "strong-jaw" && biteMoves.includes(currentMove.name)) abilityDamageMod *= 1.5;
    // Mega Launcher: ×1.5 for pulse/aura moves
    const pulseMoves = ["aura-sphere","dark-pulse","dragon-pulse","water-pulse","heal-pulse","origin-pulse","terrain-pulse"];
    if (atkAbility === "mega-launcher" && pulseMoves.includes(currentMove.name)) abilityDamageMod *= 1.5;
    // Reckless: ×1.2 for recoil moves
    if (atkAbility === "reckless" && currentMove.meta && currentMove.meta.drain < 0) abilityDamageMod *= 1.2;
    // Steelworker: ×1.5 for Steel moves
    if (atkAbility === "steelworker" && currentMove.type.name === "steel") abilityDamageMod *= 1.5;
    // Neuroforce: ×1.25 for super effective moves
    if (atkAbility === "neuroforce" && effectiveness > 1) abilityDamageMod *= 1.25;
    // Dark Aura: ×1.33 for Dark moves (any pokémon on field)
    if (atkAbility === "dark-aura" && currentMove.type.name === "dark") abilityDamageMod *= 1.33;
    // Fairy Aura: ×1.33 for Fairy moves
    if (atkAbility === "fairy-aura" && currentMove.type.name === "fairy") abilityDamageMod *= 1.33;
    // Heatproof: ×0.5 Fire damage
    if (defAbility === "heatproof" && currentMove.type.name === "fire") abilityDamageMod *= 0.5;
    // Fluffy: ×0.5 contact damage, ×2 Fire damage
    if (defAbility === "fluffy" && currentMove.type.name === "fire") abilityDamageMod *= 2;
    // Multiscale / Shadow Shield: ×0.5 at full HP (we assume full HP for defender)
    if (defAbility === "multiscale" || defAbility === "shadow-shield") abilityDamageMod *= 0.5;
    // Filter / Solid Rock / Prism Armor: super effective moves do ×0.75
    if ((defAbility === "filter" || defAbility === "solid-rock" || defAbility === "prism-armor") && effectiveness > 1) abilityDamageMod *= 0.75;

    // --- Champions mega abilities ---
    // Mega Sol: ×1.3 boost to Grass & Fire moves (sun-empowered ability)
    if (atkAbility === "mega-sol" && (currentMove.type.name === "grass" || currentMove.type.name === "fire")) abilityDamageMod *= 1.3;
    // Piercing Drill: contact moves bypass Protect (modeled as ×1.0, no damage change — but ignore Filter/Solid Rock)
    // Already handled: moves hit through protect. For simplicity we give a small accuracy bonus handled below.
    // Unseen Fist: contact moves bypass Protect (same pattern as Piercing Drill — modeled in hit logic)
    // Berserk: ×1.5 SpA when HP < 50% (we assume full HP, so no effect by default)
    // Bulletproof: immune to ball/bomb moves
    const bulletMoves = ["shadow-ball","sludge-bomb","energy-ball","focus-blast","aura-sphere","weather-ball","electro-ball","gyro-ball","ice-ball","mist-ball","acid-spray","seed-bomb","mud-bomb","octazooka","barrage","egg-bomb","zap-cannon","magnet-bomb","rock-wrecker"];
    if (defAbility === "bulletproof" && bulletMoves.includes(currentMove.name)) effectiveness = 0;
    // Infiltrator: ignore Light Screen / Reflect (modeled as ignoring the 0.5× screen reduction — no stat change needed in this calc since we don't model screens)

    // --- Weather damage modifiers ---
    let weatherMod = 1;
    // Sun: Fire ×1.5, Water ×0.5
    if (w === "sun") {
      if (currentMove.type.name === "fire") weatherMod *= 1.5;
      if (currentMove.type.name === "water") weatherMod *= 0.5;
    }
    // Rain: Water ×1.5, Fire ×0.5
    if (w === "rain") {
      if (currentMove.type.name === "water") weatherMod *= 1.5;
      if (currentMove.type.name === "fire") weatherMod *= 0.5;
    }

    // --- Terrain damage modifiers ---
    // Terrains boost grounded Pokémon's matching-type moves by ×1.3 (Gen 8+)
    // and Misty Terrain halves Dragon-type damage.
    // We assume both combatants are grounded (no Levitate/Flying check for simplicity).
    const ter = (terrain || "none").toLowerCase();
    let terrainMod = 1;
    if (ter === "electric" && currentMove.type.name === "electric") terrainMod *= 1.3;
    if (ter === "grassy" && currentMove.type.name === "grass") terrainMod *= 1.3;
    if (ter === "psychic" && currentMove.type.name === "psychic") terrainMod *= 1.3;
    if (ter === "misty" && currentMove.type.name === "dragon") terrainMod *= 0.5;

    const modifier = stab * effectiveness * critMod * itemDamageMod * burnPenalty * abilityDamageMod * weatherMod * terrainMod;

    const max = Math.floor(baseDamage * modifier);
    const min = Math.floor(baseDamage * modifier * 0.85);

    const minPercent = defenderMaxHp > 0 ? (min / defenderMaxHp) * 100 : 0;
    const maxPercent = defenderMaxHp > 0 ? (max / defenderMaxHp) * 100 : 0;

    // Hits to KO (using average damage)
    const avgDamage = (min + max) / 2;
    const hitsToKo = avgDamage > 0 ? Math.ceil(defenderMaxHp / avgDamage) : Infinity;

    // --- Hit probability calculation ---
    // Move accuracy (null means always hits)
    let moveAccuracy = currentMove.accuracy ?? 100;

    // Accuracy/evasion stages
    // Formula: https://bulbapedia.bulbagarden.net/wiki/Accuracy#Stage_multipliers
    const stageTable = [3/9, 3/8, 3/7, 3/6, 3/5, 3/4, 3/3, 4/3, 5/3, 6/3, 7/3, 8/3, 9/3];
    // Clamp stages to [-6, 6]
    const accStage = Math.max(-6, Math.min(6, attackerAccuracyStage));
    const evaStage = Math.max(-6, Math.min(6, defenderEvasionStage));
    // Stage index: 6 + stage
    const accMult = stageTable[6 + accStage];
    const evaMult = stageTable[6 + evaStage];
    let hitChance = (moveAccuracy / 100) * (accMult / evaMult);

    // Hustle: 0.8× accuracy on physical moves
    if (atkAbility === "hustle" && isPhysical) {
      hitChance *= 0.8;
    }
    // Compound Eyes: 1.3× accuracy
    if (atkAbility === "compound-eyes") {
      hitChance *= 1.3;
    }
    // No Guard: always hits
    if (atkAbility === "no-guard" || defAbility === "no-guard") {
      hitChance = 1;
    }

    // Status effects
    // Paralysis: 25% chance to be fully paralyzed (Gen 7+)
    if (attackerStatus === "paralysis") {
        hitChance *= 0.75;
    }
    // Sleep/freeze: can't attack at all (simplified)
    if (attackerStatus === "sleep" || attackerStatus === "freeze") {
        hitChance = 0;
    }

    // --- Estados secundarios ---
    if (Array.isArray(attackerSecondaryStatus)) {
      // Confundido: 50% de fallar
      if (attackerSecondaryStatus.includes("confused")) {
        hitChance *= 0.5;
      }
      // Enamorado: 50% de fallar
      if (attackerSecondaryStatus.includes("infatuated")) {
        hitChance *= 0.5;
      }
    }

    // Clamp to [0,1]
    hitChance = Math.max(0, Math.min(1, hitChance));

    return {
      min, max, defenderMaxHp,
      minPercent, maxPercent, hitsToKo,
      effectiveness,
      attackerEffStat: atkStat,
      defenderEffStat: defStat,
      hitChance,
    };
}

export function getEffectivenessLabel(eff: number, t?: any): string {
    if (!t) {
        if (eff === 0) return "NO EFFECT";
        if (eff < 1) return "NOT VERY EFFECTIVE";
        if (eff > 1) return "SUPER EFFECTIVE";
        return "NEUTRAL";
    }
    if (eff === 0) return t?.calc?.noEffectLabel || "NO EFFECT";
    if (eff < 1) return t?.calc?.notVeryEffLabel || "NOT VERY EFFECTIVE";
    if (eff > 1) return t?.calc?.superEffLabel || "SUPER EFFECTIVE";
    return t?.calc?.neutralLabel || "NEUTRAL";
}

export function getKoLabel(hits: number, t?: any): string {
  if (hits === Infinity) return "—";
  if (hits === 1) return t?.calc?.ohkoLabel || "GUARANTEED OHKO";
  return `${hits}HKO`;
}
