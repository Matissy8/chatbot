// Maestro draft curriculum. Grades indicate proposed learning levels, not an official year-by-year school programme.
export type Module = { id: string; title: string; grade: number | "Ievads" };
export type Subject = { id: string; title: string; description: string; modules: Module[] };
export const subjects: Subject[] = [
  {
    "id": "solfedzo",
    "title": "Solfedžo",
    "description": "Attīsti dzirdi, ritma izjūtu, muzikālo atmiņu un solfedžēšanas prasmes.",
    "modules": [
      {
        "id": "pitch",
        "title": "Augsta un zema skaņa",
        "grade": 0
      },
      {
        "id": "pulse",
        "title": "Pulss un ritma izjūta",
        "grade": 0
      },
      {
        "id": "note-repeat",
        "title": "Skaņu un ritma frāžu atpazīšana",
        "grade": 0
      },
      {
        "id": "simple-meter",
        "title": "2/4, 3/4 un 4/4 ritmi",
        "grade": 1
      },
      {
        "id": "step-leap",
        "title": "Skaņu kāpums, kritums, solis un lēciens",
        "grade": 1
      },
      {
        "id": "scale",
        "title": "Gamma un pakāpes",
        "grade": 2
      },
      {
        "id": "rhythm-notes",
        "title": "Ritma ilgumi, pauzes, punktējums",
        "grade": 2
      },
      {
        "id": "interval-begin",
        "title": "Intervāli, melodiska un harmoniska dzirde",
        "grade": 3
      },
      {
        "id": "keys-degrees",
        "title": "Tonalitātes, noturīgās un nenoturīgās pakāpes",
        "grade": 3
      },
      {
        "id": "compound-meter",
        "title": "3/8, 6/8 un ritma grupas",
        "grade": 4
      },
      {
        "id": "triad",
        "title": "Mažora un minora trijskaņa dzirde",
        "grade": 4
      },
      {
        "id": "interval-all",
        "title": "Intervāli oktāvas robežās",
        "grade": 5
      },
      {
        "id": "triads-inversions",
        "title": "Trijskaņu veidi un apvērsumi pēc dzirdes",
        "grade": 5
      },
      {
        "id": "rhythm-advanced",
        "title": "Punktēti ritmi, trioles un sinkopes",
        "grade": 6
      },
      {
        "id": "interval-resolutions",
        "title": "Tritons un intervālu paplašināšanās vai sašaurināšanās",
        "grade": 6
      },
      {
        "id": "seventh",
        "title": "D7 veids un apvērsumi; pamazinātā septakorda dzirde",
        "grade": 7
      },
      {
        "id": "sequences",
        "title": "Divu intervālu secības",
        "grade": 7
      },
      {
        "id": "dictation",
        "title": "Ritma un melodijas diktāta sagatavošana",
        "grade": 8
      },
      {
        "id": "final",
        "title": "Noslēguma prasmju pārbaude",
        "grade": 8
      },
      {
        "id": "high-compound",
        "title": "Salikto intervālu dzirde līdz decīmai",
        "grade": 9
      },
      {
        "id": "high-degrees",
        "title": "Pakāpju dzirde mažorā un harmoniskajā minorā",
        "grade": 9
      },
      {
        "id": "high-sevenths",
        "title": "Septakordu tipu dzirde",
        "grade": 10
      },
      {
        "id": "high-functions",
        "title": "Tonālo funkciju secības",
        "grade": 10
      },
      {
        "id": "high-sequences",
        "title": "Intervālu secības un muzikālā atmiņa",
        "grade": 11
      },
      {
        "id": "high-rhythm",
        "title": "Sešpadsmitdaļnotis un ritma izpildījuma izmēģinājumi",
        "grade": 11
      },
      {
        "id": "high-summary",
        "title": "Padziļināta jaukta dzirdes pārbaude",
        "grade": 12
      }
    ]
  },
  {
    "id": "theory",
    "title": "Mūzikas teorija",
    "description": "No pamata nošu raksta līdz tonalitātēm, intervāliem, akordiem un atrisinājumiem.",
    "modules": [
      {
        "id": "notes",
        "title": "Nošu nosaukumi un virzieni",
        "grade": 0
      },
      {
        "id": "letter-names",
        "title": "Skaņu nosaukumi ar burtiem",
        "grade": 1
      },
      {
        "id": "staff",
        "title": "Nošu līnijkopa un vijoles atslēga",
        "grade": 1
      },
      {
        "id": "duration",
        "title": "Nošu ilgumi un pauzes",
        "grade": 1
      },
      {
        "id": "alterations",
        "title": "Toņi, pustoņi, alterācijas zīmes",
        "grade": 2
      },
      {
        "id": "meter",
        "title": "Taktsmērs un ritma raksts",
        "grade": 2
      },
      {
        "id": "major",
        "title": "Mažora skaņkārta, noturīgās pakāpes",
        "grade": 3
      },
      {
        "id": "minor",
        "title": "Dabiskais, harmoniskais un melodiskais minors",
        "grade": 3
      },
      {
        "id": "interval",
        "title": "Intervālu lielums un kvalitāte",
        "grade": 4
      },
      {
        "id": "key-signatures",
        "title": "Tonalitātes un atslēgas zīmes",
        "grade": 4
      },
      {
        "id": "triad",
        "title": "Trijskaņu veidi un apvērsumi",
        "grade": 5
      },
      {
        "id": "functions",
        "title": "T, S, D tonalitātē",
        "grade": 5
      },
      {
        "id": "interval-resolutions",
        "title": "Tritons un raksturīgie intervāli",
        "grade": 6
      },
      {
        "id": "seventh",
        "title": "D7 un tā apvērsumi",
        "grade": 6
      },
      {
        "id": "leading-seventh",
        "title": "VII pakāpes akordi un atrisinājumi",
        "grade": 7
      },
      {
        "id": "advanced-keys",
        "title": "Tonalitātes līdz 4 zīmēm; papildus līdz 7",
        "grade": 7
      },
      {
        "id": "forms-terms",
        "title": "Termini, muzikālā valoda, formas pamati",
        "grade": 8
      },
      {
        "id": "final",
        "title": "Noslēguma teorijas pārbaude",
        "grade": 8
      },
      {
        "id": "compound-intervals",
        "title": "Saliktie intervāli un enharmoniskais pieraksts",
        "grade": 9
      },
      {
        "id": "modes",
        "title": "Diatoniskās skaņkārtas",
        "grade": 9
      },
      {
        "id": "extended-harmony",
        "title": "Septakordu tipi un nonakords",
        "grade": 10
      },
      {
        "id": "rhythm-complex",
        "title": "Asimetriski taktsmēri, trioles un poliritms",
        "grade": 11
      },
      {
        "id": "advanced-summary",
        "title": "Padziļinātā teorijas pārbaude",
        "grade": 12
      }
    ]
  },
  {
    "id": "history",
    "title": "Mūzikas literatūra",
    "description": "Iepazīsti instrumentus, žanrus, laikmetus, komponistus un Latvijas mūziku.",
    "modules": [
      {
        "id": "elements",
        "title": "Kā raksturot mūziku?",
        "grade": "Ievads"
      },
      {
        "id": "instruments",
        "title": "Instrumentu saimes un kora balsu grupas",
        "grade": "Ievads"
      },
      {
        "id": "genres",
        "title": "Žanri, izteiksmes līdzekļi un formas pamati",
        "grade": 3
      },
      {
        "id": "folk",
        "title": "Latviešu tradicionālā mūzika",
        "grade": 4
      },
      {
        "id": "early",
        "title": "Senā mūzika, viduslaiki un renesanse",
        "grade": 5
      },
      {
        "id": "baroque",
        "title": "Baroks: Bahs, Hendelis, Vivaldi",
        "grade": 5
      },
      {
        "id": "classical",
        "title": "Klasicisms: Haidns, Mocarts, Bēthovens",
        "grade": 6
      },
      {
        "id": "romantic",
        "title": "Romantisms: Šūberts, Šopēns, Lists",
        "grade": 6
      },
      {
        "id": "opera",
        "title": "Opera, balets un nacionālie stili",
        "grade": 7
      },
      {
        "id": "latvia",
        "title": "Latviešu profesionālās mūzikas attīstība",
        "grade": 7
      },
      {
        "id": "modern",
        "title": "20. gadsimta un mūsdienu mūzika",
        "grade": 8
      },
      {
        "id": "listening",
        "title": "Stilu un klausīšanās analīzes sagatavošana",
        "grade": 8
      },
      {
        "id": "high-old",
        "title": "Antīkā pasaule, viduslaiki, renesanse un baroks: padziļinājums",
        "grade": 9
      },
      {
        "id": "high-classical",
        "title": "Vīnes klasicisms un formu attīstība",
        "grade": 9
      },
      {
        "id": "high-romantic",
        "title": "Romantisms, opera un nacionālie stili",
        "grade": 10
      },
      {
        "id": "high-modern",
        "title": "Vēlīnais romantisms un 20. gadsimta stilu attīstība",
        "grade": 11
      },
      {
        "id": "high-latvia",
        "title": "Latvijas profesionālā mūzika un mūsdienas",
        "grade": 12
      }
    ]
  },
  {
    "id": "harmony",
    "title": "Harmonija",
    "description": "Četrbalsība, akordu funkcijas, kadences un harmonizācija.",
    "modules": [
      {
        "id": "satb",
        "title": "Četrbalsība: SATB, salikums un balssvedība",
        "grade": 9
      },
      {
        "id": "triad-connections",
        "title": "Galveno funkciju trijskaņu savienojumi",
        "grade": 9
      },
      {
        "id": "cadence",
        "title": "Kadences un K64",
        "grade": 9
      },
      {
        "id": "sevenths",
        "title": "D7, SII7 un akordu apvērsumi",
        "grade": 10
      },
      {
        "id": "secondary-dominants",
        "title": "Dubultdominante un novirzes",
        "grade": 10
      },
      {
        "id": "modulation",
        "title": "Modulācija un kopīgie akordi",
        "grade": 11
      },
      {
        "id": "chromatic",
        "title": "Hromatiskie akordi un neapoliešu sekstakords",
        "grade": 11
      },
      {
        "id": "period-analysis",
        "title": "Perioda harmonizācijas analīze",
        "grade": 12
      }
    ]
  },
  {
    "id": "form",
    "title": "Mūzikas forma",
    "description": "Motīvs, frāze, periods un lielās formas.",
    "modules": [
      {
        "id": "period",
        "title": "Motīvs, frāze, teikums un periods",
        "grade": 9
      },
      {
        "id": "small",
        "title": "Vienkārša divdaļu un trijdaļu forma; saliktā trijdaļu forma",
        "grade": 10
      },
      {
        "id": "rondo-variations",
        "title": "Rondo, variācijas un ostinato",
        "grade": 11
      },
      {
        "id": "sonata",
        "title": "Sonātes forma un cikli",
        "grade": 11
      },
      {
        "id": "analysis-summary",
        "title": "Kompleksā formas analīze",
        "grade": 12
      }
    ]
  },
  {
    "id": "instrumentation",
    "title": "Instrumentācija",
    "description": "Instrumenti, diapazoni, transpozīcija un partitūras.",
    "modules": [
      {
        "id": "families-score",
        "title": "Instrumentu saimes un partitūras uzbūve",
        "grade": 9
      },
      {
        "id": "transposition",
        "title": "Transponējošie instrumenti un koncertskaņa",
        "grade": 10
      },
      {
        "id": "technique",
        "title": "Reģistri, artikulācija un spēles paņēmieni",
        "grade": 11
      },
      {
        "id": "arrangement",
        "title": "Aranžēšana, tembrs un balanss",
        "grade": 12
      }
    ]
  }
];
export const firstPhase = (m: Module) => m.grade === "Ievads" || m.grade <= 4;
export const moduleKey = (subjectId: string, moduleId: string) => subjectId + ":" + moduleId;
