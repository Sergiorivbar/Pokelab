import fs from 'fs';

async function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function run() {
  const data = [];
  const chains = {}; // url -> stage cache
  
  for (let i = 1; i <= 151; i++) {
    try {
      console.log(`Fetching ${i}...`);
      const pkmnRes = await fetch(`https://pokeapi.co/api/v2/pokemon/${i}`);
      const pkmn = await pkmnRes.json();
      
      const speciesRes = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${i}`);
      const species = await speciesRes.json();
      
      const types = pkmn.types.sort((a,b) => a.slot - b.slot).map(t => t.type.name);
      const color = species.color.name;
      const chainUrl = species.evolution_chain.url;
      const height = pkmn.height / 10; // meters
      const weight = pkmn.weight / 10; // kg
      
      if (!chains[chainUrl]) {
        const chainRes = await fetch(chainUrl);
        chains[chainUrl] = await chainRes.json();
      }
      
      const chainData = chains[chainUrl].chain;
      
      // Determine stage
      let stage = 1;
      let current = chainData;
      
      if (current.species.name === species.name) {
        stage = 1;
      } else {
        let found2 = false;
        for (const evo of current.evolves_to) {
          if (evo.species.name === species.name) {
            stage = 2;
            found2 = true;
            break;
          }
          for (const evo2 of evo.evolves_to) {
            if (evo2.species.name === species.name) {
              stage = 3;
              found2 = true;
              break;
            }
          }
        }
        if (!found2) { stage = 1; }
      }
      
      data.push({
        id: i,
        name: species.name, // base name
        type1: types[0],
        type2: types.length > 1 ? types[1] : null,
        color: color,
        stage: stage,
        height: height,
        weight: weight
      });
      
      await delay(20); // slightly faster
    } catch (err) {
      console.error("Error at", i, err);
    }
  }
  
  fs.writeFileSync('src/data/gen1Pokedle.json', JSON.stringify(data, null, 2));
  console.log("Done!");
}

run();
