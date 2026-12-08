/*
|--------------------------------------------------------------------------
| Meet the Cast: the Lucky Star characters (CastView.vue)
|--------------------------------------------------------------------------
|
| Facts and summaries are adapted from the Lucky Star Wiki
| (https://luckystar.fandom.com, text under CC BY-SA); each profile links
| back to its wiki page. Every character page in the wiki's Characters
| category is here, except the family and group overview pages.
|
| birthday  "MM-DD" (no year), or null when the wiki doesn't give one.
| school    "ryoo" | "sakuraen" | null, with class "3-B" or "1-D → 2-B".
| job       { en, fr } for adults and the idol.
| links     [characterId, relation]: the linked person is the character's
|           <relation> (labels in portfolioText.js, cast.relations).
| seenIn    [medium, detail]: medium "manga" | "anime" | "game" | "spinoff";
|           detail is a chapter or episode number, a cast.details key
|           ("v2x"), or null when the wiki gives none.
| picture   true once public/lucky-star/cast/<id>.webp exists; until then
|           the profile shows an initials badge in the character's colour.
|
*/

export const CAST_GROUPS = ["main", "school", "family", "teachers", "channel", "miyakawa", "others"];

export const cast = [
  // ---------- The main four ----------
  {
    id: "konata-izumi",
    picture: true,
    name: "Konata Izumi",
    kanji: "泉 こなた",
    group: "main",
    color: "#9fd8ff",
    birthday: "05-28",
    school: "ryoo",
    class: "3-B",
    job: { en: "Part-time at a cosplay café", fr: "Petit boulot dans un cosplay café" },
    links: [
      ["sojiro-izumi", "father"],
      ["kanata-izumi", "mother"],
      ["yuki-kobayakawa", "aunt"],
      ["yui-narumi", "cousin"],
      ["yutaka-kobayakawa", "cousin"],
      ["kagami-hiiragi", "friend"],
      ["tsukasa-hiiragi", "friend"],
      ["miyuki-takara", "friend"],
      ["patricia-martin", "coworker"],
      ["misao-kusakabe", "rival"]
    ],
    seenIn: [["manga", 1], ["anime", 1]],
    about: {
      en: "A hardcore otaku who would rather game all night than study, and still scrapes through her tests. Lazy, sarcastic and good-natured, she loves teasing her friends.",
      fr: "Une otaku pure et dure qui préfère jouer toute la nuit plutôt que réviser, et qui s’en sort quand même aux examens. Paresseuse, moqueuse et gentille au fond, elle adore taquiner ses amies."
    },
    wiki: "Konata Izumi"
  },
  {
    id: "kagami-hiiragi",
    picture: true,
    name: "Kagami Hiiragi",
    kanji: "柊 かがみ",
    group: "main",
    color: "#d9c2f0",
    birthday: "07-07",
    school: "ryoo",
    class: "3-C",
    job: null,
    links: [
      ["tadao-hiiragi", "father"],
      ["miki-hiiragi", "mother"],
      ["inori-hiiragi", "olderSister"],
      ["matsuri-hiiragi", "olderSister"],
      ["tsukasa-hiiragi", "youngerTwin"],
      ["konata-izumi", "friend"],
      ["miyuki-takara", "friend"],
      ["misao-kusakabe", "classmate"],
      ["ayano-minegishi", "classmate"],
      ["goldy", "goldfish"]
    ],
    seenIn: [["manga", 2], ["anime", 1]],
    about: {
      en: "Tsukasa's older twin and the group's straight man: smart, hard-working and quick to snap back at Konata's teasing. She is shy and gets lonely more than she lets on, and household chores are not her thing.",
      fr: "La jumelle aînée de Tsukasa et la voix de la raison du groupe : intelligente, travailleuse et toujours prête à répondre aux taquineries de Konata. Plus timide et solitaire qu’elle ne le montre, et pas douée pour les tâches ménagères."
    },
    wiki: "Kagami Hiiragi"
  },
  {
    id: "tsukasa-hiiragi",
    picture: true,
    name: "Tsukasa Hiiragi",
    kanji: "柊 つかさ",
    group: "main",
    color: "#f3d6f0",
    birthday: "07-07",
    school: "ryoo",
    class: "3-B",
    job: null,
    links: [
      ["tadao-hiiragi", "father"],
      ["miki-hiiragi", "mother"],
      ["inori-hiiragi", "olderSister"],
      ["matsuri-hiiragi", "olderSister"],
      ["kagami-hiiragi", "olderTwin"],
      ["konata-izumi", "friend"],
      ["miyuki-takara", "friend"]
    ],
    seenIn: [["manga", 1], ["anime", 1]],
    about: {
      en: "Kagami's younger twin: sweet, a little spacey and almost never angry. She is the best cook of the group and the only one who calls Konata \"Kona-chan\".",
      fr: "La jumelle cadette de Kagami : douce, un peu dans la lune et presque jamais en colère. C’est la meilleure cuisinière du groupe et la seule à appeler Konata « Kona-chan »."
    },
    wiki: "Tsukasa Hiiragi"
  },
  {
    id: "miyuki-takara",
    picture: true,
    name: "Miyuki Takara",
    kanji: "高良 みゆき",
    group: "main",
    color: "#f7c6d6",
    birthday: "10-25",
    school: "ryoo",
    class: "3-B",
    job: null,
    links: [
      ["yukari-takara", "mother"],
      ["minami-iwasaki", "childhoodFriend"],
      ["konata-izumi", "friend"],
      ["tsukasa-hiiragi", "friend"],
      ["kagami-hiiragi", "friend"],
      ["fuyuki-amahara", "friend"]
    ],
    seenIn: [["manga", 1], ["anime", 1]],
    about: {
      en: "The kind, clever girl with glasses who can recite an encyclopedia-style definition of almost anything. Everyone asks her for help with homework, and she lives across the street from Minami.",
      fr: "La fille gentille et brillante à lunettes, capable de réciter une définition digne d’une encyclopédie sur presque tout. Tout le monde lui demande de l’aide pour les devoirs, et elle habite en face de chez Minami."
    },
    wiki: "Miyuki Takara"
  },

  // ---------- Ryōō High ----------
  {
    id: "yutaka-kobayakawa",
    picture: true,
    name: "Yutaka Kobayakawa",
    kanji: "小早川 ゆたか",
    group: "school",
    color: "#ffc9b8",
    birthday: "12-20",
    school: "ryoo",
    class: "1-D → 2-B",
    job: null,
    links: [
      ["yuki-kobayakawa", "mother"],
      ["yui-narumi", "olderSister"],
      ["kiyotaka-narumi", "brotherInLaw"],
      ["sojiro-izumi", "uncle"],
      ["konata-izumi", "cousin"],
      ["minami-iwasaki", "bestFriend"],
      ["hiyori-tamura", "classmate"],
      ["patricia-martin", "classmate"]
    ],
    seenIn: [["manga", 33], ["anime", 14]],
    about: {
      en: "Konata's little cousin. She was sick so often that she never made many friends at her old schools, which is why meeting Minami and her new class at Ryōō means so much to her.",
      fr: "La petite cousine de Konata. Souvent malade, elle n’avait jamais vraiment eu d’amis dans ses anciennes écoles : c’est pour ça que sa rencontre avec Minami et sa nouvelle classe à Ryōō compte tant pour elle."
    },
    wiki: "Yutaka Kobayakawa"
  },
  {
    id: "minami-iwasaki",
    picture: true,
    name: "Minami Iwasaki",
    kanji: "岩崎 みなみ",
    group: "school",
    color: "#bdebd6",
    birthday: "09-12",
    school: "ryoo",
    class: "1-D → 2-B",
    job: null,
    links: [
      ["honoka-iwasaki", "mother"],
      ["cherry", "dog"],
      ["yutaka-kobayakawa", "bestFriend"],
      ["miyuki-takara", "childhoodFriend"],
      ["hiyori-tamura", "classmate"],
      ["patricia-martin", "classmate"]
    ],
    seenIn: [["manga", 35], ["anime", 14]],
    about: {
      en: "Tall, quiet and hard to read. She rarely says what she feels, but she always looks out for Yutaka, and she has known Miyuki since they were little.",
      fr: "Grande, silencieuse et difficile à cerner. Elle dit rarement ce qu’elle ressent, mais elle veille toujours sur Yutaka, et elle connaît Miyuki depuis l’enfance."
    },
    wiki: "Minami Iwasaki"
  },
  {
    id: "hiyori-tamura",
    picture: true,
    name: "Hiyori Tamura",
    kanji: "田村 ひより",
    group: "school",
    color: "#e8d7b8",
    birthday: "05-24",
    school: "ryoo",
    class: "1-D → 2-B",
    job: null,
    links: [
      ["yutaka-kobayakawa", "classmate"],
      ["minami-iwasaki", "classmate"],
      ["patricia-martin", "friend"],
      ["izumi-wakase", "classmate"],
      ["ko-yasaka", "clubSenior"]
    ],
    seenIn: [["manga", 50], ["anime", 12]],
    about: {
      en: "An animation club member who draws manga. Kind-hearted but unlucky, she gets flustered easily and tends to fumble at the worst possible moment.",
      fr: "Membre du club d’animation, elle dessine des mangas. Gentille mais malchanceuse, elle se trouble facilement et a tendance à rater son coup au pire moment."
    },
    wiki: "Hiyori Tamura"
  },
  {
    id: "patricia-martin",
    picture: true,
    name: "Patricia Martin",
    kanji: "パトリシア・マーティン",
    group: "school",
    color: "#fff0a8",
    birthday: "04-16",
    school: "ryoo",
    class: "1-D → 2-B",
    job: { en: "Part-time at a cosplay café", fr: "Petit boulot dans un cosplay café" },
    links: [
      ["konata-izumi", "coworker"],
      ["hiyori-tamura", "friend"],
      ["yutaka-kobayakawa", "classmate"],
      ["minami-iwasaki", "classmate"]
    ],
    seenIn: [["manga", "v2x"], ["anime", 16]],
    about: {
      en: "\"Patty\", an exchange student from the United States who learned all her Japanese from anime and manga, so her vocabulary is unusual. The most hyper girl in the cast; she began as an original character in the drama CD.",
      fr: "« Patty », une élève venue des États-Unis qui a appris tout son japonais dans les animés et les mangas, d’où un vocabulaire très particulier. La plus survoltée de la bande ; elle est née dans le drama CD."
    },
    wiki: "Patricia Martin"
  },
  {
    id: "misao-kusakabe",
    picture: true,
    name: "Misao Kusakabe",
    kanji: "日下部 みさお",
    group: "school",
    color: "#f5d0a0",
    birthday: "07-20",
    school: "ryoo",
    class: "3-C",
    job: null,
    links: [
      ["ayano-minegishi", "childhoodFriend"],
      ["kagami-hiiragi", "classmate"],
      ["konata-izumi", "rival"]
    ],
    seenIn: [["manga", 24], ["anime", 11]],
    about: {
      en: "A tomboy in the track and field club who hates studying and loves video games, though she is not very good at them. Loud, simple-minded and a messy eater, and Ayano's friend since kindergarten.",
      fr: "Un garçon manqué du club d’athlétisme qui déteste étudier et adore les jeux vidéo, même si elle n’y est pas très douée. Bruyante, simple d’esprit et brouillonne à table, elle est amie avec Ayano depuis la maternelle."
    },
    wiki: "Misao Kusakabe"
  },
  {
    id: "ayano-minegishi",
    picture: true,
    name: "Ayano Minegishi",
    kanji: "峰岸 あやの",
    group: "school",
    color: "#f4d9b0",
    birthday: "11-04",
    school: "ryoo",
    class: "3-C",
    job: null,
    links: [
      ["misao-kusakabe", "childhoodFriend"],
      ["kagami-hiiragi", "classmate"]
    ],
    seenIn: [["manga", 24], ["anime", 8]],
    about: {
      en: "Gentle, girly and kind: the calm half of her friendship with the tomboy Misao. She is in Kagami's class.",
      fr: "Douce, très féminine et gentille : la moitié calme de son duo avec Misao, le garçon manqué. Elle est dans la classe de Kagami."
    },
    wiki: "Ayano Minegishi"
  },
  {
    id: "izumi-wakase",
    picture: true,
    name: "Izumi Wakase",
    kanji: "若瀬 いずみ",
    group: "school",
    color: "#c9d3f5",
    birthday: "01-03",
    school: "ryoo",
    class: "2-B",
    job: null,
    links: [
      ["hiyori-tamura", "classmate"],
      ["patricia-martin", "classmate"]
    ],
    seenIn: [["manga", 199]],
    about: {
      en: "A class president from a well-off family who hides that she is an otaku, until Hiyori runs into her on a shopping trip. She arrives in volume 7 of the manga.",
      fr: "Une déléguée de classe de bonne famille qui cache qu’elle est otaku, jusqu’au jour où Hiyori la croise en faisant les boutiques. Elle arrive dans le tome 7 du manga."
    },
    wiki: "Izumi Wakase"
  },
  {
    id: "ko-yasaka",
    picture: true,
    name: "Kō Yasaka",
    kanji: "八坂 こう",
    group: "school",
    color: "#e6c9a8",
    birthday: "02-03",
    school: "ryoo",
    class: null,
    job: null,
    links: [
      ["hiyori-tamura", "clubJunior"],
      ["miku-busujima", "classmate"],
      ["tamaki-yamanobe", "classmate"],
      ["yamato-nagamori", "friend"]
    ],
    seenIn: [["manga", 114]],
    about: {
      en: "President of the animation research club and treasurer of the student council. Her juniors, Hiyori included, call her \"Kō-chan-senpai\".",
      fr: "Présidente du club de recherche sur l’animation et trésorière du conseil des élèves. Ses cadettes, dont Hiyori, l’appellent « Kō-chan-senpai »."
    },
    wiki: "Kō Yasaka"
  },
  {
    id: "miku-busujima",
    picture: true,
    name: "Miku Busujima",
    kanji: "毒島 みく",
    group: "school",
    color: "#d6c4e8",
    birthday: "04-22",
    school: "ryoo",
    class: null,
    job: null,
    links: [
      ["ko-yasaka", "classmate"],
      ["tamaki-yamanobe", "childhoodFriend"]
    ],
    seenIn: [["manga", 198]],
    about: {
      en: "An animation research club member in Kō's class, introduced in volume 7 of the manga. Tamaki is her childhood friend.",
      fr: "Membre du club de recherche sur l’animation, dans la classe de Kō. Elle apparaît dans le tome 7 du manga, et Tamaki est son amie d’enfance."
    },
    wiki: "Miku Busujima"
  },
  {
    id: "tamaki-yamanobe",
    picture: true,
    name: "Tamaki Yamanobe",
    kanji: "山辺 たまき",
    group: "school",
    color: "#c8e3c0",
    birthday: "11-11",
    school: "ryoo",
    class: null,
    job: null,
    links: [
      ["ko-yasaka", "classmate"],
      ["miku-busujima", "childhoodFriend"]
    ],
    seenIn: [["manga", 198]],
    about: {
      en: "Another animation club member in Kō's class, also from volume 7, and Miku's childhood friend.",
      fr: "Une autre membre du club d’animation dans la classe de Kō, arrivée elle aussi dans le tome 7, et l’amie d’enfance de Miku."
    },
    wiki: "Tamaki Yamanobe"
  },
  {
    id: "yamato-nagamori",
    picture: true,
    name: "Yamato Nagamori",
    kanji: "永森 やまと",
    group: "school",
    color: "#c2cde0",
    birthday: "11-26",
    school: "ryoo",
    class: "3-B",
    job: null,
    links: [
      ["ko-yasaka", "friend"],
      ["konata-izumi", "classmate"]
    ],
    seenIn: [["game", "ryoo"], ["manga", null]],
    about: {
      en: "The heroine of the PS2 game Ryōō Gakuen Ōtōsai: a cool, mysterious transfer student who joins Konata's class. She loves karaoke and summer, and dislikes shellfish and winter.",
      fr: "L’héroïne du jeu PS2 Ryōō Gakuen Ōtōsai : une élève transférée, froide et mystérieuse, qui rejoint la classe de Konata. Elle adore le karaoké et l’été, et n’aime ni les fruits de mer ni l’hiver."
    },
    wiki: "Yamato Nagamori"
  },

  // ---------- Family ----------
  {
    id: "sojiro-izumi",
    picture: true,
    name: "Sōjirō Izumi",
    kanji: "泉 そうじろう",
    group: "family",
    color: "#b9c7d6",
    birthday: "08-21",
    school: null,
    class: null,
    job: { en: "Novelist", fr: "Romancier" },
    links: [
      ["konata-izumi", "daughter"],
      ["kanata-izumi", "wife"],
      ["yuki-kobayakawa", "youngerSister"],
      ["yui-narumi", "niece"],
      ["yutaka-kobayakawa", "niece"]
    ],
    seenIn: [["manga", 23], ["anime", 7]],
    about: {
      en: "Konata's dad, a novelist and a big otaku: Konata got her love of anime and games from him. He still misses his late wife, Kanata.",
      fr: "Le père de Konata, romancier et grand otaku : c’est de lui que Konata tient sa passion des animés et des jeux. Sa défunte épouse, Kanata, lui manque toujours."
    },
    wiki: "Sōjirō Izumi"
  },
  {
    id: "kanata-izumi",
    picture: true,
    name: "Kanata Izumi",
    kanji: "泉 かなた",
    group: "family",
    color: "#b8ddf7",
    birthday: "08-20",
    school: null,
    class: null,
    job: null,
    links: [
      ["sojiro-izumi", "husband"],
      ["konata-izumi", "daughter"]
    ],
    seenIn: [["manga", 149], ["anime", 22]],
    about: {
      en: "Konata's late mother. A very kind young woman who loved her husband and daughter deeply, and still watches over them as a spirit.",
      fr: "La défunte mère de Konata. Une jeune femme très gentille qui aimait profondément son mari et sa fille, et qui veille encore sur eux en esprit."
    },
    wiki: "Kanata Izumi"
  },
  {
    id: "yui-narumi",
    picture: true,
    name: "Yui Narumi",
    kanji: "成実 ゆい",
    group: "family",
    color: "#e8c2a0",
    birthday: "10-07",
    school: null,
    class: null,
    job: { en: "Police officer", fr: "Policière" },
    links: [
      ["yutaka-kobayakawa", "youngerSister"],
      ["kiyotaka-narumi", "husband"],
      ["yuki-kobayakawa", "mother"],
      ["sojiro-izumi", "uncle"],
      ["konata-izumi", "cousin"]
    ],
    seenIn: [["manga", 13], ["anime", 5]],
    about: {
      en: "Yutaka's older sister and Konata's cousin, a police officer. Her name was Yui Kobayakawa before she married Kiyotaka.",
      fr: "La grande sœur de Yutaka et la cousine de Konata, policière. Elle s’appelait Yui Kobayakawa avant d’épouser Kiyotaka."
    },
    wiki: "Yui Narumi"
  },
  {
    id: "kiyotaka-narumi",
    name: "Kiyotaka Narumi",
    kanji: "成実 きよたか",
    group: "family",
    color: "#c9cfd6",
    birthday: null,
    school: null,
    class: null,
    job: null,
    links: [
      ["yui-narumi", "wife"],
      ["yutaka-kobayakawa", "sisterInLaw"]
    ],
    seenIn: [["anime", 11]],
    about: {
      en: "Yui's husband. In the anime he is first mentioned in a letter in episode 3.",
      fr: "Le mari de Yui. Dans l’animé, il est d’abord évoqué dans une lettre, à l’épisode 3."
    },
    wiki: "Kiyotaka Narumi"
  },
  {
    id: "yuki-kobayakawa",
    name: "Yuki Kobayakawa",
    kanji: "小早川 ゆき",
    group: "family",
    color: "#f0c9b8",
    birthday: null,
    school: null,
    class: null,
    job: null,
    links: [
      ["yui-narumi", "daughter"],
      ["yutaka-kobayakawa", "daughter"],
      ["sojiro-izumi", "olderBrother"],
      ["konata-izumi", "niece"]
    ],
    seenIn: [["manga", null]],
    about: {
      en: "Yui and Yutaka's mother, and Sōjirō's younger sister, born Yuki Izumi. She is in the manga but never appears in the anime.",
      fr: "La mère de Yui et Yutaka, et la petite sœur de Sōjirō, née Yuki Izumi. Elle est dans le manga mais n’apparaît jamais dans l’animé."
    },
    wiki: "Yuki Kobayakawa"
  },
  {
    id: "tadao-hiiragi",
    picture: true,
    name: "Tadao Hiiragi",
    kanji: "柊 ただお",
    group: "family",
    color: "#c4c9d9",
    birthday: "03-20",
    school: null,
    class: null,
    job: null,
    links: [
      ["miki-hiiragi", "wife"],
      ["inori-hiiragi", "daughter"],
      ["matsuri-hiiragi", "daughter"],
      ["kagami-hiiragi", "daughter"],
      ["tsukasa-hiiragi", "daughter"]
    ],
    seenIn: [["manga", 2], ["anime", 2]],
    about: {
      en: "The calm, responsible father of the four Hiiragi girls, who keeps an eye on their schoolwork. He is the only man in the family.",
      fr: "Le père calme et responsable des quatre filles Hiiragi, qui garde un œil sur leurs devoirs. C’est le seul homme de la famille."
    },
    wiki: "Tadao Hiiragi"
  },
  {
    id: "miki-hiiragi",
    picture: true,
    name: "Miki Hiiragi",
    kanji: "柊 みき",
    group: "family",
    color: "#e0cdf0",
    birthday: "06-12",
    school: null,
    class: null,
    job: null,
    links: [
      ["tadao-hiiragi", "husband"],
      ["inori-hiiragi", "daughter"],
      ["matsuri-hiiragi", "daughter"],
      ["kagami-hiiragi", "daughter"],
      ["tsukasa-hiiragi", "daughter"]
    ],
    seenIn: [["manga", 58], ["anime", 2]],
    about: {
      en: "Tadao's wife and the mother of Inori, Matsuri, Kagami and Tsukasa.",
      fr: "L’épouse de Tadao et la mère d’Inori, Matsuri, Kagami et Tsukasa."
    },
    wiki: "Miki Hiiragi"
  },
  {
    id: "inori-hiiragi",
    picture: true,
    name: "Inori Hiiragi",
    kanji: "柊 いのり",
    group: "family",
    color: "#d8c8ee",
    birthday: "08-24",
    school: null,
    class: null,
    job: { en: "Shrine maiden", fr: "Prêtresse de sanctuaire" },
    links: [
      ["tadao-hiiragi", "father"],
      ["miki-hiiragi", "mother"],
      ["matsuri-hiiragi", "youngerSister"],
      ["kagami-hiiragi", "youngerSister"],
      ["tsukasa-hiiragi", "youngerSister"]
    ],
    seenIn: [["manga", 58], ["anime", 2]],
    about: {
      en: "The eldest Hiiragi sister. Laid-back like Tsukasa, she usually ends up refereeing when Matsuri and Kagami clash.",
      fr: "L’aînée des sœurs Hiiragi. Décontractée comme Tsukasa, c’est souvent elle qui arbitre quand Matsuri et Kagami se disputent."
    },
    wiki: "Inori Hiiragi"
  },
  {
    id: "matsuri-hiiragi",
    picture: true,
    name: "Matsuri Hiiragi",
    kanji: "柊 まつり",
    group: "family",
    color: "#e8d2b8",
    birthday: "03-02",
    school: null,
    class: null,
    job: { en: "Shrine maiden", fr: "Prêtresse de sanctuaire" },
    links: [
      ["tadao-hiiragi", "father"],
      ["miki-hiiragi", "mother"],
      ["inori-hiiragi", "olderSister"],
      ["kagami-hiiragi", "youngerSister"],
      ["tsukasa-hiiragi", "youngerSister"]
    ],
    seenIn: [["manga", 58], ["anime", 2]],
    about: {
      en: "The middle Hiiragi sister: hot-headed like Kagami, blunt, and a bit lazy, doing things only when she feels like it.",
      fr: "La sœur du milieu chez les Hiiragi : soupe au lait comme Kagami, franche et un peu paresseuse, elle ne fait les choses que quand elle en a envie."
    },
    wiki: "Matsuri Hiiragi"
  },
  {
    id: "yukari-takara",
    picture: true,
    name: "Yukari Takara",
    kanji: "高良 ゆかり",
    group: "family",
    color: "#f5c4d4",
    birthday: "03-06",
    school: null,
    class: null,
    job: null,
    links: [
      ["miyuki-takara", "daughter"],
      ["honoka-iwasaki", "friend"]
    ],
    seenIn: [["manga", 17], ["anime", 6]],
    about: {
      en: "Miyuki's mother: polite, warm, a bit of a klutz and secretly mischievous. She once chatted with a telemarketer for over an hour.",
      fr: "La mère de Miyuki : polie, chaleureuse, un peu maladroite et espiègle en secret. Un jour, elle a discuté plus d’une heure avec un démarcheur au téléphone."
    },
    wiki: "Yukari Takara"
  },
  {
    id: "honoka-iwasaki",
    picture: true,
    name: "Honoka Iwasaki",
    kanji: "岩崎 ほのか",
    group: "family",
    color: "#c4ead8",
    birthday: "05-09",
    school: null,
    class: null,
    job: null,
    links: [
      ["minami-iwasaki", "daughter"],
      ["yukari-takara", "friend"],
      ["cherry", "dog"]
    ],
    seenIn: [["manga", 120], ["anime", 23]],
    about: {
      en: "Minami's mother, with the same mint-green hair and blue eyes. Reserved next to her friend Yukari, though not as quiet as her daughter.",
      fr: "La mère de Minami, avec les mêmes cheveux vert menthe et les mêmes yeux bleus. Réservée à côté de son amie Yukari, mais moins silencieuse que sa fille."
    },
    wiki: "Honoka Iwasaki"
  },

  // ---------- Teachers ----------
  {
    id: "nanako-kuroi",
    picture: true,
    name: "Nanako Kuroi",
    kanji: "黒井 ななこ",
    group: "teachers",
    color: "#e8d0a8",
    birthday: "02-08",
    school: "ryoo",
    class: null,
    job: { en: "World history teacher", fr: "Prof d’histoire mondiale" },
    links: [
      ["konata-izumi", "student"],
      ["yutaka-kobayakawa", "student"]
    ],
    seenIn: [["manga", 6], ["anime", 2]],
    about: {
      en: "Konata's homeroom teacher at Ryōō, who teaches world history. From volume 6 of the manga she is also Yutaka's homeroom teacher.",
      fr: "La prof principale de Konata à Ryōō, qui enseigne l’histoire mondiale. À partir du tome 6 du manga, elle devient aussi la prof principale de Yutaka."
    },
    wiki: "Nanako Kuroi"
  },
  {
    id: "hikaru-sakuraba",
    picture: true,
    name: "Hikaru Sakuraba",
    kanji: "桜庭 ひかる",
    group: "teachers",
    color: "#d0d6c4",
    birthday: "01-25",
    school: "ryoo",
    class: null,
    job: { en: "Biology teacher", fr: "Prof de biologie" },
    links: [["kagami-hiiragi", "student"]],
    seenIn: [["manga", 129], ["anime", 24]],
    about: {
      en: "The biology teacher and homeroom teacher of Kagami's class, 3-C. Lazy and blunt, a bit like an old man, and her eyes are usually closed.",
      fr: "La prof de biologie et prof principale de la classe de Kagami, la 3-C. Paresseuse et directe, un peu comme un vieux monsieur, et elle garde presque toujours les yeux fermés."
    },
    wiki: "Hikaru Sakuraba"
  },
  {
    id: "fuyuki-amahara",
    picture: true,
    name: "Fuyuki Amahara",
    kanji: "天原 ふゆき",
    group: "teachers",
    color: "#d9c4b0",
    birthday: "09-17",
    school: "ryoo",
    class: null,
    job: { en: "School nurse", fr: "Infirmière scolaire" },
    links: [["miyuki-takara", "student"]],
    seenIn: [["manga", 130]],
    about: {
      en: "Ryōō's school nurse, kind and gentle. She never appears in the anime, though her office is mentioned a few times, and she gets along very well with Miyuki.",
      fr: "L’infirmière de Ryōō, douce et gentille. Elle n’apparaît jamais dans l’animé, même si on y parle de son infirmerie, et elle s’entend très bien avec Miyuki."
    },
    wiki: "Fuyuki Amahara"
  },

  // ---------- Lucky Channel ----------
  {
    id: "akira-kogami",
    picture: true,
    name: "Akira Kogami",
    kanji: "小神 あきら",
    group: "channel",
    color: "#ffc4dc",
    birthday: "02-14",
    school: null,
    class: null,
    job: { en: "Idol, Lucky Channel host", fr: "Idole, présentatrice de Lucky Channel" },
    links: [
      ["minoru-shiraishi", "assistant"],
      ["akuru-nakatani", "classmate"],
      ["madoka-ohara", "classmate"],
      ["rinko-otonashi", "classmate"]
    ],
    seenIn: [["manga", 49], ["anime", 1]],
    about: {
      en: "The idol who hosts Lucky Channel. On air it is all \"Hiya, Luckies!\", but the cute act cracks the moment something annoys her.",
      fr: "L’idole qui présente Lucky Channel. À l’antenne, c’est « Oha Lucky ! » à tout va, mais le masque mignon tombe dès que quelque chose l’agace."
    },
    wiki: "Akira Kogami"
  },
  {
    id: "minoru-shiraishi",
    picture: true,
    name: "Minoru Shiraishi",
    kanji: "白石 みのる",
    group: "channel",
    color: "#d6d0c4",
    birthday: "10-18",
    school: "ryoo",
    class: "3-B",
    job: { en: "Akira's assistant on Lucky Channel", fr: "Assistant d’Akira sur Lucky Channel" },
    links: [
      ["akira-kogami", "boss"],
      ["konata-izumi", "classmate"]
    ],
    seenIn: [["anime", 1]],
    about: {
      en: "Akira's long-suffering assistant on Lucky Channel, the segment at the end of each anime episode. He is also in Konata's class.",
      fr: "L’assistant martyrisé d’Akira sur Lucky Channel, la séquence qui clôt chaque épisode de l’animé. Il est aussi dans la classe de Konata."
    },
    wiki: "Minoru Shiraishi"
  },
  {
    id: "daisuke-ono",
    picture: true,
    name: "Daisuke Ono",
    kanji: "小野 大輔",
    group: "channel",
    color: "#e0b89a",
    birthday: null,
    school: null,
    class: null,
    job: { en: "Stand-in Lucky Channel host", fr: "Présentateur remplaçant de Lucky Channel" },
    links: [
      ["akira-kogami", "coworker"],
      ["minoru-shiraishi", "coworker"]
    ],
    seenIn: [["anime", 20]],
    about: {
      en: "A cartoon version of his own voice actor, rose in hand, who replaces Minoru as host for two episodes. In episode 21 he runs off with Akira to escape an angry Minoru.",
      fr: "Une version dessin animé de son propre doubleur, rose à la main, qui remplace Minoru pendant deux épisodes. À l’épisode 21, il s’enfuit avec Akira pour échapper à un Minoru furieux."
    },
    wiki: "Daisuke Ono"
  },
  {
    id: "gotouza",
    picture: true,
    name: "Gotouza",
    kanji: "後藤 邑子",
    group: "channel",
    color: "#d0c0d8",
    birthday: null,
    school: null,
    class: null,
    job: { en: "Lucky Channel guest", fr: "Invitée de Lucky Channel" },
    links: [
      ["akira-kogami", "coworker"],
      ["minoru-shiraishi", "coworker"]
    ],
    seenIn: [["anime", 23]],
    about: {
      en: "A biker-gang caricature of voice actress Yūko Gotō. After Minoru wrecks the Lucky Channel set, she rides in to make him and Akira patch things up, by force.",
      fr: "Une caricature version bōsōzoku de la doubleuse Yūko Gotō. Après que Minoru a saccagé le plateau de Lucky Channel, elle débarque à moto pour forcer Akira et lui à se réconcilier."
    },
    wiki: "Gotouza"
  },
  {
    id: "akuru-nakatani",
    picture: true,
    name: "Akuru Nakatani",
    kanji: "中谷 あくる",
    group: "channel",
    color: "#c8c8d8",
    birthday: null,
    school: null,
    class: null,
    job: null,
    links: [
      ["akira-kogami", "classmate"],
      ["rinko-otonashi", "friend"],
      ["madoka-ohara", "friend"]
    ],
    seenIn: [["manga", "v5b"]],
    about: {
      en: "One of Akira's classmates, from a bonus strip in volume 5. Very cool, with long black hair.",
      fr: "Une camarade de classe d’Akira, venue d’un bonus du tome 5. Très cool, avec de longs cheveux noirs."
    },
    wiki: "Akuru Nakatani"
  },
  {
    id: "madoka-ohara",
    picture: true,
    name: "Madoka Ohara",
    kanji: "大原 まどか",
    group: "channel",
    color: "#e8d4c0",
    birthday: null,
    school: null,
    class: null,
    job: null,
    links: [
      ["akira-kogami", "classmate"],
      ["akuru-nakatani", "friend"],
      ["rinko-otonashi", "friend"]
    ],
    seenIn: [["manga", "v5b"]],
    about: {
      en: "Another of Akira's classmates from the volume 5 bonus strip. She calls her friends \"Acchan\" and \"Rin-chan\".",
      fr: "Une autre camarade de classe d’Akira, du bonus du tome 5. Elle surnomme ses amies « Acchan » et « Rin-chan »."
    },
    wiki: "Madoka Ohara"
  },
  {
    id: "rinko-otonashi",
    picture: true,
    name: "Rinko Otonashi",
    kanji: "音無 りんこ",
    group: "channel",
    color: "#f0d0c0",
    birthday: null,
    school: null,
    class: null,
    job: null,
    links: [
      ["akira-kogami", "classmate"],
      ["akuru-nakatani", "friend"],
      ["madoka-ohara", "friend"]
    ],
    seenIn: [["manga", "v5b"]],
    about: {
      en: "Akira's short, energetic classmate with odango buns, and often a troublemaker.",
      fr: "La camarade de classe d’Akira, petite, pleine d’énergie, coiffée en odango, et souvent source d’ennuis."
    },
    wiki: "Rinko Otonashi"
  },

  // ---------- Miyakawa-ke no Kūfuku (spin-off) ----------
  {
    id: "hinata-miyakawa",
    picture: true,
    name: "Hinata Miyakawa",
    kanji: "宮河 ひなた",
    group: "miyakawa",
    color: "#e0c8a8",
    birthday: "06-15",
    school: null,
    class: null,
    job: { en: "Part-time at a dōjin shop in Akihabara", fr: "Petit boulot dans une boutique de dōjin à Akihabara" },
    links: [["hikage-miyakawa", "youngerSister"]],
    seenIn: [["manga", "v2x"], ["anime", 16]],
    about: {
      en: "She works at Gamers, a dōjin shop in Akihabara, and stays broke because she spends everything on anime and manga. She and Hikage lead the spin-off Miyakawa-ke no Kūfuku.",
      fr: "Elle travaille chez Gamers, une boutique de dōjin à Akihabara, et reste fauchée parce qu’elle dépense tout en animés et en mangas. Avec Hikage, elle est l’héroïne du spin-off Miyakawa-ke no Kūfuku."
    },
    wiki: "Hinata Miyakawa"
  },
  {
    id: "hikage-miyakawa",
    picture: true,
    name: "Hikage Miyakawa",
    kanji: "宮河 ひかげ",
    group: "miyakawa",
    color: "#d8c0a0",
    birthday: "09-06",
    school: "sakuraen",
    class: "4-1",
    job: null,
    links: [
      ["hinata-miyakawa", "olderSister"],
      ["kazuhiko-osawa", "teacherM"],
      ["daisuke-mizushima", "classmate"],
      ["erika-koike", "classmate"],
      ["yukina-utsumi", "classmate"]
    ],
    seenIn: [["manga", "v2x"], ["anime", 12]],
    about: {
      en: "Hinata's little sister, a fourth-grader at Sakura-en Elementary. In the background of Lucky Star, and one of the two leads of Miyakawa-ke no Kūfuku.",
      fr: "La petite sœur de Hinata, en CM1 à l’école Sakura-en. En arrière-plan dans Lucky Star, et l’une des deux héroïnes de Miyakawa-ke no Kūfuku."
    },
    wiki: "Hikage Miyakawa"
  },
  {
    id: "daisuke-mizushima",
    picture: true,
    name: "Daisuke Mizushima",
    kanji: "水島 だいすけ",
    group: "miyakawa",
    color: "#d8d0a8",
    birthday: null,
    school: "sakuraen",
    class: "4-1",
    job: null,
    links: [
      ["hikage-miyakawa", "classmate"],
      ["yukina-utsumi", "childhoodFriend"]
    ],
    seenIn: [["spinoff", 4]],
    about: {
      en: "Hikage's classmate, with a bandage on his nose. He teases her for being poor, but he is softer than he acts.",
      fr: "Le camarade de classe de Hikage, un pansement sur le nez. Il se moque de sa pauvreté, mais il est plus tendre qu’il n’en a l’air."
    },
    wiki: "Daisuke Mizushima"
  },
  {
    id: "erika-koike",
    picture: true,
    name: "Erika Koike",
    kanji: "小池 えりか",
    group: "miyakawa",
    color: "#fff0b0",
    birthday: null,
    school: "sakuraen",
    class: "4-1",
    job: null,
    links: [
      ["hikage-miyakawa", "classmate"],
      ["yukina-utsumi", "friend"]
    ],
    seenIn: [["spinoff", 4]],
    about: {
      en: "Hikage's classmate, with a blonde ponytail and blue eyes. Hikage calls her \"Eririn\".",
      fr: "La camarade de classe de Hikage, queue de cheval blonde et yeux bleus. Hikage l’appelle « Eririn »."
    },
    wiki: "Erika Koike"
  },
  {
    id: "yukina-utsumi",
    picture: true,
    name: "Yukina Utsumi",
    kanji: "内海 ゆきな",
    group: "miyakawa",
    color: "#b8dcc8",
    birthday: null,
    school: "sakuraen",
    class: "4-1",
    job: null,
    links: [
      ["hikage-miyakawa", "classmate"],
      ["daisuke-mizushima", "childhoodFriendM"],
      ["erika-koike", "friend"]
    ],
    seenIn: [["spinoff", 4]],
    about: {
      en: "A shy classmate of Hikage's who keeps a few dogs. Daisuke is her childhood friend.",
      fr: "Une camarade de classe timide de Hikage, qui a quelques chiens. Daisuke est son ami d’enfance."
    },
    wiki: "Yukina Utsumi"
  },
  {
    id: "kazuhiko-osawa",
    picture: true,
    name: "Kazuhiko Osawa",
    kanji: "大沢 かずひこ",
    group: "miyakawa",
    color: "#d0d0c0",
    birthday: null,
    school: "sakuraen",
    class: null,
    job: { en: "Teacher", fr: "Instituteur" },
    links: [
      ["hikage-miyakawa", "student"],
      ["marina-koizumi", "coworker"]
    ],
    seenIn: [["spinoff", 2]],
    about: {
      en: "Hikage's homeroom teacher, gentle and bespectacled. He always adds: \"Feel free to talk to me, as long as it's not about money.\"",
      fr: "L’instituteur de Hikage, doux et à lunettes. Il ajoute toujours : « N’hésite pas à venir me parler, tant que ce n’est pas une question d’argent. »"
    },
    wiki: "Kazuhiko Osawa"
  },
  {
    id: "marina-koizumi",
    picture: true,
    name: "Marina Koizumi",
    kanji: "小泉 まりな",
    group: "miyakawa",
    color: "#ffd0a8",
    birthday: null,
    school: "sakuraen",
    class: null,
    job: { en: "Teacher", fr: "Institutrice" },
    links: [["kazuhiko-osawa", "coworker"]],
    seenIn: [["spinoff", 7]],
    about: {
      en: "Another teacher at Sakura-en, with long orange hair, an elusive personality and the catchphrase \"Aaah~\".",
      fr: "Une autre institutrice de Sakura-en, aux longs cheveux orange, insaisissable, avec son « Aaah~ » fétiche."
    },
    wiki: "Marina Koizumi"
  },

  // ---------- Pets and others ----------
  {
    id: "meito-anizawa",
    picture: true,
    name: "Meito Anizawa",
    kanji: "兄沢 命斗",
    group: "others",
    color: "#f0c0a0",
    birthday: null,
    school: null,
    class: null,
    job: { en: "Animate shop manager", fr: "Gérant d’une boutique Animate" },
    links: [["konata-izumi", "customer"]],
    seenIn: [["anime", 10]],
    about: {
      en: "\"Anime Tenchō\", the manager of the Animate shop and originally Animate's own mascot. He and his staff call Konata their most valued customer, \"Legendary Girl A\".",
      fr: "« Anime Tenchō », le gérant de la boutique Animate et, à l’origine, la mascotte d’Animate. Son équipe et lui considèrent Konata comme leur meilleure cliente, la « Fille légendaire A »."
    },
    wiki: "Meito Anizawa"
  },
  {
    id: "cherry",
    picture: true,
    name: "Cherry",
    kanji: null,
    group: "others",
    color: "#eeeeee",
    birthday: "10-20",
    school: null,
    class: null,
    job: null,
    links: [
      ["minami-iwasaki", "owner"],
      ["honoka-iwasaki", "owner"],
      ["hiyori-tamura", "victim"]
    ],
    seenIn: [["manga", 79], ["anime", 20]],
    about: {
      en: "The Iwasakis' big white dog. She looks intimidating but is really placid, except with Hiyori, who occasionally gets slapped.",
      fr: "La grosse chienne blanche des Iwasaki. Elle a l’air impressionnante mais elle est très placide, sauf avec Hiyori, qui se prend parfois une claque."
    },
    wiki: "Cherry"
  },
  {
    id: "goldy",
    picture: true,
    name: "Goldy",
    kanji: null,
    group: "others",
    color: "#ffc890",
    birthday: null,
    school: null,
    class: null,
    job: null,
    links: [["kagami-hiiragi", "owner"]],
    seenIn: [["manga", 15], ["anime", 5]],
    about: {
      en: "The goldfish Kagami scooped at a summer festival. She took a little too good care of it, and it keeps getting bigger.",
      fr: "Le poisson rouge que Kagami a pêché à une fête d’été. Elle s’en est un peu trop bien occupée : il ne cesse de grossir."
    },
    wiki: "Goldy"
  }
];

export const wikiUrl = (title) => `https://luckystar.fandom.com/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`;

// "both" (anime and manga), "manga" (manga only) or "other" (anime only,
// the game or the spin-off): the Where they appear filter.
export function appearsIn(character) {
  const media = character.seenIn.map(([medium]) => medium);
  const manga = media.includes("manga");
  const anime = media.includes("anime");
  if (manga && anime) return "both";
  if (manga && media.length === 1) return "manga";
  return "other";
}
