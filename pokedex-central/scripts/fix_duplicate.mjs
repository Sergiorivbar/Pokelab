import { readFileSync, writeFileSync } from 'fs';

const filePath = 'C:/Users/virue/Desktop/TFG/src/components/PokemonDetail.tsx';
const content = readFileSync(filePath, 'utf8');

// Split by lines to work with line numbers
const lines = content.split('\n');
console.log('Total lines:', lines.length);

// Find line 280 (0-indexed = 279) which ends with '};'
// Find line 281 (0-indexed = 280) which starts the duplicate
// Find line 363 (0-indexed = 362) which ends with '};' (end of old FORM_DESCRIPTIONS)
// We want to keep: lines 0-279 (new block), then lines 363+ (getFallbackDescription onward)

// Let's find the exact boundaries by searching for distinctive markers
// The new block ends at '};' and then the duplicate starts with 'import { useQuery }'
// The duplicate section ends just before 'const getFallbackDescription'

const getFallbackLine = lines.findIndex(l => l.trim().startsWith('const getFallbackDescription'));
console.log('getFallbackDescription found at line (1-indexed):', getFallbackLine + 1);

const importDuplicateStart = lines.findIndex((l, i) => i > 280 && l.trim().startsWith('import { useQuery }'));
console.log('Duplicate import start at line (1-indexed):', importDuplicateStart + 1);

if (getFallbackLine === -1) {
  console.error('Could not find getFallbackDescription');
  process.exit(1);
}

// Keep lines 0..279 (the new FORM_DESCRIPTIONS section with imports at top)
// then jump to getFallbackLine onwards
const keepBefore = lines.slice(0, 280); // lines 1-280 (the new FORM_DESCRIPTIONS block)
const keepAfter = lines.slice(getFallbackLine); // getFallbackDescription onwards

const newContent = [...keepBefore, ...keepAfter].join('\n');
writeFileSync(filePath, newContent, 'utf8');
console.log('Done! Removed duplicate section. New total lines:', newContent.split('\n').length);
