import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dictionaryPath = path.join(root, 'content/dictionary.csv');
const phrasesPath = path.join(root, 'content/phrases.csv');
const grammarPath = path.join(root, 'content/grammar.md');
const outPath = path.join(root, 'src/data/content.json');

function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  const source = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < source.length; i++) {
    const c = source[i];
    if (inQuotes) {
      if (c === '"') {
        if (source[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
      continue;
    }
    if (c === '"') {
      inQuotes = true;
    } else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (c !== '\r') {
      field += c;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((cells) => cells.some((cell) => cell.length > 0));
}

function records(text) {
  const rows = parseCSV(text);
  const header = rows[0];
  return rows.slice(1).map((cells) => {
    const record = {};
    header.forEach((key, index) => {
      record[key] = cells[index] ?? '';
    });
    return record;
  });
}

function audioUrl(relative) {
  const clean = relative.replace(/^\/+/, '');
  return `/${clean}`;
}

function assertAudio(relativeUrl) {
  const file = path.join(root, 'public', relativeUrl.replace(/^\//, ''));
  if (!fs.existsSync(file)) {
    throw new Error(`Missing audio file for ${relativeUrl}`);
  }
  const fd = fs.openSync(file, 'r');
  const bytes = Buffer.alloc(3);
  fs.readSync(fd, bytes, 0, 3, 0);
  fs.closeSync(fd);
  const id3 = bytes.toString('utf8') === 'ID3';
  const frame = bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0;
  if (!id3 && !frame) {
    throw new Error(`Not an MP3: ${relativeUrl}`);
  }
}

const posOrder = [
  'noun',
  'verb',
  'adjective',
  'adverb',
  'pronoun',
  'determiner',
  'particle',
  'number',
  'expression',
  'question word',
  'conjunction',
  'position word',
  'prefix',
  'suffix',
];

const words = records(fs.readFileSync(dictionaryPath, 'utf8')).map((row) => {
  const word = {
    word: row.word,
    ipa: row.ipa,
    respelling: row.respelling,
    english: row.english,
    pos: row.pos,
    category: row.category,
    audio: audioUrl(row.audio_file),
  };
  for (const key of ['word', 'ipa', 'respelling', 'english', 'pos', 'category', 'audio']) {
    if (!word[key]) throw new Error(`Dictionary row missing ${key}: ${row.word}`);
  }
  assertAudio(word.audio);
  return word;
});

const phrases = records(fs.readFileSync(phrasesPath, 'utf8')).map((row) => {
  const phrase = {
    type: row.type,
    velanu: row.velanu,
    english: row.english,
    audio: audioUrl(row.audio_file),
  };
  if (!['phrase', 'number', 'story'].includes(phrase.type)) {
    throw new Error(`Unknown phrase type ${phrase.type}`);
  }
  if (!phrase.velanu || !phrase.english || !phrase.audio) {
    throw new Error(`Phrase row incomplete: ${phrase.velanu}`);
  }
  assertAudio(phrase.audio);
  return phrase;
});

if (words.length !== 508) throw new Error(`Expected 508 words, found ${words.length}`);
if (phrases.length !== 64) throw new Error(`Expected 64 phrases, found ${phrases.length}`);
if (new Set(words.map((word) => word.word)).size !== words.length) {
  throw new Error('Duplicate dictionary headwords');
}

const categories = [];
for (const word of words) {
  if (!categories.includes(word.category)) categories.push(word.category);
}
const foundPos = new Set(words.map((word) => word.pos));
const partsOfSpeech = [
  ...posOrder.filter((pos) => foundPos.has(pos)),
  ...[...foundPos].filter((pos) => !posOrder.includes(pos)),
];

const markdown = fs.readFileSync(grammarPath, 'utf8').replace(/\r\n/g, '\n');
const sectionStart = markdown.indexOf('## 1. Sound and pronunciation');
const sectionEnd = markdown.indexOf('## 9. Useful phrases');
if (sectionStart < 0 || sectionEnd < 0) throw new Error('Grammar headings not found');

let intro = markdown.slice(0, sectionStart).replace(/^# .+\n+/, '').trim();
intro = intro
  .replace(/Every word and phrase below[\s\S]*?velanu\.html`\.?\s*/,'')
  .trim();

const grammarIds = [
  'sounds',
  'order',
  'pronouns',
  'nouns',
  'adjectives',
  'verbs',
  'numbers',
  'building',
];
const grammarBlocks = markdown
  .slice(sectionStart, sectionEnd)
  .split(/\n(?=## )/)
  .map((block) => block.trim())
  .filter(Boolean);

if (grammarBlocks.length !== grammarIds.length) {
  throw new Error(`Expected ${grammarIds.length} grammar sections, found ${grammarBlocks.length}`);
}

const grammar = grammarBlocks.map((block, index) => {
  const heading = block.match(/^##\s+(\d+)\.\s+(.+)$/m);
  if (!heading) throw new Error(`Bad grammar heading in section ${index}`);
  return {
    id: grammarIds[index],
    number: Number(heading[1]),
    title: heading[2],
    markdown: block.replace(/^## .+\n+/, '').trim(),
  };
});

const storyHeading = markdown.match(/^## 10\. Sample text: \*(.+?)\* \((.+)\)/m);
if (!storyHeading) throw new Error('Story title not found');

const content = {
  words,
  phrases,
  categories,
  partsOfSpeech,
  grammarIntro: intro,
  grammar,
  storyTitle: storyHeading[1],
  storyEnglish: storyHeading[2],
};

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, `${JSON.stringify(content)}\n`);
const storyCount = phrases.filter((phrase) => phrase.type === 'story').length;
console.log(
  `content.json: ${words.length} words, ${phrases.length} phrases (${storyCount} story lines), ${grammar.length} grammar sections`,
);
