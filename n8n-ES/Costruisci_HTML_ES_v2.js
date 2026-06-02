// ════════════════════════════════════════════════════════════════
// INFOL — Body Notion → HTML WordPress — SITO HORIZON (ES)
// ES v2.0 — campi Notion CONDIVISI col workflow IT
//   (WP Post ID, WP Media ID, Ultimo sync sito, Esito sync)
//   Sicuro perché ogni corso appartiene a UNA sola entità:
//   Education → solo workflow IT, Horizon → solo workflow ES.
//   • categoria 300, bottone #FAB03B
//   • provider JSON-LD: INFOL Horizon España
//   • sede di default: Seville, Spain
// ════════════════════════════════════════════════════════════════

const WP_CATEGORY_ID = 300;          // categoria "Corsi" su infolhorizon.es
const BTN_COLOR = '#FAB03B';         // arancio palette Horizon
const BTN_RADIUS = '0px';            // bottone squadrato

// ── INPUT ──
const course = $('Loop corsi').first().json;
const blocks = ($('Get body corso').first().json.results) || [];
const sessions = ($input.first().json.results) || [];

const props = course.properties;

// ── HELPER ──
const rt = (arr) => (arr || []).map(t => t.plain_text).join('');
const esc = (s) => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const rtHtml = (arr) => (arr || []).map(t => {
  let txt = esc(t.plain_text);
  if (t.annotations) {
    if (t.annotations.code) txt = '<code>' + txt + '</code>';
    if (t.annotations.bold) txt = '<strong>' + txt + '</strong>';
    if (t.annotations.italic) txt = '<em>' + txt + '</em>';
  }
  if (t.href) txt = '<a href="' + t.href + '">' + txt + '</a>';
  return txt;
}).join('');

const FORM_RE = /forms\.gle|docs\.google\.com\/forms/i;
const blockHasFormLink = (data) => {
  if (!data || !data.rich_text) return false;
  for (const t of data.rich_text) {
    if (FORM_RE.test(t.plain_text || '')) return true;
    if (t.href && FORM_RE.test(t.href)) return true;
    if (t.text && t.text.link && t.text.link.url && FORM_RE.test(t.text.link.url)) return true;
  }
  return false;
};

const propText = (p) => {
  if (!p) return '';
  if (p.type === 'title') return rt(p.title);
  if (p.type === 'rich_text') return rt(p.rich_text);
  if (p.type === 'url') return p.url || '';
  if (p.type === 'select') return p.select ? p.select.name : '';
  return '';
};
const propNum = (p) => (p && typeof p.number === 'number') ? p.number : null;

const title = propText(props['Titolo corso']);
const slug = propText(props['Slug sito']);
const excerpt = propText(props['Descrizione breve']);
const prezzo = propNum(props['Prezzo lordo']);
const ctaLink = propText(props['Link iscrizione personalizzato']) || propText(props['Link iscrizione']);

// Campi condivisi col workflow IT (nessun campo dedicato ES)
const wpPostId = propNum(props['WP Post ID']);
const wpMediaId = propNum(props['WP Media ID']);

// stato di pubblicazione governato dalla spunta Notion
// spunta ON  -> il post viene pubblicato (o ri-pubblicato)
// spunta OFF -> il post torna in BOZZA su WordPress (sparisce dal sito)
const isPublished = !!(props['Pubblica sul sito'] && props['Pubblica sul sito'].checkbox === true);

// ── IMMAGINE: estrai file ID Drive e decidi se va caricata ──
const driveLink = propText(props['Link immagine Drive']);
let driveFileId = null;
if (driveLink) {
  const m = driveLink.match(/\/d\/([a-zA-Z0-9_-]+)/) || driveLink.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (m) driveFileId = m[1];
}
// serve caricare solo se: c'è il file su Drive E non è mai stata caricata su infolhorizon.es
const needImage = (driveFileId && !wpMediaId) ? 1 : 0;

// ── BODY → HTML ──
let html = '';
let listOpen = null;
const closeList = () => { if (listOpen) { html += '</' + listOpen + '>\n'; listOpen = null; } };

for (const b of blocks) {
  const type = b.type;
  const data = b[type] || {};
  const text = data.rich_text ? rt(data.rich_text) : '';
  if (blockHasFormLink(data)) continue;          // niente blocchi col link al form

  if (type === 'bulleted_list_item') {
    if (listOpen !== 'ul') { closeList(); html += '<ul>\n'; listOpen = 'ul'; }
    html += '<li>' + rtHtml(data.rich_text) + '</li>\n';
    continue;
  }
  if (type === 'numbered_list_item') {
    if (listOpen !== 'ol') { closeList(); html += '<ol>\n'; listOpen = 'ol'; }
    html += '<li>' + rtHtml(data.rich_text) + '</li>\n';
    continue;
  }
  closeList();
  if (type === 'paragraph') { if (text.trim()) html += '<p>' + rtHtml(data.rich_text) + '</p>\n'; }
  else if (type === 'heading_1' || type === 'heading_2') html += '<h2>' + rtHtml(data.rich_text) + '</h2>\n';
  else if (type === 'heading_3') html += '<h3>' + rtHtml(data.rich_text) + '</h3>\n';
  else if (type === 'quote') html += '<blockquote>' + rtHtml(data.rich_text) + '</blockquote>\n';
  // i divisori "---" di Notion NON vengono renderizzati (niente <hr>)
}
closeList();

// ── BLOCCO SESSIONI ──
const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const fmtRange = (start, end) => {
  const s = new Date(start); const e = new Date(end || start);
  const sm = months[s.getMonth()], em = months[e.getMonth()];
  if (sm === em && s.getFullYear() === e.getFullYear())
    return s.getDate() + '–' + e.getDate() + ' ' + sm + ' ' + s.getFullYear();
  if (s.getFullYear() === e.getFullYear())
    return s.getDate() + ' ' + sm + ' – ' + e.getDate() + ' ' + em + ' ' + s.getFullYear();
  return s.getDate() + ' ' + sm + ' ' + s.getFullYear() + ' – ' + e.getDate() + ' ' + em + ' ' + e.getFullYear();
};
// ES: la sede di default è Seville (i corsi Horizon si tengono in Spagna)
const fixPlace = (p) => {
  const map = { 'ROME': 'Rome, Italy', 'ROMA': 'Rome, Italy', 'SEVILLA': 'Seville, Spain', 'SEVILLE': 'Seville, Spain', 'MADRID': 'Madrid, Spain' };
  if (!p || !p.trim()) return 'Seville, Spain';
  const key = p.trim().toUpperCase();
  if (map[key]) return map[key];
  return p.trim().charAt(0).toUpperCase() + p.trim().slice(1).toLowerCase();
};

const BTN_STYLE = 'display:inline-block;background:' + BTN_COLOR + ';color:#ffffff;padding:14px 32px;'
  + 'border-radius:' + BTN_RADIUS + ';text-decoration:none;font-weight:600;letter-spacing:0.02em;';
const LINK_STYLE = 'color:' + BTN_COLOR + ';font-weight:600;text-decoration:underline;';

let sessHtml = '';
const sessJsonLd = [];
for (const s of sessions) {
  const sp = s.properties || {};
  const dateProp = (sp['Date'] && sp['Date'].date) ? sp['Date'].date : null;
  if (!dateProp) continue;
  const place = fixPlace(sp['Sede'] && sp['Sede'].rich_text ? rt(sp['Sede'].rich_text) : '');
  const range = fmtRange(dateProp.start, dateProp.end);
  const enroll = ctaLink ? '<a href="' + ctaLink + '" style="' + LINK_STYLE + '">Enroll</a>' : '';
  sessHtml += '<tr><td><strong>' + range + '</strong></td><td>' + place + '</td><td>' + enroll + '</td></tr>\n';
  const inst = {
    '@type': 'CourseInstance',
    courseMode: 'onsite',
    startDate: dateProp.start,
    endDate: dateProp.end || dateProp.start,
    location: { '@type': 'Place', name: place }
  };
  if (prezzo) inst.offers = { '@type': 'Offer', price: String(prezzo), priceCurrency: 'EUR' };
  sessJsonLd.push(inst);
}
if (sessHtml) {
  sessHtml = '<h2>Upcoming sessions</h2>\n<figure class="wp-block-table"><table><thead><tr><th>Dates</th><th>Location</th><th></th></tr></thead><tbody>\n'
    + sessHtml + '</tbody></table></figure>\n';
}

// ── CTA FINALE ──
let ctaHtml = '';
if (ctaLink) {
  ctaHtml = '<p style="margin-top:32px;">'
    + '<a href="' + ctaLink + '" style="' + BTN_STYLE + '">Enroll in this course →</a>'
    + '</p>\n';
}

// ── JSON-LD ──
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Course',
  name: title,
  provider: { '@type': 'Organization', name: 'INFOL Horizon España', url: 'https://infolhorizon.es' },
  inLanguage: 'en'
};
if (excerpt) jsonLd.description = excerpt;
if (sessJsonLd.length) jsonLd.hasCourseInstance = sessJsonLd;
const jsonLdHtml = '<script type="application/ld+json">' + JSON.stringify(jsonLd) + '</script>\n';

// ── ASSEMBLAGGIO ──
let content = html;
const pricingIdx = content.indexOf('<h2>Pricing');
if (pricingIdx > -1 && sessHtml) {
  content = content.slice(0, pricingIdx) + sessHtml + content.slice(pricingIdx);
} else {
  content += sessHtml;
}
content += ctaHtml + jsonLdHtml;

// ── OUTPUT ──
const out = {
  notionPageId: course.id,
  title: title,
  slug: slug,
  excerpt: excerpt,
  content: content,
  status: isPublished ? 'publish' : 'draft',   // spunta Notion governa pubblicazione/ritiro
  wpPostId: wpPostId,
  driveFileId: driveFileId,
  needImage: needImage
};
if (WP_CATEGORY_ID) out.categories = [WP_CATEGORY_ID];

return [{ json: out }];
