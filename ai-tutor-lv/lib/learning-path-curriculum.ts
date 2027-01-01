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
        "title": "T, S, D un trijskaņu apvērsumi",
        "grade": 5
      },
      {
        "id": "rhythm-advanced",
        "title": "Punktēti ritmi, trioles un sinkopes",
        "grade": 6
      },
      {
        "id": "interval-resolutions",
        "title": "Tritoni un raksturīgie intervāli ar atrisinājumiem",
        "grade": 6
      },
      {
        "id": "seventh",
        "title": "D7, ievadakordi un atrisinājumi",
        "grade": 7
      },
      {
        "id": "sequences",
        "title": "Intervālu un akordu secības",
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
        "title": "Instrumentu saimes un balss tipi",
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
      }
    ]
  },
  {
    "id": "harmony",
    "title": "Harmonija",
    "description": "Četrbalsība, akordu funkcijas, kadences un harmonizācija.",
    "modules": []
  },
  {
    "id": "form",
    "title": "Mūzikas forma",
    "description": "Motīvs, frāze, periods un lielās formas.",
    "modules": []
  },
  {
    "id": "instrumentation",
    "title": "Instrumentācija",
    "description": "Instrumenti, diapazoni, transpozīcija un partitūras.",
    "modules": []
  }
];
export const firstPhase = (m: Module) => m.grade === "Ievads" || m.grade <= 4;
export const moduleKey = (subjectId: string, moduleId: string) => subjectId + ":" + moduleId;
