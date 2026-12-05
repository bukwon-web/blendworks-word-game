// The blend dictionary: every entry is a real portmanteau, checked by hand.
// a + b fuse into blend; keepA is the head kept from a, keepB the tail kept from b,
// so keepA + keepB === blend. hint is the definition the player sees.
export const TIERS = ['Warm-up', 'Workshop', 'Masterworks'];

/**
 * One blend: { a, b, blend, keepA, keepB, hint, tier }.
 * tier 0 = rounds 1-3, tier 1 = rounds 4-7, tier 2 = rounds 8-10.
 */
export const BLENDS = [
  // Tier 0 — words most players already know.
  { a: 'BREAKFAST', b: 'LUNCH', blend: 'BRUNCH', keepA: 'BR', keepB: 'UNCH', hint: 'a late-morning meal', tier: 0 },
  { a: 'SMOKE', b: 'FOG', blend: 'SMOG', keepA: 'SM', keepB: 'OG', hint: 'dirty air hanging over a city', tier: 0 },
  { a: 'MOTOR', b: 'HOTEL', blend: 'MOTEL', keepA: 'MO', keepB: 'TEL', hint: 'a roadside hotel for drivers', tier: 0 },
  { a: 'SPOON', b: 'FORK', blend: 'SPORK', keepA: 'SP', keepB: 'ORK', hint: 'a spoon with fork teeth', tier: 0 },
  { a: 'WEB', b: 'LOG', blend: 'BLOG', keepA: 'B', keepB: 'LOG', hint: 'an online journal', tier: 0 },
  { a: 'VIDEO', b: 'BLOG', blend: 'VLOG', keepA: 'V', keepB: 'LOG', hint: 'a video journal', tier: 0 },
  { a: 'FRIEND', b: 'ENEMY', blend: 'FRENEMY', keepA: 'FREN', keepB: 'EMY', hint: 'a friend who acts like a rival', tier: 0 },
  { a: 'CHILL', b: 'RELAX', blend: 'CHILLAX', keepA: 'CHILL', keepB: 'AX', hint: 'to relax completely', tier: 0 },
  { a: 'ROMANTIC', b: 'COMEDY', blend: 'ROMCOM', keepA: 'ROM', keepB: 'COM', hint: 'a funny love-story film', tier: 0 },
  { a: 'SITUATION', b: 'COMEDY', blend: 'SITCOM', keepA: 'SIT', keepB: 'COM', hint: 'a funny TV show about everyday life', tier: 0 },
  // Tier 1 — familiar once you see the trick.
  { a: 'GLAMOUR', b: 'CAMPING', blend: 'GLAMPING', keepA: 'GLAM', keepB: 'PING', hint: 'luxury camping', tier: 1 },
  { a: 'STAY', b: 'VACATION', blend: 'STAYCATION', keepA: 'STAY', keepB: 'CATION', hint: 'a holiday spent at home', tier: 1 },
  { a: 'WEB', b: 'SEMINAR', blend: 'WEBINAR', keepA: 'WEB', keepB: 'INAR', hint: 'an online seminar', tier: 1 },
  { a: 'EMOTION', b: 'ICON', blend: 'EMOTICON', keepA: 'EMOT', keepB: 'ICON', hint: 'a typed smiley, like :-)', tier: 1 },
  { a: 'CAMERA', b: 'RECORDER', blend: 'CAMCORDER', keepA: 'CAM', keepB: 'CORDER', hint: 'a camera that records video', tier: 1 },
  { a: 'GUESS', b: 'ESTIMATE', blend: 'GUESSTIMATE', keepA: 'GUESS', keepB: 'TIMATE', hint: 'a rough guess', tier: 1 },
  { a: 'FAN', b: 'MAGAZINE', blend: 'FANZINE', keepA: 'FAN', keepB: 'ZINE', hint: 'a magazine made by fans', tier: 1 },
  { a: 'MOTOR', b: 'PEDAL', blend: 'MOPED', keepA: 'MO', keepB: 'PED', hint: 'a small motorbike you can pedal', tier: 1 },
  { a: 'WORK', b: 'ALCOHOLIC', blend: 'WORKAHOLIC', keepA: 'WORK', keepB: 'AHOLIC', hint: 'someone addicted to working', tier: 1 },
  { a: 'INFORMATION', b: 'COMMERCIAL', blend: 'INFOMERCIAL', keepA: 'INFO', keepB: 'MERCIAL', hint: 'a long TV ad that teaches', tier: 1 },
  // Tier 2 — the long fuses.
  { a: 'MOCK', b: 'DOCUMENTARY', blend: 'MOCKUMENTARY', keepA: 'MOCK', keepB: 'UMENTARY', hint: 'a fake documentary played for laughs', tier: 2 },
  { a: 'EDUCATION', b: 'ENTERTAINMENT', blend: 'EDUTAINMENT', keepA: 'EDU', keepB: 'TAINMENT', hint: 'learning disguised as fun', tier: 2 },
  { a: 'BIOGRAPHY', b: 'PICTURE', blend: 'BIOPIC', keepA: 'BIO', keepB: 'PIC', hint: 'a film about a real person’s life', tier: 2 },
  { a: 'MALICIOUS', b: 'SOFTWARE', blend: 'MALWARE', keepA: 'MAL', keepB: 'WARE', hint: 'software that harms your computer', tier: 2 },
  { a: 'PICTURE', b: 'ELEMENT', blend: 'PIXEL', keepA: 'PIX', keepB: 'EL', hint: 'the tiny dot that builds a screen image', tier: 2 },
  { a: 'MODULATOR', b: 'DEMODULATOR', blend: 'MODEM', keepA: 'MO', keepB: 'DEM', hint: 'the box that links you to the internet', tier: 2 },
  { a: 'SIMULTANEOUS', b: 'BROADCAST', blend: 'SIMULCAST', keepA: 'SIMUL', keepB: 'CAST', hint: 'the same show on TV and radio at once', tier: 2 },
  { a: 'TELEVISION', b: 'MARATHON', blend: 'TELETHON', keepA: 'TELE', keepB: 'THON', hint: 'a long TV fundraiser', tier: 2 },
  { a: 'HELICOPTER', b: 'AIRPORT', blend: 'HELIPORT', keepA: 'HELI', keepB: 'PORT', hint: 'where helicopters land', tier: 2 },
  { a: 'DOCUMENTARY', b: 'DRAMA', blend: 'DOCUDRAMA', keepA: 'DOCU', keepB: 'DRAMA', hint: 'a drama based on true events', tier: 2 },
];

/** The blends for one game: 3 warm-ups, 4 workshop, 3 masterworks, shuffled within tier. */
export function pickRounds(random) {
  const byTier = [0, 1, 2].map((tier) => BLENDS.filter((b) => b.tier === tier));
  const counts = [3, 4, 3];
  const rounds = [];
  for (let tier = 0; tier < 3; tier += 1) {
    const pool = [...byTier[tier]];
    for (let i = pool.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    rounds.push(...pool.slice(0, counts[tier]));
  }
  return rounds;
}
