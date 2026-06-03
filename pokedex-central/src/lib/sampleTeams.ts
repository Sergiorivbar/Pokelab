import { TeamResponse } from "./api";

// We mock TeamResponse objects so they can be loaded exactly like saved teams
export const SAMPLE_TEAMS: TeamResponse[] = [
  {
    id: -1,
    name: "VGC 2024: Tailwind Hyper Offense",
    format: "vgc",
    membersJson: JSON.stringify([
      { id: 987, name: "Flutter Mane", types: ["ghost", "fairy"], nature: "Timid", ability: "Protosynthesis", item: "Choice Specs", evs: { hp: 4, atk: 0, def: 0, spAtk: 252, spDef: 0, speed: 252 }, moves: ["Moonblast", "Shadow Ball", "Dazzling Gleam", "Icy Wind"], level: 50 },
      { id: 1004, name: "Chi-Yu", types: ["dark", "fire"], nature: "Timid", ability: "Beads of Ruin", item: "Life Orb", evs: { hp: 4, atk: 0, def: 0, spAtk: 252, spDef: 0, speed: 252 }, moves: ["Heat Wave", "Snarl", "Dark Pulse", "Protect"], level: 50 },
      { id: 641, name: "Tornadus", types: ["flying"], nature: "Timid", ability: "Prankster", item: "Covert Cloak", evs: { hp: 252, atk: 0, def: 4, spAtk: 0, spDef: 0, speed: 252 }, moves: ["Tailwind", "Bleakwind Storm", "Taunt", "Protect"], level: 50 },
      { id: 1017, name: "Ogerpon (Wellspring)", types: ["grass", "water"], nature: "Jolly", ability: "Water Absorb", item: "Wellspring Mask", evs: { hp: 252, atk: 4, def: 0, spAtk: 0, spDef: 0, speed: 252 }, moves: ["Ivy Cudgel", "Horn Leech", "Spiky Shield", "Follow Me"], level: 50 },
      { id: 727, name: "Incineroar", types: ["fire", "dark"], nature: "Careful", ability: "Intimidate", item: "Sitrus Berry", evs: { hp: 252, atk: 0, def: 100, spAtk: 0, spDef: 156, speed: 0 }, moves: ["Fake Out", "Flare Blitz", "Parting Shot", "Knock Off"], level: 50 },
      { id: 1021, name: "Raging Bolt", types: ["electric", "dragon"], nature: "Modest", ability: "Protosynthesis", item: "Booster Energy", evs: { hp: 252, atk: 0, def: 0, spAtk: 252, spDef: 4, speed: 0 }, moves: ["Thunderclap", "Dragon Pulse", "Volt Switch", "Protect"], level: 50 }
    ]),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: -2,
    name: "Smogon OU: Classic Balance",
    format: "smogonOu",
    membersJson: JSON.stringify([
      { id: 984, name: "Great Tusk", types: ["ground", "fighting"], nature: "Impish", ability: "Protosynthesis", item: "Leftovers", evs: { hp: 252, atk: 0, def: 252, spAtk: 0, spDef: 4, speed: 0 }, moves: ["Earthquake", "Close Combat", "Knock Off", "Rapid Spin"], level: 100 },
      { id: 1000, name: "Gholdengo", types: ["steel", "ghost"], nature: "Timid", ability: "Good as Gold", item: "Air Balloon", evs: { hp: 0, atk: 0, def: 0, spAtk: 252, spDef: 4, speed: 252 }, moves: ["Make It Rain", "Shadow Ball", "Nasty Plot", "Recover"], level: 100 },
      { id: 983, name: "Kingambit", types: ["dark", "steel"], nature: "Adamant", ability: "Supreme Overlord", item: "Black Glasses", evs: { hp: 252, atk: 252, def: 0, spAtk: 0, spDef: 4, speed: 0 }, moves: ["Kowtow Cleave", "Iron Head", "Sucker Punch", "Swords Dance"], level: 100 },
      { id: 887, name: "Dragapult", types: ["dragon", "ghost"], nature: "Timid", ability: "Infiltrator", item: "Choice Specs", evs: { hp: 0, atk: 0, def: 0, spAtk: 252, spDef: 4, speed: 252 }, moves: ["Shadow Ball", "Draco Meteor", "U-turn", "Flamethrower"], level: 100 },
      { id: 823, name: "Corviknight", types: ["flying", "steel"], nature: "Careful", ability: "Pressure", item: "Rocky Helmet", evs: { hp: 252, atk: 0, def: 4, spAtk: 0, spDef: 252, speed: 0 }, moves: ["Brave Bird", "Roost", "Defog", "U-turn"], level: 100 },
      { id: 479, name: "Rotom (Wash)", types: ["electric", "water"], nature: "Calm", ability: "Levitate", item: "Leftovers", evs: { hp: 252, atk: 0, def: 0, spAtk: 0, spDef: 252, speed: 4 }, moves: ["Hydro Pump", "Volt Switch", "Will-O-Wisp", "Protect"], level: 100 }
    ]),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: -3,
    name: "Singles: Rain Sweepers",
    format: "singles",
    membersJson: JSON.stringify([
      { id: 279, name: "Pelipper", types: ["water", "flying"], nature: "Bold", ability: "Drizzle", item: "Damp Rock", evs: { hp: 252, atk: 0, def: 252, spAtk: 0, spDef: 4, speed: 0 }, moves: ["Hurricane", "Surf", "Roost", "U-turn"], level: 100 },
      { id: 846, name: "Barraskewda", types: ["water"], nature: "Adamant", ability: "Swift Swim", item: "Choice Band", evs: { hp: 0, atk: 252, def: 0, spAtk: 0, spDef: 4, speed: 252 }, moves: ["Liquidation", "Flip Turn", "Close Combat", "Aqua Jet"], level: 100 },
      { id: 1018, name: "Archaludon", types: ["steel", "dragon"], nature: "Modest", ability: "Stamina", item: "Assault Vest", evs: { hp: 252, atk: 0, def: 0, spAtk: 252, spDef: 4, speed: 0 }, moves: ["Electro Shot", "Flash Cannon", "Draco Meteor", "Body Press"], level: 100 },
      { id: 591, name: "Amoonguss", types: ["grass", "poison"], nature: "Bold", ability: "Regenerator", item: "Rocky Helmet", evs: { hp: 252, atk: 0, def: 252, spAtk: 0, spDef: 4, speed: 0 }, moves: ["Spore", "Giga Drain", "Clear Smog", "Synthesis"], level: 100 },
      { id: 892, name: "Urshifu (Rapid Strike)", types: ["fighting", "water"], nature: "Jolly", ability: "Unseen Fist", item: "Punching Glove", evs: { hp: 0, atk: 252, def: 0, spAtk: 0, spDef: 4, speed: 252 }, moves: ["Surging Strikes", "Close Combat", "Aqua Jet", "U-turn"], level: 100 },
      { id: 812, name: "Rillaboom", types: ["grass"], nature: "Adamant", ability: "Grassy Surge", item: "Miracle Seed", evs: { hp: 252, atk: 252, def: 0, spAtk: 0, spDef: 4, speed: 0 }, moves: ["Grassy Glide", "Wood Hammer", "Knock Off", "U-turn"], level: 100 }
    ]),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: -4,
    name: "VGC 2024: Trick Room",
    format: "vgc",
    membersJson: JSON.stringify([
      { id: 901, name: "Ursaluna (Bloodmoon)", types: ["ground", "normal"], nature: "Quiet", ability: "Mind's Eye", item: "Silk Scarf", evs: { hp: 252, atk: 0, def: 0, spAtk: 252, spDef: 4, speed: 0 }, moves: ["Blood Moon", "Earth Power", "Hyper Voice", "Protect"], level: 50 },
      { id: 856, name: "Hatterene", types: ["psychic", "fairy"], nature: "Quiet", ability: "Magic Bounce", item: "Life Orb", evs: { hp: 252, atk: 0, def: 0, spAtk: 252, spDef: 4, speed: 0 }, moves: ["Trick Room", "Dazzling Gleam", "Psychic", "Protect"], level: 50 },
      { id: 591, name: "Amoonguss", types: ["grass", "poison"], nature: "Sassy", ability: "Regenerator", item: "Sitrus Berry", evs: { hp: 252, atk: 0, def: 156, spAtk: 0, spDef: 100, speed: 0 }, moves: ["Spore", "Rage Powder", "Pollen Puff", "Protect"], level: 50 },
      { id: 727, name: "Incineroar", types: ["fire", "dark"], nature: "Brave", ability: "Intimidate", item: "Safety Goggles", evs: { hp: 252, atk: 252, def: 4, spAtk: 0, spDef: 0, speed: 0 }, moves: ["Fake Out", "Flare Blitz", "Knock Off", "Parting Shot"], level: 50 },
      { id: 485, name: "Heatran", types: ["fire", "steel"], nature: "Quiet", ability: "Flash Fire", item: "Leftovers", evs: { hp: 252, atk: 0, def: 0, spAtk: 252, spDef: 4, speed: 0 }, moves: ["Heat Wave", "Earth Power", "Flash Cannon", "Protect"], level: 50 },
      { id: 298, name: "Azurill", types: ["normal", "fairy"], nature: "Brave", ability: "Huge Power", item: "Sitrus Berry", evs: { hp: 252, atk: 252, def: 4, spAtk: 0, spDef: 0, speed: 0 }, moves: ["Play Rough", "Liquidation", "Aqua Jet", "Protect"], level: 50 } // Azumarill really but mocked
    ]),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];
