// Embeds the self-hosted fonts into the single-file HTML export.
import plusJakartaSansExt from '../assets/fonts/plus-jakarta-sans-latin-ext.woff2?url';
import plusJakartaSansLatin from '../assets/fonts/plus-jakarta-sans-latin.woff2?url';
import sourceSans3Ext from '../assets/fonts/source-sans-3-latin-ext.woff2?url';
import sourceSans3Latin from '../assets/fonts/source-sans-3-latin.woff2?url';
import jetbrainsMonoExt from '../assets/fonts/jetbrains-mono-latin-ext.woff2?url';
import jetbrainsMonoLatin from '../assets/fonts/jetbrains-mono-latin.woff2?url';

const LATIN = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';
const LATIN_EXT = 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF';

const FONTS = [
  { family: 'Plus Jakarta Sans', url: plusJakartaSansExt, range: LATIN_EXT },
  { family: 'Plus Jakarta Sans', url: plusJakartaSansLatin, range: LATIN },
  { family: 'Source Sans 3', url: sourceSans3Ext, range: LATIN_EXT },
  { family: 'Source Sans 3', url: sourceSans3Latin, range: LATIN },
  { family: 'JetBrains Mono', url: jetbrainsMonoExt, range: LATIN_EXT },
  { family: 'JetBrains Mono', url: jetbrainsMonoLatin, range: LATIN },
];

let cached: string | null = null;

function toDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export async function loadExportFonts(): Promise<string> {
  if (cached !== null) return cached;
  try {
    const rules: string[] = [];
    for (const font of FONTS) {
      const response = await fetch(font.url);
      if (!response.ok) throw new Error('Font not found');
      const data = await toDataUrl(await response.blob());
      rules.push(
        `@font-face { font-family: "${font.family}"; font-weight: 100 900; font-display: swap; src: url(${data}) format("woff2"); unicode-range: ${font.range}; }`
      );
    }
    cached = rules.join('\n');
    return cached;
  } catch {
    // The export still works with the system fallback fonts.
    return '';
  }
}
