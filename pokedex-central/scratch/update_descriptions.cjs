const fs = require('fs');
const path = require('path');

const filePath = path.join(process.cwd(), 'src', 'data', 'formDescriptions.ts');
let content = fs.readFileSync(filePath, 'utf8');

const DESCRIPTIONS = {
  // --- SPECIAL FORMS ---
  "basculegion": {
    es: "Evoluciona del Basculin tras asimilar las almas de sus compañeros que cayeron intentando remontar los ríos más duros de Hisui. Lucha sin descanso guiado por esos espíritus.",
    en: "Evolves from Basculin upon absorbing the souls of its fallen schoolmates in Hisui's harsh rivers. It fights relentlessly, guided by those spirits.",
    fr: "Évolue de Bargantua après avoir absorbé les âmes de ses compagnons tombés dans les rudes rivières de Hisui.",
    ja: "過酷な川をさかのぼる途中で命を落とした仲間の魂が集まり進化。魂たちと共に休まず戦い続ける。"
  },
  "basculegion-male": {
    es: "Se envuelve en las voluntades de sus compañeros de camada que perecieron durante la remontada del río. Su fuerza física no tiene parangón entre los de su especie.",
    en: "It clothes itself in the souls of its comrades that perished during the journey upstream. Its physical prowess is unmatched by any other in its rivers.",
    fr: "Il se drape des âmes de ses compagnons tombés en remontant le courant. Sa force physique est sans égale parmi ses congénères.",
    ja: "川をさかのぼる旅の途中で力尽きた仲間の魂を身にまとう。その身体能力は群れの中でも随一。"
  },
  "basculegion-female": {
    es: "Se cubre con las almas de sus compañeros caídos. Aunque es menos agresiva que el macho, su resistencia le permite nadar durante días sin descanso.",
    en: "It covers itself with the souls of its fallen comrades. Though less aggressive than the male, its endurance allows it to swim for days without rest.",
    fr: "Il se couvre des âmes de ses compagnons tombés au combat. Bien que moins agressif que le mâle, son endurance lui permet de nager pendant des jours.",
    ja: "亡くなった仲間の魂をまとい進化。オスよりも穏やかな性格といわれるが、数日間泳ぎ続ける持久力を持つ。"
  },
  "enamorus": {
    es: "Se dice que cuando atraviesa los cielos anuncia el fin del invierno. Su amor es tan profundo como el mar, pero su ira es tan terrible como una tempestad.",
    en: "It is said that when it flies through the skies, it heralds the end of winter. Its love is as deep as the sea, but its wrath is as terrible as a storm.",
    fr: "On dit que lorsqu'il vole dans les cieux, il annonce la fin de l'hiver. Son amour est aussi profond que la mer, mais sa colère est terrible.",
    ja: "空を渡るとき、冬の終わりを告げると言われる。その愛は海のように深いが、怒りは嵐のように激しい。"
  },
  "enamorus-incarnate": {
    es: "En esta forma, vuela por Hisui castigando a quien abuse de la vida. Su energía vital nutre la tierra mientras castiga a los crueles.",
    en: "In this form, it flies through Hisui punishing those who abuse life. Its life energy nourishes the earth while it punishes the cruel.",
    fr: "Sous cette forme, il parcourt Hisui pour punir ceux qui traitent mal la vie. Son énergie nourrit la terre tout en punissant les cruels.",
    ja: "この姿でヒスイの空を駆け、命を粗末にする者に裁きを下す。慈愛の心で大地を潤しつつ、悪しき者には容赦しない。"
  },
  "enamorus-therian": {
    es: "En su forma Tótem, su defensa es impenetrable. Atraviesa las nubes con una determinación que inspira respeto y temor a partes iguales.",
    en: "In its Therian Forme, its defense is impenetrable. It soars through the clouds with a determination that inspires both respect and fear.",
    fr: "Sous sa Forme Totémique, sa défense est impénétrable. Il traverse les nuages avec une détermination qui inspire respect et crainte.",
    ja: "霊獣フォルムでは、鉄壁の防御力を誇る。雲海を抜けるその姿は、畏怖と敬意を同時に抱かせる。"
  },
  
  // --- ALOLAN FORMS ---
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
  "diglett-alola": {
    es: "Sus pelos dorados son en realidad finas fibras metálicas que le sirven para comunicarse con sus congéneres sin salir a la superficie.",
    en: "Its golden hairs are actually fine metallic whiskers that allow it to communicate with its kind without surfacing.",
    fr: "Ses poils dorés sont en fait de fines vibrisses métalliques qui lui permettent de communiquer avec ses congénères sans sortir de terre.",
    ja: "頭の金色のヒゲは、実は金属質の細い繊維。地上に顔を出さずに仲間と交信できる。"
  },
  "dugtrio-alola": {
    es: "En Alola se le venera como una divinidad de las montañas. Sus hermosas melenas de oro son en realidad un desarrollo de sus bigotes metálicos.",
    en: "In Alola, they are revered as deities of the mountains. Their beautiful golden manes are actually an evolution of their metallic whiskers.",
    fr: "À Alola, ils sont vénérés comme des divinités montagnardes. Leurs magnifiques crinières d'or sont en réalité une évolution de leurs vibrisses.",
    ja: "アローラ地方では山の神の化身として崇められる。美しい金の髪は、実は硬いヒゲが変化したもの。"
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

  // --- GALARIAN FORMS ---
  "meowth-galar": {
    es: "Tras convivir con una raza de guerreros marinos, su cuerpo se endureció y le creció una barba de hierro. Es muy belicoso.",
    en: "Living with a race of seafaring warriors caused its body to harden and an iron beard to grow. It is highly belligerent.",
    fr: "À force de vivre avec des guerriers marins, son corps a durci et une barbe de fer lui a poussé.",
    ja: "戦闘民族と共に海で暮らすうちに、体が鍛えられ顎のヒゲが黒い鉄のようになった。"
  },
  "ponyta-galar": {
    es: "La energía vital del bosque de Galar le da ese color místico. Puede absorber el aura de la naturaleza a través de su pelaje.",
    en: "The life energy of the Galar forest gives it its mystical color. It can absorb the aura of nature through its mane.",
    fr: "L'énergie vitale de la forêt de Galar lui donne sa couleur mystique. Sa crinière absorbe l'aura de la nature.",
    ja: "ガラル地方の森の生命エネルギーが神秘的な色合いを与える。たてがみを通じて自然のオーラを吸収する。"
  },
  "weezing-galar": {
    es: "Sus altas chimeneas expulsan aire purificado por su tóxico interior. Era vital para la industria de la región de Galar.",
    en: "Its tall smokestacks expel air purified by its toxic insides. It was vital to the Galar region's industry.",
    fr: "Ses hautes cheminées expulsent de l'air purifié par son intérieur toxique. Il était essentiel à l'industrie de Galar.",
    ja: "高い煙突から毒素で浄化された空気を排出する。ガラル地方の産業にとって重要な存在だった。"
  },

  // --- HISUIAN FORMS ---
  "growlithe-hisui": {
    es: "Su pelaje es más denso para soportar el frío. El cuerno de su cabeza está hecho de una roca ígnea muy afilada.",
    en: "Its fur is denser to withstand deep cold. The horn on its head is made of sharp, albeit fragile, igneous rock.",
    fr: "Sa fourrure est plus dense pour supporter le froid. Sa corne est faite d'une roche ignée tranchante.",
    ja: "ヒスイの寒い気候に耐えるため毛量が多い。頭の角は火成岩でできており、非常に鋭い。"
  },
  "arcanine-hisui": {
    es: "Se le conoce como 'el Rey de la Montaña' en Hisui. Su pelaje de piedra y sus llamas azuladas intimidan a cualquier rival.",
    en: "It is known as 'the King of the Mountain' in Hisui. Its stone fur and bluish flames intimidate any opponent.",
    fr: "Il est connu sous le nom de 'Roi de la Montagne' à Hisui. Sa fourrure de pierre intimide tout adversaire.",
    ja: "「山の王」として畏れられたヒスイの姿。岩石のような毛並みが特徴で、青い炎をまとって跳躍する。"
  },
  "typhlosion-hisui": {
    es: "Se dice que purifica las almas perdidas con sus llamas púrpuras. A diferencia del Typhlosion de Johto, tiene un carácter calmado.",
    en: "It is said it purifies lost souls with its purple flames. Unlike the Johto Typhlosion, it has a calm and mystical character.",
    fr: "On dit qu'il purifie les âmes perdues avec ses flammes pourpres. Il est beaucoup plus calme que celui de Johto.",
    ja: "108の魂を操ると語り継がれる姿。首元の紫の炎で迷える魂を浄化し、安らかに送り出す。"
  },
  "zoroark-hisui": {
    es: "Proyecta ilusiones aterradoras desde su pelaje blanco y rojo. Su odio es tan profundo que puede herir físicamente.",
    en: "It projects terrifying illusions from its white and red fur. Its hatred is so deep it can physically wound.",
    fr: "Il projette des illusions terrifiantes. Sa haine est si profonde qu'il peut blesser ses ennemis physiquement.",
    ja: "長い毛先から放たれる呪いのエネルギーで、自身の体さえも傷つけるほどの激しい恨みを抱いている。"
  },

  // --- PALDEAN FORMS ---
  "tauros-paldea-combat": {
    es: "La forma de combate se caracteriza por sus músculos marcados y una actitud excepcionalmente agresiva y territorial.",
    en: "The Combat Breed is characterized by its rugged muscles and an exceptionally territorial, aggressive attitude.",
    fr: "La Forme Combat se caractérise par des muscles saillants et une attitude très territoriale.",
    ja: "パルデアのケンタロス・コンバット種。たくましい筋肉と、非常に激しい縄張り意識が特徴。"
  },
  "tauros-paldea-blaze": {
    es: "La forma fogosa. Sus cuernos alcanzan los 1000 °C y queman a cualquiera que sea atravesado por sus astas ardientes.",
    en: "The Blaze Breed. Its horns reach up to 1800 °F and scorch anyone pierced by its heated charge.",
    fr: "La Forme Flamboyante. Ses cornes atteignent 1000 °C et carbonisent ses adversaires lors d'une charge.",
    ja: "ブレイズ種の姿。角は1000度に達し、加熱された角で貫いた相手を焼き焦がす。"
  },
  "tauros-paldea-aqua": {
    es: "La forma acuática. Posee una gran resistencia para nadar velozmente. Su chorro de agua pulveriza cualquier roca.",
    en: "The Aqua Breed. It has high endurance for swimming swiftly. Its water spouts can pulverize solid rock.",
    fr: "La Forme Aquatique. Il possède une grande endurance pour nager. Ses jets d'eau peuvent pulvériser la roche.",
    ja: "アクア種の姿。泳ぐための高い持久力を持ち、放つ水流は岩石をも粉砕する。"
  },
  "wooper-paldea": {
    es: "Al perder su territorio, empezó a cubrir su cuerpo de fango tóxico para sobrevivir en los desolados páramos terrestres.",
    en: "After losing its territory, it began covering its body in toxic mud to survive on the dry land.",
    fr: "Ayant perdu son territoire, il a couvert son corps de boue toxique pour vivre sur la terre ferme.",
    ja: "縄張りを奪われ、陸上で生き延びるために毒の泥で体を覆うようになった姿。"
  }
};

for (const [key, value] of Object.entries(DESCRIPTIONS)) {
  const regex = new RegExp(`"${key}":\\s*\\{[^}]*\\},?`, 's');
  const newVal = `  "${key}": ${JSON.stringify(value, null, 2)},`;
  
  if (content.match(regex)) {
    content = content.replace(regex, newVal);
  } else {
    // Insert before the last closing brace
    const lastBrace = content.lastIndexOf('};');
    if (lastBrace !== -1) {
      content = content.slice(0, lastBrace) + newVal + '\n' + content.slice(lastBrace);
    }
  }
}

fs.writeFileSync(filePath, content, 'utf8');
console.log('Descriptions updated successfully.');
