const fs = require('fs');
const https = require('https');

async function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(JSON.parse(data)));
    }).on('error', reject);
  });
}

async function main() {
  const result = {};
  console.log("Fetching 151 gen1 pokemon names...");
  for (let i = 1; i <= 151; i++) {
    const data = await fetchJson(`https://pokeapi.co/api/v2/pokemon-species/${i}`);
    const names = {};
    for (const n of data.names) {
      if (['en', 'es', 'fr', 'ja-Hrkt', 'ja'].includes(n.language.name)) {
        names[n.language.name] = n.name;
      }
    }
    result[i] = names;
    if (i % 25 === 0) console.log(`Fetched ${i}/151`);
  }
  fs.writeFileSync('src/data/gen1Names.json', JSON.stringify(result, null, 2));
  console.log("Done!");
}

main();
