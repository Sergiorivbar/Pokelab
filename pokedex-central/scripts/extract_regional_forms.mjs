import fs from 'fs';

let detailStr = fs.readFileSync('src/components/PokemonDetail.tsx', 'utf8');

const startIdx = detailStr.indexOf('const FORM_DESCRIPTIONS: Record<string, Record<Lang, string>> = {');
const endIdx = detailStr.indexOf('const getFallbackDescription = (name: string, baseName: string, lang: Lang) => {');

if (startIdx > -1 && endIdx > -1) {
  let formDescStr = detailStr.substring(startIdx, endIdx);
  detailStr = detailStr.substring(0, startIdx) + detailStr.substring(endIdx);
  
  detailStr = detailStr.replace(
    'import { CHAMPIONS_MEGAS, buildFakePokemon } from "@/data/championsMegas";',
    'import { CHAMPIONS_MEGAS, buildFakePokemon } from "@/data/championsMegas";\nimport { FORM_DESCRIPTIONS } from "@/data/formDescriptions";'
  );

  detailStr = detailStr.replace(
    'const customDesc = FORM_DESCRIPTIONS[pokemon.name]?.[lang];',
    'const customDesc = FORM_DESCRIPTIONS[pokemon.name]?.[lang] || (species?.name ? FORM_DESCRIPTIONS[species.name]?.[lang] : undefined);'
  );

  fs.writeFileSync('src/components/PokemonDetail.tsx', detailStr, 'utf8');
  
  let newFile = 'import type { Lang } from "@/lib/i18n";\n\nexport ' + formDescStr;
  
  // Append regional forms here!
  newFile = newFile.replace('};', `
  "rattata-alola": {
    es: "Para protegerse de los Yungoos, cambiaron de hábitat y de dieta. Ahora actúan principalmente de noche.",
    en: "To protect themselves from Yungoos, they changed their habitat and diet. They are now mostly nocturnal.",
    fr: "Pour se protéger des Manglouton, ils ont changé d'habitat et d'alimentation. Ils sont maintenant surtout nocturnes.",
    ja: "ヤングースから身を守るため、生息地と食性を変え、夜行性になった。"
  },
  "raticate-alola": {
    es: "Controla a grupos de Rattata de Alola para que busquen comida por él. A menudo se le ve con las mejillas repletas.",
    en: "It commands groups of Alolan Rattata to forage for it. It's often seen with stuffed cheeks.",
    fr: "Il commande à des groupes de Rattata d'Alola de chercher sa nourriture. On le voit souvent les joues pleines.",
    ja: "アローララッタの群れを操り、エサを集めさせる。よく頬を膨らませている。"
  },
  "raichu-alola": {
    es: "Su tipo psíquico se debe a los misteriosos panqueques que come en Alola. Puede levitar usando su cola como tabla de surf.",
    en: "Its psychic powers stem from the mysterious pancakes it eats in Alola. It floats by using its tail as a surfboard.",
    fr: "Ses pouvoirs psychiques viennent des mystérieuses crêpes qu'il mange à Alola. Il flotte en utilisant sa queue comme planche de surf.",
    ja: "アローラ地方のパンケーキを食べてエスパー能力に目覚めた。尻尾をサーフボードのようにして浮遊する。"
  },
  "sandshrew-alola": {
    es: "Huyó a las montañas nevadas tras una erupción volcánica. Su caparazón es ahora de hielo sólido como el acero.",
    en: "It fled to snowy mountains after a volcanic eruption. Its shell is now solid ice, hard as steel.",
    fr: "Il a fui vers les montagnes enneigées suite à une éruption volcanique. Sa carapace est maintenant en glace solide comme de l'acier.",
    ja: "火山の噴火を避け雪山に逃げた。その甲羅は鋼のように硬い氷になった。"
  },
  "sandslash-alola": {
    es: "Las grandes púas de su espalda están hechas de hielo y pueden perforar casi cualquier cosa cuando rueda hacia el enemigo.",
    en: "The large spikes on its back are made of ice and can pierce almost anything when it rolls toward enemies.",
    fr: "Les immenses pics sur son dos sont faits de glace et peuvent transpercer presque n'importe quoi lorsqu'il roule sur l'ennemi.",
    ja: "背中の巨大なトゲは氷でできており、丸まって敵に突進するとほぼ何でも貫くことができる。"
  },
  "vulpix-alola": {
    es: "Vive en las cumbres nevadas. Puede exhalar aire a 50 °C bajo cero, congelando todo lo que toca.",
    en: "It lives on snowy peaks. It can exhale air at -58°F, freezing anything it touches.",
    fr: "Il vit sur des sommets enneigés. Son souffle à -50°C gèle tout ce qu'il touche.",
    ja: "雪山に生息する。マイナス50度の息を吐き、触れるものを凍らせる。"
  },
  "ninetales-alola": {
    es: "Se lo respeta como si fuera una deidad de las montañas nevadas. Su pelaje de hielo dispersa cristales que desvían ataques.",
    en: "It is revered as a deity of the snowy mountains. Its icy fur scatters crystals that deflect attacks.",
    fr: "Il est vénéré comme une divinité des montagnes enneigées. Sa fourrure de glace disperse des cristaux qui dévient les attaques.",
    ja: "雪山の神として崇められる。氷の毛並みが放つ結晶は攻撃をそらす。"
  },
  "meowth-alola": {
    es: "Criado por la realeza de Alola, se volvió caprichoso, astuto e increíblemente egoísta.",
    en: "Raised by Alolan royalty, it became fickle, cunning, and incredibly selfish.",
    fr: "Élevé par la royauté d'Alola, il est devenu capricieux, rusé et incroyablement égoïste.",
    ja: "アローラ王族に育てられた結果、気まぐれでずる賢く、非常に自己中心的な性格になった。"
  },
  "persian-alola": {
    es: "Su cara redonda es un símbolo de riqueza en Alola. A pesar de verse elegante, es cruel y despiadado en combate.",
    en: "Its round face is a symbol of wealth in Alola. Though elegant, it is cruel and highly ruthless in battle.",
    fr: "Son visage rond est un symbole de richesse à Alola. Bien qu'élégant, il est cruel et impitoyable au combat.",
    ja: "丸い顔はアローラ地方での富の象徴。優雅に見えるが、戦闘では残酷で容赦がない。"
  },
  "exeggutor-alola": {
    es: "La intensa luz del sol de Alola lo hizo estirarse hasta superar los 10 metros de altura. Su cuarto rostro está en su cola.",
    en: "Alola's intense sunshine caused it to stretch to over 35 feet tall. Its fourth face is on its tail.",
    fr: "Le soleil intense d'Alola l'a fait s'étirer jusqu'à plus de 10 mètres. Son quatrième visage se trouve sur sa queue.",
    ja: "アローラの強い日差しで身長が10メートル以上に伸びた。尻尾にも4つ目の顔がある。"
  },
  "marowak-alola": {
    es: "El hueso que blande está maldito y arde con llamas fantasmales. Baila en la noche para comunicarse con sus antepasados.",
    en: "The bone it holds is cursed and burns with spectral flames. It dances at night to communicate with its ancestors.",
    fr: "L'os qu'il brandit est maudit et brûle de flammes spectrales. Il danse la nuit pour communiquer avec ses ancêtres.",
    ja: "持っている骨は呪われており、ゴーストの炎が燃え盛る。夜に踊り先祖と交信する。"
  },
  "ponyta-galar": {
    es: "La energía vital del bosque de Galar le da ese color místico. Puede absorber el aura de la naturaleza a través de su pelaje.",
    en: "The life energy of the Galar forest gives it its mystical color. It can absorb the aura of nature through its mane.",
    fr: "L'énergie vitale de la forêt de Galar lui donne sa couleur mystique. Sa crinière absorbe l'aura de la nature.",
    ja: "ガラル地方の森の生命エネルギーが神秘的な色合いを与える。たてがみを通じて自然のオーラを吸収する。"
  },
  "rapidash-galar": {
    es: "Corre por los bosques de manera majestuosa. Se dice que si reconoce el corazón puro de un Entrenador, brillará con luz propia.",
    en: "It gallops majestically through forests. It is said that if it recognizes a Trainer's pure heart, it will shine with its own light.",
    fr: "Il galope majestueusement dans les forêts. On dit que s'il reconnaît le cœur pur d'un Dresseur, il brillera de sa propre lumière.",
    ja: "森を優雅に駆け抜ける。純粋な心を持つトレーナーを認めると、自ら光り輝くと言われている。"
  },
  "slowpoke-galar": {
    es: "Tras consumir incontables semillas de Galanuez silvestres a lo largo de generaciones, su cuerpo adquirió tipo veneno y reflejos algo más rápidos.",
    en: "After consuming countless wild Galarica seeds over generations, its body gained a Poison typing and slightly quicker reflexes.",
    fr: "Ayant consommé d'innombrables graines de Galanoa depuis des générations, son corps a acquis le type Poison et des réflexes légèrement plus vifs.",
    ja: "何世代にもわたって野生のガラナツを食べ続けた結果、毒タイプになり、反射神経がわずかに早くなった。"
  },
  "weezing-galar": {
    es: "Sus altas chimeneas expulsan aire purificado por su tóxico interior. Era vital para la industria de la región de Galar.",
    en: "Its tall smokestacks expel air purified by its toxic insides. It was vital to the Galar region's industry.",
    fr: "Ses hautes cheminées expulsent de l'air purifié par son intérieur toxique. Il était essentiel à l'industrie de Galar.",
    ja: "高い煙突から毒素で浄化された空気を排出する。ガラル地方の産業にとって重要な存在だった。"
  },
  "corsola-galar": {
    es: "El cambio climático repentino destruyó sus arrecifes, transformándolos en fantasmas calcificados que maldijeron los mares de Galar.",
    en: "Sudden climate change wiped out its reefs, turning them into calcified ghosts that curse the seas of Galar.",
    fr: "Le brusque changement climatique a détruit ses récifs, les transformant en fantômes calcifiés qui maudissent les mers de Galar.",
    ja: "急激な気候変動でサンゴ礁が死滅し、石灰化したゴーストとなってガラルの海を呪っている。"
  },
  "darmanitan-galar": {
    es: "Una adaptación a las montañas heladas ha congelado la antorcha de su interior. Ahora lucha creando grandes bolas de nieve.",
    en: "Adaptation to freezing mountains caused the fire in its belly to go dormant. It now fights by creating massive snowballs.",
    fr: "S'adaptant aux montagnes glacées, le feu de son ventre s'est assoupi. Il se bat maintenant en créant d'énormes boules de neige.",
    ja: "凍える山々に適応した結果、体内の炎が凍りついた。巨大な雪玉を作り出して戦う。"
  },
  "stunfisk-galar": {
    es: "Su boca es en realidad una trampa similar a un cepo. Vive enterrado en zonas lodosas con alto contenido de hierro.",
    en: "Its mouth is actually a bear trap-like snare. It lives buried in mud flats with a high iron content.",
    fr: "Sa bouche est en fait un piège semblable à une mâchoire à loup. Il vit enfoui dans des vasières très riches en fer.",
    ja: "トラバサミのような口を持つ。鉄分を多く含む泥の中に埋まって生活している。"
  },
  "articuno-galar": {
    es: "Cruel y arrogante, lanza haces de energía psíquica por los ojos que congelan el movimiento de sus víctimas.",
    en: "Cruel and arrogant, it fires beams of psychic energy from its eyes that freeze its victims in place.",
    fr: "Cruel et arrogant, il tire des rayons d'énergie psychique de ses yeux qui pétrifient ses victimes.",
    ja: "冷酷で傲慢な性格。目からサイコパワーのビームを放ち、獲物の動きを凍りつかせる。"
  },
  "zapdos-galar": {
    es: "Es incapaz de volar bien, pero sus potentes patas le permiten correr a 300 km/h por el accidentado terreno de Galar.",
    en: "It is poor at flying, but its powerful legs allow it to run at 180 mph over Galar's rugged terrain.",
    fr: "Il vole très mal, mais ses puissantes jambes lui permettent de courir à près de 300 km/h sur les terrains accidentés de Galar.",
    ja: "飛行は苦手だが、強力な脚力によりガラルの荒野を時速300キロで走り抜ける。"
  },
  "moltres-galar": {
    es: "Emana un aura oscura abrasadora que devora los espíritus. Sus llamas siniestras no emiten calor, pero cansan a los rivales.",
    en: "It emanates a blazing dark aura that consumes spirits. Its sinister flames give off no heat, but drastically exhaust opponents.",
    fr: "Il émet une aura sombre et ardente qui consume les esprits. Ses flammes sinistres ne dégagent pas de chaleur, mais épuisent les ennemis.",
    ja: "魂を喰らう燃え盛る暗黒のオーラを放つ。その不吉な炎は熱を持たないが、相手をひどく疲れさせる。"
  },
  "typhlosion-hisui": {
    es: "El ambiente espiritual de Hisui dotó a sus llamas del elemento divino. Purifica a los espíritus perdidos y los guía al más allá.",
    en: "The spiritual nature of Hisui embued its flames with divine element. It purifies lost spirits and guides them to the afterlife.",
    fr: "L'environnement spirituel de Hisui a imprégné ses flammes d'un élément divin. Il purifie les esprits perdus et les guide vers l'au-delà.",
    ja: "ヒスイ地方の霊的な環境が炎に神聖な力を宿らせた。迷える魂を浄化し、あの世へ導く。"
  },
  "samurott-hisui": {
    es: "Forjado en las inhóspitas tierras de Hisui, su estilo de combate es rastrero pero letal. Usa conchas dentadas y afiladas como navajas.",
    en: "Forged in the harsh lands of Hisui, its fighting style is underhanded but lethal. It uses serrated, razor-sharp edge shells.",
    fr: "Forgé dans les terres hostiles de Hisui, son style de combat est sournois mais fatal. Il utilise des coquillages crantés tranchants comme des rasoirs.",
    ja: "過酷なヒスイの大地が生んだ、卑劣だが致命的な戦闘スタイル。ギザギザの鋭い貝殻を武器にする。"
  },
  "decidueye-hisui": {
    es: "La fría y salvaje región de Hisui curtió sus plumas hasta endurecerlas. Pelea a corta distancia asestando rápidos picotazos y patadas.",
    en: "The bitter cold and wild Hisui region hardened its feathers. It prefers close combat, delivering swift kicks and pecks.",
    fr: "Le froid vigoureux de sauvage Hisui a endurci ses plumes. Il se bat au corps à corps avec de rapides coups de pied et de bec.",
    ja: "ヒスイ地方の厳しい寒さと自然が羽を硬くした。近接戦闘を好み、素早い蹴りとつつきで戦う。"
  },
  "growlithe-hisui": {
    es: "Poseen un pelaje muy voluminoso para retener el calor. Son la mar de precavidos y no bajan la guardia con quien invade su territorio.",
    en: "They have voluminous fur for retaining heat. They are highly vigilant and never drop their guard against territorial intruders.",
    fr: "Leur fourrure dense retient la chaleur. Très vigilants, ils ne baissent jamais la garde face à ceux qui envahissent leur territoire.",
    ja: "熱を逃がさない非常にボリュームのある毛並みを持つ。警戒心が強く、縄張りに入った者には油断しない。"
  },
  "arcanine-hisui": {
    es: "Lanza llamas furiosas mientras su robusto cuerpo hecho de roca ígnea intimida incluso a los Pokémon dominantes del área.",
    en: "It unleashes furious flames while its robust body made of igneous rock intimidates even the Alpha Pokémon of the area.",
    fr: "Il libère des flammes furieuses tandis que son corps massif de roche ignée intimide même les Pokémon Barons.",
    ja: "猛烈な炎を放ち、火成岩でできた強靭な体は周囲のオヤブンポケモンさえも威圧する。"
  },
  "voltorb-hisui": {
    es: "Sorprendentemente, su cuerpo está compuesto de madera. Parece disfrutar alterando a la gente descargando energía repentinamente.",
    en: "Surprisingly, its body is composed of wood. It seems to enjoy startling people by suddenly discharging its stored electricity.",
    fr: "Étonnamment, son corps est fait de bois. Il semble apprécier d'effrayer les gens en déchargeant soudainement de l'électricité.",
    ja: "驚くべきことに体は木でできている。突然電気を放出して人々を驚かせるのを楽しむようだ。"
  },
  "electrode-hisui": {
    es: "Absorbe la luz del sol a través del agujero de su cabeza. Si se asusta, reacciona con una violenta y caótica explosión de energía eléctrica.",
    en: "It absorbs sunlight from the hole on its head. When startled, it reacts with a violent, chaotic burst of electrical energy.",
    fr: "Il absorbe la lumière du soleil par le trou de sa tête. S'il est surpris, il réagit par une violente et chaotique explosion électrique.",
    ja: "頭の穴から太陽光を吸収する。驚くと激しく混沌とした電気の大爆発を起こす。"
  },
  "qwilfish-hisui": {
    es: "Esparce un potente veneno en el agua que daña mortalmente tanto a Pokémon pescadores como a sus rivales.",
    en: "It scatters a potent poison in the water that deals lethal damage to both fisher Pokémon and its rivals.",
    fr: "Il répand un poison puissant dans l'eau qui blesse mortellement les Pokémon pêcheurs comme ses rivaux.",
    ja: "強力な毒を水中にまき散らし、獲物を狙うポケモンやライバルに致命的なダメージを与える。"
  },
  "sneasel-hisui": {
    es: "Su veneno corroe todo. Escala montañas nevadas y usa sus formidables garras impregnadas en toxinas para desgarrar a sus oponentes.",
    en: "Its venom corrodes everything. It scales snowy mountains and uses its formidable toxin-laced claws to rip apart opponents.",
    fr: "Son venin ronge tout. Il escalade les montagnes enneigées et utilise ses griffes empoisonnées pour déchirer ses ennemis.",
    ja: "その毒はすべてを腐食させる。雪山を登り、毒の浸み込んだ強力な爪で相手を引き裂く。"
  },
  "zoroark-hisui": {
    es: "El odio incontenible hacia la humanidad al ser exiliados a las desoladas tierras de Hisui dio lugar a su aterradora forma fantasma.",
    en: "The uncontainable hatred toward humanity upon being exiled to the desolate lands of Hisui gave rise to its terrifying Ghost form.",
    fr: "L'incontrôlable haine envers l'humanité après son exil dans les terres désolées de Hisui lui a donné cette effrayante forme Spectre.",
    ja: "過酷なヒスイへの追放による人間への抑えきれない憎悪が、この恐ろしいゴーストの姿を生み出した。"
  },
  "goodra-hisui": {
    es: "Su tristeza profunda y melancólica hizo que sus secreciones al secarse formaran un rígido caparazón de hierro. Sus abrazos son peligrosos.",
    en: "Its deep, melancholic sorrow caused its secretions to dry into a rigid iron shell. Its hugs are dangerously crushing.",
    fr: "Sa profonde tristesse mélancolique a fait sécher ses sécrétions en une coquille de fer rigide. Ses câlins peuvent être dangereux.",
    ja: "深く憂鬱な悲しみが分泌物を鉄の硬い殻に変えた。その抱擁は危険なほど相手を締め付ける。"
  },
  "tauros-paldea-combat": {
    es: "La forma de combate del Tauros de Paldea se caracteriza por sus músculos marcados y una actitud excepcionalmente beligerante.",
    en: "The Combat Breed of Paldean Tauros is characterized by rugged muscles and an exceptionally belligerent attitude.",
    fr: "La Forme Combat de Tauros de Paldea se caractérise par des muscles saillants et une attitude exceptionnellement belliqueuse.",
    ja: "パルデアのケンタロス・コンバット種は、たくましい筋肉と異常に好戦的な性格が特徴。"
  },
  "tauros-paldea-blaze": {
    es: "La forma fogosa. Los cuernos alcanzan los 1000 °C y queman a cualquiera que sea atravesado por su brutal embestida.",
    en: "The Blaze Breed form. Its horns reach up to 1800 °F and scorch anyone pierced by its brutal charge.",
    fr: "La Forme Flamboyante. Ses cornes atteignent les 1000 °C et brûlent quiconque est percuté par sa charge brutale.",
    ja: "ブレイズ種の姿。角は1000度に達し、強烈な突進で貫いた相手を焦がす。"
  },
  "tauros-paldea-aqua": {
    es: "La forma acuática. Posee grasa concentrada para nadar velozmente; su chorro de agua pulveriza y tumba a sus adversarios.",
    en: "The Aqua Breed form. It has concentrated body fat to swim swiftly; its water spouts knock down and pulverize adversaries.",
    fr: "La Forme Aquatique. Il possède de la graisse concentrée pour nager vite ; ses jets d'eau pulvérisent ses adversaires.",
    ja: "アクア種の姿。速く泳ぐために脂肪に覆われ、放つ水流は相手を粉砕して倒す。"
  },
  "wooper-paldea": {
    es: "Al perder territorio contra otros Pokémon, empezó a cubrir su cuerpo de fango tóxico para sobrevivir en los secos páramos.",
    en: "After losing its territory to other Pokémon, it began covering its body in toxic mud to survive the dry wastelands.",
    fr: "Après avoir perdu son territoire, il a couvert son corps de boue toxique pour survivre dans les terres asséchées.",
    ja: "縄張り争いに敗れ、乾燥した不毛の地で生き残るため毒の泥で体を覆うようになった。"
  }
};`
  );

  fs.writeFileSync('src/data/formDescriptions.ts', newFile, 'utf8');
  console.log("Replacement done!");
} else {
  console.log("indices not found", startIdx, endIdx);
}
