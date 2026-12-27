// Gamepads: which kind it is, what its buttons are called, dead zones, bindings the player can change, vibration and switching between pad and keyboard at any moment.
// The first half is pure and covered by Tests/unit.mjs.
export const FAMILY = { xbox: 'Xbox', ps: 'PlayStation', generic: '' };
export const familyOf = id => /xbox|xinput|045e|microsoft/i.test(id || '') ? 'xbox' : /dualsense|dualshock|playstation|054c|sony|wireless controller/i.test(id || '') ? 'ps' : 'generic';
const NAMES = {
  xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Vista', 'Menú', 'L3', 'R3', '↑', '↓', '←', '→', 'Xbox'],
  ps: ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options', 'L3', 'R3', '↑', '↓', '←', '→', 'PS'],
  generic: ['1', '2', '3', '4', 'L1', 'R1', 'L2', 'R2', 'Select', 'Start', 'L3', 'R3', '↑', '↓', '←', '→', 'Home']
};
export const buttonName = (family, i) => NAMES[family]?.[i] ?? `B${i + 1}`;
/** Colour of the four face buttons, for the prompts on screen. */
export const faceColour = (family, i) => i > 3 ? '' : { xbox: ['#6fbf4b', '#d2483c', '#3f8fd0', '#e0b030'], ps: ['#7fa8e0', '#e0686a', '#d98bc0', '#5fc7a8'], generic: ['', '', '', ''] }[family][i];
/** [code of the action, button, Spanish, English, where: 1 on foot, 2 driving, 3 both] */
export const ACTIONS = [['Space', 0, 'Saltar · freno de mano', 'Jump · handbrake', 3], ['KeyC', 1, 'Agacharse', 'Crouch', 1], ['KeyL', 1, 'Luces', 'Lights', 2], ['KeyE', 2, 'Usar · hablar', 'Use · talk', 3], ['KeyF', 3, 'Subir y bajar del vehículo', 'Get in and out', 3], ['KeyJ', 4, 'Pedir tu vehículo a Lika', 'Ask Lika for your vehicle', 1], ['KeyH', 4, 'Claxon', 'Horn', 2], ['ShiftLeft', 5, 'Correr · caballito en moto', 'Run · wheelie on a motorcycle', 3], ['KeyQ', 10, 'Sacar o guardar el equipo', 'Draw or put away gear', 1], ['KeyV', 11, 'Cambiar de cámara', 'Change camera', 3], ['Tab', 12, 'Móvil', 'Phone', 3], ['KeyB', 13, 'Mochila', 'Backpack', 1], ['KeyR', 13, 'Radio', 'Radio', 2], ['quick1', 14, 'Acceso rápido 1', 'Quick slot 1', 1], ['radio-', 14, 'Emisora anterior', 'Previous station', 2], ['quick2', 15, 'Acceso rápido 2', 'Quick slot 2', 1], ['radio+', 15, 'Emisora siguiente', 'Next station', 2], ['KeyM', 8, 'Mapa', 'Map', 3], ['KeyP', 9, 'Pausa', 'Pause', 3]];
export const bindings = (own = {}) => Object.fromEntries(ACTIONS.map(a => [a[0], Number.isInteger(own[a[0]]) ? own[a[0]] : a[1]]));
/** Gives a button to an action. Whatever used it in the same place takes the button that is left free, so no action is lost. */
export function bind(own, code, i) { const all = bindings(own), A = ACTIONS.find(a => a[0] === code), was = all[code], o = { ...own }; if (!A) return o; const clash = ACTIONS.find(a => a[0] !== code && all[a[0]] === i && a[4] & A[4]); o[code] = i; if (clash) o[clash[0]] = was; return o; }
/** Stick with a round dead zone: nothing inside it, and the whole range outside. */
export function stick(x, y, dead = .14) { const m = Math.hypot(x, y); if (m <= dead) return [0, 0]; const k = Math.min(1, (m - dead) / (.98 - dead)) / m; return [x * k, y * k]; }
export const trigger = (v, dead = .06) => v <= dead ? 0 : Math.min(1, (v - dead) / (.98 - dead));

export class Pad {
  /** h: {opt(), changed(device, family), gone()} */
  constructor(h) { this.h = h; this.on = false; this.x = this.y = this.rx = this.ry = this.lt = this.rt = 0; this.b = []; this.down = []; this.family = 'generic'; this.device = 'keys'; this.idx = -1; this.last = 0; addEventListener('gamepadconnected', e => { this.idx = e.gamepad.index; this.h.changed('found', familyOf(e.gamepad.id), e.gamepad.id); }); addEventListener('gamepaddisconnected', e => { if (e.gamepad.index === this.idx) { this.idx = -1; const was = this.device === 'pad'; this.use('keys'); this.on = false; if (was) this.h.gone(); } }); for (const k of ['keydown', 'mousedown']) addEventListener(k, e => { if (e.isTrusted) this.use('keys'); }, true); }
  use(d) { if (d === this.device) return; this.device = d; this.h.changed(d, this.family); }
  get list() { return [...(navigator.getGamepads?.() || [])].filter(Boolean); }
  /** Reads the pad that is being used. Returns false when there is none. */
  poll() {
    const L = this.list, o = this.h.opt(); let g = L.find(q => q.index === this.idx) || L[0]; for (const q of L) if (q !== g && q.buttons.some(b => b.pressed)) g = q; if (!g) { this.on = false; return false; } this.idx = g.index; this.g = g; this.on = true; this.family = familyOf(g.id); this.standard = g.mapping === 'standard'; const dead = o.padDead ?? .14; [this.x, this.y] = stick(g.axes[0] || 0, g.axes[1] || 0, dead); [this.rx, this.ry] = stick(g.axes[2] || 0, g.axes[3] || 0, dead); this.lt = trigger(g.buttons[6]?.value || 0); this.rt = trigger(g.buttons[7]?.value || 0); this.down = g.buttons.map((b, i) => b.pressed && !this.b[i]); this.up = g.buttons.map((b, i) => !b.pressed && this.b[i]); this.b = g.buttons.map(b => b.pressed);
    if (this.x || this.y || this.rx || this.ry || this.lt > .1 || this.rt > .1 || this.b.some(Boolean)) this.use('pad'); if (this.device !== 'pad') { this.x = this.y = this.rx = this.ry = this.lt = this.rt = 0; } return true;
  }
  /** Short vibration. strong and weak: 0..1. */
  rumble(strong, weak, ms) { if (this.h.opt().padRumble === false || this.device !== 'pad' || !this.g) return; const a = this.g.vibrationActuator; try { a?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: Math.min(1, strong), weakMagnitude: Math.min(1, weak) })?.catch?.(() => 0); } catch { /* no motor */ } }
  /** Lettering of the button that an action has. */
  label(code) { return buttonName(this.family, bindings(this.h.opt().pad)[code]); }
}
