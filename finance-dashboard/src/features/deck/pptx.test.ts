// Opens the PowerPoint file itself and checks what is in it.
import JSZip from 'jszip';
import { AUDIENCES, SECTIONS } from '@/domain/rules/presentations';
import { setLanguage, type Language } from '@/i18n/language';
import { BRANDS } from '@/theme/brands';
import { buildTheme } from '@/theme/buildTheme';
import { PALETTES } from '@/theme/palettes';
import { withAudience, type DeckOptions } from './options';
import { writeDeck } from './pptx';
import { deckOptions, sampleSlides } from './testDeck';

const brand = BRANDS.company;
// A personal palette and dark mode, which slides must ignore.
const theme = buildTheme({ brand, palette: PALETTES[1] ?? null, mode: 'dark' });

async function open(options: DeckOptions, company: string = brand.name, language: Language = 'en') {
  const slides = await sampleSlides(options);
  const file = await writeDeck({
    title: options.title,
    company,
    colours: theme.slide,
    language,
    logo: null,
    slides,
  });
  const zip = await JSZip.loadAsync(new Uint8Array(file));
  const names = (pattern: RegExp) => Object.keys(zip.files).filter((n) => pattern.test(n));
  const read = (name: string) => zip.file(name)?.async('string') ?? Promise.resolve('');
  return {
    slides,
    names,
    read,
    readAll: (pattern: RegExp) => Promise.all(names(pattern).map(read)),
  };
}

const SLIDE = /^ppt\/slides\/slide\d+\.xml$/;
const CHART = /^ppt\/charts\/chart\d+\.xml$/;
const NOTES = /^ppt\/notesSlides\/notesSlide\d+\.xml$/;
const hex = (c: string) => c.slice(1).toUpperCase();

describe('PowerPoint file', () => {
  it('T16: a board presentation has seven slides, native charts and brand colours', async () => {
    const f = await open(deckOptions());
    expect(f.names(SLIDE)).toHaveLength(7);
    // Profit, entities and cash. Each has a workbook behind it, so PowerPoint can edit the data.
    expect(f.names(CHART)).toHaveLength(3);
    expect(f.names(/^ppt\/embeddings\/.*\.xlsx$/)).toHaveLength(3);
    const charts = await f.readAll(CHART);
    expect(charts.filter((x) => x.includes('<c:barChart>'))).toHaveLength(2);
    expect(charts.filter((x) => x.includes('<c:lineChart>'))).toHaveLength(1);
    // Charts are not pictures.
    expect(f.names(/^ppt\/media\/.+\.(png|jpe?g|svg)$/)).toEqual([]);

    const cover = await f.read('ppt/slides/slide1.xml');
    expect(cover).toContain(hex(brand.main));
    expect(cover).toContain('Board meeting');
    const all = [...charts, ...(await f.readAll(SLIDE))].join('');
    expect(all).toContain(hex(theme.slide.chart.main));
    const palette = PALETTES[1];
    if (palette) expect(all).not.toContain(hex(palette.main));
  });

  it.each(AUDIENCES)('the file for the %s audience has every slide and chart', async (audience) => {
    const f = await open(withAudience(deckOptions(), audience));
    expect(f.names(SLIDE)).toHaveLength(f.slides.length);
    expect(f.names(CHART)).toHaveLength(f.slides.filter((s) => s.body.kind === 'chart').length);
  });

  it('charts hold the full KWD amounts and show thousands', async () => {
    const f = await open(deckOptions());
    const cash = (await f.readAll(CHART)).find((x) => x.includes('<c:lineChart>')) ?? '';
    expect(cash).toContain('<c:v>1400000</c:v>');
    expect(cash).toContain('#,##0,&quot;K&quot;');
  });

  it('writes notes only when the user wants them', async () => {
    const text = (await (await open(deckOptions())).readAll(NOTES)).join('');
    expect(text).toContain('The lowest point is KWD 1.40M in the week of 7 Feb');
    const without = (await (await open(deckOptions({ notes: false }))).readAll(NOTES)).join('');
    expect(without).not.toContain('The lowest point');
  });

  it('stays readable with special characters in any text the user can type', async () => {
    const nasty = 'A & B <script>"x"</script> \u0007\ud800 العربية';
    const f = await open(
      deckOptions({
        chosen: SECTIONS,
        order: SECTIONS,
        title: nasty,
        ownTitle: nasty,
        ownPoints: nasty,
      }),
      nasty,
    );
    const parts = f.names(/\.(xml|rels)$/);
    expect(parts.length).toBeGreaterThan(20);
    for (const name of parts) {
      const doc = new DOMParser().parseFromString(await f.read(name), 'application/xml');
      expect(doc.getElementsByTagName('parsererror'), name).toHaveLength(0);
    }
    const last = await f.read('ppt/slides/slide12.xml');
    expect(last).toContain('A &amp; B &lt;script&gt;');
    expect(last).toContain('العربية');
  });
});

describe('PowerPoint file in Arabic', () => {
  beforeEach(() => {
    setLanguage('ar');
  });
  afterEach(() => {
    setLanguage('en');
  });
  const all = () => deckOptions({ chosen: SECTIONS, order: SECTIONS, ownPoints: 'نقطة أولى' });

  it('reads from right to left', async () => {
    const f = await open(all(), 'الشركة', 'ar');
    expect(await f.read('ppt/presentation.xml')).toContain('rtl="1"');
    for (const slide of await f.readAll(SLIDE)) {
      const paragraphs = slide.match(/<a:pPr[^>]*>/g) ?? [];
      expect(paragraphs.length).toBeGreaterThan(0);
      expect(paragraphs.filter((p) => !p.includes('rtl="1"'))).toEqual([]);
      expect(slide).toContain('lang="ar-KW"');
    }
    // The footer starts 0.6 inch from the right, where in English it starts from the left.
    const slide = await f.read('ppt/slides/slide2.xml');
    const EMU = 914_400;
    const boxes = [...slide.matchAll(/<a:off x="(\d+)" y="\d+"\/><a:ext cx="(\d+)"/g)].map(
      (m) => 13.333 - (Number(m[1]) + Number(m[2])) / EMU,
    );
    expect(boxes.filter((right) => Math.abs(right - 0.6) < 0.01).length).toBeGreaterThan(1);
  });

  it('mirrors bar charts, and keeps time from left to right', async () => {
    const charts = await (await open(all(), 'الشركة', 'ar')).readAll(CHART);
    for (const c of charts) {
      expect(c.includes('<c:orientation val="maxMin"/>')).toBe(c.includes('<c:barChart>'));
      expect(c).toContain('#,##0,&quot; ألف&quot;');
      expect(c).toContain('<c:v>');
    }
    expect(charts.some((c) => c.includes('<c:lineChart>'))).toBe(true);
  });

  it('has the first column of a table on the right', async () => {
    const f = await open(all(), 'الشركة', 'ar');
    const slide = (await f.readAll(SLIDE)).find((x) => x.includes('<a:tbl>')) ?? '';
    const table = f.slides.flatMap((s) => (s.body.kind === 'table' ? [s.body.table] : []))[0];
    const row = /<a:tr .*?<\/a:tr>/s.exec(slide)?.[0] ?? '';
    const cells = [...row.matchAll(/<a:t>(.*?)<\/a:t>/g)].map((m) => m[1]);
    expect(cells).toEqual(table?.columns.map((c) => c.header).reverse());
  });

  it('has no English words in slides or notes, except names and codes', async () => {
    const f = await open(all(), 'الشركة', 'ar');
    const texts = [...(await f.readAll(SLIDE)), ...(await f.readAll(NOTES))].flatMap((x) =>
      [...x.matchAll(/<a:t>(.*?)<\/a:t>/gs)].map((m) => m[1] ?? ''),
    );
    const names =
      /D365( Finance)?|[A-Z]{2,4}-\d+|[A-Z]\. [A-Z][a-z]+|Gulf Star Retail|Marina Contracting|Desert Line Logistics|Burj Interiors|Pearl Foods|Al Bahr Marine Services|Oasis Medical Supplies|Northwind Cloud Hosting/g;
    expect(texts.length).toBeGreaterThan(50);
    expect(texts.filter((x) => /[A-Za-z]/.test(x.replace(names, '')))).toEqual([]);
    // Newer marks that some versions of Office do not know.
    expect(texts.filter((x) => /[\u2066-\u2069]/.test(x))).toEqual([]);
  });
});
