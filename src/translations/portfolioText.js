export const text = {
  fr: {
    nav: {
      home: "Accueil",
      about: "Jiku",
      projects: "Labs",
      skills: "Stack",
      hobbies: "Journal",
      lab: "Lab"
    },

    window: {
      minimize: "Réduire la fenêtre",
      restore: "Restaurer la fenêtre",
      close: "Fermer la fenêtre",
      maximize: "Agrandir la fenêtre",
      unmaximize: "Rétablir la taille de la fenêtre"
    },

    companions: {
      menuButton: "Compagnons du bureau",
      menuTitle: "Compagnons",
      shelf: "Compagnons du bureau",
      clock: "Horloge Konata",
      calendar: "Calendrier Lucky Star",
      dancer: "Konata qui danse",
      dancerArt: "Konata danse en uniforme scolaire",
      moveHint: "Faites glisser, ou utilisez les flèches pour déplacer (Maj pour aller plus vite).",
      hideClock: "Masquer l’horloge",
      hideCalendar: "Masquer le calendrier",
      nextMonth: "Mois suivant",
      previousMonth: "Mois précédent",
      backToToday: "Revenir à aujourd’hui",
      pauseDancer: "Mettre la danse en pause",
      playDancer: "Relancer la danse",
      showClock: "Horloge",
      showCalendar: "Calendrier",
      showDancer: "Danseuse",
      keepOnTop: "Toujours au premier plan",
      changePicture: "Changer l’image du calendrier",
      resetLayout: "Réinitialiser la disposition"
    },

    explorer: {
      back: "Précédent",
      address: "Adresse",
      folders: "Dossiers",
      desktop: "Bureau",
      myComputer: "Poste de travail",
      objects: "{n} objet(s)",
      openHint: "Double-cliquez ou faites Entrée pour ouvrir. Retour arrière pour revenir.",
      log: "Journal",
      status: "État",
      type: "Type",
      progress: "Progression",
      learned: "Appris"
    },

    // My Computer (MyComputerView.vue): two virtual drives of site content.
    computer: {
      title: "Poste de travail",
      up: "Dossier parent",
      driveC: "JIKU (C:)",
      driveD: "Lucky Star BOX (D:)",
      startHere: "COMMENCER ICI.TXT",
      myProjects: "Mes projets",
      myPictures: "Mes images",
      empty: "Ce dossier est vide.",
      startCue: "Nouveau ici ? Ouvrez JIKU (C:), puis COMMENCER ICI.TXT.",
      discIntro: "Les accessoires de bureau du Lucky Star BOX, refaits pour le navigateur.",
      stickyNotes: "Pense-bêtes Konata",
      fusenTitle: "らき☆すた 簡易付箋紙こなた",
      mediaPlayer: "Lecteur multimédia Lucky Star",
      playerTitle: "らき☆すた ミュージックプレイヤーこなた",
      typing1: "Dactylo Lucky Star 1",
      typing3: "Dactylo Lucky Star 3",
      typingTitle: "らき☆すた\u3000ミニタイピングゲーム",
      clock: "Horloge Konata",
      calendar: "Calendrier Lucky Star",
      shown: "{name} est maintenant sur le bureau."
    },

    // Music player (KonataPlayer.vue): labels for its buttons and screen readers
    player: {
      previous: "Piste précédente",
      play: "Lecture",
      stop: "Arrêt",
      next: "Piste suivante",
      playing: "lecture",
      stopped: "arrêté",
      failed: "Lecture impossible"
    },

    desktop: {
      label: "Bureau",
      home: "Accueil",
      computer: "Poste de travail",
      hobbies: "Hobbies.exe",
      chatroom: "ChatRoom.exe",
      projects: "Projets",
      display: "Propriétés d’affichage",
      iconHint: "Appuyez ou faites Entrée pour ouvrir.",
      iconHintFloating: "Double-cliquez ou faites Entrée pour ouvrir. Faites glisser, ou utilisez les flèches, pour déplacer.",
      displayMenu: "Propriétés d’affichage…",
      restoreAll: "Rouvrir toutes les fenêtres",
      restore: "Rouvrir",
      minimizedLabel: "Fenêtres réduites",
      dialogTitle: "Propriétés d’affichage",
      wallpaper: "Papier peint et thème",
      preview: "Aperçu du thème sélectionné",
      ok: "OK",
      cancel: "Annuler",
      apply: "Appliquer",
      themes: {
        "lucky-star": {
          name: "Lucky Star à carreaux",
          description: "Des carreaux roses et des barres de titre prune, comme sur mon bureau."
        },
        "sakura-mint": {
          name: "Sakura Mint",
          description: "Le bureau d’origine : menthe douce et barres de titre vert forêt."
        },
        "classic-teal": {
          name: "Sarcelle classique",
          description: "Le fond sarcelle des vieux PC, avec des barres de titre bleu marine."
        },
        "twilight-shrine": {
          name: "Sanctuaire au crépuscule",
          description: "Un ciel du soir au-dessus du sanctuaire, parsemé de petites étoiles."
        },
        "blossom-cream": {
          name: "Crème de fleurs",
          description: "Crème chaude avec des pois de pétales roses et des barres de titre framboise."
        }
      }
    },

    // Jiku OS welcome dialog (EntranceOverlay.vue)
    entrance: {
      title: "Bienvenue sur mon bureau.",
      message: "Entre et jette un œil.",
      enter: "Entrer sur le bureau",
      identify: "Code d'identité…",
      codeLabel: "Code d'identité",
      verify: "Vérifier",
      checking: "Vérification…",
      cancel: "Annuler",
      invalid: "Code d'identité invalide.",
      unreachable: "Impossible de vérifier l'identité pour le moment."
    },
    taskbar: {
      label: "Barre des tâches",
      launcher: "Démarrer",
      menuLabel: "Menu Jiku Labs",
      menuBanner: "Jiku Labs",
      home: "Accueil",
      hobbies: "Loisirs",
      chatroom: "ChatRoom",
      running: "Fenêtres ouvertes",
      tray: "Zone de notification",
      player: "Lecteur multimédia",
      playerPlaying: "Lecteur multimédia (lecture en cours)",
      switchLanguage: "Passer en anglais",
      clock: "Heure actuelle"
    },

    hero: {
      nickname: "[ Jiku ]",
      fullName: "/ loserjiku",
      description:
        "Un petit coin calme du web où je garde mes projets, mes idées, mes hobbies et mes expérimentations.",
    },

    home: {
      aboutTitle: "À propos de moi",
      aboutCardTitle: "Qui suis-je ?",
      about1:
        "Salut, moi c'est Danial — mais en ligne, j'utilise souvent le pseudo Jiku.",
      about2:
        "Ce site est mon petit coin personnel sur Internet : un endroit pour les histoires, les projets, les expériences et les choses qui m'inspirent.",
      about3:
        "J'aime les visual novels, les manga, le code et la création de mondes. Ce site est l'endroit où je rassemble les choses qui font partie de mon univers.",

      educationTitle: "Visual Novels & Manga",
      educationText:
        "J'aime les visual novels et les manga pour leurs histoires, leurs personnages et leurs univers. Certaines histoires restent avec moi longtemps après les avoir terminées et m'inspirent parfois pour mes propres idées.",

      objectiveTitle: "Pourquoi ce site existe",
      objectiveText:
        "Chaque projet, histoire et passion laisse derrière lui un petit souvenir. Ce site est l'endroit où je garde ces souvenirs, avec les choses que j'apprends et que je crée au fil du temps.",

      seeSkills: "Voir ce que j'aime",
      seeProjects: "Ouvrir le lab",

      skillsTitle: "Things I Enjoy",

      interests: [
        {
          emoji: "🌸",
          title: "Visual Novels & Manga",
          text: "J'aime les histoires avec des personnages mémorables, une ambiance forte et des univers qui restent en mémoire.",
        },
        {
          emoji: "💻",
          title: "Code & Projets",
          text: "J'aime créer des sites web et expérimenter avec la technologie. Je souhaite développer davantage de projets personnels.",
        },
        {
          emoji: "🏰",
          title: "Worldbuilding Minecraft",
          text: "J'aime créer des lieux, imaginer leur histoire et construire des mondes qui semblent vivants.",
        },
        {
          emoji: "☕",
          title: "Expériences",
          text: "Parfois une idée aléatoire à 2 heures du matin devient un petit projet ou quelque chose que je continue d'améliorer.",
        },
      ],

      techTitle: "Tech que j'utilise",
      techText:
        "Outils et langages que j'utilise pour mes projets, mes expériences et mes travaux scolaires.",

      projectsTitle: "Projets",

      projectsSubtitle:
        "Une collection de choses que j'ai construites, cassées, apprises et parfois terminées.",

      projects: [
        {
          id: "jiku-labs", // stable key for icons (not translated)
          log: "LOG 001",
          status: "ACTIVE",
          type: "Personal Website",
          progress: 100,

          title: "Jiku Labs",
          description:
            "Mon espace personnel sur le web, inspiré par les visual novels, la culture web rétro et les choses que j'aime.",

          technologies: [
            "Vue",
            "Vite",
            "GitHub Pages",
            "DNS",
            "Tailwind"
          ],

          icon: "mingcute:home-4-fill",

          github: "https://github.com/danial433/thales17-showcase"
        },

        {
          id: "thales", // stable key for icons (not translated)
          log: "LOG 002",
          status: "IN PROGRESS",
          type: "Web + Raspberry Pi",
          progress: 70,

          title: "SAE_Thales17",

          description:
            "Plateforme de gestion d'images connectée à une caméra Raspberry Pi. Inclut des comptes utilisateurs, des autorisations, une authentification et des galeries d'images.",

          technologies: [
            "PHP",
            "MySQL",
            "Raspberry Pi",
            "Authentication",
            "Sessions"
          ],

          icon: "mingcute:camera-fill"
        },

        {
          id: "lorafireguard", // stable key for icons (not translated)
          log: "LOG 003",
          status: "PROTOTYPE",
          type: "IoT Project",
          progress: 55,

          title: "LoRaFireGuard",

          description:
            "Système de surveillance de feux de forêt basé sur LoRa, conçu pour explorer la communication à longue portée et le déploiement de capteurs.",

          technologies: [
            "LoRa",
            "Arduino",
            "RSSI",
            "IoT",
            "Wireless"
          ],

          icon: "mingcute:fire-fill"
        },

        {
          id: "mini-assistant-sante", // stable key for icons (not translated)
          log: "LOG 004",
          status: "COMPLETED",
          type: "Embedded System",
          progress: 100,

          title: "Mini Assistant Santé",

          description:
            "Appareil de surveillance de santé abordable utilisant des capteurs pour suivre la température, la fréquence cardiaque, l'activité et la qualité de l'air.",

          technologies: [
            "Arduino",
            "Sensors",
            "LCD",
            "Embedded Systems"
          ],

          icon: "mingcute:heart-fill"
        }
      ]
    },

    hobbies: {
      title: "Hobbies.exe",
      subtitle: "Mon petit coin personnel sur le web.",

      personalTitle: "Espace personnel",
      personalSubtitle: "Passions • Culture web • Créativité",
      personalText:
        "Cette page est une partie plus personnelle de mon site. Elle me permet de présenter quelques centres d’intérêt : manga, visual novels, jeux vidéo, culture japonaise et esthétique web rétro.",

      gamingTitle: "Jeux vidéo",
      gamingSubtitle: "Détente • Univers • Communautés",
      gamingText:
        "J'aime les jeux vidéo pour leurs univers, leurs mécaniques et les communautés qui se créent autour d'eux.",

      mangaTitle: "Manga & Visual Novels",
      mangaSubtitle: "Histoires • Personnages • Ambiance",
      mangaText:
        "J'aime découvrir des histoires à travers les manga et les visual novels. Les personnages, les ambiances et les univers m'accrochent souvent et me donnent envie d'explorer davantage.",

      webTitle: "Web & expérimentation",
      webSubtitle: "Vue • Design • Templates",
      webText:
        "J’aime tester de nouveaux outils et modifier des projets existants pour comprendre comment ils fonctionnent. Ce site m’a permis de découvrir Vue, Vite, npm et GitHub Actions.",

      japanTitle: "Culture japonaise",
      japanSubtitle: "Langue • Culture • Découverte",
      japanText:
        "Je m'intéresse aussi à la langue japonaise et à certains aspects de la culture japonaise. C'est un intérêt que j'aimerais développer progressivement.",

      currentlyTitle: "En ce moment",
      reading: "Lecture",
      readingText: "Manga & visual novels",
      games: "Jeux",
      gamesText: "Minecraft & autres jeux",
      learning: "Apprentissage",
      learningText: "Vue, Vite & design web",
      discovery: "Découverte",
      discoveryText: "Japonais & culture web",

      blinkiesTitle: "Blinkies & badges",
      blinkiesText: "Une petite touche inspirée de l’esthétique old-web / Y2K.",

      mangaListTitle: "Liste manga",
      entries: "entrées",
      completed: "complétés",
      readingStat: "en lecture",
      average: "moyenne",

      tableTitle: "Titre",
      tableStatus: "Statut",
      tableChapters: "Chapitres",
      tableScore: "Note",

      loading: "Chargement depuis AniList...",
      error: "Impossible de charger la liste manga AniList pour le moment.",
      anilistText:
        "Cette section est chargée automatiquement depuis ma liste manga AniList.",
      anilistButton: "Voir mon AniList",

      closingText:
        "Même si cette page est plus personnelle, elle fait aussi partie de mon identité numérique : elle montre mes centres d’intérêt, ma créativité et mon envie d’expérimenter avec le web.",

      status: {
        CURRENT: "En lecture",
        COMPLETED: "Complété",
        PAUSED: "En pause",
        DROPPED: "Abandonné",
        PLANNING: "À lire",
        REPEATING: "Relecture",
      },
    },
  },

  en: {
    nav: {
      home: "Home",
      about: "Jiku",
      projects: "Labs",
      skills: "Stack",
      hobbies: "Journal",
      lab: "Lab"
    },

    window: {
      minimize: "Minimize window",
      restore: "Restore window",
      close: "Close window",
      maximize: "Maximize window",
      unmaximize: "Restore window size"
    },

    companions: {
      menuButton: "Desktop companions",
      menuTitle: "Companions",
      shelf: "Desktop companions",
      clock: "Konata clock",
      calendar: "Lucky Star calendar",
      dancer: "Dancing Konata",
      dancerArt: "Konata dancing in her school uniform",
      moveHint: "Drag, or use the arrow keys to move (hold Shift to move faster).",
      hideClock: "Hide clock",
      hideCalendar: "Hide calendar",
      nextMonth: "Next month",
      previousMonth: "Previous month",
      backToToday: "Back to today",
      pauseDancer: "Pause the dance",
      playDancer: "Play the dance",
      showClock: "Clock",
      showCalendar: "Calendar",
      showDancer: "Dancer",
      keepOnTop: "Keep on top",
      changePicture: "Change calendar picture",
      resetLayout: "Reset layout"
    },

    explorer: {
      back: "Back",
      address: "Address",
      folders: "Folders",
      desktop: "Desktop",
      myComputer: "My Computer",
      objects: "{n} object(s)",
      openHint: "Double-click or press Enter to open. Backspace goes back.",
      log: "Log",
      status: "Status",
      type: "Type",
      progress: "Progress",
      learned: "Learned"
    },

    // My Computer (MyComputerView.vue): two virtual drives of site content.
    computer: {
      title: "My Computer",
      up: "Up",
      driveC: "JIKU (C:)",
      driveD: "Lucky Star BOX (D:)",
      startHere: "START HERE.TXT",
      myProjects: "My Projects",
      myPictures: "My Pictures",
      empty: "This folder is empty.",
      startCue: "New here? Open JIKU (C:), then START HERE.TXT.",
      discIntro: "Desktop accessories from the Lucky Star BOX, rebuilt for the browser.",
      stickyNotes: "Konata Sticky Notes",
      fusenTitle: "らき☆すた 簡易付箋紙こなた",
      mediaPlayer: "Lucky Star Media Player",
      playerTitle: "らき☆すた ミュージックプレイヤーこなた",
      typing1: "Lucky Star Typing 1",
      typing3: "Lucky Star Typing 3",
      typingTitle: "らき☆すた\u3000ミニタイピングゲーム",
      clock: "Konata Clock",
      calendar: "Lucky Star Calendar",
      shown: "{name} is now on the desktop."
    },

    // Music player (KonataPlayer.vue): labels for its buttons and screen readers
    player: {
      previous: "Previous track",
      play: "Play",
      stop: "Stop",
      next: "Next track",
      playing: "playing",
      stopped: "stopped",
      failed: "Can't play track"
    },

    desktop: {
      label: "Desktop",
      home: "Home",
      computer: "My Computer",
      hobbies: "Hobbies.exe",
      chatroom: "ChatRoom.exe",
      projects: "Projects",
      display: "Display Properties",
      iconHint: "Tap or press Enter to open.",
      iconHintFloating: "Double-click or press Enter to open. Drag, or use the arrow keys, to move.",
      displayMenu: "Display Properties…",
      restoreAll: "Reopen all windows",
      restore: "Reopen",
      minimizedLabel: "Minimized windows",
      dialogTitle: "Display Properties",
      wallpaper: "Wallpaper and theme",
      preview: "Preview of the selected theme",
      ok: "OK",
      cancel: "Cancel",
      apply: "Apply",
      themes: {
        "lucky-star": {
          name: "Lucky Star Plaid",
          description: "Pink plaid and plum title bars, just like on my own desktop."
        },
        "sakura-mint": {
          name: "Sakura Mint",
          description: "The original desktop: soft mint with forest-green title bars."
        },
        "classic-teal": {
          name: "Classic Teal",
          description: "The old-PC teal desktop, with navy title bars."
        },
        "twilight-shrine": {
          name: "Twilight Shrine",
          description: "An evening sky over the shrine, dotted with small stars."
        },
        "blossom-cream": {
          name: "Blossom Cream",
          description: "Warm cream with pink petal dots and raspberry title bars."
        }
      }
    },

    // Jiku OS welcome dialog (EntranceOverlay.vue)
    entrance: {
      title: "Welcome to my desktop.",
      message: "Come in and have a look around.",
      enter: "Enter desktop",
      identify: "Identity code…",
      codeLabel: "Identity code",
      verify: "Verify",
      checking: "Checking…",
      cancel: "Cancel",
      invalid: "Invalid identity code.",
      unreachable: "Could not verify identity right now."
    },
    taskbar: {
      label: "Taskbar",
      launcher: "Start",
      menuLabel: "Jiku Labs menu",
      menuBanner: "Jiku Labs",
      home: "Home",
      hobbies: "Hobbies",
      chatroom: "ChatRoom",
      running: "Open windows",
      tray: "System tray",
      player: "Media Player",
      playerPlaying: "Media Player (playing)",
      switchLanguage: "Switch to French",
      clock: "Current time"
    },

    hero: {
      nickname: "[ Jiku ]",
      fullName: "/ loserjiku",
      description:
        "A quiet corner of the internet where I keep my projects, thoughts, hobbies and experiments.",
    },

    home: {
      aboutTitle: "About Me",
      aboutCardTitle: "Who am I ?",
      about1: "Hi, I'm Danial — but online, I usually go by Jiku.",
      about2:
        "This page is my personal corner of the internet: a place for stories, projects, experiments and things that inspire me.",
      about3:
        "I enjoy visual novels, manga, coding and building worlds. This website is where I collect the things that make me who I am.",

      educationTitle: "Visual Novels & Manga",
      educationText:
        "I enjoy visual novels and manga because of their storytelling, characters and worlds. Some stories stay with me long after I finish them and sometimes inspire ideas for my own projects.",

      objectiveTitle: "Why this site exists",
      objectiveText:
        "Every project, story and hobby leaves behind a small memory. This is where I keep those memories, along with the things I'm learning and creating along the way.",

      seeSkills: "See what I like",
      seeProjects: "Open the lab",

      skillsTitle: "Things I Enjoy",

      interests: [
        {
          emoji: "🌸",
          title: "Visual Novels & Manga",
          text: "I enjoy stories with memorable characters, atmosphere, and worlds that stay with me after I finish them.",
        },
        {
          emoji: "💻",
          title: "Coding & Projects",
          text: "I like building small websites and experimenting with technology. I want to start creating more of my own projects.",
        },
        {
          emoji: "🏰",
          title: "Minecraft Worldbuilding",
          text: "I enjoy creating places, imagining their history, and building worlds that feel alive.",
        },
        {
          emoji: "☕",
          title: "Side Experiments",
          text: "Sometimes a random idea at 2 AM becomes a small project, a page, or something I want to keep improving.",
        },
      ],

      techTitle: "Tech I Use",
      techText:
        "Tools and languages I use for projects, experiments, and school work.",

      projectsTitle: "Projects",

      projectsSubtitle:
        "A collection of things I've built, broken, learned from, and occasionally finished.",
      projects: [

      
        {
          id: "jiku-labs", // stable key for icons (not translated)
          log: "LOG 001",
          status: "ACTIVE",
          type: "Personal Website",
          progress: 100,

          title: "Jiku Labs",
          description:
            "This page is my personal corner of the internet inspired by visual novels, retro web culture and things I enjoy. Built to learn, experiment and express myself.",

          technologies: [
            "Vue",
            "Vite",
            "GitHub Pages",
            "DNS",
            "Tailwind"
          ],

          icon: "mingcute:home-4-fill",

          github: "https://github.com/danial433/jiku-website"
        },

        {
          id: "thales", // stable key for icons (not translated)
          log: "LOG 002",
          status: "IN PROGRESS",
          type: "Web + Raspberry Pi",
          progress: 70,

          title: "Thales_WEB",

          description:
            "Image management platform connected to a Raspberry Pi camera. Includes user accounts, permissions, authentication and image galleries.",

          technologies: [
            "PHP",
            "MySQL",
            "Raspberry Pi",
            "Authentication",
          ],

          icon: "mingcute:camera-fill"
        },

        {
          id: "lorafireguard", // stable key for icons (not translated)
          log: "LOG 003",
          status: "PROTOTYPE",
          type: "IoT Project",
          progress: 55,

          title: "LoRaFireGuard",

          description:
            "LoRa-based wildfire monitoring system designed to explore long-range communication and sensor deployment.",

          technologies: [
            "LoRa",
            "Arduino",
            "RSSI",
            "IoT",
            "Wireless",
            "C++"
          ],

          icon: "mingcute:fire-fill"
        },

        {
          id: "mini-assistant-sante", // stable key for icons (not translated)
          log: "LOG 004",
          status: "COMPLETED",
          type: "Embedded System",
          progress: 100,

          title: "Mini Assistant Santé",

          description:
            "Affordable health monitoring device using sensors to track temperature, heart rate, activity and air quality.",

          technologies: [
            "Arduino",
            "Sensors",
            "LCD",
            "Embedded Systems"
          ],

          icon: "mingcute:heart-fill"
        }
      ]
    },

    hobbies: {
      title: "Hobbies.exe",
      subtitle: "My little personal corner on the web.",

      personalTitle: "Personal space",
      personalSubtitle: "Hobbies • Web culture • Creativity",
      personalText:
        "This page is a more personal part of my site. It lets me share some interests: manga, visual novels, video games and very little things",

      gamingTitle: "Video games",
      gamingSubtitle: "Relaxing • Worlds • Communities",
      gamingText:
        "I enjoy video games for their worlds, mechanics and the communities that form around them.",

      mangaTitle: "Manga & Visual Novels",
      mangaSubtitle: "Stories • Characters • Atmosphere",
      mangaText:
        "I enjoy discovering stories through manga and visual novels. The characters, atmosphere and worlds often hook me in and make me want to explore more.",

      webTitle: "Web & experimentation",
      webSubtitle: "Vue • Design • Templates",
      webText:
        "I like testing new tools and modifying existing projects to understand how they work. This site helped me discover Vue, Vite, npm and GitHub Actions.",

      japanTitle: "Japanese culture",
      japanSubtitle: "Language • Culture • Discovery",
      japanText:
        "I am also starting to become interested in the Japanese language and some aspects of Japanese culture. It is an interest I would like to develop gradually.",

      currentlyTitle: "Currently",
      reading: "Reading",
      readingText: "Manga & visual novels",
      games: "Games",
      gamesText: "Minecraft & other games",
      learning: "Learning",
      learningText: "Vue, Vite & web design",
      discovery: "Exploring",
      discoveryText: "Japanese & web culture",

      blinkiesTitle: "Blinkies & badges",
      blinkiesText: "A collection of buttons and badges i found.",

      mangaListTitle: "Manga list",
      entries: "entries",
      completed: "completed",
      readingStat: "reading",
      average: "average",

      tableTitle: "Title",
      tableStatus: "Status",
      tableChapters: "Chapters",
      tableScore: "Score",

      loading: "Loading from AniList...",
      error: "Unable to load the AniList manga list at the moment.",
      anilistText:
        "This section is automatically loaded from my AniList manga list.",
      anilistButton: "View my AniList",

      closingText:
        "Even though this page is more personal, it is also part of my digital identity: it shows my interests, creativity and curiosity for experimenting with the web.",

      status: {
        CURRENT: "Reading",
        COMPLETED: "Completed",
        PAUSED: "Paused",
        DROPPED: "Dropped",
        PLANNING: "Planning",
        REPEATING: "Rereading",
      },
    },
  },
};