import fs from 'fs';

let detailStr = fs.readFileSync('src/components/PokemonDetail.tsx', 'utf8');

const regex = /const FORM_DESCRIPTIONS: Record<string, Record<Lang, string>> = \{[\s\S]*?\n\};\n/;
const match = detailStr.match(regex);

if (match) {
  let formDescStr = match[0];
  
  detailStr = detailStr.replace(regex, '');
  
  detailStr = detailStr.replace(
    'import { CHAMPIONS_MEGAS, buildFakePokemon } from "@/data/championsMegas";',
    'import { CHAMPIONS_MEGAS, buildFakePokemon } from "@/data/championsMegas";\nimport { FORM_DESCRIPTIONS } from "@/data/formDescriptions";'
  );

  detailStr = detailStr.replace(
    'const customDesc = FORM_DESCRIPTIONS[pokemon.name]?.[lang];',
    'const customDesc = FORM_DESCRIPTIONS[pokemon.name]?.[lang] || (species?.name ? FORM_DESCRIPTIONS[species.name]?.[lang] : undefined);'
  );

  fs.writeFileSync('src/components/PokemonDetail.tsx', detailStr, 'utf8');
  
  let newFile = `import type { Lang } from "@/lib/i18n";\n\nexport ${formDescStr}`;
  
  fs.writeFileSync('src/data/formDescriptions.ts', newFile, 'utf8');
  console.log("Extraction done");
} else {
  console.log("Not found");
}
