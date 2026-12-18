// Lucide v1.94.0, see LUCIDE-LICENSE.txt
const icons = {
  baby: '<path d="M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5" />\n  <path d="M15 12h.01" />\n  <path d="M19.38 6.813A9 9 0 0 1 20.8 10.2a2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1" />\n  <path d="M9 12h.01" />',
  computer:
    '<path d="M10 15H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h6" />\n  <path d="M10 19H5" />\n  <path d="M14 11h8" />\n  <path d="M14 7h8" />\n  <path d="M18 17h.01" />\n  <path d="M9 19v-4" />\n  <rect x="14" y="3" width="8" height="18" rx="1" />',
  phone:
    '<rect x="6" y="2" width="12" height="20" rx="2" ry="2" />\n  <path d="M12 18h.01" />',
  mirror:
    '<path d="M11 6 8 9" />\n  <path d="m16 7-8 8" />\n  <rect x="4" y="2" width="16" height="20" rx="2" />',
  luggage:
    '<path d="M6 20a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2" />\n  <path d="M8 18V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v14" />\n  <path d="M10 20h4" />\n  <circle cx="16" cy="20" r="2" />\n  <circle cx="8" cy="20" r="2" />',
  departure:
    '<path d="M2 22h20" />\n  <path d="M6.36 17.4 4 17l-2-4 1.1-.55a2 2 0 0 1 1.8 0l.17.1a2 2 0 0 0 1.8 0L8 12 5 6l.9-.45a2 2 0 0 1 2.09.2l4.02 3a2 2 0 0 0 2.1.2l4.19-2.06a2.4 2.4 0 0 1 1.73-.17L21 7a1.4 1.4 0 0 1 .87 1.99l-.38.76c-.23.46-.6.84-1.07 1.08L7.58 17.2a2 2 0 0 1-1.22.18Z" />',
  arrival:
    '<path d="M2 22h20" />\n  <path d="M3.77 10.77 2 9l2-4.5 1.1.55c.55.28.9.84.9 1.45s.35 1.17.9 1.45L8 8.5l3-6 1.05.53a2 2 0 0 1 1.09 1.52l.72 5.4a2 2 0 0 0 1.09 1.52l4.4 2.2c.42.22.78.55 1.01.96l.6 1.03c.49.88-.06 1.98-1.06 2.1l-1.18.15c-.47.06-.95-.02-1.37-.24L4.29 11.15a2 2 0 0 1-.52-.38" />',
  currency:
    '<rect width="20" height="12" x="2" y="6" rx="2" />\n  <circle cx="12" cy="12" r="2" />\n  <path d="M6 12h.01M18 12h.01" />',
  "boarding pass":
    '<path d="M10.5 17h1.227a2 2 0 0 0 1.345-.52L18 12" />\n  <path d="m12 13.5 3.794.506" />\n  <path d="m3.173 8.18 11-5a2 2 0 0 1 2.647.993L18.56 8" />\n  <path d="M6 10V8" />\n  <path d="M6 14v1" />\n  <path d="M6 19v2" />\n  <rect x="2" y="8" width="20" height="13" rx="2" />',
};
// Original diagrams. Coral rings indicate the part being studied.
function illustration(word) {
  const path = (d, fill = "none", stroke = "#244e49", width = 2) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const skin = "#f7c59d",
    bone = "#fffaf0",
    accent = "#bb4338",
    teal = "#62b6a6";
  const spot = (x, y, r = 9) =>
    `<circle cx="${x}" cy="${y}" r="${r}" stroke="${accent}" stroke-width="3" fill="#ff795433"/>`;
  const face =
    path(
      "M39 91V71H61V91 M26 40C10 31 17 57 27 56 M74 40C90 31 83 57 73 56 M25 30Q25 6 50 6T75 30L73 55Q68 78 50 79Q32 78 27 55Z",
      skin,
    ) +
    path("M24 36Q14 3 49 3Q84 1 76 35L65 19Q52 27 36 21Z", "#65443b") +
    path(
      "M33 41Q38 36 43 41Q38 46 33 41 M57 41Q62 36 67 41Q62 46 57 41",
      bone,
    ) +
    path("M38 40v2M62 40v2", "none", "#244e49", 4) +
    path("M50 44L47 53H53M41 62Q50 67 59 62");
  const body = path(
    "M43 19C32 -2 68 -2 57 19L56 24L70 28L80 56Q80 64 74 60L64 37L62 54L64 93H53L50 62L47 93H36L38 54L36 37L26 60Q20 64 20 56L30 28L44 24Z",
    skin,
  );
  const hand = path(
    "M37 96L36 81L15 49Q12 39 22 43L35 55L30 18Q32 10 39 16L45 42L44 9Q49 1 54 9L55 41L59 13Q65 7 69 15L66 45L73 28Q80 23 81 32L76 66L68 81V96",
    skin,
  );
  const foot = path(
    "M31 6L29 49Q17 78 32 79H83Q96 76 87 66L67 58L54 44V6",
    skin,
  );
  for (const [base, points] of [
    [
      face,
      {
        eye: [38, 41],
        ear: [21, 47, 11],
        nose: [50, 50],
        mouth: [50, 63, 12],
        chin: [50, 76],
        forehead: [50, 31, 8],
        neck: [50, 86],
      },
    ],
    [
      body,
      {
        head: [50, 12, 12],
        shoulder: [67, 30],
        elbow: [73, 43, 7],
        arm: [72, 44, 17],
        leg: [58, 74, 18],
        knee: [58, 73, 7],
      },
    ],
    [hand, { hand: [], thumb: [26, 54, 15], wrist: [52, 87, 14] }],
    [foot, { foot: [], heel: [32, 70, 11], ankle: [41, 49, 11] }],
  ]) {
    if (Object.hasOwn(points, word))
      return base + (points[word].length ? spot(...points[word]) : "");
  }
  const repeat = (n, draw) =>
    Array.from({ length: n }, (_, i) => draw(i)).join("");
  const joint = path(
    "M30 4V29C9 52 37 51 50 45C63 51 91 52 70 29V4M30 96V73C9 50 37 51 50 56C63 51 91 50 70 73V96",
    bone,
  );
  const art = {
    tooth: path(
      "M50 16C13 -3 8 28 22 48C27 56 23 89 35 89C44 89 40 55 50 55C60 55 56 89 65 89C77 89 73 56 78 48C92 28 87 -3 50 16Z",
      bone,
    ),
    veins:
      hand +
      path(
        "M47 95Q48 72 44 60L38 48L35 21M44 60L50 46V13M58 95L56 70L62 50L64 20M56 70L70 54L77 33M45 69L56 62M40 72L25 52M50 46L61 54",
        "none",
        "#2766ab",
        2.6,
      ),
    liver:
      path("M9 62Q5 13 54 23L94 32Q87 53 57 54L39 67Q7 90 9 62Z", "#b75847") +
      path("M54 23Q49 40 57 54"),
    kidney:
      path("M60 48Q80 48 74 92M59 42L90 34M59 47L90 52", "none", "#c88b66", 6) +
      path("M65 37C87 7 32 -5 20 34C2 93 76 99 64 62Q45 46 65 37Z", "#b75847"),
    spine:
      repeat(
        17,
        (i) =>
          `<g transform="translate(${50 + 8 * Math.sin(i * 0.57)} ${5 + i * 5})">${path("M-6 0H5L11 3L5 4H-6Z", bone, "#244e49", 1)}</g>`,
      ) + path("M44 90L55 90L52 99Z", bone),
    "rib cage":
      path("M50 9V90", "none", "#597e79", 5) +
      repeat(10, (i) => {
        let y = 8 + i * 6,
          w = 22 + 15 * Math.sin(i * 0.32);
        let d = `M50 ${y}q${w} 0 ${w} 16q0 9 -${w} 1q-${w} 8 -${w} -1q0 -16 ${w} -16`;
        return path(d, "none", "#244e49", 5) + path(d, "none", bone, 3);
      }) +
      path("M45 19H55L52 67H48Z", bone),
    skull:
      path("M26 62C-7 -10 107 -10 74 62L67 68L64 88Q50 95 36 88L33 68Z", bone) +
      path(
        "M25 46C25 31 47 37 44 50Q36 65 25 46M75 46C75 31 53 37 56 50Q64 65 75 46M50 53L45 64H55Z",
        "#244e49",
      ) +
      path("M35 75H65M41 71V80M47 71V80M53 71V80M59 71V80"),
    brainstem:
      path("M55 49L66 90", "none", bone, 10) +
      path("M56 48Q94 41 86 65Q78 80 60 70Z", skin) +
      path(
        "M12 47C-2 24 27 7 40 12Q60 4 74 20Q99 29 87 51L62 48Q33 71 12 47Z",
        skin,
      ) +
      path(
        "M23 22Q37 23 30 37L19 39M47 13Q38 23 48 32L43 44M61 26Q78 26 68 41",
      ) +
      path("M52 50Q40 61 55 66L59 77L69 75L61 47Z", accent),
    ligament: joint + path("M27 37L32 65M73 37L68 65", "none", accent, 7),
    cartilage:
      joint +
      path(
        "M26 43Q35 51 50 44Q65 51 74 43M26 58Q35 50 50 57Q65 50 74 58",
        "none",
        teal,
        5,
      ),
    tendon:
      path("M44 5V68Q23 91 50 91T56 68V5", bone) +
      path("M24 6Q1 42 26 57Q45 34 24 6Z", "#bd594a") +
      path("M26 56Q27 73 39 80", "none", "#d49018", 7),
    desk: path(
      "M10 34H90V42H10ZM14 42H20V84H14ZM59 42H86V84H59ZM59 61H86M70 51H75M70 72H75",
      skin,
    ),
    drawer:
      path("M20 12H80V78H20ZM20 34H80M41 23H59M20 56H80", bone) +
      path("M20 35L7 52V77H67L80 58V35ZM7 52H67L80 35M67 52V77M31 64H43", teal),
    socket: path(
      "M20 12H80V88H20ZM32 36V50M66 36V50M45 68Q50 54 55 68Z",
      bone,
      "#244e49",
      5,
    ),
    shelf:
      path("M20 24H32V60H20ZM32 20H45V60H32ZM48 25L59 21L71 56L60 60Z", bone) +
      path("M6 60H94V69H6ZM19 69V84L34 69M81 69V84L66 69", skin),
    curtain:
      path("M14 17H86V85H14ZM50 17V85M14 52H86M5 13H95", bone) +
      path(
        "M12 14H44Q42 47 24 56L35 88H8ZM88 14H56Q58 47 76 56L65 88H92Z",
        teal,
      ),
    pillow: path(
      "M10 25Q17 18 23 25Q50 18 77 25Q94 16 88 34Q82 50 88 66Q94 84 77 75Q50 82 23 75Q6 84 12 66Q18 50 10 25ZM15 28L24 36M85 71L77 64",
      bone,
    ),
    blanket:
      path("M18 19H82L96 80H4ZM20 23H49V37H18ZM51 23H80L82 37H51Z", bone) +
      path(
        "M14 41H86L96 80V91H4V80ZM4 80H96M11 55H89M8 68H92M34 42L30 80M66 42L70 80",
        teal,
      ),
    kettle:
      path("M29 49Q23 -14 76 50M43 31H57", "none", "#244e49", 6) +
      path("M31 37H69Q95 78 75 83H25L8 40H18L27 55ZM29 42H71", teal),
    broom:
      path("M44 62L77 6", "none", "#925331", 6) +
      path(
        "M13 75L36 51L55 62L42 94ZM23 81L35 65M32 87L42 70M30 58L51 70",
        skin,
      ),
    sink: path(
      "M7 45H93Q88 78 68 78H32Q12 78 7 45ZM27 45V23Q27 9 52 16V27H44V22H36V45Z",
      bone,
    ),
    office:
      path("M20 90V10H80V90ZM42 90V71H58V90M8 90H92", bone) +
      repeat(3, (i) =>
        path(`M30 ${20 + i * 17}h10v9H30ZM60 ${20 + i * 17}h10v9H60Z`, teal),
      ),
    email:
      path("M8 20H92V80H8ZM8 20L50 55L92 20", bone) +
      path("M12 75L39 46M88 75L61 46"),
    fever:
      path("M42 61V15A8 8 0 0 1 58 15V61A16 16 0 1 1 42 61Z", bone) +
      path("M50 72V23", "none", accent, 7) +
      spot(50, 74, 9) +
      '<text x="62" y="24" font-size="12" fill="#244e49">39°C</text>',
    rash:
      hand +
      repeat(18, (i) => spot(43 + ((i * 17) % 25), 47 + ((i * 13) % 27), 1)),
    bruise:
      foot +
      '<ellipse cx="43" cy="51" rx="10" ry="7" fill="#775276" opacity=".7"/>',
  };
  return art[word] || "";
}
function visual(word) {
  const icon = Object.hasOwn(icons, word);
  const drawing = icon ? icons[word] : illustration(word);
  return drawing
    ? `<div class="visual" aria-hidden="true"><svg viewBox="0 0 ${icon ? "24 24" : "100 100"}" stroke-linejoin="round" stroke-linecap="round" fill="none" stroke="currentColor" stroke-width="${icon ? 1.5 : 0}">${drawing}</svg></div>`
    : "";
}
