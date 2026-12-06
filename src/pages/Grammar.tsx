import { marked } from 'marked';
import { content } from '../data/content';

marked.setOptions({ gfm: true, breaks: false });

const shortLabels: Record<string, string> = {
  reading: 'Reading',
  sounds: 'Sounds',
  order: 'Order',
  pronouns: 'Pronouns',
  nouns: 'Nouns',
  adjectives: 'Adjectives',
  verbs: 'Verbs',
  numbers: 'Numbers',
  building: 'Building',
};

function htmlFrom(markdown: string): string {
  const parsed = marked.parse(markdown, { async: false });
  const html = typeof parsed === 'string' ? parsed : '';
  return html
    .replace(/<table>/g, '<div class="table-scroll"><table>')
    .replace(/<\/table>/g, '</table></div>');
}

const sections = [
  { id: 'reading', title: 'How to read Velanu', markdown: content.grammarIntro },
  ...content.grammar,
];

export function Grammar() {
  return (
    <div className="page">
      <h1>Grammar</h1>
      <p className="lede tight">
        Sounds, word order, the two noun classes, and how verbs are built. The word list itself lives in the
        dictionary.
      </p>
      <div className="chips">
        {sections.map((section) => (
          <a key={section.id} className="chip" href={`#${section.id}`}>
            {shortLabels[section.id] ?? section.title}
          </a>
        ))}
      </div>
      {sections.map((section) => (
        <section key={section.id} id={section.id} className="grammar-block">
          <h2>{section.title}</h2>
          <div className="prose" dangerouslySetInnerHTML={{ __html: htmlFrom(section.markdown) }} />
        </section>
      ))}
    </div>
  );
}
