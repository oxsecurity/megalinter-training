// The badge of a level, as an SVG: the badge fills up with color, one third more at each level.
// Font and pictures are embedded: an SVG shown by an <img> can not load anything.
import fs from "node:fs";

const COLORS = { 1: ["#2dd4bf", "#0b7a75"], 2: ["#a496ff", "#4031b8"], 3: ["#ffb454", "#c2410c"] };
// Height of the surface of the color
const FILL = { 1: 176, 2: 112, 3: 20 };
const NIGHT = "#1d1450";

function dataUri(file, type) {
  return `data:${type};base64,${fs.readFileSync(new URL(file, import.meta.url)).toString("base64")}`;
}

const MASCOTS = dataUri("./assets/mascots.webp", "image/webp");
const LOGO = dataUri("../../site-theme/assets/images/ox-security-logo-white.png", "image/png");
const FONTS = [700, 900]
  .map((weight) => {
    const url = dataUri(`../../site-theme/assets/fonts/Satoshi-${weight}.woff2`, "font/woff2");
    return `@font-face{font-family:Badge;font-weight:${weight};src:url(${url}) format("woff2")}`;
  })
  .join("");

function escape(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function text(x, y, size, fill, content, { weight = 900, extra = "" } = {}) {
  return `<text x="${x}" y="${y}" text-anchor="middle" font-family="Badge, Segoe UI, Helvetica, Arial, sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}"${extra}>${escape(content)}</text>`;
}

function wave(y, bend) {
  return `M0 ${y} q50 ${bend} 100 0 t100 0 t100 0 t100 0 V400 H0 Z`;
}

export function badgeSvg(level, badgeName, issuer) {
  const [light, dark] = COLORS[level] || COLORS[1];
  const surface = FILL[level] || FILL[1];
  const words = badgeName.replace(/^MegaLinter /, "");
  const label = escape(`${badgeName}, level ${level}, by ${issuer}`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400" role="img" aria-label="${label}">
  <title>${label}</title>
  <style>${FONTS}</style>
  <defs>
    <linearGradient id="g${level}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${light}"/>
      <stop offset="1" stop-color="${dark}"/>
    </linearGradient>
    <clipPath id="c${level}"><circle cx="200" cy="200" r="188"/></clipPath>
  </defs>
  <circle cx="200" cy="200" r="198" fill="${light}"/>
  <circle cx="200" cy="200" r="188" fill="${NIGHT}"/>
  <g clip-path="url(#c${level})">
    <path d="${wave(surface, -18)}" fill="url(#g${level})"/>
    <path d="${wave(surface + 12, 18)}" fill="${dark}" fill-opacity="0.55"/>
    <path d="M0 176 H40 M0 112 H54" stroke="#ffffff" stroke-opacity="0.7" stroke-width="3"/>
    <image href="${MASCOTS}" x="50" y="49.5" width="262" height="198.5"/>
    <rect y="244" width="400" height="156" fill="${NIGHT}"/>
  </g>
  ${text(268, 141.5, 132, "#ffffff", level)}
  ${text(200, 292, 54, "#ffffff", "MegaLinter", { extra: ' textLength="295.8" lengthAdjust="spacingAndGlyphs"' })}
  ${text(208.6, 313.3, 15.7, "#ffffff", "by", { weight: 700 })}
  <image href="${LOGO}" x="221.6" y="300.9" width="106.9" height="15.7"/>
  ${text(200, 342, 22, light, words, { weight: 700 })}
  ${text(200, 366, 12.5, "#cfcae6", "Badge, not a certification", { weight: 700 })}
</svg>
`;
}
