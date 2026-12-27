import type { CalendarDate, Texts } from "./en";

const MONTHS = [
  "Ιανουάριος",
  "Φεβρουάριος",
  "Μάρτιος",
  "Απρίλιος",
  "Μάιος",
  "Ιούνιος",
  "Ιούλιος",
  "Αύγουστος",
  "Σεπτέμβριος",
  "Οκτώβριος",
  "Νοέμβριος",
  "Δεκέμβριος",
];

// "8 Ιουλίου", not "8 Ιούλιος"
const MONTHS_IN_DATE = [
  "Ιανουαρίου",
  "Φεβρουαρίου",
  "Μαρτίου",
  "Απριλίου",
  "Μαΐου",
  "Ιουνίου",
  "Ιουλίου",
  "Αυγούστου",
  "Σεπτεμβρίου",
  "Οκτωβρίου",
  "Νοεμβρίου",
  "Δεκεμβρίου",
];

const MONTHS_SHORT = [
  "Ιαν",
  "Φεβ",
  "Μαρ",
  "Απρ",
  "Μαΐ",
  "Ιουν",
  "Ιουλ",
  "Αυγ",
  "Σεπ",
  "Οκτ",
  "Νοε",
  "Δεκ",
];

const formatDate = ({ day, month, year }: CalendarDate) =>
  `${day} ${MONTHS_IN_DATE[month]} ${year}`;

export const el: Texts = {
  language: "Ελληνικά",
  region: "el_GR",
  numbers: "el-GR",
  point: ",",

  months: MONTHS,
  formatDate,
  formatShortDate: ({ day, month, year }) =>
    `${day} ${MONTHS_SHORT[month]} ${year}`,
  formatDateAfter: (date) =>
    date.day === 1
      ? `την 1η ${MONTHS_IN_DATE[date.month]} ${date.year}`
      : `τις ${formatDate(date)}`,
  // "στη μία", but "στις δύο"
  addTime: (date, time) =>
    `${date} ${time.startsWith("01") ? "στη" : "στις"} ${time}`,

  since: "Από",
  until: "Μέχρι",

  units: {
    seconds: { one: "δευτερόλεπτο", many: "δευτερόλεπτα", short: "δεύτερα" },
    minutes: { one: "λεπτό", many: "λεπτά" },
    hours: { one: "ώρα", many: "ώρες" },
    days: { one: "μέρα", many: "μέρες" },
    weeks: { one: "εβδομάδα", many: "εβδομάδες" },
    months: { one: "μήνας", many: "μήνες" },
    years: { one: "χρόνος", many: "χρόνια" },
  },

  distance: {
    ahead: (amount) => `σε ${amount}`,
    ago: (amount) => `πριν ${amount}`,
    soon: "σε λίγο",
    justNow: "μόλις τώρα",
  },

  home: {
    title: "Ο χρόνος πετάει. Δες τον να φεύγει.",
    untitled: "Ο χρόνος πετάει",
    intro:
      "Διάλεξε μια ημερομηνία και δες πόσος χρόνος πέρασε ή πόσος μένει. Μετά μοιράσου το link.",
    description:
      "Διάλεξε μια ημερομηνία και δες πόσος χρόνος πέρασε ή πόσος μένει.",
    descriptionOf: (timer) =>
      `${timer}, σε δευτερόλεπτα, λεπτά, ώρες, μέρες, εβδομάδες, μήνες και χρόνια.`,
    opened: "τη στιγμή που άνοιξες αυτή τη σελίδα",
    edit: "Αλλαγή",
    cancel: "Άκυρο",
    theme: "Θέμα",
    milestones: "Έρχονται",
    countedOn: (moment) => `Μέτρηση: ${moment}`,
    stillCounting: "Συνεχίζει να μετράει στο",
  },

  preview: "Πόσος χρόνος πέρασε; Πόσος μένει;",

  themes: {
    classic: "Κλασικό",
    matrix: "Matrix",
    terminal: "Terminal",
    launch: "Εκτόξευση",
    summer: "Καλοκαίρι",
  },

  form: {
    date: "Ημερομηνία",
    day: "Μέρα",
    month: "Μήνας",
    year: "Έτος",
    time: "Η τοπική σου ώρα",
    calendar: "Ημερολόγιο",
    pickDate: "Διάλεξε από το ημερολόγιο",
    addTime: "Προσθήκη ώρας",
    label: "Τίτλος (προαιρετικά)",
    labelExample: "Η ζωή μου ως τώρα",
    create: "Φτιάξε το χρονόμετρό σου",
    save: "Αποθήκευση αλλαγών",
    noMonth: "Διάλεξε μήνα.",
    shortYear: "Γράψε ολόκληρο το έτος, π.χ. 1982.",
    yearZero: "Τα έτη αρχίζουν από το 0001.",
    lastDay: (month, year, days) =>
      `Ο ${MONTHS[month]}${year && ` του ${year}`} έχει ${days} μέρες.`,
  },

  share: {
    copy: "Αντιγραφή link",
    copied: "Αντιγράφηκε!",
    share: "Κοινοποίηση",
    link: "Το link για αυτό το χρονόμετρο",
  },

  story: {
    button: "Story",
    title: "Το story σου",
    howToShare:
      "Αυτή η στιγμή, έτοιμη να ανέβει. Πάτα «Κοινοποίηση» και διάλεξε Instagram.",
    howToSave:
      "Αυτή η στιγμή, έτοιμη να ανέβει. Αποθήκευσέ την για το story σου.",
    preview: "Προεπισκόπηση του story σου",
    numbers: "Αριθμοί που θα φαίνονται",
    all: "όλα",
    save: "Αποθήκευση",
    close: "Κλείσιμο",
    captured: (moment) => `Στιγμιότυπο: ${moment}`,
  },

  suggestions: {
    title: "Ή δοκίμασε κάτι από αυτά",
    weekend: "Το Σαββατοκύριακο",
    monday: "Δευτέρα πρωί",
    // In Greece it's the Tuesday that brings bad luck
    unlucky: { weekday: 2, label: "Τρίτη και 13" },
    holidays: {
      newYear: "Πρωτοχρονιά",
      valentine: "Του Αγίου Βαλεντίνου",
      cleanMonday: "Καθαρά Δευτέρα",
      greekRevolution: "25η Μαρτίου",
      greekEaster: "Πάσχα",
      mayDay: "Πρωτομαγιά",
      assumption: "Δεκαπενταύγουστος",
      ohiDay: "28η Οκτωβρίου",
      christmas: "Χριστούγεννα",
    },
    eclipse: "Ολική έκλειψη Ηλίου",
    olympics: "Ολυμπιακοί του Λος Άντζελες",
    apophis: "Ο αστεροειδής Άποφις",
    year2038: "Το πρόβλημα του 2038",
    halley: "Ο κομήτης του Χάλεϊ",
    moon: "Προσελήνωση του Απόλλων 11",
    euro2004: "Η Ελλάδα κατακτά το Euro 2004",
    chatGPT: "ChatGPT",
    berlin: "Πτώση του Τείχους του Βερολίνου",
    youTube: "Το πρώτο βίντεο στο YouTube",
    voyager: "Εκτόξευση του Voyager 1",
    iPhone: "Το πρώτο iPhone",
    unix: "Ώρα μηδέν του Unix",
    perseverance: "Το Perseverance στον Άρη",
  },

  birthdays: {
    kids: "Παιδιά",
    family: "Οικογένεια",
    howTo: "Πάτα σε μια γραμμή για να τη δεις στην τοπική σου ώρα",
    or: "ή",
    edit: "άλλαξε τη λίστα στο GitHub",
    name: "Όνομα",
    born: "Γεννήθηκε",
    turns: "Κλείνει",
    in: "Σε",
    today: "σήμερα",
  },

  languages: "Γλώσσα",
  madeBy: "Φτιαγμένο με ❤️ από",
};
