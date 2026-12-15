// 画面の文言（15 言語）。文言そのものは src/lang/<言語>.js にある。
// 言語は ?lang=、前に選んだ言語、端末の言語の順に決まり、タイトル画面で切り替えられる
import ja from './lang/ja.js';
import en from './lang/en.js';
import es from './lang/es.js';
import pt from './lang/pt.js';
import de from './lang/de.js';
import fr from './lang/fr.js';
import it from './lang/it.js';
import ko from './lang/ko.js';
import zhTW from './lang/zh-TW.js';
import id from './lang/id.js';
import ru from './lang/ru.js';
import vi from './lang/vi.js';
import tr from './lang/tr.js';
import th from './lang/th.js';
import ar from './lang/ar.js';

const DICT = { ja, en, es, pt, de, fr, it, ko, 'zh-TW': zhTW, id, ru, vi, tr, th, ar };
// 言語の選択肢（その言語での名前）
export const LANGS = [
  ['ja', '日本語'], ['en', 'English'], ['es', 'Español'], ['pt', 'Português'], ['de', 'Deutsch'], ['fr', 'Français'],
  ['it', 'Italiano'], ['ko', '한국어'], ['zh-TW', '繁體中文'], ['id', 'Bahasa Indonesia'], ['ru', 'Русский'],
  ['vi', 'Tiếng Việt'], ['tr', 'Türkçe'], ['th', 'ไทย'], ['ar', 'العربية'],
];
// 言語ごとの字体（Google Fonts。読み込めないときは端末の字体）
const LATIN = ['"Noto Serif"', '"Noto Sans"'];
const FONTS = {
  ja: ['"Shippori Mincho"', '"Zen Kaku Gothic New"'], en: ['"Shippori Mincho"', '"Zen Kaku Gothic New"'],
  ko: ['"Noto Serif KR"', '"Noto Sans KR"'], 'zh-TW': ['"Noto Serif TC"', '"Noto Sans TC"'],
  th: ['"Noto Serif Thai"', '"Noto Sans Thai"'], ar: ['"Noto Naskh Arabic"', '"Noto Sans Arabic"'],
};
const RTL = new Set(['ar']);

// 'pt-BR' → 'pt'、'zh-Hant' / 'zh-HK' / 'zh-CN' → 'zh-TW'、'in'（古い Android のインドネシア語）→ 'id'
export function normLang(s) {
  if (!s) return null;
  const l = String(s).toLowerCase();
  if (l.startsWith('zh')) return 'zh-TW';
  const p = l.split(/[-_]/)[0];
  if (p === 'in') return 'id';
  return DICT[p] ? p : null;
}
function detect() {
  try { const q = normLang(new URLSearchParams(location.search).get('lang')); if (q) return q; } catch {}
  try { const s = localStorage.getItem('icho-lang'); if (DICT[s]) return s; } catch {}
  const langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en'];
  for (const l of langs) { const n = normLang(l); if (n) return n; }
  return 'en';
}
export let LANG = detect();
export function t(key, vars = {}) {
  let s = (DICT[LANG] && DICT[LANG][key]) ?? DICT.en[key] ?? DICT.ja[key] ?? key;
  for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
  return s;
}
const loadedFonts = new Set(['ja', 'en']);
function applyFonts() {
  const [serif, sans] = FONTS[LANG] || LATIN;
  const root = document.documentElement.style;
  root.setProperty('--serif', `${serif}, serif`);
  root.setProperty('--sans', `${sans}, system-ui, sans-serif`);
  const key = FONTS[LANG] ? LANG : 'latin';
  if (loadedFonts.has(key)) return;
  loadedFonts.add(key);
  const fam = (f) => f.replace(/"/g, '').replace(/ /g, '+') + ':wght@500;700';
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${fam(serif)}&family=${fam(sans)}&display=swap`;
  document.head.appendChild(link);
}
// data-i18n（文字）・data-i18n-href（リンク先）・data-i18n-aria（読み上げ名）の付いた要素を、今の言語で書き換える
export function applyStatic(root = document) {
  document.documentElement.lang = LANG;
  document.documentElement.dir = RTL.has(LANG) ? 'rtl' : 'ltr';
  applyFonts();
  document.title = t('doc.title');
  root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll('[data-i18n-href]').forEach((el) => { el.setAttribute('href', t(el.dataset.i18nHref)); });
  root.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); el.setAttribute('title', t(el.dataset.i18nAria)); });
  const sel = document.getElementById('langSel');
  if (sel) sel.value = LANG;
}
export function setLang(l) {
  if (!DICT[l]) return;
  LANG = l;
  try { localStorage.setItem('icho-lang', l); } catch {}
  applyStatic();
}
