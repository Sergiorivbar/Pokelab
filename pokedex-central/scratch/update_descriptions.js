const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'data', 'formDescriptions.ts');
let content = fs.readFileSync(filePath, 'utf8');

const DESCRIPTIONS = {
  "basculegion": {
    es: "Evoluciona al asimilar las almas de sus compañeros que cayeron intentando remontar los ríos más duros. Lucha sin descanso guiado por esos espíritus.",
    en: "Evolves upon absorbing the souls of its fallen schoolmates. It fights relentlessly, guided by those spirits.",
    fr: "Évolue après avoir absorbé les âmes de ses compagnons tombés au combat. Il se bat sans relâche, guidé par ces esprits.",
    ja: "命を落とした仲間の魂が集まり進化。魂たちと共に休まず戦い続ける。"
  },
  "basculegion-male": {
    es: "Se envuelve en las voluntades de sus compañeros de camada que perecieron durante la remontada del río. Su fuerza física no tiene parangón.",
    en: "It clothes itself in the souls of its comrades that perished during the journey upstream. Its physical prowess is unmatched.",
    fr: "Il se drape des âmes de ses compagnons tombés en remontant le courant. Sa force physique est sans égale.",
    ja: "旅の途中で力尽きた仲間の魂を身にまとう。その身体能力は群れの中でも随一。"
  },
  "basculegion-female": {
    es: "Se cubre con las almas de sus compañeros caídos. Aunque es menos agresiva que el macho, su resistencia le permite nadar durante días.",
    en: "It covers itself with the souls of its fallen comrades. Though less aggressive than the male, its endurance is incredible.",
    fr: "Il se couvre des âmes de ses compagnons tombés au combat. Son endurance lui permet de nager pendant des jours.",
    ja: "亡くなった仲間の魂をまとい進化。オスよりも穏やかな性格といわれるが、驚異的な持久力を持つ。"
  },
  "enamorus": {
    es: "Se dice que cuando atraviesa los cielos anuncia el fin del invierno. Su amor es profundo, pero su ira es terrible.",
    en: "It is said that when it flies through the skies, it heralds the end of winter. Its love is deep, but its wrath is terrible.",
    fr: "On dit que lorsqu'il vole dans les cieux, il annonce la fin de l'hiver. Son amour est profond, mais sa colère est terrible.",
    ja: "空を渡るとき、冬の終わりを告げると言われる。その愛は深いが、怒りは激しい。"
  },
  "enamorus-incarnate": {
    es: "Vuela por Hisui castigando a quien abuse de la vida. Su energía vital nutre la tierra mientras castiga a los crueles.",
    en: "It flies through Hisui punishing those who abuse life. Its life energy nourishes the earth while it punishes the cruel.",
    fr: "Il parcourt Hisui pour punir ceux qui traitent mal la vie. Son énergie nourrit la terre tout en punissant les cruels.",
    ja: "ヒスイの空を駆け、命を粗末にする者に裁きを下す。慈愛の心で大地を潤しつつ、悪しき者には容赦しない。"
  },
  "enamorus-therian": {
    es: "En su forma Tótem, su defensa es impenetrable. Atraviesa las nubes con una determinación que inspira respeto.",
    en: "In its Therian Forme, its defense is impenetrable. It soars through the clouds with absolute determination.",
    fr: "Sous sa Forme Totémique, sa défense est impénétrable. Il traverse les nuages avec une détermination absolue.",
    ja: "霊獣フォルムでは、鉄壁の防御力を誇る。雲海を抜けるその姿は、大いなる畏怖を抱かせる。"
  },
  "tauros-paldea-combat": {
    es: "La forma de combate de Paldea. Se caracteriza por sus músculos marcados y una actitud excepcionalmente beligerante.",
    en: "The Combat Breed of Paldean Tauros. It is known for its rugged muscles and an exceptionally territorial attitude.",
    fr: "La Forme Combat de Tauros de Paldea. Caractérisée par des muscles saillants et une attitude très belliqueuse.",
    ja: "パルデアのケンタロス・コンバット種。たくましい筋肉と、非常に激しい気性が特徴。"
  },
  "tauros-paldea-blaze": {
    es: "La forma fogosa de Paldea. Sus cuernos alcanzan los 1000 °C y queman a cualquiera que sea atravesado por sus astas.",
    en: "The Blaze Breed form. Its horns reach up to 1800 °F and scorch anyone pierced by its heated charge.",
    fr: "La Forme Flamboyante de Paldea. Ses cornes atteignent 1000 °C et carbonisent ses adversaires lors d'une charge.",
    ja: "パルデアのケンタロス・ブレイズ種。角は1000度に達し、熱せられた角で相手を焼き焦がす。"
  },
  "tauros-paldea-aqua": {
    es: "La forma acuática de Paldea. Posee una gran resistencia para nadar e impulsa chorros de agua que pulverizan rocas.",
    en: "The Aqua Breed form. It has high endurance for swimming and its water spouts can pulverize solid rock.",
    fr: "La Forme Aquatique de Paldea. Il possède une grande endurance pour nager ; ses jets d'eau pulvérisent la roche.",
    ja: "パルデアのケンタロス・アクア種。速く泳ぐための脂肪を持ち、放つ水流は岩石をも粉砕する。"
  },
  "wooper-paldea": {
    es: "Al perder su territorio, empezó a vivir en tierra cubriendo su cuerpo de fango tóxico para sobrevivir.",
    en: "After losing its territory, it began living on land and covering its body in toxic mud to survive.",
    fr: "Ayant perdu son territoire, il a commencé à vivre sur terre en se couvrant de boue toxique.",
    ja: "縄張りを奪われ、陸上で生き延びるために毒の泥面で体を覆うようになった姿。"
  },
  "clodsire": {
    es: "Vive en el fondo de los estanques y pantanos. Cuando un enemigo lo ataca, contraataca proyectando gruesas espinas desde su cuerpo.",
    en: "It lives at the bottom of ponds and swamps. When an enemy attacks, it counters by poking thick spines out from its body.",
    fr: "Il vit au fond des étangs et des marécages. Il riposte en projetant d'épaisses pointes de son corps.",
    ja: "池や沼の底で暮らす。敵に襲われると、体から太いトゲを突き出して反撃する。"
  },
  "growlithe-hisui": {
    es: "Su pelaje es más denso para soportar el frío de Hisui. El cuerno de su cabeza está hecho de una roca ígnea muy afilada.",
    en: "Its fur is denser to withstand the cold. The horn on its head is made of sharp, albeit fragile, igneous rock.",
    fr: "Sa fourrure est plus dense pour supporter le froid. Sa corne est faite d'une roche ignée tranchante.",
    ja: "ヒスイの寒い気候に耐えるため毛量が多い。頭の角は火成岩でできており、非常に鋭い。"
  },
  "arcanine-hisui": {
    es: "Se le conoce como 'el Rey de la Montaña'. Su pelaje de piedra y sus llamas intimidan a cualquier rival.",
    en: "It is known as 'the King of the Mountain' in Hisui. Its stone fur and flames intimidate any opponent.",
    fr: "Il est connu sous le nom de 'Roi de la Montagne'. Sa fourrure de pierre intimide tout adversaire.",
    ja: "「山の王」として畏れられた姿。岩石のような毛並みが特徴で、激しい炎をまとって跳躍する。"
  },
  "typhlosion-hisui": {
    es: "Purifica a las almas perdidas con sus llamas púrpuras. A diferencia del común, tiene un carácter calmado y místico.",
    en: "It purifies lost souls with its purple flames. Unlike its counterpart, it has a calm and mystical character.",
    fr: "Purifie les âmes perdues avec ses flammes pourpres. Il est beaucoup plus calme que celui de Johto.",
    ja: "迷える魂を紫の炎で浄化し、安らかに送り出す。ジョウトの姿より穏やかな気質。"
  },
  "samurott-hisui": {
    es: "Un guerrero cruel de Hisui que usa tácticas rastreras. Sus ataques con conchas dentadas dejan heridas permanentes.",
    en: "A cruel warrior from Hisui that uses underhanded tactics. Its attacks with serrated shells leave permanent wounds.",
    fr: "Un guerrier cruel qui utilise des tactiques sournoises. Ses attaques laissent des plaies incurables.",
    ja: "勝つためには手段を選ばない冷酷な剣士。ギザギザの刃を持つ貝殻で相手を切り刻む。"
  },
  "decidueye-hisui": {
    es: "Se ha adaptado a los fríos inviernos de Hisui. Pelea combinando patadas potentes con flechas a corta distancia.",
    en: "It has adapted to Hisui's cold winters. Its fighting style combines powerful kicks with short-range arrows.",
    fr: "S'est adapté aux hivers de Hisui. Il mêle des coups de pied puissants et des flèches à courte portée.",
    ja: "険しい自然を生き抜くため足の筋力が発達。羽に仕込んだ短い矢を使い、接近戦もこなす。"
  },
  "zoroark-hisui": {
    es: "El odio hacia los humanos lo transformó en este fantasma aterrador. Sus ilusiones son capaces de herir físicamente.",
    en: "Hatred toward humans transformed it into this terrifying ghost. Its illusions are capable of physical harm.",
    fr: "Sa haine envers les humains l'a changé en ce spectre effrayant. Ses illusions blessent physiquement.",
    ja: "人間への強い恨みからゴーストタイプへと転生。恐ろしい幻影は相手に実害を与える。"
  },
  "goodra-hisui": {
    es: "Su mucosidad formó un rígido caparazón de hierro. Es extremadamente melancólico y odia estar solo.",
    en: "Its secretions dried into a rigid iron shell. It is extremely melancholic and hates being alone.",
    fr: "Ses sécrétions ont formé une rigide coquille de fer. Il est très mélancolique et déteste la solitude.",
    ja: "粘液が鉄に変化し頑丈な殻となった。非常に寂しがり屋で、放っておかれるとひどく落ち込む。"
  }
};

// Check if each entry exists in the content, if so replace it. If not, we might need to append it.
for (const [key, value] of Object.entries(DESCRIPTIONS)) {
  const regex = new RegExp(`"${key}":\\s*\\{[^}]*\\},?`, 'g');
  if (content.match(regex)) {
    const newVal = `"${key}": ${JSON.stringify(value, null, 2)},`;
    content = content.replace(regex, newVal);
  } else {
    // Append at the end before the last closing brace
    const insertPoint = content.lastIndexOf('};');
    const newVal = `  "${key}": ${JSON.stringify(value, null, 2)},\n`;
    content = content.slice(0, insertPoint) + newVal + content.slice(insertPoint);
  }
}

fs.writeFileSync(filePath, content, 'utf8');
console.log('Descriptions updated successfully!');
