import fs from 'fs';

const content = fs.readFileSync('src/lib/i18n.tsx', 'utf8');

function findDuplicateKeys(objStr) {
  const keys = [];
  const regex = /^\s*([a-zA-Z0-9_-]+):/gm;
  let match;
  while ((match = regex.exec(objStr)) !== null) {
    keys.push(match[1]);
  }
  const duplicates = keys.filter((item, index) => keys.indexOf(item) !== index);
  return duplicates;
}

// Extract pokedex blocks
const blocks = content.match(/pokedex: \{[\s\S]*?\n    \}/g);
if (blocks) {
  blocks.forEach((block, i) => {
    const dups = findDuplicateKeys(block);
    if (dups.length > 0) {
      console.log(`Block ${i} has duplicates:`, dups);
    } else {
      console.log(`Block ${i} is clean`);
    }
  });
} else {
  console.log("No pokedex blocks found");
}
