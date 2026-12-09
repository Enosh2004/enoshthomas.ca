/*
 * The three monitor screens, drawn on 2D canvases and used as textures.
 * Everything shown is decorative ("just some random commands"), never live
 * data from Enosh's lab.
 */

export interface ScreenColors {
  bg: string;
  text: string;
  dim: string;
  alert: string;
  font: string;
}

export interface Screen {
  canvas: HTMLCanvasElement;
  /** Draws the screen for time t (seconds). */
  draw(t: number): void;
}

export const SCREEN_W = 512;
export const SCREEN_H = 320;

const PAD = 22;
const LINE = 21;

function makeCanvas(): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = SCREEN_W;
  canvas.height = SCREEN_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  return [canvas, ctx];
}

function clear(ctx: CanvasRenderingContext2D, c: ScreenColors) {
  ctx.fillStyle = c.bg;
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  ctx.font = `15px ${c.font}`;
  ctx.textBaseline = 'alphabetic';
}

/* ---------- Left: a terminal typing security commands on a loop ---------- */

const SESSION: [string, string[]][] = [
  ['nmap -sV 10.0.0.0/24', ['PORT     STATE SERVICE  VERSION', '22/tcp   open  ssh      OpenSSH 9.6', '443/tcp  open  https    nginx 1.24']],
  ['tail -f /var/log/auth.log', ['sshd: Failed password for root', 'sshd: Failed password for admin', 'sshd: Accepted publickey for enosh']],
  ['sudo ufw status', ['Status: active', '22/tcp    ALLOW  192.168.1.0/24']],
  ['hydra -L users.txt -P top100.txt ssh://lab-vm', ['[22][ssh] 0 valid passwords found']],
  ['sha256sum vault.db', ['9f2c41e0b7d3...  vault.db']],
];

export function terminalScreen(c: ScreenColors): Screen {
  const [canvas, ctx] = makeCanvas();
  const TYPE_RATE = 14; // characters per second
  const OUT_DELAY = 0.45; // seconds per output line
  const PAUSE = 1.6;

  // Precompute each command's duration so the loop is a pure function of t.
  const steps = SESSION.map(([cmd, out]) => cmd.length / TYPE_RATE + out.length * OUT_DELAY + PAUSE);
  const total = steps.reduce((a, b) => a + b, 0);

  return {
    canvas,
    draw(t) {
      clear(ctx, c);
      let local = t % total;
      const lines: [string, boolean][] = []; // [text, isPrompt]
      for (let i = 0; i < SESSION.length; i++) {
        const [cmd, out] = SESSION[i];
        if (local >= steps[i]) {
          lines.push([`$ ${cmd}`, true], ...out.map((o): [string, boolean] => [o, false]));
          local -= steps[i];
          continue;
        }
        const typed = Math.min(cmd.length, Math.floor(local * TYPE_RATE));
        const cursor = Math.floor(t * 2) % 2 === 0 ? '_' : ' ';
        lines.push([`$ ${cmd.slice(0, typed)}${typed < cmd.length ? cursor : ''}`, true]);
        const shown = Math.floor((local - cmd.length / TYPE_RATE) / OUT_DELAY);
        if (shown > 0) lines.push(...out.slice(0, shown).map((o): [string, boolean] => [o, false]));
        if (typed === cmd.length && shown >= out.length) lines.push([`$ ${cursor}`, true]);
        break;
      }
      const rows = Math.floor((SCREEN_H - PAD * 2) / LINE) + 1;
      lines.slice(-rows).forEach(([text, prompt], i) => {
        ctx.fillStyle = prompt ? c.text : c.dim;
        ctx.fillText(text, PAD, PAD + 12 + i * LINE);
      });
    },
  };
}

/* ---------- Centre: a Wazuh-style alerts panel ---------- */

// Deterministic noise, so the still render and the live scene match.
function noise(i: number) {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

export function socScreen(c: ScreenColors): Screen {
  const [canvas, ctx] = makeCanvas();
  const POINTS = 24;
  const STEP = 0.9; // seconds per graph point
  return {
    canvas,
    draw(t) {
      clear(ctx, c);
      ctx.fillStyle = c.text;
      ctx.fillText('soc / alerts', PAD, PAD + 12);
      ctx.fillStyle = c.dim;
      ctx.textAlign = 'right';
      ctx.fillText('last 24h', SCREEN_W - PAD, PAD + 12);
      ctx.textAlign = 'left';

      // Scrolling graph
      const gx = PAD;
      const gy = 58;
      const gw = SCREEN_W - PAD * 2;
      const gh = 120;
      const shift = t / STEP;
      const base = Math.floor(shift);
      const frac = shift - base;
      ctx.strokeStyle = c.dim;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(gx, gy + gh);
      ctx.lineTo(gx + gw, gy + gh);
      ctx.stroke();
      ctx.strokeStyle = c.text;
      ctx.lineWidth = 2.5;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let i = 0; i <= POINTS; i++) {
        const v = 0.25 + noise(base + i) * 0.6 + (noise((base + i) * 7) > 0.92 ? 0.15 : 0);
        const x = gx + ((i - frac) / (POINTS - 1)) * gw;
        const y = gy + gh - v * gh;
        if (i === 0) ctx.moveTo(Math.max(gx, x), y);
        else ctx.lineTo(Math.min(gx + gw, x), y);
      }
      ctx.stroke();

      // Status rows
      const tick = Math.floor(t / 3);
      const rows: [string, number, boolean][] = [
        ['auth', 12 + (tick % 4), false],
        ['fim', 3 + (tick % 2), false],
        ['net', 27 + (tick % 5), true],
        ['agents', 2, false],
      ];
      rows.forEach(([name, count, alert], i) => {
        const x = PAD + (i % 2) * (gw / 2);
        const y = gy + gh + 46 + Math.floor(i / 2) * 34;
        const blink = alert && Math.floor(t * 1.5) % 2 === 0;
        ctx.fillStyle = alert ? (blink ? c.alert : c.dim) : c.text;
        ctx.beginPath();
        ctx.arc(x + 6, y - 5, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = c.dim;
        ctx.fillText(name, x + 22, y);
        ctx.fillStyle = c.text;
        ctx.textAlign = 'right';
        ctx.fillText(String(count), x + gw / 2 - 24, y);
        ctx.textAlign = 'left';
      });
    },
  };
}

/* ---------- Right: ros2 laser-scan numbers ticking ---------- */

export function rosScreen(c: ScreenColors): Screen {
  const [canvas, ctx] = makeCanvas();
  return {
    canvas,
    draw(t) {
      clear(ctx, c);
      const frame = Math.floor(t * 4);
      ctx.fillStyle = c.text;
      ctx.fillText('$ ros2 topic echo /scan', PAD, PAD + 12);
      ctx.fillStyle = c.dim;
      ctx.fillText(`header: { stamp: ${1734 + Math.floor(t)}.${String(frame % 100).padStart(2, '0')} }`, PAD, PAD + 12 + LINE);
      ctx.fillText('angle_min: -3.14   angle_max: 3.14', PAD, PAD + 12 + LINE * 2);
      ctx.fillText('ranges:', PAD, PAD + 12 + LINE * 3);
      for (let i = 0; i < 9; i++) {
        const n = noise(frame * 13 + i);
        const value = n > 0.93 ? 'inf' : (0.3 + n * 1.4).toFixed(3);
        const col = i < 5 ? 0 : 1;
        const row = i < 5 ? i : i - 5;
        ctx.fillStyle = row === 0 && col === 0 ? c.text : c.dim;
        ctx.fillText(`- ${value}`, PAD + 16 + col * 200, PAD + 12 + LINE * (4 + row));
      }
    },
  };
}
