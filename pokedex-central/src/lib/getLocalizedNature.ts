// Utility to get localized nature name
import { Lang } from "./i18n";

const NATURES_TRANSLATIONS: Record<string, Record<Lang, string>> = {
  Hardy: { en: "Hardy", es: "Firme", fr: "Rigide", ja: "がんばりや" },
  Lonely: { en: "Lonely", es: "Huraña", fr: "Solo", ja: "さみしがり" },
  Brave: { en: "Brave", es: "Audaz", fr: "Brave", ja: "ゆうかん" },
  Adamant: { en: "Adamant", es: "Firme", fr: "Rigide", ja: "いじっぱり" },
  Naughty: { en: "Naughty", es: "Pícara", fr: "Mauvais", ja: "やんちゃ" },
  Bold: { en: "Bold", es: "Osada", fr: "Assuré", ja: "ずぶとい" },
  Docile: { en: "Docile", es: "Dócil", fr: "Docile", ja: "すなお" },
  Relaxed: { en: "Relaxed", es: "Plácida", fr: "Relax", ja: "のんき" },
  Impish: { en: "Impish", es: "Agitada", fr: "Malin", ja: "わんぱく" },
  Lax: { en: "Lax", es: "Floja", fr: "Lâche", ja: "のうてんき" },
  Timid: { en: "Timid", es: "Miedosa", fr: "Timide", ja: "おくびょう" },
  Hasty: { en: "Hasty", es: "Activa", fr: "Presse", ja: "せっかち" },
  Serious: { en: "Serious", es: "Seria", fr: "Sérieux", ja: "まじめ" },
  Jolly: { en: "Jolly", es: "Alegre", fr: "Jovial", ja: "ようき" },
  Naive: { en: "Naive", es: "Ingenua", fr: "Naïf", ja: "うっかりや" },
  Modest: { en: "Modest", es: "Modesta", fr: "Modeste", ja: "ひかえめ" },
  Mild: { en: "Mild", es: "Afable", fr: "Doux", ja: "おっとり" },
  Quiet: { en: "Quiet", es: "Mansa", fr: "Discret", ja: "れいせい" },
  Bashful: { en: "Bashful", es: "Tímida", fr: "Pudique", ja: "てれや" },
  Rash: { en: "Rash", es: "Alocada", fr: "Foufou", ja: "うっかりや" },
  Calm: { en: "Calm", es: "Serena", fr: "Calme", ja: "おだやか" },
  Gentle: { en: "Gentle", es: "Amable", fr: "Gentil", ja: "おとなしい" },
  Sassy: { en: "Sassy", es: "Grosera", fr: "Malpoli", ja: "なまいき" },
  Careful: { en: "Careful", es: "Cauta", fr: "Prudent", ja: "しんちょう" },
  Quirky: { en: "Quirky", es: "Rara", fr: "Bizarre", ja: "きまぐれ" },
};

export function getLocalizedNature(nature: string, lang: Lang): string {
  const entry = NATURES_TRANSLATIONS[nature];
  if (entry && entry[lang]) return entry[lang];
  // Fallback: Capitalize and replace dashes/underscores
  return nature.replace(/[-_]/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
}
