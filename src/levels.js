// 5 Worlds, 13 handcrafted playable levels (platforming + puzzles + 4 bosses + Drap finale)

export const WORLDS = [
  {
    id: 0,
    name: 'Académie de Valombre',
    subtitle: 'Château enchanté, bougies flottantes et runes anciennes',
    accent: '#9b6bff',
    powerName: 'Baguette Astrale',
    shardName: 'Éclat de Valombre',
    music: 'world0',
    levels: [
      {
        name: '1-1 • La Cour aux Bougies',
        shortName: '1-1 Cour',
        width: 2250,
        spawn: { x: 90, y: 440 },
        hint: "Allume les 3 Braseros Runiques dans l'ordre (I → II → III) avec ATTAQUE ou ACTION pour ouvrir le portail !",
        platforms: [
          { x: 0, y: 520, w: 640, h: 160 },
          { x: 250, y: 410, w: 150, h: 28 },
          { x: 460, y: 330, w: 160, h: 28 },
          { x: 700, y: 470, w: 180, h: 28, moving: { dx: 0, dy: -90, speed: 1.4 } },
          { x: 930, y: 440, w: 460, h: 240 },
          { x: 1080, y: 310, w: 170, h: 28 },
          { x: 1450, y: 390, w: 160, h: 28, moving: { dx: 110, dy: 0, speed: 1.5 } },
          { x: 1660, y: 500, w: 590, h: 180 },
          { x: 1820, y: 370, w: 170, h: 28 }
        ],
        hazards: [
          { x: 640, y: 630, w: 290, h: 50, kind: 'void' },
          { x: 1390, y: 630, w: 270, h: 50, kind: 'void' }
        ],
        springs: [],
        speedPads: [],
        checkpoints: [
          { x: 1010, y: 390, marouanLine: "Bien joué Nesrine ! Continue, ta Baguette Astrale brille de mille feux !" }
        ],
        collectibles: [
          { x: 310, y: 365, kind: 'star' }, { x: 530, y: 285, kind: 'star' },
          { x: 785, y: 330, kind: 'star' }, { x: 1160, y: 260, kind: 'star' },
          { x: 1550, y: 330, kind: 'star' }, { x: 1900, y: 320, kind: 'star' }
        ],
        enemies: [
          { x: 430, y: 470, type: 'armor', minX: 340, maxX: 590 },
          { x: 1150, y: 390, type: 'book', minX: 980, maxX: 1340 },
          { x: 1880, y: 450, type: 'gargoyle', minX: 1720, maxX: 2020 }
        ],
        puzzle: {
          type: 'sequence',
          label: 'Braseros Runiques (I → II → III)',
          ordered: true,
          nodes: [
            { x: 535, y: 282, order: 1, glyph: 'I', active: false },
            { x: 1165, y: 262, order: 2, glyph: 'II', active: false },
            { x: 1905, y: 322, order: 3, glyph: 'III', active: false }
          ]
        },
        exit: { x: 2130, y: 420, lockedByPuzzle: true }
      },
      {
        name: '1-2 • La Bibliothèque Suspendue',
        shortName: '1-2 Biblio',
        width: 2300,
        spawn: { x: 90, y: 440 },
        hint: "Pousse la Caisse de Cristal sur la dalle lumineuse au sol, puis active le Levier d'Étoile !",
        platforms: [
          { x: 0, y: 520, w: 720, h: 160 },
          { x: 380, y: 390, w: 150, h: 28 },
          { x: 780, y: 460, w: 170, h: 28, moving: { dx: 110, dy: 0, speed: 1.6 } },
          { x: 1020, y: 460, w: 540, h: 220 },
          { x: 1220, y: 330, w: 180, h: 28 },
          { x: 1620, y: 420, w: 150, h: 28, moving: { dx: 0, dy: -85, speed: 1.5 } },
          { x: 1830, y: 480, w: 470, h: 200 }
        ],
        hazards: [
          { x: 720, y: 630, w: 300, h: 50, kind: 'void' },
          { x: 1560, y: 630, w: 270, h: 50, kind: 'void' }
        ],
        springs: [{ x: 1060, y: 444, power: -680 }],
        speedPads: [],
        checkpoints: [
          { x: 1110, y: 410, marouanLine: "La tour de Malakor est juste après cette salle. Courage !" }
        ],
        collectibles: [
          { x: 450, y: 345, kind: 'star' }, { x: 870, y: 400, kind: 'star' },
          { x: 1300, y: 285, kind: 'star' }, { x: 1690, y: 310, kind: 'star' },
          { x: 1960, y: 430, kind: 'star' }
        ],
        enemies: [
          { x: 520, y: 470, type: 'book', minX: 300, maxX: 660 },
          { x: 1360, y: 410, type: 'armor', minX: 1150, maxX: 1510 },
          { x: 1980, y: 430, type: 'gargoyle', minX: 1860, maxX: 2140 }
        ],
        puzzle: {
          type: 'blocks',
          label: 'Caisse sur Dalle + Levier',
          blocks: [{ x: 260, y: 476, w: 44, h: 44 }],
          plates: [{ x: 560, y: 508, w: 56, h: 12, active: false }],
          nodes: [{ x: 1310, y: 282, order: 1, glyph: '★', active: false }]
        },
        exit: { x: 2180, y: 400, lockedByPuzzle: true }
      },
      {
        name: '1-3 • Boss : Malakor, Dragon des Ombres',
        shortName: '1-3 Boss',
        isBoss: true,
        width: 1100,
        spawn: { x: 140, y: 440 },
        hint: "Esquive les boules d'ombre avec ton double saut et frappe Malakor avec ATTAQUE quand il descend !",
        platforms: [
          { x: 0, y: 520, w: 1100, h: 180 },
          { x: 160, y: 390, w: 170, h: 26 },
          { x: 465, y: 330, w: 170, h: 26 },
          { x: 770, y: 390, w: 170, h: 26 }
        ],
        hazards: [],
        springs: [{ x: 90, y: 504, power: -640 }, { x: 980, y: 504, power: -640 }],
        speedPads: [],
        checkpoints: [],
        collectibles: [{ x: 550, y: 280, kind: 'star' }],
        enemies: [],
        puzzle: null,
        boss: { id: 'boss0', name: 'Malakor, Dragon des Ombres', maxHp: 12, x: 780, y: 340, arenaMinX: 120, arenaMaxX: 980 },
        exit: { x: 960, y: 440, lockedByPuzzle: false }
      }
    ]
  },

  {
    id: 1,
    name: 'Archipel des Créa-Lumières',
    subtitle: 'Îles émeraude, créatures compagnes et miroirs cristallins',
    accent: '#2ce09c',
    powerName: "Sphère d'Harmonie",
    shardName: "Éclat d'Émeraude",
    music: 'world1',
    levels: [
      {
        name: "2-1 • Prairies d'Émeraude",
        shortName: '2-1 Prairies',
        width: 2300,
        spawn: { x: 90, y: 440 },
        hint: "Harmonise les 3 Totems Élémentaires (Feu, Eau, Feuille) avec ACTION ou ATTAQUE pour apprivoiser les Créa-Lumières !",
        platforms: [
          { x: 0, y: 520, w: 680, h: 160 },
          { x: 320, y: 400, w: 160, h: 28 },
          { x: 740, y: 470, w: 220, h: 210 },
          { x: 1020, y: 400, w: 160, h: 28, moving: { dx: 95, dy: 0, speed: 1.4 } },
          { x: 1250, y: 460, w: 460, h: 220 },
          { x: 1410, y: 330, w: 160, h: 28 },
          { x: 1770, y: 500, w: 530, h: 180 },
          { x: 1900, y: 370, w: 160, h: 28 }
        ],
        hazards: [
          { x: 680, y: 630, w: 60, h: 50, kind: 'void' },
          { x: 960, y: 630, w: 290, h: 50, kind: 'void' }
        ],
        springs: [{ x: 620, y: 504, power: -650 }],
        speedPads: [],
        checkpoints: [
          { x: 1310, y: 410, marouanLine: "Regarde comme les petites Créa-Lumières t'adorent, Nesrine !" }
        ],
        collectibles: [
          { x: 390, y: 350, kind: 'creature' }, { x: 840, y: 420, kind: 'star' },
          { x: 1110, y: 340, kind: 'star' }, { x: 1480, y: 280, kind: 'creature' },
          { x: 1980, y: 320, kind: 'creature' }
        ],
        enemies: [
          { x: 460, y: 470, type: 'spiky', minX: 280, maxX: 590 },
          { x: 1500, y: 410, type: 'sparkbee', minX: 1300, maxX: 1660 },
          { x: 1950, y: 450, type: 'mossgolem', minX: 1800, maxX: 2100 }
        ],
        puzzle: {
          type: 'sequence',
          label: 'Totems Élémentaires (🔥 💧 🍃)',
          ordered: false,
          nodes: [
            { x: 400, y: 352, order: 1, glyph: '🔥', active: false },
            { x: 1490, y: 282, order: 2, glyph: '💧', active: false },
            { x: 1980, y: 322, order: 3, glyph: '🍃', active: false }
          ]
        },
        exit: { x: 2180, y: 420, lockedByPuzzle: true }
      },
      {
        name: '2-2 • Caverne des Cristaux',
        shortName: '2-2 Caverne',
        width: 2250,
        spawn: { x: 90, y: 440 },
        hint: "Pivote les 2 Miroirs Cristallins avec ACTION ou ATTAQUE jusqu'à aligner le rayon vert vers le cristal !",
        platforms: [
          { x: 0, y: 520, w: 760, h: 160 },
          { x: 300, y: 380, w: 170, h: 28 },
          { x: 820, y: 460, w: 480, h: 220 },
          { x: 960, y: 330, w: 180, h: 28 },
          { x: 1360, y: 410, w: 150, h: 28, moving: { dx: 0, dy: -90, speed: 1.5 } },
          { x: 1580, y: 480, w: 670, h: 200 }
        ],
        hazards: [
          { x: 760, y: 630, w: 60, h: 50, kind: 'void' },
          { x: 1300, y: 630, w: 280, h: 50, kind: 'void' }
        ],
        springs: [{ x: 220, y: 504, power: -660 }, { x: 880, y: 444, power: -660 }],
        speedPads: [],
        checkpoints: [
          { x: 860, y: 410, marouanLine: "Aligner la lumière dans la grotte ouvrira le passage vers Drakéclat !" }
        ],
        collectibles: [
          { x: 380, y: 330, kind: 'star' }, { x: 1050, y: 280, kind: 'star' },
          { x: 1435, y: 290, kind: 'star' }, { x: 1820, y: 430, kind: 'creature' }
        ],
        enemies: [
          { x: 520, y: 470, type: 'mossgolem', minX: 350, maxX: 700 },
          { x: 1120, y: 410, type: 'spiky', minX: 920, maxX: 1250 },
          { x: 1850, y: 430, type: 'sparkbee', minX: 1640, maxX: 2060 }
        ],
        puzzle: {
          type: 'mirrors',
          label: 'Miroirs Lumineux (aligner 2 miroirs)',
          nodes: [
            { x: 385, y: 332, angle: 0, target: 1, glyph: '◈', active: false },
            { x: 1050, y: 282, angle: 0, target: 2, glyph: '◈', active: false }
          ]
        },
        exit: { x: 2130, y: 400, lockedByPuzzle: true }
      },
      {
        name: '2-3 • Boss : Drakéclat, Gardien Légendaire',
        shortName: '2-3 Boss',
        isBoss: true,
        width: 1100,
        spawn: { x: 140, y: 440 },
        hint: "Utilise les plateformes pour éviter les ondes cristallines de Drakéclat et frappe son cœur !",
        platforms: [
          { x: 0, y: 520, w: 1100, h: 180 },
          { x: 170, y: 380, w: 170, h: 26 },
          { x: 465, y: 310, w: 170, h: 26 },
          { x: 760, y: 380, w: 170, h: 26 }
        ],
        hazards: [],
        springs: [{ x: 95, y: 504, power: -660 }, { x: 975, y: 504, power: -660 }],
        speedPads: [],
        checkpoints: [],
        collectibles: [{ x: 550, y: 260, kind: 'creature' }],
        enemies: [],
        puzzle: null,
        boss: { id: 'boss1', name: 'Drakéclat, Gardien Légendaire', maxHp: 14, x: 780, y: 330, arenaMinX: 120, arenaMaxX: 980 },
        exit: { x: 960, y: 440, lockedByPuzzle: false }
      }
    ]
  },

  {
    id: 2,
    name: 'Vallée des Ninjas du Vent',
    subtitle: 'Forêt de bambous dorés, dojos brumeux et gongs de jade',
    accent: '#ff6e7f',
    powerName: 'Écharpe Tourbillon',
    shardName: 'Éclat de Jade',
    music: 'world2',
    levels: [
      {
        name: '3-1 • Forêt de Bambous Dorés',
        shortName: '3-1 Bambous',
        width: 2350,
        spawn: { x: 90, y: 440 },
        hint: "Fais résonner les 3 Gongs de Jade (1 → 2 → 3) pour ouvrir la grande porte du dojo !",
        platforms: [
          { x: 0, y: 520, w: 620, h: 160 },
          { x: 300, y: 390, w: 150, h: 26 },
          { x: 690, y: 450, w: 160, h: 26, moving: { dx: 110, dy: 0, speed: 1.7 } },
          { x: 940, y: 460, w: 460, h: 220 },
          { x: 1100, y: 320, w: 160, h: 26 },
          { x: 1460, y: 390, w: 150, h: 26, moving: { dx: 0, dy: -90, speed: 1.6 } },
          { x: 1680, y: 480, w: 670, h: 200 },
          { x: 1870, y: 340, w: 170, h: 26 }
        ],
        hazards: [
          { x: 620, y: 630, w: 320, h: 50, kind: 'void' },
          { x: 1400, y: 630, w: 280, h: 50, kind: 'void' }
        ],
        springs: [{ x: 990, y: 444, power: -660 }],
        speedPads: [],
        checkpoints: [
          { x: 1020, y: 410, marouanLine: "Ton Écharpe Tourbillon te rend rapide comme le vent, Nesrine !" }
        ],
        collectibles: [
          { x: 370, y: 340, kind: 'star' }, { x: 790, y: 390, kind: 'star' },
          { x: 1180, y: 270, kind: 'star' }, { x: 1535, y: 280, kind: 'star' },
          { x: 1950, y: 290, kind: 'star' }
        ],
        enemies: [
          { x: 450, y: 470, type: 'shadowmask', minX: 250, maxX: 570 },
          { x: 1220, y: 410, type: 'mistlancer', minX: 1040, maxX: 1350 },
          { x: 1950, y: 430, type: 'spintop', minX: 1740, maxX: 2150 }
        ],
        puzzle: {
          type: 'sequence',
          label: 'Gongs de Jade (1 → 2 → 3)',
          ordered: true,
          nodes: [
            { x: 375, y: 342, order: 1, glyph: '1', active: false },
            { x: 1180, y: 272, order: 2, glyph: '2', active: false },
            { x: 1955, y: 292, order: 3, glyph: '3', active: false }
          ]
        },
        exit: { x: 2230, y: 400, lockedByPuzzle: true }
      },
      {
        name: '3-2 • Le Dojo des Quatre Vents',
        shortName: '3-2 Dojo',
        width: 2300,
        spawn: { x: 90, y: 440 },
        hint: "Pousse les 2 Statues de Dragon sur leurs socles lumineux pour ouvrir le sanctuaire de Vipersang !",
        platforms: [
          { x: 0, y: 520, w: 820, h: 160 },
          { x: 880, y: 450, w: 160, h: 26, moving: { dx: 95, dy: 0, speed: 1.6 } },
          { x: 1120, y: 480, w: 640, h: 200 },
          { x: 1340, y: 340, w: 180, h: 26 },
          { x: 1820, y: 480, w: 480, h: 200 }
        ],
        hazards: [
          { x: 820, y: 630, w: 300, h: 50, kind: 'void' },
          { x: 1760, y: 630, w: 60, h: 50, kind: 'void' }
        ],
        springs: [{ x: 1180, y: 464, power: -650 }],
        speedPads: [],
        checkpoints: [
          { x: 1170, y: 430, marouanLine: "Encore une statue à placer et tu affrontes le Seigneur Vipersang !" }
        ],
        collectibles: [
          { x: 450, y: 440, kind: 'star' }, { x: 970, y: 390, kind: 'star' },
          { x: 1430, y: 290, kind: 'star' }, { x: 1960, y: 430, kind: 'star' }
        ],
        enemies: [
          { x: 640, y: 470, type: 'spintop', minX: 520, maxX: 780 },
          { x: 1520, y: 430, type: 'shadowmask', minX: 1300, maxX: 1700 },
          { x: 2000, y: 430, type: 'mistlancer', minX: 1850, maxX: 2140 }
        ],
        puzzle: {
          type: 'blocks',
          label: 'Statues de Dragon (2 socles)',
          blocks: [
            { x: 260, y: 476, w: 44, h: 44 },
            { x: 1260, y: 436, w: 44, h: 44 }
          ],
          plates: [
            { x: 480, y: 508, w: 56, h: 12, active: false },
            { x: 1560, y: 468, w: 56, h: 12, active: false }
          ],
          nodes: []
        },
        exit: { x: 2180, y: 400, lockedByPuzzle: true }
      },
      {
        name: '3-3 • Boss : Seigneur Vipersang',
        shortName: '3-3 Boss',
        isBoss: true,
        width: 1100,
        spawn: { x: 140, y: 440 },
        hint: "Saute par-dessus la ruée tourbillonnante de Vipersang et contre-attaque aussitôt !",
        platforms: [
          { x: 0, y: 520, w: 1100, h: 180 },
          { x: 160, y: 385, w: 160, h: 24 },
          { x: 470, y: 315, w: 160, h: 24 },
          { x: 780, y: 385, w: 160, h: 24 }
        ],
        hazards: [],
        springs: [{ x: 90, y: 504, power: -660 }, { x: 980, y: 504, power: -660 }],
        speedPads: [],
        checkpoints: [],
        collectibles: [{ x: 550, y: 265, kind: 'star' }],
        enemies: [],
        puzzle: null,
        boss: { id: 'boss2', name: 'Seigneur Vipersang', maxHp: 15, x: 780, y: 350, arenaMinX: 120, arenaMaxX: 980 },
        exit: { x: 960, y: 440, lockedByPuzzle: false }
      }
    ]
  },

  {
    id: 3,
    name: 'Zone Chrono-Éclair',
    subtitle: 'Collines supersoniques, anneaux dorés, ressorts et robots',
    accent: '#38d9ff',
    powerName: 'Bottes Chrono-Turbo',
    shardName: 'Éclat Supersonique',
    music: 'world3',
    levels: [
      {
        name: '4-1 • Collines Supersoniques',
        shortName: '4-1 Collines',
        width: 2450,
        spawn: { x: 90, y: 440 },
        hint: "Utilise les ressorts et les tapis turbo pour charger les 3 Relais de Vitesse !",
        platforms: [
          { x: 0, y: 520, w: 780, h: 160 },
          { x: 420, y: 360, w: 190, h: 28 },
          { x: 850, y: 460, w: 580, h: 220 },
          { x: 1080, y: 310, w: 190, h: 28 },
          { x: 1500, y: 400, w: 160, h: 28, moving: { dx: 110, dy: 0, speed: 2.0 } },
          { x: 1740, y: 480, w: 710, h: 200 },
          { x: 1960, y: 330, w: 190, h: 28 }
        ],
        hazards: [
          { x: 780, y: 630, w: 70, h: 50, kind: 'void' },
          { x: 1430, y: 630, w: 310, h: 50, kind: 'void' }
        ],
        springs: [
          { x: 350, y: 504, power: -720 },
          { x: 980, y: 444, power: -720 },
          { x: 1870, y: 464, power: -720 }
        ],
        speedPads: [
          { x: 180, y: 512, w: 80, dir: 1 },
          { x: 1180, y: 452, w: 80, dir: 1 }
        ],
        checkpoints: [
          { x: 920, y: 410, marouanLine: "À fond la caisse Nesrine ! Les Bottes Chrono-Turbo font des merveilles !" }
        ],
        collectibles: [
          { x: 250, y: 465, kind: 'ring' }, { x: 300, y: 465, kind: 'ring' },
          { x: 500, y: 310, kind: 'ring' }, { x: 1170, y: 260, kind: 'ring' },
          { x: 1600, y: 340, kind: 'ring' }, { x: 2050, y: 280, kind: 'ring' }
        ],
        enemies: [
          { x: 560, y: 470, type: 'motodrone', minX: 400, maxX: 740 },
          { x: 1220, y: 410, type: 'mechabee', minX: 1000, maxX: 1380 },
          { x: 2100, y: 430, type: 'crabclaw', minX: 1920, maxX: 2260 }
        ],
        puzzle: {
          type: 'sequence',
          label: 'Relais de Vitesse (⚡ ×3)',
          ordered: false,
          nodes: [
            { x: 515, y: 312, order: 1, glyph: '⚡', active: false },
            { x: 1175, y: 262, order: 2, glyph: '⚡', active: false },
            { x: 2055, y: 282, order: 3, glyph: '⚡', active: false }
          ]
        },
        exit: { x: 2330, y: 400, lockedByPuzzle: true }
      },
      {
        name: '4-2 • Usine Méca-Néons',
        shortName: '4-2 Usine',
        width: 2350,
        spawn: { x: 90, y: 440 },
        hint: "Désactive les 3 Générateurs Laser dans l'ordre (A → B → C) pour couper le bouclier de l'usine !",
        platforms: [
          { x: 0, y: 520, w: 680, h: 160 },
          { x: 320, y: 380, w: 160, h: 28 },
          { x: 750, y: 440, w: 160, h: 28, moving: { dx: 0, dy: -90, speed: 1.8 } },
          { x: 980, y: 460, w: 540, h: 220 },
          { x: 1180, y: 330, w: 170, h: 28 },
          { x: 1590, y: 410, w: 160, h: 28, moving: { dx: 100, dy: 0, speed: 1.9 } },
          { x: 1820, y: 480, w: 530, h: 200 },
          { x: 1960, y: 350, w: 160, h: 28 }
        ],
        hazards: [
          { x: 680, y: 630, w: 300, h: 50, kind: 'void' },
          { x: 1520, y: 630, w: 300, h: 50, kind: 'void' }
        ],
        springs: [{ x: 1040, y: 444, power: -680 }, { x: 1880, y: 464, power: -680 }],
        speedPads: [{ x: 190, y: 512, w: 80, dir: 1 }],
        checkpoints: [
          { x: 1080, y: 410, marouanLine: "Le Docteur Vexor t'attend juste derrière cette porte. Tu y es presque !" }
        ],
        collectibles: [
          { x: 400, y: 330, kind: 'ring' }, { x: 830, y: 320, kind: 'ring' },
          { x: 1260, y: 280, kind: 'ring' }, { x: 1680, y: 350, kind: 'ring' },
          { x: 2040, y: 300, kind: 'ring' }
        ],
        enemies: [
          { x: 500, y: 470, type: 'crabclaw', minX: 340, maxX: 640 },
          { x: 1320, y: 410, type: 'motodrone', minX: 1120, maxX: 1470 },
          { x: 2060, y: 430, type: 'mechabee', minX: 1880, maxX: 2200 }
        ],
        puzzle: {
          type: 'sequence',
          label: 'Générateurs Laser (A → B → C)',
          ordered: true,
          nodes: [
            { x: 400, y: 332, order: 1, glyph: 'A', active: false },
            { x: 1265, y: 282, order: 2, glyph: 'B', active: false },
            { x: 2040, y: 302, order: 3, glyph: 'C', active: false }
          ]
        },
        exit: { x: 2240, y: 400, lockedByPuzzle: true }
      },
      {
        name: '4-3 • Boss : Docteur Vexor & Méca-Sphère',
        shortName: '4-3 Boss',
        isBoss: true,
        width: 1100,
        spawn: { x: 140, y: 440 },
        hint: "Rebondis sur les ressorts pour frapper le cockpit du Méca-Sphère entre ses salves de lasers !",
        platforms: [
          { x: 0, y: 520, w: 1100, h: 180 },
          { x: 170, y: 380, w: 160, h: 26 },
          { x: 470, y: 310, w: 160, h: 26 },
          { x: 770, y: 380, w: 160, h: 26 }
        ],
        hazards: [],
        springs: [{ x: 95, y: 504, power: -710 }, { x: 975, y: 504, power: -710 }],
        speedPads: [{ x: 480, y: 512, w: 140, dir: 1 }],
        checkpoints: [],
        collectibles: [{ x: 550, y: 260, kind: 'ring' }],
        enemies: [],
        puzzle: null,
        boss: { id: 'boss3', name: 'Dr Vexor — Méca-Sphère', maxHp: 16, x: 780, y: 310, arenaMinX: 120, arenaMaxX: 980 },
        exit: { x: 960, y: 440, lockedByPuzzle: false }
      }
    ]
  },

  {
    id: 4,
    name: 'Retour à Drap (06340)',
    subtitle: 'Collines du Paillon, oliviers provençaux et retrouvailles en famille',
    accent: '#f6c453',
    powerName: 'Boussole des 4 Éclats',
    shardName: 'Maison — Drap 06340',
    music: 'world4',
    levels: [
      {
        name: '5-1 • Les Collines du Paillon — Drap',
        shortName: '5-1 Drap',
        width: 2150,
        spawn: { x: 90, y: 440 },
        hint: "Dépose les 4 Éclats d'Univers sur les bassins de la Fontaine de Drap pour rejoindre ta famille sur la place !",
        platforms: [
          { x: 0, y: 520, w: 860, h: 160 },
          { x: 340, y: 400, w: 170, h: 28 },
          { x: 640, y: 340, w: 170, h: 28 },
          { x: 920, y: 470, w: 540, h: 210 },
          { x: 1120, y: 350, w: 170, h: 28 },
          { x: 1510, y: 500, w: 640, h: 180 }
        ],
        hazards: [],
        springs: [{ x: 260, y: 504, power: -640 }],
        speedPads: [],
        checkpoints: [
          { x: 990, y: 420, marouanLine: "Plus que quelques pas, Nesrine ! Toute la famille t'attend sur la place de Drap !" }
        ],
        collectibles: [
          { x: 420, y: 350, kind: 'star' }, { x: 720, y: 290, kind: 'star' },
          { x: 1200, y: 300, kind: 'star' }, { x: 1680, y: 450, kind: 'star' }
        ],
        enemies: [],
        puzzle: {
          type: 'fountain',
          label: "Fontaine de Drap (4 Éclats d'Univers)",
          ordered: false,
          nodes: [
            { x: 425, y: 352, order: 1, glyph: '✦', active: false },
            { x: 725, y: 292, order: 2, glyph: '✦', active: false },
            { x: 1205, y: 302, order: 3, glyph: '✦', active: false },
            { x: 1720, y: 452, order: 4, glyph: '✦', active: false }
          ]
        },
        exit: { x: 2020, y: 420, lockedByPuzzle: true }
      }
    ]
  }
];
