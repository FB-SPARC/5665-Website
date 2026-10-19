/** Sampled from the FIRST Awards Store's flat banner artwork, not a textile specification. */
export const BANNER_REFERENCE_BLUE = "#005CA5";

function xml(value: string) {
  return value.replace(/[<>&"']/g, (char) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[char]!);
}
function lines(value: string, width: number) {
  const output: string[] = [];
  for (const word of value.trim().split(/\s+/)) {
    const last = output.at(-1);
    if (last && last.length + word.length + 1 <= width) output[output.length - 1] += ` ${word}`;
    else output.push(word);
  }
  return output;
}
export function awardBannerSvg(title: string, event: string, year: string, logo: string) {
  const awardLines = lines(title.toUpperCase(), 18);
  const eventLines = lines(event.toUpperCase(), 18);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="600" viewBox="0 0 180 300">
  <rect width="180" height="300" fill="${BANNER_REFERENCE_BLUE}"/>
  <image href="${logo}" x="28" y="24" width="124" height="100"/>
  <g fill="#fff" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900">
  ${awardLines.map((line, i) => `<text x="90" y="${151 + i * 18}" font-size="${line.length > 17 ? 12 : 14}">${xml(line)}</text>`).join("")}
  <text x="90" y="218" font-size="21">${xml(year)}</text>
  ${eventLines.map((line, i) => `<text x="90" y="${243 + i * 16}" font-size="12">${xml(line)}</text>`).join("")}
  </g></svg>`;
}
