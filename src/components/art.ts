// Every illustration is drawn here from a few shared parts, so characters match across screens.
// Feet or wheels sit at 0,0 and parts are drawn upwards, which lets scenes place them on a ground line.

const SKIN = ["#8d5636", "#b97a50", "#a5683f", "#c98f63"];

const at = (x: number, y: number, scale: number | string, body: string, cls = "") =>
  `<g transform="translate(${x} ${y}) scale(${scale})"><g class="${cls}">${body}</g></g>`;

const face = (y: number, r: number, look = 3) => `
  <circle cx="${look - 4.5}" cy="${y}" r="1.7" fill="#2a1a14"/>
  <circle cx="${look + 5}" cy="${y}" r="1.7" fill="#2a1a14"/>
  <path d="M${look - 3} ${y + r * 0.42}q3.4 3.6 7 0" fill="none" stroke="#2a1a14" stroke-width="1.6" stroke-linecap="round"/>`;

type Kid = { x?: number; y?: number; s?: number; skin?: 0 | 1 | 2 | 3; hair?: "short" | "braids" | "turban"; bag?: string; pose?: "stand" | "walk" | "hand"; flip?: boolean; delay?: number };
function kid({ x = 0, y = 0, s = 1, skin = 0, hair = "short", bag = "#d9583b", pose = "stand", flip = false, delay = 0 }: Kid) {
  const tone = SKIN[skin];
  const leg = (dx: number, cls: string) => `<g class="${cls}">
    <path d="M${dx} -36V-6" stroke="${tone}" stroke-width="8"/>
    <path d="M${dx} -14V-5" stroke="#fff" stroke-width="8"/>
    <path d="M${dx - 4} -6h9q5 0 5 6h-14z" fill="#26262c"/></g>`;
  const arm = (dx: number, cls: string) => `<g class="${cls}">
    <path d="M${dx} -70V-46" stroke="${tone}" stroke-width="7" stroke-linecap="round"/>
    <path d="M${dx} -71V-62" stroke="#fff" stroke-width="9" stroke-linecap="round"/></g>`;
  const skirt = hair === "braids";
  const hairBack = hair === "braids"
    ? `<path d="M-13 -96q-9 14-6 30M12 -96q9 14 6 30" fill="none" stroke="#231815" stroke-width="6" stroke-linecap="round"/>
       <circle cx="-19" cy="-66" r="4" fill="#d9583b"/><circle cx="18" cy="-66" r="4" fill="#d9583b"/>` : "";
  const hairTop = {
    short: `<path d="M-15 -95c-3-15 6-22 16-22 11 0 18 8 14 21-3-6-7-9-13-9-6 1-13 2-17 10z" fill="#231815"/>`,
    braids: `<path d="M-15 -93c-3-16 5-24 15-24s19 7 16 24c-3-9-9-12-15-14-4 5-10 8-16 14z" fill="#231815"/>`,
    turban: `<path d="M-16 -97c-2-14 5-24 17-24s18 9 15 23c-9-8-22-8-32 1z" fill="#22304f"/><circle cx="4" cy="-121" r="4.5" fill="#22304f"/>`,
  }[hair];
  const walking = pose === "walk";
  return at(x, y, flip ? `${-s} ${s}` : s, `
    ${hairBack}
    ${bag ? `<rect x="-24" y="-75" width="18" height="29" rx="7" fill="${bag}"/><path d="M-24 -58h12" stroke="#00000030" stroke-width="2"/>` : ""}
    ${arm(-10, walking ? "swing-b" : "")}
    ${leg(-6, walking ? "step-a" : "")}${leg(5, walking ? "step-b" : "")}
    <path d="M-13 -72q0-6 6-6h12q8 0 8 7v28h-26z" fill="#fff"/>
    <path d="M-1 -78h5l-1 5 2 14-3.500 4-3.500-4 2-14z" fill="#22304f"/>
    ${skirt ? `<path d="M-13 -48h26l6 21h-38z" fill="#3a4a6e"/><path d="M-5 -46l-3 18M4 -46l2 18" stroke="#22304f" stroke-width="1.500"/>`
            : `<path d="M-13 -48h26v20h-11l-2-8-2 8h-11z" fill="#3a4a6e"/>`}
    <rect x="-3" y="-83" width="8" height="9" fill="${tone}"/>
    <circle cx="0" cy="-96" r="15" fill="${tone}"/>
    ${hairTop}${face(-94, 14)}
    ${pose === "hand"
      ? `<g class="raise"><path d="M12 -70L17 -112" stroke="${tone}" stroke-width="7" stroke-linecap="round"/><path d="M11 -69l2 -14" stroke="#fff" stroke-width="9" stroke-linecap="round"/><circle cx="17.500" cy="-115" r="5" fill="${tone}"/></g>`
      : arm(12, walking ? "swing-a" : "")}`, walking ? `walker" style="--d:${delay}s` : `stander" style="--d:${delay}s`);
}

// Teachers: Meera wears a sari, Imran a kurta. pose: wave, write, stand.
type Teacher = { x?: number; y?: number; s?: number; who?: "meera" | "imran"; pose?: "wave" | "write" | "stand"; flip?: boolean };
function teacher({ x = 0, y = 0, s = 1, who = "meera", pose = "wave", flip = false }: Teacher) {
  const tone = who === "meera" ? SKIN[1] : SKIN[2];
  const sleeve = who === "meera" ? "#c24a30" : "#2f7f6b";
  const upper = { wave: "wave-arm", write: "write-arm", stand: "" }[pose];
  const active = pose === "stand"
    ? `<path d="M16 -112q8 18 2 38" fill="none" stroke="${tone}" stroke-width="8" stroke-linecap="round"/><path d="M16 -113l4 15" stroke="${sleeve}" stroke-width="11" stroke-linecap="round"/>`
    : `<g class="${upper}"><path d="M16 -112L33 -128L38 -156" fill="none" stroke="${tone}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 -112l12 -11" stroke="${sleeve}" stroke-width="11" stroke-linecap="round"/><circle cx="39" cy="-160" r="6" fill="${tone}"/>${pose === "write" ? `<path d="M40 -163l5 -9" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` : ""}</g>`;
  const body = who === "meera" ? `
    <path d="M-10 -4h12v4h-14zM4 -4h12q3 4 0 4h-12z" fill="#5a2d20"/>
    <path d="M-17 -80h33q7 40 8 77h-46q0-40 5-77z" fill="#f2b51d"/>
    <path d="M-21 -13h45l.5 10h-46.500z" fill="#c24a30"/>
    <path d="M3 -80q-4 40-3 67M10 -80q0 36 4 67" fill="none" stroke="#d99a0c" stroke-width="2"/>
    <path d="M-17 -112q2-8 11-8h13q10 0 11 9l-2 32h-32z" fill="#c24a30"/>
    <path d="M-17 -80l4-10 24-30q7 1 7 9l-7 31z" fill="#f2b51d"/>
    <path d="M7 -120q8 0 10 6l-27 34h-7l3-10z" fill="#f7c84a"/>
    <path d="M-15 -118q-14 32-13 66l11 3q3-34 10-68z" fill="#f2b51d"/><path d="M-28 -57l11 3-.3 6-11-3z" fill="#c24a30"/>` : `
    <path d="M-11 -44h10V-4h-10zM3 -44h10V-4H3z" fill="#efe6d6"/>
    <path d="M-12 -6h11v6h-12zM2 -6h12q4 6 1 6H2z" fill="#5a2d20"/>
    <path d="M-17 -111q1-9 11-9h13q10 0 11 9l3 73h-41z" fill="#2f7f6b"/>
    <path d="M1 -120v30" stroke="#1f5b4d" stroke-width="2"/><circle cx="1" cy="-108" r="1.300" fill="#fff"/><circle cx="1" cy="-100" r="1.300" fill="#fff"/>
    <path d="M-19 -38h3l1-20" fill="none" stroke="#1f5b4d" stroke-width="2"/>`;
  const head = who === "meera" ? `
    <circle cx="-15" cy="-142" r="9" fill="#231815"/>
    <rect x="-4" y="-127" width="9" height="11" fill="${tone}"/><circle cy="-140" r="16" fill="${tone}"/>
    <path d="M-16 -137c-4-17 6-25 16-25s19 8 17 24c-4-9-10-13-17-15-4 6-9 10-16 16z" fill="#231815"/>
    <circle cx="4" cy="-147" r="1.800" fill="#c2261c"/>${face(-138, 15)}` : `
    <rect x="-4" y="-127" width="9" height="11" fill="${tone}"/><circle cy="-140" r="16" fill="${tone}"/>
    <path d="M-16 -138c-4-18 5-26 17-26 11 0 18 8 15 21-4-5-9-8-16-8-7 1-13 5-16 13z" fill="#231815"/>
    ${face(-138, 15)}<g fill="none" stroke="#26262c" stroke-width="1.500"><circle cx="-1.500" cy="-138" r="4.600"/><circle cx="8.500" cy="-138" r="4.600"/></g>`;
  return at(x, y, flip ? `${-s} ${s}` : s, `
    <path d="M-15 -110q-9 18-3 36" fill="none" stroke="${tone}" stroke-width="8" stroke-linecap="round"/>
    <path d="M-15 -111l-4 14" stroke="${sleeve}" stroke-width="11" stroke-linecap="round"/>
    ${pose === "stand" ? "" : `<rect x="-26" y="-88" width="17" height="22" rx="2" fill="#2f7f6b" transform="rotate(-8 -18 -77)"/>`}
    ${body}${head}${active}`, "stander");
}

function bus({ x = 0, y = 0, s = 1 } = {}) {
  const wheel = (cx: number) => `<g transform="translate(${cx} -15)"><circle r="16" fill="#26262c"/><g class="wheel"><circle r="8" fill="#c9ccd2"/><path d="M-6 0H6M0 -6V6" stroke="#7d828c" stroke-width="2.500"/></g></g>`;
  const rider = (cx: number, i: number, hair: string) => `<g class="rider" style="--d:${i * 0.17}s"><circle cx="${cx}" cy="-69" r="9.500" fill="${SKIN[i % 4]}"/>
    <path d="M${cx - 10} -70c-1-10 4-14 10-14s11 4 10 13c-6-5-13-5-20 1z" fill="${hair}"/><circle cx="${cx}" cy="-69" r="1.300" fill="#2a1a14"/><circle cx="${cx + 6}" cy="-69" r="1.300" fill="#2a1a14"/></g>`;
  const win = (wx: number) => `<rect x="${wx}" y="-86" width="33" height="27" rx="4" fill="var(--glass)"/>`;
  const clip = `bus-${Math.round(x)}-${Math.round(s * 100)}`;
  return at(x, y, s, `
    <g class="bounce">
      <path d="M0 -92q0-12 12-12h196q18 0 22 14l7 32q3 6 3 14v24q0 6-6 6H6q-6 0-6-6z" fill="#ffc61a"/>
      <path d="M8 -104h202q9 1 14 6H3q2-5 5-6z" fill="#e5a800"/>
      <clipPath id="${clip}"><rect x="12" y="-86" width="146" height="27" rx="4"/></clipPath>
      ${[12, 50, 88, 126].map(win).join("")}
      <g clip-path="url(#${clip})">${rider(29, 0, "#231815")}${rider(66, 1, "#22304f")}${rider(143, 2, "#231815")}</g>
      <path d="M12 -73h33M50 -73h33M88 -73h33M126 -73h33" stroke="#fff" stroke-opacity=".5" stroke-width="1.500"/>
      <rect x="166" y="-88" width="27" height="68" rx="4" fill="#e5a800"/><rect x="170" y="-84" width="19" height="40" rx="3" fill="var(--glass)"/>
      <path d="M200 -86h9q7 0 9 7l6 20h-24z" fill="var(--glass)"/>
      <path d="M0 -50h166v7H0zM193 -50h45v7h-45z" fill="#26262c"/>
      <text x="117" y="-28" text-anchor="middle" font-size="13" font-weight="700" fill="#26262c">SCHOOL BUS</text>
      <rect x="231" y="-36" width="9" height="11" rx="3" fill="#fff6d6"/><path class="beam" d="M240 -34l70 -10v44l-70 -24z" fill="#ffe9a3"/>
      <rect x="0" y="-36" width="5" height="10" rx="2" fill="#d9583b"/><rect x="-4" y="-20" width="248" height="6" rx="3" fill="#26262c"/>
      <path d="M223 -78h8v14" fill="none" stroke="#26262c" stroke-width="3"/><rect x="227" y="-68" width="8" height="13" rx="3" fill="#26262c"/>
    </g>${wheel(46)}${wheel(196)}`, "");
}

function tree(x: number, y: number, s = 1) {
  return at(x, y, s, `<path d="M-5 0q2-30 0-50h10q-2 20 1 50z" fill="#7a5038"/>
    <g class="sway"><circle cx="-20" cy="-66" r="22" fill="var(--leaf-2)"/><circle cx="20" cy="-64" r="24" fill="var(--leaf-2)"/><circle cy="-86" r="28" fill="var(--leaf)"/></g>`);
}

// Two storeys, a clock tower and a flag. 360 wide, centred on x.
function school(x: number, y: number, s = 1, [hour, minute] = [10, 0]) {
  const win = (wx: number, wy: number) => `<g transform="translate(${wx} ${wy})"><rect width="24" height="30" rx="2" fill="#fff"/><rect x="3" y="3" width="18" height="24" fill="var(--window)"/><path d="M12 3v24M3 14h18" stroke="#fff" stroke-width="2"/></g>`;
  const wing = (ox: number) => [0, 34, 68].map((d) => win(ox + d, -112) + win(ox + d, -58)).join("");
  return at(x, y, s, `
    <rect x="-180" y="-128" width="360" height="128" fill="var(--wall)"/>
    <path d="M-188 -140h376v14h-376z" fill="var(--brick)"/>
    <path d="M-180 -74h360v5h-360zM-180 -12h360v12h-360z" fill="var(--brick)" opacity=".55"/>
    ${wing(-168)}${wing(76)}
    <rect x="-58" y="-172" width="116" height="172" fill="var(--brick)"/>
    <path d="M-70 -170L0 -214L70 -170z" fill="var(--roof)"/>
    <circle cy="-150" r="17" fill="#fff"/><circle cy="-150" r="14" fill="none" stroke="#22304f" stroke-width="2"/>
    <g transform="translate(0 -150)" stroke="#22304f" stroke-width="2.500" stroke-linecap="round"><path d="M0 0v-10" transform="rotate(${minute * 6})"/><path d="M0 0v-7" transform="rotate(${hour * 30 + minute / 2})"/></g>
    <rect x="-48" y="-124" width="96" height="20" rx="3" fill="#fff"/><text y="-109.500" text-anchor="middle" font-size="13" font-weight="700" fill="#22304f">OUR SCHOOL</text>
    ${win(-44, -94)}${win(-12, -94)}${win(20, -94)}
    <path d="M-22 0v-36q0-18 22-18t22 18V0z" fill="#fff"/><path d="M-17 0v-35q0-14 16-14V0zM1 0v-49q16 0 16 14V0z" fill="#3a4a6e"/>
    <path d="M-34 0h68v5h-68zM-42 5h84v5h-84z" fill="#d8d3c8"/>
    <path d="M0 -214v-52" stroke="#8b8f98" stroke-width="3"/>
    <path class="flag" d="M1.500 -265q14 -6 26 0t26 0v28q-13 6 -26 0t-26 0z" fill="#ffc61a"/>`);
}

const cloud = (x: number, y: number, s: number, d: number) => `<g class="drift" style="--d:${d}s">${at(x, y, s, `<path d="M-40 0a16 16 0 0 1 4-31 24 24 0 0 1 44-8 19 19 0 0 1 30 14 13 13 0 0 1 2 25z" fill="var(--cloud)"/>`)}</g>`;
const birds = (x: number, y: number) => `<g class="birds" fill="none" stroke="var(--scene-ink)" stroke-width="2.500" stroke-linecap="round"><path d="M${x} ${y}q6-7 10 0q5-7 10 0"/><path d="M${x + 30} ${y + 14}q5-6 8 0q4-6 8 0"/><path d="M${x + 36} ${y - 14}q5-6 8 0q4-6 8 0"/></g>`;

const svg = (w: number, h: number, body: string, { label = "", fit = "xMidYMax meet", cls = "" } = {}) =>
  `<svg class="art ${cls}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="${fit}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${body}</svg>`;

export const ART = {
  // Landing: the bus pulls in, children walk to the gate, the teacher waves.
  arrival: () => svg(1440, 470, `
    <circle class="sun" cx="1180" cy="90" r="46" fill="var(--sun)"/>
    ${cloud(210, 90, 1.3, 0)}${cloud(560, 50, 0.9, -14)}${cloud(1000, 110, 1.1, -8)}${birds(400, 130)}
    <path d="M0 300q180-90 400-40t420-10 620 0v220H0z" fill="var(--hill)"/>
    <path d="M0 352h1440v118H0z" fill="var(--grass)"/>
    ${tree(480, 366, 1.25)}${tree(1140, 366, 1.35)}${tree(1310, 370, 1)}${tree(70, 368, 1.1)}
    ${school(810, 362, 1.32, [8, 50])}
    <path d="M752 372h116l64 34h-240z" fill="#e4dccb"/>
    <path d="M0 384h690v8H0zM934 384h506v8H934z" fill="var(--scene-wall)"/>
    <path d="M0 404h1440v66H0z" fill="var(--road)"/><path d="M0 404h1440v6H0z" fill="var(--kerb)"/>
    <path d="M10 443h1430" stroke="#fff" stroke-opacity=".75" stroke-width="4" stroke-dasharray="44 34"/>
    ${teacher({ x: 928, y: 401, s: 0.72, pose: "wave", flip: true })}
    <g class="walk-in">${kid({ x: 560, y: 402, s: 0.72, hair: "braids", skin: 1, pose: "walk" })}${kid({ x: 614, y: 402, s: 0.66, hair: "short", skin: 0, bag: "#2f7f6b", pose: "walk", delay: -0.3 })}${kid({ x: 664, y: 402, s: 0.72, hair: "turban", skin: 3, bag: "#ffc61a", pose: "walk", delay: -0.5 })}</g>
    <g class="arrive">${bus({ x: 170, y: 456, s: 1.22 })}</g>`,
    { label: "A school bus arrives as children walk to the school gate and a teacher waves", fit: "xMidYMax slice" }),

  // Home: scenery behind the day's route. The bus itself is placed by the page.
  yard: () => svg(1100, 260, `
    <circle class="sun" cx="655" cy="58" r="26" fill="var(--sun)"/>
    ${cloud(625, 96, 0.7, 0)}${cloud(1010, 60, 0.8, -12)}${birds(930, 96)}
    <path d="M0 232q200-70 460-30t640-24v90H0z" fill="var(--hill)"/><path d="M0 240h1100v20H0z" fill="var(--grass)"/>
    ${tree(580, 250, 0.9)}${tree(1040, 250, 1)}${tree(90, 250, 0.62)}${tree(150, 252, 0.45)}
    ${school(810, 252, 0.88)}`, { fit: "xMaxYMax slice" }),
  bus: () => svg(250, 112, bus({ x: 4, y: 111 }), { cls: "vehicle" }),

  // Shown while something is being made.
  lesson: () => svg(560, 270, `
    <rect x="20" y="4" width="336" height="146" rx="8" fill="#8a5a3c"/><rect x="30" y="14" width="316" height="126" rx="3" fill="#2d3b36"/>
    <g transform="translate(16 -22)" fill="none" stroke="#f4f4ee" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
      <path class="chalk c1" pathLength="1" d="M74 52v26M62 92h26M66 118q8-14 16 0t-16 18h20"/>
      <path class="chalk c2" pathLength="1" d="M108 92h20M118 82v20"/>
      <path class="chalk c3" pathLength="1" d="M160 52v26M146 92h28M148 112h20q-12 10-8 12 12 2 6 12-8 8-18 2"/>
      <path class="chalk c4" pathLength="1" d="M192 86h20M192 98h20"/></g>
    <path d="M0 262h560v4H0z" fill="var(--line)"/>
    ${teacher({ x: 392, y: 262, s: 1.24, pose: "write", flip: true })}
    <g>${kid({ x: 76, y: 262, s: 0.98, hair: "braids", skin: 1, bag: "", pose: "hand" })}${kid({ x: 176, y: 262, s: 0.98, hair: "short", skin: 0, bag: "", delay: -0.8 })}${kid({ x: 506, y: 262, s: 0.98, hair: "turban", skin: 3, bag: "", pose: "hand", flip: true, delay: -1.2 })}</g>`,
    { label: "A teacher writes on the board while children raise their hands" }),

  welcome: () => svg(330, 200, `
    <ellipse cx="165" cy="188" rx="150" ry="9" fill="var(--sunken)"/>
    ${kid({ x: 82, y: 188, s: 1.02, hair: "braids", skin: 1, pose: "hand" })}${teacher({ x: 166, y: 188, s: 1.08, who: "imran", pose: "wave" })}${kid({ x: 256, y: 188, s: 1.02, hair: "short", skin: 0, bag: "#ffc61a", flip: true, delay: -0.7 })}`,
    { label: "A teacher and two students wave hello" }),

  question: () => svg(120, 132, kid({ x: 54, y: 130, s: 1.05, hair: "turban", skin: 3, bag: "#d9583b", pose: "hand" })),

  bell: () => svg(120, 120, `<path d="M18 14h84" stroke="#8a5a3c" stroke-width="9" stroke-linecap="round"/><g class="bell"><path d="M60 16v14" stroke="#8b8f98" stroke-width="4"/>
    <g class="clapper"><circle cx="60" cy="98" r="8" fill="#a9720a"/></g><path d="M60 28c20 0 24 16 25 34 1 14 5 18 11 26H24c6-8 10-12 11-26 1-18 5-34 25-34z" fill="#e5a800"/><path d="M22 88h76v7H22z" rx="3" fill="#c48a00"/></g>`),

};
