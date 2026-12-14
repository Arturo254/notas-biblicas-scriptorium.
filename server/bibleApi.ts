const PUBLIC_DOMAIN_TEXT_URL = "https://raw.githubusercontent.com/scrollmapper/bible_databases/master/formats/json/SpaRV.json";

type PublicVerse = { verse: number; text: string };
type PublicChapter = { chapter: number; verses: PublicVerse[] };
type PublicBook = { name: string; chapters: PublicChapter[] };
type PublicBible = { translation: string; books: PublicBook[] };

export type BibleCitation = {
  book: string;
  passage: string;
  verses: Array<{ id: string; reference: string; text: string }>;
};

let bibleRequest: Promise<PublicBible> | null = null;

const normalize = (value: string) => value
  .toLocaleLowerCase("es")
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .replace(/[^a-z0-9]/g, "");

const BOOK_ALIASES: Record<string, string[]> = {
  "genesis": ["genesis"], "exodo": ["exodus"], "levitico": ["leviticus"], "numeros": ["numbers"], "deuteronomio": ["deuteronomy"],
  "josue": ["joshua"], "jueces": ["judges"], "rut": ["ruth"], "1samuel": ["1samuel"], "2samuel": ["2samuel"],
  "1reyes": ["1kings"], "2reyes": ["2kings"], "1cronicas": ["1chronicles"], "2cronicas": ["2chronicles"], "esdras": ["ezra"], "nehemias": ["nehemiah"], "ester": ["esther"], "job": ["job"], "salmos": ["psalms", "psalm"], "proverbios": ["proverbs"], "eclesiastes": ["ecclesiastes"], "cantares": ["songofsolomon", "songofsongs"], "isaias": ["isaiah"], "jeremias": ["jeremiah"], "lamentaciones": ["lamentations"], "ezequiel": ["ezekiel"], "daniel": ["daniel"], "oseas": ["hosea"], "joel": ["joel"], "amos": ["amos"], "abdias": ["obadiah"], "jonas": ["jonah"], "miqueas": ["micah"], "nahum": ["nahum"], "habacuc": ["habakkuk"], "sofonias": ["zephaniah"], "hageo": ["haggai"], "zacarias": ["zechariah"], "malaquias": ["malachi"],
  "mateo": ["matthew"], "marcos": ["mark"], "lucas": ["luke"], "juan": ["john"], "hechos": ["acts"], "romanos": ["romans"], "1corintios": ["1corinthians"], "2corintios": ["2corinthians"], "galatas": ["galatians"], "efesios": ["ephesians"], "filipenses": ["philippians"], "colosenses": ["colossians"], "1tesalonicenses": ["1thessalonians"], "2tesalonicenses": ["2thessalonians"], "1timoteo": ["1timothy"], "2timoteo": ["2timothy"], "tito": ["titus"], "filemon": ["philemon"], "hebreos": ["hebrews"], "santiago": ["james"], "1pedro": ["1peter"], "2pedro": ["2peter"], "1juan": ["1john"], "2juan": ["2john"], "3juan": ["3john"], "judas": ["jude"], "apocalipsis": ["revelation"],
};

export function findBibleBook(books: PublicBook[], requestedBook: string) {
  const requested = normalize(requestedBook);
  const acceptedNames = new Set([requested, ...(BOOK_ALIASES[requested] || [])]);
  return books.find(candidate => acceptedNames.has(normalize(candidate.name)));
}

async function getBible() {
  if (!bibleRequest) {
    bibleRequest = fetch(PUBLIC_DOMAIN_TEXT_URL, { headers: { Accept: "application/json" } })
      .then(async response => {
        if (!response.ok) throw new Error("No se pudo consultar el texto bíblico de dominio público.");
        return response.json() as Promise<PublicBible>;
      })
      .catch(error => {
        bibleRequest = null;
        throw error;
      });
  }
  return bibleRequest;
}

type ParsedRange = { startChapter: number; startVerse?: number; endChapter: number; endVerse?: number };

function parseRange(value: string): ParsedRange {
  const match = value.replace(/[–—]/g, "-").trim().match(/^(\d+)(?::(\d+))?(?:-(?:(\d+):)?(\d+))?$/);
  if (!match) throw new Error("Usa un rango como 12:1–3, 12:1–13:2 o un capítulo como 12.");
  const startChapter = Number(match[1]);
  const startVerse = match[2] ? Number(match[2]) : undefined;
  const tailChapter = match[3] ? Number(match[3]) : undefined;
  const tailNumber = match[4] ? Number(match[4]) : undefined;
  if (!startVerse && tailNumber) return { startChapter, endChapter: tailNumber };
  return { startChapter, startVerse, endChapter: tailChapter || startChapter, endVerse: tailNumber };
}

export async function lookupSpanishBiblePassage(bookName: string, requestedPassage: string): Promise<BibleCitation> {
  const bible = await getBible();
  const book = findBibleBook(bible.books, bookName);
  if (!book) throw new Error("No encontramos ese libro en la edición Reina-Valera disponible.");
  const range = parseRange(requestedPassage);
  const verses = book.chapters
    .filter(chapter => chapter.chapter >= range.startChapter && chapter.chapter <= range.endChapter)
    .flatMap(chapter => chapter.verses
      .filter(verse => (chapter.chapter !== range.startChapter || !range.startVerse || verse.verse >= range.startVerse) && (chapter.chapter !== range.endChapter || !range.endVerse || verse.verse <= range.endVerse))
      .map(verse => ({ id: `${book.name}-${chapter.chapter}-${verse.verse}`, reference: `${bookName} ${chapter.chapter}:${verse.verse}`, text: verse.text })));
  if (!verses.length) throw new Error("El pasaje no devolvió versículos. Comprueba el capítulo y el rango.");

  return {
    book: bookName,
    passage: requestedPassage,
    verses,
  };
}
