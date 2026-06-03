import fs from 'fs';

const content = fs.readFileSync('src/lib/i18n.tsx', 'utf8');

const blocks = content.match(/pokedex: \{([\s\S]*?)\n    \}/g);
if (blocks) {
  blocks.forEach((block, i) => {
    // We only want to find keys at the first level of indentation within the block.
    // Pokedex is at 4 spaces, so keys should be at 6 spaces.
    const lines = block.split('\n');
    const keys = [];
    lines.forEach(line => {
      const match = line.match(/^      ([a-zA-Z0-9_-]+):/);
      if (match) {
        keys.push(match[1]);
      }
    });
    const duplicates = keys.filter((item, index) => keys.indexOf(item) !== index);
    if (duplicates.length > 0) {
      console.log(`Pokedex Block ${i} (lang index) has duplicates:`, duplicates);
      // Find line numbers for these duplicates
      duplicates.forEach(key => {
        let count = 0;
        lines.forEach((line, lineIdx) => {
          if (line.match(new RegExp(`^      ${key}:`))) {
            count++;
            console.log(`  - Found ${key} in block line ${lineIdx}`);
          }
        });
      });
    } else {
      console.log(`Pokedex Block ${i} is clean`);
    }
  });
}
