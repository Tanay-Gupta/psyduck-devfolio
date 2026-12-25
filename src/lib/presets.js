/**
 * Colour presets. A manga magazine prints its cover in full colour and its
 * inside pages in black ink on tinted newsprint, so that's what these are:
 *
 *   cover   the first screen
 *   paper   most inside pages
 *   tint    the About page
 *   accent  links, focus rings and small highlights
 *   band    the duck's headband
 *
 * Add your own here and it shows up in the Studio.
 */
export const PRESETS = {
  yuzu: { label: 'Yuzu', cover: '#FFD21E', coverDeep: '#FFB400', paper: '#F3F2EC', tint: '#A9DDF7', accent: '#0076C9', band: '#1FA8F2' },
  ramune: { label: 'Ramune', cover: '#35B4F5', coverDeep: '#0C92DC', paper: '#EEF2F3', tint: '#FFE06B', accent: '#C2410C', band: '#FF5A36' },
  sakura: { label: 'Sakura', cover: '#FF9DBB', coverDeep: '#FF7AA2', paper: '#F5F0F0', tint: '#C9E4B4', accent: '#B4154B', band: '#E8315F' },
  matcha: { label: 'Matcha', cover: '#A8D25A', coverDeep: '#86B936', paper: '#F0F2E9', tint: '#FFD98A', accent: '#3C6E12', band: '#2E7D4F' },
  akabeni: { label: 'Akabeni', cover: '#F2432F', coverDeep: '#D42A18', paper: '#F2F1ED', tint: '#F9C9BC', accent: '#C4240F', band: '#FFD21E' },
  sumi: { label: 'Sumi', cover: '#FFFFFF', coverDeep: '#DADAD6', paper: '#F1F1EE', tint: '#D9D9D4', accent: '#111111', band: '#111111' },
};

export const DEFAULT_PRESET = 'yuzu';
export const getPreset = (name) => PRESETS[name] ?? PRESETS[DEFAULT_PRESET];

/**
 * The drawn duck, for places that don't need the live one. There's a set for
 * each preset above. A preset of your own can borrow one with `stills: 'yuzu'`.
 */
const DRAWN = ['yuzu', 'ramune', 'sakura', 'matcha', 'akabeni', 'sumi'];
export function duckStill(preset, pose = 'front') {
  const set = PRESETS[preset]?.stills ?? preset;
  return `/duck/${DRAWN.includes(set) ? set : DEFAULT_PRESET}-${pose}.webp`;
}

/** Black or white, whichever reads better on the given background. */
export function inkOn(hex) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.2 ? '#111111' : '#FFFFFF';
}

export function presetVars(name) {
  const p = getPreset(name);
  return {
    '--cover': p.cover,
    '--cover-deep': p.coverDeep,
    '--paper': p.paper,
    '--tint': p.tint,
    '--accent': p.accent,
  };
}
