/** Code as shown on the page: drawings are cut short so the structure can be read. Copies are always whole. */
export const shorten = (code: string, section: boolean) => section
  ? code.replace(/<svg([^>]*)>[\s\S]*?<\/svg>/g, (_, attrs: string) => `<svg${attrs.match(/ viewBox="[^"]*"/)?.[0] ?? ''}>…</svg>`)
  : code.replace(/ d="([^"]{26})[^"]+"/g, ' d="$1…"');

const TOKENS = /(?<note><!--[\s\S]*?-->|\/\*[\s\S]*?\*\/)|(?<text>"[^"]*"|(?<=[\s=({,:[])'[^'\n]*')|(?<tag><\/?[a-zA-Z][\w-]*|\/?>)|(?<word>\b(?:import|from|export|function|return|const|type|as)\b(?= ))|(?<name>[\w-]+(?==)|--[\w-]+|(?<=[{;]\s*)[\w-]+(?=:))|(?<text2>#[0-9a-f]{3,8}\b)/gi;
const safe = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Just enough colour to read HTML, CSS and TSX. */
export function paintCode(code: string): string {
  let out = '';
  let at = 0;
  for (const m of code.matchAll(TOKENS)) {
    const kind = Object.entries(m.groups!).find(([, v]) => v !== undefined)![0].replace('2', '');
    out += `${safe(code.slice(at, m.index))}<span class="c-${kind}">${safe(m[0])}</span>`;
    at = m.index + m[0].length;
  }
  return out + safe(code.slice(at));
}
