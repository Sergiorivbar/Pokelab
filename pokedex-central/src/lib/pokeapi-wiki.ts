const BASE_URL = "https://pokeapi.co/api/v2";

export interface Region {
  id: number;
  name: string;
  locations: { name: string; url: string }[];
  pokedexes: { name: string; url: string }[];
  main_generation: { name: string; url: string } | null;
}

export interface Location {
  id: number;
  name: string;
  region: { name: string; url: string } | null;
  areas: { name: string; url: string }[];
  game_indices: { game_index: number; generation: { name: string } }[];
}

export interface LocationArea {
  id: number;
  name: string;
  location: { name: string };
  pokemon_encounters: {
    pokemon: { name: string; url: string };
    version_details: {
      version: { name: string };
      max_chance: number;
      encounter_details: { min_level: number; max_level: number; method: { name: string } }[];
    }[];
  }[];
}

// Gym leaders
export interface GymLeader {
  name: string;
  type: string;
  badge: string;
  region: string;
  generation: string;
  pokemon: string[];
}

export const GYM_LEADERS: GymLeader[] = [
  // Gen I - Kanto
  { name: "Brock", type: "rock", badge: "Boulder", region: "Kanto", generation: "Gen I", pokemon: ["Geodude", "Onix"] },
  { name: "Misty", type: "water", badge: "Cascade", region: "Kanto", generation: "Gen I", pokemon: ["Staryu", "Starmie"] },
  { name: "Lt. Surge", type: "electric", badge: "Thunder", region: "Kanto", generation: "Gen I", pokemon: ["Voltorb", "Pikachu", "Raichu"] },
  { name: "Erika", type: "grass", badge: "Rainbow", region: "Kanto", generation: "Gen I", pokemon: ["Victreebel", "Tangela", "Vileplume"] },
  { name: "Koga", type: "poison", badge: "Soul", region: "Kanto", generation: "Gen I", pokemon: ["Koffing", "Muk", "Weezing"] },
  { name: "Sabrina", type: "psychic", badge: "Marsh", region: "Kanto", generation: "Gen I", pokemon: ["Kadabra", "Mr. Mime", "Alakazam"] },
  { name: "Blaine", type: "fire", badge: "Volcano", region: "Kanto", generation: "Gen I", pokemon: ["Growlithe", "Ponyta", "Rapidash", "Arcanine"] },
  { name: "Giovanni", type: "ground", badge: "Earth", region: "Kanto", generation: "Gen I", pokemon: ["Rhyhorn", "Dugtrio", "Nidoqueen", "Nidoking", "Rhydon"] },
  // Gen II - Johto
  { name: "Falkner", type: "flying", badge: "Zephyr", region: "Johto", generation: "Gen II", pokemon: ["Pidgey", "Pidgeotto"] },
  { name: "Bugsy", type: "bug", badge: "Hive", region: "Johto", generation: "Gen II", pokemon: ["Metapod", "Kakuna", "Scyther"] },
  { name: "Whitney", type: "normal", badge: "Plain", region: "Johto", generation: "Gen II", pokemon: ["Clefairy", "Miltank"] },
  { name: "Morty", type: "ghost", badge: "Fog", region: "Johto", generation: "Gen II", pokemon: ["Gastly", "Haunter", "Gengar"] },
  { name: "Chuck", type: "fighting", badge: "Storm", region: "Johto", generation: "Gen II", pokemon: ["Primeape", "Poliwrath"] },
  { name: "Jasmine", type: "steel", badge: "Mineral", region: "Johto", generation: "Gen II", pokemon: ["Magnemite", "Steelix"] },
  { name: "Pryce", type: "ice", badge: "Glacier", region: "Johto", generation: "Gen II", pokemon: ["Seel", "Dewgong", "Piloswine"] },
  { name: "Clair", type: "dragon", badge: "Rising", region: "Johto", generation: "Gen II", pokemon: ["Dragonair", "Kingdra"] },
  // Gen III - Hoenn
  { name: "Roxanne", type: "rock", badge: "Stone", region: "Hoenn", generation: "Gen III", pokemon: ["Geodude", "Nosepass"] },
  { name: "Brawly", type: "fighting", badge: "Knuckle", region: "Hoenn", generation: "Gen III", pokemon: ["Machop", "Makuhita"] },
  { name: "Wattson", type: "electric", badge: "Dynamo", region: "Hoenn", generation: "Gen III", pokemon: ["Voltorb", "Magneton", "Manectric"] },
  { name: "Flannery", type: "fire", badge: "Heat", region: "Hoenn", generation: "Gen III", pokemon: ["Numel", "Slugma", "Torkoal"] },
  { name: "Norman", type: "normal", badge: "Balance", region: "Hoenn", generation: "Gen III", pokemon: ["Spinda", "Vigoroth", "Slaking"] },
  { name: "Winona", type: "flying", badge: "Feather", region: "Hoenn", generation: "Gen III", pokemon: ["Swellow", "Pelipper", "Skarmory", "Altaria"] },
  { name: "Tate & Liza", type: "psychic", badge: "Mind", region: "Hoenn", generation: "Gen III", pokemon: ["Solrock", "Lunatone"] },
  { name: "Wallace", type: "water", badge: "Rain", region: "Hoenn", generation: "Gen III", pokemon: ["Luvdisc", "Whiscash", "Sealeo", "Seaking", "Milotic"] },
  // Gen IV - Sinnoh
  { name: "Roark", type: "rock", badge: "Coal", region: "Sinnoh", generation: "Gen IV", pokemon: ["Geodude", "Onix", "Cranidos"] },
  { name: "Gardenia", type: "grass", badge: "Forest", region: "Sinnoh", generation: "Gen IV", pokemon: ["Cherubi", "Turtwig", "Roserade"] },
  { name: "Maylene", type: "fighting", badge: "Cobble", region: "Sinnoh", generation: "Gen IV", pokemon: ["Meditite", "Machoke", "Lucario"] },
  { name: "Crasher Wake", type: "water", badge: "Fen", region: "Sinnoh", generation: "Gen IV", pokemon: ["Gyarados", "Quagsire", "Floatzel"] },
  { name: "Fantina", type: "ghost", badge: "Relic", region: "Sinnoh", generation: "Gen IV", pokemon: ["Duskull", "Haunter", "Mismagius"] },
  { name: "Byron", type: "steel", badge: "Mine", region: "Sinnoh", generation: "Gen IV", pokemon: ["Bronzor", "Steelix", "Bastiodon"] },
  { name: "Candice", type: "ice", badge: "Icicle", region: "Sinnoh", generation: "Gen IV", pokemon: ["Sneasel", "Piloswine", "Abomasnow", "Froslass"] },
  { name: "Volkner", type: "electric", badge: "Beacon", region: "Sinnoh", generation: "Gen IV", pokemon: ["Raichu", "Luxray", "Electivire"] },
  // Gen V - Unova
  { name: "Cilan/Chili/Cress", type: "grass", badge: "Trio", region: "Unova", generation: "Gen V", pokemon: ["Pansage", "Pansear", "Panpour"] },
  { name: "Lenora", type: "normal", badge: "Basic", region: "Unova", generation: "Gen V", pokemon: ["Herdier", "Watchog"] },
  { name: "Burgh", type: "bug", badge: "Insect", region: "Unova", generation: "Gen V", pokemon: ["Whirlipede", "Dwebble", "Leavanny"] },
  { name: "Elesa", type: "electric", badge: "Bolt", region: "Unova", generation: "Gen V", pokemon: ["Emolga", "Zebstrika"] },
  { name: "Clay", type: "ground", badge: "Quake", region: "Unova", generation: "Gen V", pokemon: ["Krokorok", "Palpitoad", "Excadrill"] },
  { name: "Skyla", type: "flying", badge: "Jet", region: "Unova", generation: "Gen V", pokemon: ["Swoobat", "Unfezant", "Swanna"] },
  { name: "Brycen", type: "ice", badge: "Freeze", region: "Unova", generation: "Gen V", pokemon: ["Vanillish", "Cryogonal", "Beartic"] },
  { name: "Drayden/Iris", type: "dragon", badge: "Legend", region: "Unova", generation: "Gen V", pokemon: ["Fraxure", "Druddigon", "Haxorus"] },
  // Gen VI - Kalos
  { name: "Viola", type: "bug", badge: "Bug", region: "Kalos", generation: "Gen VI", pokemon: ["Surskit", "Vivillon"] },
  { name: "Grant", type: "rock", badge: "Cliff", region: "Kalos", generation: "Gen VI", pokemon: ["Amaura", "Tyrunt"] },
  { name: "Korrina", type: "fighting", badge: "Rumble", region: "Kalos", generation: "Gen VI", pokemon: ["Mienfoo", "Machoke", "Hawlucha"] },
  { name: "Ramos", type: "grass", badge: "Plant", region: "Kalos", generation: "Gen VI", pokemon: ["Jumpluff", "Weepinbell", "Gogoat"] },
  { name: "Clemont", type: "electric", badge: "Voltage", region: "Kalos", generation: "Gen VI", pokemon: ["Emolga", "Magneton", "Heliolisk"] },
  { name: "Valerie", type: "fairy", badge: "Fairy", region: "Kalos", generation: "Gen VI", pokemon: ["Mawile", "Mr. Mime", "Sylveon"] },
  { name: "Olympia", type: "psychic", badge: "Psychic", region: "Kalos", generation: "Gen VI", pokemon: ["Sigilyph", "Slowking", "Meowstic"] },
  { name: "Wulfric", type: "ice", badge: "Iceberg", region: "Kalos", generation: "Gen VI", pokemon: ["Abomasnow", "Cryogonal", "Avalugg"] },
  // Gen VII - Alola (Trial Captains)
  { name: "Ilima", type: "normal", badge: "Normal Trial", region: "Alola", generation: "Gen VII", pokemon: ["Yungoos", "Gumshoos"] },
  { name: "Lana", type: "water", badge: "Water Trial", region: "Alola", generation: "Gen VII", pokemon: ["Wishiwashi", "Araquanid"] },
  { name: "Kiawe", type: "fire", badge: "Fire Trial", region: "Alola", generation: "Gen VII", pokemon: ["Marowak", "Salazzle"] },
  { name: "Mallow", type: "grass", badge: "Grass Trial", region: "Alola", generation: "Gen VII", pokemon: ["Lurantis", "Tsareena"] },
  { name: "Sophocles", type: "electric", badge: "Electric Trial", region: "Alola", generation: "Gen VII", pokemon: ["Togedemaru", "Vikavolt"] },
  { name: "Acerola", type: "ghost", badge: "Ghost Trial", region: "Alola", generation: "Gen VII", pokemon: ["Palossand", "Mimikyu"] },
  // Gen VIII - Galar
  { name: "Milo", type: "grass", badge: "Grass", region: "Galar", generation: "Gen VIII", pokemon: ["Gossifleur", "Eldegoss"] },
  { name: "Nessa", type: "water", badge: "Water", region: "Galar", generation: "Gen VIII", pokemon: ["Goldeen", "Arrokuda", "Drednaw"] },
  { name: "Kabu", type: "fire", badge: "Fire", region: "Galar", generation: "Gen VIII", pokemon: ["Ninetales", "Arcanine", "Centiskorch"] },
  { name: "Bea", type: "fighting", badge: "Fighting", region: "Galar", generation: "Gen VIII", pokemon: ["Hitmontop", "Pangoro", "Sirfetch'd", "Machamp"] },
  { name: "Allister", type: "ghost", badge: "Ghost", region: "Galar", generation: "Gen VIII", pokemon: ["Yamask", "Mimikyu", "Cursola", "Gengar"] },
  { name: "Opal", type: "fairy", badge: "Fairy", region: "Galar", generation: "Gen VIII", pokemon: ["Weezing", "Togekiss", "Mawile", "Alcremie"] },
  { name: "Gordie", type: "rock", badge: "Rock", region: "Galar", generation: "Gen VIII", pokemon: ["Barbaracle", "Shuckle", "Stonjourner", "Coalossal"] },
  { name: "Melony", type: "ice", badge: "Ice", region: "Galar", generation: "Gen VIII", pokemon: ["Frosmoth", "Darmanitan", "Eiscue", "Lapras"] },
  { name: "Piers", type: "dark", badge: "Dark", region: "Galar", generation: "Gen VIII", pokemon: ["Scrafty", "Malamar", "Skuntank", "Obstagoon"] },
  { name: "Raihan", type: "dragon", badge: "Dragon", region: "Galar", generation: "Gen VIII", pokemon: ["Flygon", "Sandaconda", "Goodra", "Duraludon"] },
];

export interface EliteFourMember {
  name: string;
  type: string;
  region: string;
  generation: string;
  pokemon: string[];
}

export const ELITE_FOUR: EliteFourMember[] = [
  { name: "Lorelei", type: "ice", region: "Kanto", generation: "Gen I", pokemon: ["Dewgong", "Cloyster", "Slowbro", "Jynx", "Lapras"] },
  { name: "Bruno", type: "fighting", region: "Kanto", generation: "Gen I", pokemon: ["Onix", "Hitmonchan", "Hitmonlee", "Onix", "Machamp"] },
  { name: "Agatha", type: "ghost", region: "Kanto", generation: "Gen I", pokemon: ["Gengar", "Golbat", "Haunter", "Arbok", "Gengar"] },
  { name: "Lance", type: "dragon", region: "Kanto", generation: "Gen I", pokemon: ["Gyarados", "Dragonair", "Aerodactyl", "Dragonite"] },
  { name: "Will", type: "psychic", region: "Johto", generation: "Gen II", pokemon: ["Xatu", "Jynx", "Slowbro", "Exeggutor", "Xatu"] },
  { name: "Karen", type: "dark", region: "Johto", generation: "Gen II", pokemon: ["Umbreon", "Vileplume", "Gengar", "Murkrow", "Houndoom"] },
  { name: "Sidney", type: "dark", region: "Hoenn", generation: "Gen III", pokemon: ["Mightyena", "Shiftry", "Cacturne", "Crawdaunt", "Absol"] },
  { name: "Phoebe", type: "ghost", region: "Hoenn", generation: "Gen III", pokemon: ["Dusclops", "Banette", "Sableye", "Banette", "Dusclops"] },
  { name: "Glacia", type: "ice", region: "Hoenn", generation: "Gen III", pokemon: ["Glalie", "Sealeo", "Sealeo", "Glalie", "Walrein"] },
  { name: "Drake", type: "dragon", region: "Hoenn", generation: "Gen III", pokemon: ["Shelgon", "Altaria", "Flygon", "Flygon", "Salamence"] },
  { name: "Aaron", type: "bug", region: "Sinnoh", generation: "Gen IV", pokemon: ["Yanmega", "Scizor", "Vespiquen", "Heracross", "Drapion"] },
  { name: "Bertha", type: "ground", region: "Sinnoh", generation: "Gen IV", pokemon: ["Whiscash", "Gliscor", "Golem", "Rhyperior", "Hippowdon"] },
  { name: "Flint", type: "fire", region: "Sinnoh", generation: "Gen IV", pokemon: ["Houndoom", "Flareon", "Rapidash", "Infernape", "Magmortar"] },
  { name: "Lucian", type: "psychic", region: "Sinnoh", generation: "Gen IV", pokemon: ["Mr. Mime", "Espeon", "Bronzong", "Alakazam", "Gallade"] },
  { name: "Shauntal", type: "ghost", region: "Unova", generation: "Gen V", pokemon: ["Cofagrigus", "Jellicent", "Golurk", "Chandelure"] },
  { name: "Grimsley", type: "dark", region: "Unova", generation: "Gen V", pokemon: ["Liepard", "Scrafty", "Krookodile", "Bisharp"] },
  { name: "Caitlin", type: "psychic", region: "Unova", generation: "Gen V", pokemon: ["Reuniclus", "Musharna", "Sigilyph", "Gothitelle"] },
  { name: "Marshal", type: "fighting", region: "Unova", generation: "Gen V", pokemon: ["Throh", "Sawk", "Mienshao", "Conkeldurr"] },
  { name: "Malva", type: "fire", region: "Kalos", generation: "Gen VI", pokemon: ["Pyroar", "Torkoal", "Chandelure", "Talonflame"] },
  { name: "Siebold", type: "water", region: "Kalos", generation: "Gen VI", pokemon: ["Clawitzer", "Gyarados", "Starmie", "Barbaracle"] },
  { name: "Wikstrom", type: "steel", region: "Kalos", generation: "Gen VI", pokemon: ["Klefki", "Probopass", "Scizor", "Aegislash"] },
  { name: "Drasna", type: "dragon", region: "Kalos", generation: "Gen VI", pokemon: ["Dragalge", "Druddigon", "Altaria", "Noivern"] },
  // Paldea
  { name: "Rika", type: "ground", region: "Paldea", generation: "Gen IX", pokemon: ["Whiscash", "Camerupt", "Donphan", "Dugtrio", "Clodsire"] },
  { name: "Poppy", type: "steel", region: "Paldea", generation: "Gen IX", pokemon: ["Copperajah", "Magnezone", "Bronzong", "Corviknight", "Tinkaton"] },
  { name: "Larry", type: "flying", region: "Paldea", generation: "Gen IX", pokemon: ["Tropius", "Staraptor", "Altaria", "Oricorio", "Flamigo"] },
  { name: "Hassel", type: "dragon", region: "Paldea", generation: "Gen IX", pokemon: ["Noivern", "Haxorus", "Dragalge", "Flapple", "Baxcalibur"] },
];

export interface Champion {
  name: string;
  region: string;
  generation: string;
  pokemon: string[];
}

export const CHAMPIONS: Champion[] = [
  { name: "Blue", region: "Kanto", generation: "Gen I", pokemon: ["Pidgeot", "Alakazam", "Rhydon", "Gyarados", "Arcanine", "Exeggutor"] },
  { name: "Lance", region: "Johto", generation: "Gen II", pokemon: ["Gyarados", "Dragonite", "Dragonite", "Aerodactyl", "Charizard", "Dragonite"] },
  { name: "Steven", region: "Hoenn", generation: "Gen III", pokemon: ["Skarmory", "Claydol", "Aggron", "Cradily", "Armaldo", "Metagross"] },
  { name: "Cynthia", region: "Sinnoh", generation: "Gen IV", pokemon: ["Spiritomb", "Roserade", "Togekiss", "Lucario", "Milotic", "Garchomp"] },
  { name: "Alder", region: "Unova", generation: "Gen V", pokemon: ["Accelgor", "Bouffalant", "Druddigon", "Vanilluxe", "Escavalier", "Volcarona"] },
  { name: "Diantha", region: "Kalos", generation: "Gen VI", pokemon: ["Hawlucha", "Tyrantrum", "Aurorus", "Gourgeist", "Goodra", "Gardevoir"] },
  { name: "Leon", region: "Galar", generation: "Gen VIII", pokemon: ["Aegislash", "Dragapult", "Haxorus", "Seismitoad", "Mr. Rime", "Charizard"] },
  { name: "Geeta", region: "Paldea", generation: "Gen IX", pokemon: ["Espathra", "Gogoat", "Veluza", "Avalugg", "Kingambit", "Glimmora"] },
];

// Professors
export interface Professor {
  name: string;
  region: string;
  generation: string;
  specialty: string;
  startersPokemon: string[];
}

export const PROFESSORS: Professor[] = [
  { name: "Prof. Oak", region: "Kanto", generation: "Gen I", specialty: "Relaciones Pokémon-humanos", startersPokemon: ["Bulbasaur", "Charmander", "Squirtle"] },
  { name: "Prof. Elm", region: "Johto", generation: "Gen II", specialty: "Crianza y evolución", startersPokemon: ["Chikorita", "Cyndaquil", "Totodile"] },
  { name: "Prof. Birch", region: "Hoenn", generation: "Gen III", specialty: "Hábitats Pokémon", startersPokemon: ["Treecko", "Torchic", "Mudkip"] },
  { name: "Prof. Rowan", region: "Sinnoh", generation: "Gen IV", specialty: "Evolución Pokémon", startersPokemon: ["Turtwig", "Chimchar", "Piplup"] },
  { name: "Prof. Juniper", region: "Unova", generation: "Gen V", specialty: "Orígenes de los Pokémon", startersPokemon: ["Snivy", "Tepig", "Oshawott"] },
  { name: "Prof. Sycamore", region: "Kalos", generation: "Gen VI", specialty: "Mega Evolución", startersPokemon: ["Chespin", "Fennekin", "Froakie"] },
  { name: "Prof. Kukui", region: "Alola", generation: "Gen VII", specialty: "Movimientos Pokémon", startersPokemon: ["Rowlet", "Litten", "Popplio"] },
  { name: "Prof. Magnolia", region: "Galar", generation: "Gen VIII", specialty: "Fenómeno Dynamax", startersPokemon: ["Grookey", "Scorbunny", "Sobble"] },
  { name: "Prof. Sada / Turo", region: "Paldea", generation: "Gen IX", specialty: "Teracristalización", startersPokemon: ["Sprigatito", "Fuecoco", "Quaxly"] },
];

// Evil Teams
export interface EvilTeam {
  name: string;
  leader: string;
  region: string;
  generation: string;
  goal: string;
  leaderPokemon: string[];
}

export const EVIL_TEAMS: EvilTeam[] = [
  { name: "Team Rocket", leader: "Giovanni", region: "Kanto/Johto", generation: "Gen I-II", goal: "Dominar el mundo usando Pokémon para obtener beneficios", leaderPokemon: ["Persian", "Rhyperior", "Nidoking", "Nidoqueen"] },
  { name: "Team Aqua", leader: "Archie", region: "Hoenn", generation: "Gen III", goal: "Expandir los océanos despertando a Kyogre", leaderPokemon: ["Mightyena", "Crobat", "Sharpedo"] },
  { name: "Team Magma", leader: "Maxie", region: "Hoenn", generation: "Gen III", goal: "Expandir la tierra despertando a Groudon", leaderPokemon: ["Mightyena", "Crobat", "Camerupt"] },
  { name: "Team Galactic", leader: "Cyrus", region: "Sinnoh", generation: "Gen IV", goal: "Recrear el universo sin espíritu humano", leaderPokemon: ["Honchkrow", "Gyarados", "Crobat", "Weavile"] },
  { name: "Team Plasma", leader: "N / Ghetsis", region: "Unova", generation: "Gen V", goal: "Liberar a los Pokémon de los entrenadores", leaderPokemon: ["Reshiram/Zekrom", "Hydreigon", "Eelektross"] },
  { name: "Team Flare", leader: "Lysandre", region: "Kalos", generation: "Gen VI", goal: "Crear un mundo bello eliminando a los indignos", leaderPokemon: ["Mienshao", "Honchkrow", "Pyroar", "Gyarados"] },
  { name: "Team Skull", leader: "Guzma", region: "Alola", generation: "Gen VII", goal: "Causar caos y demostrar su fuerza", leaderPokemon: ["Golisopod", "Ariados", "Masquerain", "Pinsir"] },
  { name: "Team Yell", leader: "Piers", region: "Galar", generation: "Gen VIII", goal: "Apoyar a Marnie a toda costa", leaderPokemon: ["Obstagoon", "Skuntank", "Malamar"] },
  { name: "Team Star", leader: "Varios jefes", region: "Paldea", generation: "Gen IX", goal: "Rebelión estudiantil en la academia", leaderPokemon: ["Revavroom"] },
];

// Main Series Games
export interface PokemonGame {
  title: string;
  generation: string;
  year: number;
  region: string;
  platform: string;
  legendaries: string[];
  newMechanic?: string;
}

export const POKEMON_GAMES: PokemonGame[] = [
  { title: "Red / Blue", generation: "Gen I", year: 1996, region: "Kanto", platform: "Game Boy", legendaries: ["Mewtwo", "Articuno", "Zapdos", "Moltres"] },
  { title: "Yellow", generation: "Gen I", year: 1998, region: "Kanto", platform: "Game Boy", legendaries: ["Mewtwo", "Articuno", "Zapdos", "Moltres"] },
  { title: "Gold / Silver", generation: "Gen II", year: 1999, region: "Johto", platform: "Game Boy Color", legendaries: ["Ho-Oh", "Lugia", "Suicune", "Raikou", "Entei"], newMechanic: "Pokémon bebé, Día/Noche" },
  { title: "Crystal", generation: "Gen II", year: 2000, region: "Johto", platform: "Game Boy Color", legendaries: ["Suicune", "Ho-Oh", "Lugia"], newMechanic: "Animaciones de batalla" },
  { title: "Ruby / Sapphire", generation: "Gen III", year: 2002, region: "Hoenn", platform: "Game Boy Advance", legendaries: ["Groudon", "Kyogre", "Rayquaza"], newMechanic: "Habilidades, Naturalezas, Dobles" },
  { title: "Emerald", generation: "Gen III", year: 2004, region: "Hoenn", platform: "Game Boy Advance", legendaries: ["Rayquaza", "Groudon", "Kyogre"], newMechanic: "Battle Frontier" },
  { title: "FireRed / LeafGreen", generation: "Gen III", year: 2004, region: "Kanto", platform: "Game Boy Advance", legendaries: ["Mewtwo"] },
  { title: "Diamond / Pearl", generation: "Gen IV", year: 2006, region: "Sinnoh", platform: "Nintendo DS", legendaries: ["Dialga", "Palkia", "Giratina"], newMechanic: "Físico/Especial split" },
  { title: "Platinum", generation: "Gen IV", year: 2008, region: "Sinnoh", platform: "Nintendo DS", legendaries: ["Giratina", "Dialga", "Palkia"], newMechanic: "Distortion World" },
  { title: "HeartGold / SoulSilver", generation: "Gen IV", year: 2009, region: "Johto", platform: "Nintendo DS", legendaries: ["Ho-Oh", "Lugia"], newMechanic: "Pokémon te sigue" },
  { title: "Black / White", generation: "Gen V", year: 2010, region: "Unova", platform: "Nintendo DS", legendaries: ["Reshiram", "Zekrom", "Kyurem"], newMechanic: "Sprites animados, Triples, Rotación" },
  { title: "Black 2 / White 2", generation: "Gen V", year: 2012, region: "Unova", platform: "Nintendo DS", legendaries: ["Black/White Kyurem"], newMechanic: "Secuelas directas" },
  { title: "X / Y", generation: "Gen VI", year: 2013, region: "Kalos", platform: "Nintendo 3DS", legendaries: ["Xerneas", "Yveltal", "Zygarde"], newMechanic: "Mega Evolución, 3D completo" },
  { title: "Omega Ruby / Alpha Sapphire", generation: "Gen VI", year: 2014, region: "Hoenn", platform: "Nintendo 3DS", legendaries: ["Groudon Primigenio", "Kyogre Primigenio"], newMechanic: "Mega Evolución ampliada" },
  { title: "Sun / Moon", generation: "Gen VII", year: 2016, region: "Alola", platform: "Nintendo 3DS", legendaries: ["Solgaleo", "Lunala", "Necrozma"], newMechanic: "Movimientos Z, Ultra Bestias" },
  { title: "Ultra Sun / Ultra Moon", generation: "Gen VII", year: 2017, region: "Alola", platform: "Nintendo 3DS", legendaries: ["Necrozma", "Solgaleo", "Lunala"], newMechanic: "Ultra Warp Ride" },
  { title: "Let's Go Pikachu / Eevee", generation: "Gen VII", year: 2018, region: "Kanto", platform: "Nintendo Switch", legendaries: ["Mewtwo", "Meltan", "Melmetal"], newMechanic: "Captura estilo Pokémon GO" },
  { title: "Sword / Shield", generation: "Gen VIII", year: 2019, region: "Galar", platform: "Nintendo Switch", legendaries: ["Zacian", "Zamazenta", "Eternatus"], newMechanic: "Dynamax, Wild Area" },
  { title: "Brilliant Diamond / Shining Pearl", generation: "Gen VIII", year: 2021, region: "Sinnoh", platform: "Nintendo Switch", legendaries: ["Dialga", "Palkia"] },
  { title: "Legends: Arceus", generation: "Gen VIII", year: 2022, region: "Hisui", platform: "Nintendo Switch", legendaries: ["Arceus", "Dialga Origen", "Palkia Origen"], newMechanic: "Mundo abierto, mecánicas de acción" },
  { title: "Scarlet / Violet", generation: "Gen IX", year: 2022, region: "Paldea", platform: "Nintendo Switch", legendaries: ["Koraidon", "Miraidon", "Terapagos"], newMechanic: "Teracristalización, Open World" },
];

export const REGIONS = [
  { name: "Kanto", generation: "Gen I", apiName: "kanto", starters: ["Bulbasaur", "Charmander", "Squirtle"] },
  { name: "Johto", generation: "Gen II", apiName: "johto", starters: ["Chikorita", "Cyndaquil", "Totodile"] },
  { name: "Hoenn", generation: "Gen III", apiName: "hoenn", starters: ["Treecko", "Torchic", "Mudkip"] },
  { name: "Sinnoh", generation: "Gen IV", apiName: "sinnoh", starters: ["Turtwig", "Chimchar", "Piplup"] },
  { name: "Unova", generation: "Gen V", apiName: "unova", starters: ["Snivy", "Tepig", "Oshawott"] },
  { name: "Kalos", generation: "Gen VI", apiName: "kalos-central", starters: ["Chespin", "Fennekin", "Froakie"] },
  { name: "Alola", generation: "Gen VII", apiName: "original-alola", starters: ["Rowlet", "Litten", "Popplio"] },
  { name: "Galar", generation: "Gen VIII", apiName: "galar", starters: ["Grookey", "Scorbunny", "Sobble"] },
  { name: "Paldea", generation: "Gen IX", apiName: "paldea", starters: ["Sprigatito", "Fuecoco", "Quaxly"] },
];

export interface CityGuide {
  name: string;
  region: string;
  generation: string;
  image: string;
  description: string;
  keyNpcs: string[];
  obtainableItems: string[];
  notablePokemon: string[];
}

export const CITY_GUIDES: CityGuide[] = [
  {
    name: "Pueblo Paleta",
    region: "Kanto",
    generation: "Gen I",
    image: "https://images.unsplash.com/photo-1476362555312-ab9e108a0b7e?auto=format&fit=crop&w=1400&q=80",
    description: "Pueblo costero y punto inicial de aventura en Kanto.",
    keyNpcs: ["Profesor Oak", "Daisy Oak", "Madre del protagonista"],
    obtainableItems: ["Pocion", "Pokedex", "Poke Balls iniciales"],
    notablePokemon: ["Pidgey", "Rattata"],
  },
  {
    name: "Ciudad Plateada",
    region: "Kanto",
    generation: "Gen I",
    image: "https://images.unsplash.com/photo-1446776877081-d282a0f896e2?auto=format&fit=crop&w=1400&q=80",
    description: "Ciudad minera con el primer gimnasio de tipo Roca.",
    keyNpcs: ["Brock", "Fosilmaniaco", "Guia del museo"],
    obtainableItems: ["MT39 Tumba Rocas", "Helix Fossil", "Dome Fossil", "Old Amber"],
    notablePokemon: ["Geodude", "Onix", "Zubat"],
  },
  {
    name: "Trigal",
    region: "Johto",
    generation: "Gen II",
    image: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1400&q=80",
    description: "Metrópolis con torre de radio, gran almacen y gimnasio de Whitney.",
    keyNpcs: ["Whitney", "Locutor de Radio", "Bill"],
    obtainableItems: ["Bicicleta", "Regadera Squirtbottle", "MT45 Atraccion"],
    notablePokemon: ["Miltank", "Eevee", "Pichu"],
  },
  {
    name: "Ciudad Iris",
    region: "Johto",
    generation: "Gen II",
    image: "https://images.unsplash.com/photo-1482192505345-5655af888cc4?auto=format&fit=crop&w=1400&q=80",
    description: "Ciudad de torres legendarias y tradiciones de Ho-Oh y Lugia.",
    keyNpcs: ["Morty", "Danzantes Kimono", "Eusine"],
    obtainableItems: ["Campana Clara", "MO Surf", "MT30 Bola Sombra"],
    notablePokemon: ["Gastly", "Haunter", "Noctowl"],
  },
  {
    name: "Ciudad Algaria",
    region: "Hoenn",
    generation: "Gen III",
    image: "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1400&q=80",
    description: "Ciudad insular del combate doble y base espacial de Hoenn.",
    keyNpcs: ["Tate", "Liza", "Cientificos del Centro Espacial"],
    obtainableItems: ["MT04 Paz Mental", "Roca del Rey", "Max Revivir"],
    notablePokemon: ["Solrock", "Lunatone", "Claydol"],
  },
  {
    name: "Arrecipolis",
    region: "Hoenn",
    generation: "Gen III",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80",
    description: "Ciudad crater asociada al clímax de Groudon, Kyogre y Rayquaza.",
    keyNpcs: ["Wallace", "Steven", "Anciano del Pilar Celeste"],
    obtainableItems: ["MT03 Hidropulso", "Master Ball (evento)", "Pociones varias"],
    notablePokemon: ["Milotic", "Luvdisc", "Wailmer"],
  },
  {
    name: "Ciudad Vetusta",
    region: "Sinnoh",
    generation: "Gen IV",
    image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1400&q=80",
    description: "Centro arqueologico con ruinas, historia y gimnasio de Gardenia.",
    keyNpcs: ["Gardenia", "Cynthia", "Historiadores"],
    obtainableItems: ["Bici", "MT86 Hierba Lazo", "Explorakit"],
    notablePokemon: ["Roserade", "Cherubi", "Budew"],
  },
  {
    name: "Ciudad Canal",
    region: "Sinnoh",
    generation: "Gen IV",
    image: "https://images.unsplash.com/photo-1505765050516-f72dcac9c60d?auto=format&fit=crop&w=1400&q=80",
    description: "Ciudad portuaria del gimnasio de tipo Acero y ferris hacia Isla Hierro.",
    keyNpcs: ["Byron", "Riley", "Marineros"],
    obtainableItems: ["MO Fuerza", "Huevo Riolu", "MT91 Foco Resplandor"],
    notablePokemon: ["Steelix", "Lucario", "Bronzor"],
  },
  {
    name: "Ciudad Porcelana",
    region: "Unova",
    generation: "Gen V",
    image: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1400&q=80",
    description: "Megaciudad central de Unova con puerto, rascacielos y zona comercial.",
    keyNpcs: ["Aloe (visita)", "Burgh", "Castelia Cone NPC"],
    obtainableItems: ["Campana Alivio", "Restos", "Baya Zidra"],
    notablePokemon: ["Trubbish", "Sewaddle", "Pidove"],
  },
  {
    name: "Ciudad Fayenza",
    region: "Unova",
    generation: "Gen V",
    image: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?auto=format&fit=crop&w=1400&q=80",
    description: "Ciudad del quinto gimnasio y epicentro narrativo de Team Plasma.",
    keyNpcs: ["Clay", "N", "Ghetsis"],
    obtainableItems: ["MT78 Terratemblor", "Vidasfera", "Hiperpocion"],
    notablePokemon: ["Excadrill", "Krookodile", "Palpitoad"],
  },
  {
    name: "Ciudad Luminalia",
    region: "Kalos",
    generation: "Gen VI",
    image: "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=1400&q=80",
    description: "Capital de Kalos con prism tower, boutiques y gran densidad de NPCs.",
    keyNpcs: ["Profesor Sycamore", "Lysandre", "Clemont"],
    obtainableItems: ["Kangaskhanita", "Gyaradosita", "Metrónomo"],
    notablePokemon: ["Furfrou", "Helioptile", "Flabebe"],
  },
  {
    name: "Ciudad Fluxus",
    region: "Kalos",
    generation: "Gen VI",
    image: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1400&q=80",
    description: "Ciudad de energia eolica y acceso al gimnasio de Clemont.",
    keyNpcs: ["Clemont", "Bonnie", "Ingenieros"],
    obtainableItems: ["MT24 Rayo", "Piedra Trueno", "Caramelo Raro"],
    notablePokemon: ["Heliolisk", "Emolga", "Magneton"],
  },
  {
    name: "Ciudad Hauoli",
    region: "Alola",
    generation: "Gen VII",
    image: "https://images.unsplash.com/photo-1473116763249-2faaef81ccda?auto=format&fit=crop&w=1400&q=80",
    description: "Primera gran ciudad de Alola con centro comercial y escuelas de entreno.",
    keyNpcs: ["Profesor Kukui", "Lylia", "Hala"],
    obtainableItems: ["Baya Aranja", "Piedra Hielo", "Pañuelo Elegido"],
    notablePokemon: ["Pikipek", "Yungoos", "Grimer (Alola)"],
  },
  {
    name: "Ciudad Konikoni",
    region: "Alola",
    generation: "Gen VII",
    image: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1400&q=80",
    description: "Ciudad de artesanos y mercado de MTs en Isla Akala.",
    keyNpcs: ["Olivia", "Kahili", "Mercaderes"],
    obtainableItems: ["Piedra Fuego", "Piedra Agua", "MTs de cobertura"],
    notablePokemon: ["Lycanroc", "Lurantis", "Mudsdale"],
  },
  {
    name: "Ciudad Pistón",
    region: "Galar",
    generation: "Gen VIII",
    image: "https://images.unsplash.com/photo-1514565131-fce0801e5785?auto=format&fit=crop&w=1400&q=80",
    description: "Ciudad industrial del tercer gimnasio y la fabrica de Galar.",
    keyNpcs: ["Kabu", "Sonia", "Operarios de Galar Mine"],
    obtainableItems: ["MT38 Fuego Fatuo", "Carbon", "Gafas Elegidas"],
    notablePokemon: ["Centiskorch", "Arcanine", "Ninetales"],
  },
  {
    name: "Ciudad Artejo",
    region: "Galar",
    generation: "Gen VIII",
    image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1400&q=80",
    description: "Ciudad nevada con acceso al gimnasio de tipo hielo/roca segun version.",
    keyNpcs: ["Melony", "Gordie", "Hop"],
    obtainableItems: ["Roca Helada", "Antiderretir", "Caramelo Exp. XL"],
    notablePokemon: ["Eiscue", "Frosmoth", "Stonjourner"],
  },
  {
    name: "Meseta Añil",
    region: "Paldea",
    generation: "Gen IX",
    image: "https://images.unsplash.com/photo-1521292270410-a8c4d716d518?auto=format&fit=crop&w=1400&q=80",
    description: "Zona academica y centro de la liga estudiantil de Paldea.",
    keyNpcs: ["Geeta", "Larry", "Rika"],
    obtainableItems: ["Menta Firme", "Parches Habilidad", "Caramelos Exp."],
    notablePokemon: ["Glimmora", "Kingambit", "Espathra"],
  },
  {
    name: "Ciudad Leudal",
    region: "Paldea",
    generation: "Gen IX",
    image: "https://images.unsplash.com/photo-1526778548025-fa2f459cd5ce?auto=format&fit=crop&w=1400&q=80",
    description: "Ciudad inicial de gimnasio planta y rutas de bajo nivel en Paldea.",
    keyNpcs: ["Brassius", "Nemona", "Comerciantes"],
    obtainableItems: ["MT Hoja Magica", "Baya Zidra", "Antidotos"],
    notablePokemon: ["Smoliv", "Capsakid", "Petilil"],
  },
];

export async function fetchRegion(name: string): Promise<Region> {
  const res = await fetch(`${BASE_URL}/region/${name}`);
  return res.json();
}

export async function fetchLocation(nameOrId: string | number): Promise<Location> {
  const res = await fetch(`${BASE_URL}/location/${nameOrId}`);
  return res.json();
}

export async function fetchLocationArea(nameOrId: string | number): Promise<LocationArea> {
  const res = await fetch(`${BASE_URL}/location-area/${nameOrId}`);
  return res.json();
}

export interface ApiNamedResource {
  name: string;
  url: string;
}

export interface ItemDetail {
  id: number;
  name: string;
  names: { name: string; language: { name: string } }[];
  cost: number;
  category: { name: string };
  sprites: { default: string | null };
  fling_power: number | null;
  fling_effect: { name: string } | null;
  effect_entries: { short_effect: string; effect: string; language: { name: string } }[];
  flavor_text_entries: { text: string; language: { name: string } }[];
}

export async function fetchItemList(limit = 2180): Promise<ApiNamedResource[]> {
  const res = await fetch(`${BASE_URL}/item?limit=${limit}&offset=0`);
  const data = await res.json();
  return data.results;
}

export async function fetchItemDetail(nameOrUrl: string): Promise<ItemDetail> {
  const url = nameOrUrl.startsWith("http") ? nameOrUrl : `${BASE_URL}/item/${nameOrUrl}`;
  const res = await fetch(url);
  return res.json();
}
