const fs = require('fs');
const path = require('path');

const filePath = 'C:\\Users\\virue\\Desktop\\TFG\\src\\components\\PokemonDetail.tsx';
let content = fs.readFileSync(filePath, 'utf8');

// Find and replace the FORM_DESCRIPTIONS block
const start = content.indexOf('const FORM_DESCRIPTIONS: Record<string, Record<Lang, string>> = {');
const end = content.indexOf('\n};\n', start) + 4; // include '\n};\n'

if (start === -1 || end === -1) {
  console.error('Could not find FORM_DESCRIPTIONS block');
  process.exit(1);
}

const newBlock = `const FORM_DESCRIPTIONS: Record<string, Record<Lang, string>> = {
  "venusaur-mega": {
    es: "La flor de su espalda florece con una fragancia tan embriagadora que nadie puede resistirse. La energía de la megaevolución ha fortalecido sus raíces hasta el punto de absorber nutrientes del suelo con mayor eficiencia que nunca.",
    en: "The flower on its back has bloomed magnificently. The overpowering scent numbs the emotions of those who smell it. Mega Evolution has significantly boosted its Sp. Attack.",
    fr: "La fleur de son dos s'épanouit magnifiquement. Son parfum est si envoûtant qu'il engourdit les émotions de quiconque le respire. La Méga-Évolution a considérablement boosté son Att. Spé.",
    ja: "背中の花が見事に咲き誇る。その香りはあまりにも強烈で、嗅いだものの感情を麻痺させる。メガシンカで特攻が大幅に上昇した。"
  },
  "blastoise-mega": {
    es: "Además de los dos cañones de sus hombros, ahora posee un enorme cañón en el centro de su caparazón. Este megacañón dispara balas de agua con una precisión y potencia devastadoras.",
    en: "In addition to the two cannons on its shoulders, it now sports a gigantic cannon on the center of its shell. The blasts from this mega cannon are of unparalleled power and precision.",
    fr: "En plus des deux canons sur ses épaules, il possède désormais un canon gigantesque au centre de sa carapace. Sa puissance de feu surpasse tout ce qui existait auparavant.",
    ja: "肩の2門の大砲に加え、甲羅の中央に巨大な大砲が追加された。その威力と精度は他の追随を許さない。"
  },
  "alakazam-mega": {
    es: "Gracias a la megaevolución, su cerebro contiene un número de neuronas sin precedentes. Su IQ ha superado los 5000 puntos y puede predecir cualquier eventualidad con varios años de antelación.",
    en: "Thanks to Mega Evolution, its brain holds an unprecedented number of neurons. Its IQ exceeds 5000. It can predict any eventuality years in advance.",
    fr: "Grâce à la Méga-Évolution, son cerveau contient un nombre sans précédent de neurones. Son QI dépasse les 5000. Il peut anticiper n'importe quel événement des années à l'avance.",
    ja: "メガシンカにより、脳内の神経細胞が飛躍的に増加。IQは5000を超え、数年先の出来事を予測できる。"
  },
  "kangaskhan-mega": {
    es: "La cría dentro del marsupio aprende a pelear viendo a su madre en batalla. En la megaevolución, la cría cobra vida propia y lucha por su cuenta gracias a la habilidad Golpe Doble.",
    en: "The baby in the pouch has learned to fight by watching the parent. In Mega Evolution, the baby comes to life and fights independently, gaining the Parental Bond ability.",
    fr: "Le bébé dans la poche a appris à se battre en observant sa mère. Lors de la Méga-Évolution, il s'anime et combat de manière indépendante grâce au talent Liens Parentaux.",
    ja: "袋の中の子供は親の戦いを見て戦い方を学ぶ。メガシンカすると子供が自ら戦い始め、おやこあいのとくせいを発揮する。"
  },
  "pinsir-mega": {
    es: "Las alas que han surgido le permiten volar a más de 30 km/h. Aunque normalmente Pinsir no puede volar, en su megaevolución usa sus pinzas como garras de águila para aferrar presas desde el cielo.",
    en: "Wings have sprouted, letting it fly at over 18 mph. Its pincers remain strong, but now serve like talons to snatch prey from above.",
    fr: "Des ailes ont poussé, lui permettant de voler à plus de 30 km/h. Ses pinces restent puissantes, mais servent maintenant comme des serres pour s'emparer de proies depuis les airs.",
    ja: "翼が生えて時速30km以上で飛べるようになった。ハサミは力強いままだが、今では空から獲物をつかむ鷹の爪のように使う。"
  },
  "gyarados-mega": {
    es: "Al megaevolucionar, su tipo cambia de Agua a Siniestro. Sus escamas, ahora de color negro azabache, son más duras que el acero. Los expertos aún discuten qué fuerzas oscuras desencadenan este cambio.",
    en: "Mega Evolution causes it to become Dark type. Its dark blue scales become jet black and harder than steel. Scholars debate what dark forces trigger this transformation.",
    fr: "La Méga-Évolution le fait devenir de type Ténèbres. Ses écailles deviennent noires comme du jais et plus dures que l'acier. Les chercheurs débattent des forces sombres qui déclenchent cette transformation.",
    ja: "メガシンカで悪タイプになる。濃い青の鱗は漆黒に変わり、鋼鉄より硬くなる。この変化を引き起こす暗黒の力について研究者たちが議論している。"
  },
  "aerodactyl-mega": {
    es: "Su cuerpo se ha llenado de espinas y su tamaño ha aumentado considerablemente. Dotado de una agresividad sin precedentes, arrasa cuanto atisba desde el cielo.",
    en: "Its body has grown spines and increased dramatically in size. Endowed with unprecedented ferocity, it ravages all it can spot from above.",
    fr: "Son corps s'est couvert d'épines et a considérablement augmenté en taille. Doté d'une férocité sans précédent, il ravage tout ce qu'il aperçoit depuis les airs.",
    ja: "体にトゲが生え、大きさも劇的に増した。かつてない獰猛さを持ち、空から見えるものすべてを破壊し尽くす。"
  },
  "mewtwo-mega-x": {
    es: "Al megaevolucionar, Mewtwo adquiere un cuerpo más musculoso y su poder supera al de su forma normal. El exceso de energía lo hace imposible de controlar incluso para su propia mente.",
    en: "Mega Evolving gives Mewtwo a more muscular body. Its power surpasses even its normal form. The excess energy makes it impossible to control.",
    fr: "La Méga-Évolution donne à Mewtwo un corps plus musclé. Sa puissance dépasse même sa forme normale. L'excès d'énergie le rend impossible à contrôler.",
    ja: "メガシンカするとミュウツーの体がより筋肉質に。その力は通常形態を超え、過剰なエネルギーにより制御不能となる。"
  },
  "mewtwo-mega-y": {
    es: "Su cola y la parte trasera de su cráneo se han alargado extraordinariamente. Su ataque especial se ha disparado hasta el límite de lo que un ser vivo puede soportar.",
    en: "Its tail and the back of its skull have grown extraordinarily long. Its Sp. Attack has been boosted to the limits of what a living being can bear.",
    fr: "Sa queue et l'arrière de son crâne se sont allongés de façon extraordinaire. Son Att. Spé. a été poussée aux limites de ce qu'un être vivant peut supporter.",
    ja: "尻尾と頭蓋骨の後部が異常に伸びた。特攻は生命体が耐えられる限界まで高まっている。"
  },
  "ampharos-mega": {
    es: "El exceso de energía de la megaevolución estimula sus genes. El pelo que había perdido al evolucionar de Flaaffy vuelve a crecer espectacularmente, convirtiéndose en un dragón puro de luz.",
    en: "Excess energy from Mega Evolution stimulates its genes, and the wool it had lost grows in again. It awakens its draconic blood.",
    fr: "Le surplus d'énergie de la Méga-Évolution stimule ses gènes, et la laine qu'il avait perdue repousse de manière spectaculaire, réveillant son sang de dragon.",
    ja: "メガシンカの過剰なエネルギーが遺伝子を刺激し、進化で失った毛が劇的に生え揃う。秘められたドラゴンの血が目覚める。"
  },
  "scizor-mega": {
    es: "Su cuerpo entero arde a más de 500 °C. Aunque debería fundirse, la temperatura no lo afecta. Sus tenazas, ahora al rojo vivo, se han vuelto más duras que el diamante.",
    en: "Its entire body burns at over 932 °F. Though its new red body seems like it should melt, the temperature doesn't affect it. Its glowing claws have become harder than diamond.",
    fr: "Tout son corps brûle à plus de 500°C. Bien que son nouveau corps rouge semble devoir fondre, la température ne l'affecte pas. Ses pinces rougeoyantes sont devenues plus dures que le diamant.",
    ja: "体全体が500度以上に燃え、赤く輝くが溶けることはない。その爪はダイヤモンドより硬くなっている。"
  },
  "heracross-mega": {
    es: "El cuerno de su frente se ha ampliado considerablemente. La fuerza de sus músculos es tan brutal que podría lanzar un camión a 10 km de distancia sin esfuerzo.",
    en: "The horn on its forehead has grown enormously. The strength of its muscles is so immense that its brute force can effortlessly hurl a truck 10 km away.",
    fr: "La corne de son front a considérablement grossi. La force de ses muscles est si brutale qu'il pourrait lancer un camion à 10 km de distance sans effort.",
    ja: "額の角が大きく成長した。その筋力は凄まじく、トラックを10km先まで軽々と投げ飛ばせる。"
  },
  "houndoom-mega": {
    es: "Las llamas que exhala arden a temperaturas más altas de lo habitual. Las quemaduras que produce nunca sanan del todo. Cualquier Pokémon que ve la luz de sus cuernos queda preso del terror.",
    en: "The flames it breathes burn hotter than usual. The burns it inflicts never fully heal. Any Pokémon that sees the eerie glow of its horns will be seized by fear.",
    fr: "Les flammes qu'il crache brûlent à des températures plus élevées. Les brûlures qu'il inflige ne guérissent jamais complètement. Tout Pokémon voyant la lueur de ses cornes est saisi de peur.",
    ja: "吐く炎は通常より高温で燃える。与えたやけどは完全には治らない。その不気味な角の光を見たポケモンは恐怖に捕らわれる。"
  },
  "tyranitar-mega": {
    es: "Su cuerpo está cubierto de una nueva armadura que defiende incluso su garganta y el vientre. Con cada paso que da, el suelo tiembla y los árboles se derrumban como fichas de dominó.",
    en: "Its body is covered in new armor that even protects its throat and belly. With every step it takes, the ground shakes and trees topple like dominoes.",
    fr: "Son corps est couvert d'une nouvelle armure qui protège même sa gorge et son ventre. À chaque pas, le sol tremble et les arbres tombent comme des dominos.",
    ja: "喉や腹部まで覆う新しい鎧が生えた。一歩踏み出すたびに地面が揺れ、木が倒れ連鎖していく。"
  },
  "blaziken-mega": {
    es: "El fuego que emana de sus muñecas durante la batalla arde a 3000 °C. Puede saltar tan alto que supera fácilmente un edificio de 30 pisos. Su velocidad aumenta cada turno gracias a su habilidad Aceleración.",
    en: "The fire that emanates from its wrists during battle burns at 5400 °F. It can jump high enough to leap over a 30-story building. Its Speed rises every turn thanks to Speed Boost.",
    fr: "Le feu qui émane de ses poignets pendant le combat brûle à 3 000 °C. Il peut sauter assez haut pour dépasser un bâtiment de 30 étages. Sa Vitesse augmente chaque tour grâce à Turbo.",
    ja: "戦闘中に手首から放つ炎は3000度に達する。30階建てのビルを軽々と跳び越え、加速のとくせいで毎ターン素早さが上がる。"
  },
  "gardevoir-mega": {
    es: "Cuando protege a su Entrenador, podría llegar a crear un agujero negro. Sus poderes psíquicos, ahora potenciados, le permiten distorsionar el espacio para esquivar ataques con facilidad.",
    en: "When protecting its Trainer, it could create a small black hole. Its amplified psychic powers allow it to distort space itself, evading attacks with ease.",
    fr: "Pour protéger son Dresseur, il pourrait créer un mini trou noir. Ses pouvoirs psychiques amplifiés lui permettent de distordre l'espace pour esquiver les attaques.",
    ja: "トレーナーを守るとき、ブラックホールを作り出せるともいわれる。強化された超能力で空間を歪め、攻撃を容易にかわす。"
  },
  "mawile-mega": {
    es: "Las dos bocas gigantescas de su megaevolución actúan de manera independiente. Sus fauces múltiples, conocidas por morder incluso a Pokémon de tipo Acero, ahora son aún más peligrosas.",
    en: "Its two giant jaws act independently in Mega Evolution. Its multiple jaws, known to gnaw even Steel-type Pokémon, are now even more dangerous.",
    fr: "Ses deux énormes mâchoires agissent de manière indépendante lors de la Méga-Évolution. Ses mâchoires multiples, connues pour ronger même des Pokémon de type Acier, sont désormais encore plus dangereuses.",
    ja: "メガシンカの2つの巨大な口は独立して動く。かつて鋼タイプも噛み砕いた顎が、今はさらに危険になっている。"
  },
  "aggron-mega": {
    es: "Pierde su tipo Roca y se convierte en un Pokémon puro de tipo Acero con una defensa monstruosa. Su cuerno, antes bifurcado, se fusiona en uno solo capaz de horadar cualquier roca.",
    en: "It loses its Rock type and becomes a pure Steel type with monstrous Defense. Its now-single horn can bore through any rock.",
    fr: "Il perd son type Roche et devient un Pokémon de type Acier pur avec une défense monstrueuse. Sa corne, autrefois bifurquée, se fusionne en une seule capable de transpercer n'importe quelle roche.",
    ja: "岩タイプを失い、純粋な鋼タイプになり防御が強化される。前まで二股だった角が一本に融合し、あらゆる岩を貫通できる。"
  },
  "medicham-mega": {
    es: "Sus braceletes de cristal vibran con una energía psíquica sin igual. Mediante la meditación intensa, consigue multiplicar la energía aura de su cuerpo hasta el punto de que derrite el asfalto a su alrededor.",
    en: "Its crystal bracelets vibrate with unparalleled psychic energy. Through intense meditation, it multiplies its body's aura energy to the point of melting asphalt around it.",
    fr: "Ses bracelets de cristal vibrent d'une énergie psychique sans égale. Par une méditation intense, il multiplie l'énergie aura de son corps au point de faire fondre l'asphalte autour de lui.",
    ja: "クリスタルのブレスレットが超能力で振動する。激しい瞑想でオーラエネルギーを増幅させ、周囲のアスファルトを溶かすほどになる。"
  },
  "manectric-mega": {
    es: "La energía eléctrica que genera es tan intensa que sus propios pelos se disparan como rayos hacia el cielo. Recarga su energía absorbiendo los rayos que crea a su alrededor.",
    en: "The electrical energy it generates is so intense that its own fur shoots up like lightning bolts into the sky. It constantly absorbs the lightning it creates to sustain its power.",
    fr: "L'énergie électrique qu'il génère est si intense que ses propres poils se dressent comme des éclairs. Il absorbe en permanence la foudre qu'il crée pour maintenir sa puissance.",
    ja: "生み出す電気エネルギーが強烈すぎて、自分の毛が雷のように空に向かって飛び出す。周囲の雷を吸収して力を維持し続ける。"
  },
  "banette-mega": {
    es: "La enorme cremallera de su boca puede abrirse de par en par para absorber la energía de las maldiciones. Los Pokémon a los que maldice quedan completamente incapacitados.",
    en: "The enormous zipper on its mouth can be opened wide to absorb the energy of curses. Pokémon it curses become completely incapacitated.",
    fr: "L'énorme fermeture éclair de sa bouche peut s'ouvrir en grand pour absorber l'énergie des malédictions. Les Pokémon qu'il maudit sont complètement neutralisés.",
    ja: "口の巨大なチャックを大きく開けて呪いのエネルギーを吸収する。呪われたポケモンは完全に動けなくなる。"
  },
  "absol-mega": {
    es: "Le crecen alas blancas aparentemente hechas de pelo cuando megaevoluciona. Aunque no puede volar, las alas aumentan sus sentidos al máximo y le permiten anticipar desastres con semanas de antelación.",
    en: "Wings of white fur appear when it Mega Evolves. Though it cannot actually fly, the wings heighten its senses to the maximum, letting it sense disaster weeks in advance.",
    fr: "Des ailes semblant faites de fourrure blanche apparaissent lors de la Méga-Évolution. Bien qu'il ne puisse pas voler, les ailes portent ses sens à leur maximum, lui permettant de pressentir les désastres des semaines à l'avance.",
    ja: "メガシンカすると白い毛でできたような翼が生える。実際には飛べないが、翼が感覚を最大限に高め、数週間前から災害を察知できる。"
  },
  "salamence-mega": {
    es: "Sus alas se fusionan con su cuerpo para formar un ala en forma de luna creciente de un rojo deslumbrante. Con estas alas puede alcanzar velocidades que ningún otro Pokémon alado puede igualar.",
    en: "Its wings fuse with its body to form a crescent-moon shape of dazzling crimson. With these wings it can reach speeds that no other winged Pokémon can match.",
    fr: "Ses ailes fusionnent avec son corps pour former une forme de croissant d'un rouge éblouissant. Avec ces ailes, il peut atteindre des vitesses qu'aucun autre Pokémon ailé ne peut égaler.",
    ja: "翼が体に融合してクロワッサン型の真っ赤な形になる。その翼でどの飛行ポケモンも及ばない速度に達する。"
  },
  "metagross-mega": {
    es: "Con cuatro cerebros conectados, actúa con velocidad y precisión sobrehumanas. Puede realizar cálculos de supercomputadora en milisegundos. Las garras de sus patas se afilan hasta cortar el acero.",
    en: "With four brains connected, it acts with superhuman speed and precision. It can perform supercomputer-level calculations in milliseconds. Its leg claws sharpen to a point that cuts through steel.",
    fr: "Avec quatre cerveaux connectés, il agit avec une vitesse et une précision surhumaines. Il peut effectuer des calculs de superordinateur en millisecondes. Les griffes de ses pattes s'affûtent jusqu'à couper l'acier.",
    ja: "4つの脳が連結し超人的な速度と精度で行動する。スーパーコンピュータ並みの計算をミリ秒で行い、脚の爪は鋼鉄を切断できるほど鋭くなる。"
  },
  "latias-mega": {
    es: "Al sostener la Piedra del Alma roja, su velocidad y sus poderes telequinéticos se vuelven abrumadores. Puede volar más rápido que un avión de reacción mientras envuelve a su Entrenador en una burbuja protectora.",
    en: "Holding the Soul Dew, its speed and psychokinetic powers become overwhelming. It can fly faster than a jet aircraft while wrapping its Trainer in a protective bubble.",
    fr: "En portant la Pierre Ame rouge, sa vitesse et ses pouvoirs télékinésiques deviennent écrasants. Il peut voler plus vite qu'un avion à réaction tout en enveloppant son Dresseur dans une bulle protectrice.",
    ja: "魂の玉（赤）を持つことで速度と念動力が圧倒的になる。ジェット機より速く飛びながらトレーナーを保護する。"
  },
  "latios-mega": {
    es: "Al sostener la Piedra del Alma azul, la velocidad de su vuelo y sus poderes psíquicos se vuelven definitivamente sobrehumanos. Puede doblar la luz a su alrededor para volverse completamente invisible.",
    en: "Holding the Soul Dew, its flight speed and psychic powers become definitively superhuman. It can bend light around itself to become completely invisible.",
    fr: "En portant la Pierre Ame bleue, sa vitesse de vol et ses pouvoirs psychiques deviennent définitivement surhumains. Il peut courber la lumière autour de lui pour devenir complètement invisible.",
    ja: "魂の玉（青）を持つことで飛行速度と超能力が超人的になる。周囲の光を曲げて完全に透明になれる。"
  },
  "rayquaza-mega": {
    es: "Rayquaza no necesita una Megapiedra para megaevolucionar: el polvo cósmico que absorbe al volar por la capa superior de la atmósfera activa su megaevolución de forma natural. Su poder supera al de Groudon Primigenio y Kyogre Primigenio juntos.",
    en: "Rayquaza doesn't need a Mega Stone — the cosmic dust it absorbs flying through the upper atmosphere naturally triggers Mega Evolution. In this form, its power surpasses Primal Groudon and Primal Kyogre combined.",
    fr: "Rayquaza n'a pas besoin de Méga-Gemme : la poussière cosmique absorbée en volant dans la haute atmosphère déclenche naturellement sa Méga-Évolution. Sa puissance dépasse celle de Primo-Groudon et Primo-Kyogre réunis.",
    ja: "レックウザはメガストーン不要で、大気上層を飛行中に吸収した宇宙塵でメガシンカする。その力はゲンシグラードンとゲンシカイオーガを合わせた力を超える。"
  },
  "lopunny-mega": {
    es: "Los pompones de sus orejas se transforman en armas contundentes. Su velocidad se dispara y sus patadas se vuelven tan poderosas que pueden romper el acero. Su tipo cambia a Normal/Lucha.",
    en: "The ornaments on its ears transform into combat weapons. Its speed rockets and its kicks become so powerful they can break steel. Its type changes to Normal/Fighting.",
    fr: "Les pompons de ses oreilles se transforment en armes de combat. Sa vitesse est décuplée et ses coups de pied deviennent assez puissants pour briser l'acier. Son type passe à Normal/Combat.",
    ja: "耳のポンポンが強力な武器に変化する。素早さが急上昇し、キックは鋼鉄を砕くほど強力になる。タイプはノーマル/かくとうに変わる。"
  },
  "garchomp-mega": {
    es: "Su cuerpo se transforma en el de una máquina de matar perfectamente afinada. Las espinas de sus extremidades se vuelven tan afiladas como cuchillas de acero, y puede correr a la misma velocidad que un avión.",
    en: "Its body transforms into a perfectly tuned killing machine. The spines on its limbs become as sharp as tempered steel blades, and it can run as fast as an airplane.",
    fr: "Son corps se transforme en une machine à tuer parfaitement réglée. Les épines de ses membres deviennent aussi tranchantes que des lames d'acier trempé, et il peut courir aussi vite qu'un avion.",
    ja: "体は完璧な殺戮マシンに変貌する。四肢の棘は焼き入れ鋼のブレードほど鋭くなり、飛行機と同じ速度で走れる。"
  },
  "lucario-mega": {
    es: "El Aura que emite es tan poderosa que está fuera de control. Su cuerpo se calienta hasta el punto de que puede moldear el Aura como si fuera metal fundido, con una brutalidad que asombra a sus aliados.",
    en: "The Aura it emits is so powerful that it's out of control. Its body heats to the point that it can shape Aura like molten metal, with a brutality that astounds even its allies.",
    fr: "L'Aura qu'il émet est si puissante qu'elle est hors de contrôle. Son corps chauffe à un point tel qu'il peut façonner l'Aura comme du métal en fusion, avec une brutalité qui stupéfie même ses alliés.",
    ja: "放つオーラが制御不能なほど強力になる。体が灼熱し、オーラを溶けた金属のように形成できる。その荒々しさは味方すら驚かせる。"
  },
  "abomasnow-mega": {
    es: "Se vuelve más grande y poderoso, y los cristales de hielo que lo rodean se disparan con mayor frecuencia. Su cuerpo actúa como un reactor de tormenta de nieve perpetua que pone en grave peligro a los tipos Agua y Fuego.",
    en: "It grows larger and more powerful. The ice crystals surrounding it fire off more frequently. Its body acts as a reactor of perpetual blizzard, putting Water and Fire types in grave danger.",
    fr: "Il grandit et devient plus puissant. Les cristaux de glace qui l'entourent se propulsent plus fréquemment. Son corps agit comme un réacteur de blizzard perpétuel, mettant en grave danger les types Eau et Feu.",
    ja: "より大きくなり、周囲の氷の結晶が激しく飛び散る。体が吹雪の永続炉になり、近づく水・炎タイプのポケモンは深刻な危険に晒される。"
  },
  "gallade-mega": {
    es: "En megaevolución, sus codos se convierten en espadas resplandecientes de energía psíquica. Con ellas, puede cortar a través de cualquier oponente antes de que estos puedan reaccionar.",
    en: "In Mega Evolution, its elbows become gleaming blades of psychic energy. With them, it can cut through any opponent before they can react.",
    fr: "Lors de la Méga-Évolution, ses coudes deviennent des lames brillantes d'énergie psychique. Avec elles, il peut trancher à travers n'importe quel adversaire avant qu'il ne puisse réagir.",
    ja: "メガシンカで肘が超能力エネルギーの輝くブレードになる。それで相手が反応する前に切り裂ける。"
  },
  "audino-mega": {
    es: "Las orejas de Audino, que de por sí son muy sensibles, son ahora capaces de captar el estado de salud de cualquier ser en un radio de un kilómetro. Su energía curativa aumenta exponencialmente.",
    en: "Audino's already sensitive ears become capable of detecting the health status of any being within a one-kilometer radius. Its healing energy increases exponentially.",
    fr: "Les oreilles déjà très sensibles d'Audino deviennent capables de détecter l'état de santé de n'importe quel être dans un rayon d'un kilomètre. Son énergie curative augmente de façon exponentielle.",
    ja: "もともと敏感だったオーディノの耳が、半径1km以内のあらゆる生命体の健康状態を感知できるようになる。回復エネルギーが飛躍的に増大する。"
  },
  "slowbro-mega": {
    es: "El Shellder que mordía su cola se ha apoderado de todo su brazo a la manera de una armadura viviente. Paradójicamente, Slowbro parece sentirse aún más relajado dentro y se niega a abandonarla.",
    en: "The Shellder that bit its tail has taken over its entire arm like living armor. Paradoxically, Slowbro seems even more relaxed inside this armor and refuses to leave it.",
    fr: "Le Shellder qui mordait sa queue s'est emparé de tout son bras comme une armure vivante. Paradoxalement, Ramoloss semble encore plus détendu à l'intérieur et refuse de la quitter.",
    ja: "尻尾に噛み付いていたシェルダーが腕全体を生きた鎧のように覆う。逆説的にも、ヤドランはこの鎧の中でさらにリラックスしており脱ごうとしない。"
  },
  "gengar-mega": {
    es: "Los intensos lazos que lo unen a su Entrenador han despertado su poder. Trata de arrebatar la vida a cualquiera, sin que le importe si es presa o amigo.",
    en: "The intense bonds with its Trainer have awakened its power. It tries to take the lives of anyone and everyone. It will even try to curse the Trainer who is its master!",
    fr: "Les liens intenses qui l'unissent à son Dresseur ont éveillé sa puissance. Il tente d'arracher la vie à quiconque, sans se soucier de savoir s'il s'agit d'une proie ou d'un ami.",
    ja: "トレーナーとの強い絆が力を目覚めさせた。獲物だろうが友達だろうが関係なく、すべての命を奪おうとする。"
  },
  "charizard-mega-x": {
    es: "La asombrosa energía lo vuelve de color negro. Las llamas que desprende arden con un inmenso calor y destrozan a sus enemigos sin piedad.",
    en: "The overwhelming power that fills its body causes it to turn black and creates intense blue flames. It burns everything it touches to ashes.",
    fr: "La puissance phénoménale qui inonde son corps le rend noir de jais et produit des flammes bleues d'une chaleur inouïe. Il réduit en cendres tout ce qu'il touche.",
    ja: "あふれ出す圧倒的な力が体を黒く染め、青く燃え盛る炎を生み出す。触れるものすべてを灰にする。"
  },
  "charizard-mega-y": {
    es: "Su habilidad para volar es muy superior a la del Charizard normal. Está más preparado que nunca para reducir todo a cenizas con sus ardientes llamas.",
    en: "Its bond with its Trainer is the source of its power. It boasts flying prowess that outstrips all other Flying-type Pokémon.",
    fr: "Son affinité avec son Dresseur est la source de sa puissance. Ses capacités de vol surpassent celles de tous les autres Pokémon de type Vol.",
    ja: "トレーナーとの絆が力の源。飛行能力はすべてのひこうタイプのポケモンを凌駕する。"
  },
  "groudon-primal": {
    es: "Mediante la regresión primigenia, este Pokémon recupera su poder original para devolver la tierra y los continentes a la forma que tenían en su origen. Su colosal energía se desborda en forma de magma abrasador.",
    en: "Through Primal Reversion and with nature's full power, it will take back its true form. Its body streams with magma hotter than 5,400 degrees Fahrenheit, creating new landmasses.",
    fr: "Grâce à la Primo-Résurgence, il retrouve sa puissance d'origine. L'énergie gigantesque qui parcourt son corps jaillit sous forme de magma à plus de 3 000 °C.",
    ja: "ゲンシカイキにより本来の力を取り戻し、大地と大陸を創り出した。体から溢れ出すマグマは3000度を超える。"
  },
  "kyogre-primal": {
    es: "Recupera su verdadera forma al absorber la energía de la naturaleza. Su inmenso poder hace que los mares se expandan y duren tormentas eternas.",
    en: "It regains its true form by reverting to its primal state. Its immense power is said to have expanded the seas and brought eternal storms.",
    fr: "Il retrouve sa forme d'origine grâce à l'énergie de la nature. On raconte que sa puissance incommensurable a élargi les mers et provoqué des tempêtes éternelles.",
    ja: "ゲンシカイキにより本来の姿を取り戻す。圧倒的な力で海を広げ、永遠の嵐をもたらすと語り継がれている。"
  },
};`;

const before = content.substring(0, start);
const after = content.substring(end);

const newContent = before + newBlock + '\n' + after;
fs.writeFileSync(filePath, newContent, 'utf8');
console.log('Done! FORM_DESCRIPTIONS patched with', (newBlock.match(/"-mega"|"-primal"/g) || []).length, 'custom entries.');
