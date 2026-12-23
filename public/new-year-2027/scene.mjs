import { phase, glow, flare, tau, sin, cos, seed, shells, line, stars, layer } from './motion.mjs';

export const site = {
  id: 'portfolio',
  name: 'Vamsi Marripudi',
  mark: '/vm-mark.svg',
  origin: 'https://vamsimarripudi.tech/',
  message: 'Another year to build,\ndiscover and become.',
  cta: 'My 2026 in review',
  reveal: 5.2,
  length: 9,
  theme: '#ffc585',
  topics: [
    [
      'Building KRAVIA',
      'In July 2026, we incorporated KRAVIA PRIVATE LIMITED. I took on the work of building products as CTO.',
      'About me',
      '/about',
    ],
    [
      'Learning from schools',
      'With VidyaLuma, we brought attendance, academic records and family communication together. December took us into schools to listen to principals.',
      'My work',
      '/work',
    ],
    [
      'PakkaFollow',
      'I also worked on PakkaFollow, a product for keeping track of follow-ups.',
      'View the project',
      '/work/pakkafollow',
    ],
    [
      'Notes along the way',
      'Vamsi’s Corner is where I share the human side of building software, including the things I’m still figuring out.',
      'Read my stories',
      '/corner',
    ],
    [
      'Looking towards 2027',
      'More time with the people who use what I build. More useful products. More writing about what I learn.',
      'What I’m working on',
      '/now',
    ],
  ],
};

const tracks = [
  'M18,66 C26,17 134,-7 115,41 C102,78 19,117 3,151 C31,130 67,149 103,142 Q123,140 139,122',
  'M218,21 C168,14 98,159 149,148 C195,139 261,3 215,18 C193,25 182,58 204,57',
  'M255,63 C272,18 371,-12 351,41 C339,78 244,127 233,152 C266,127 301,153 341,143 Q369,135 383,124',
  'M379,53 C388,21 441,31 486,14 C460,41 386,114 399,145 Q407,154 426,129',
  'M402,82 L459,72',
  'M56,182 Q274,142 592,152',
];
// Precompute a continuous arc-length lookup so the tip of the meteor
// stays attached to the pen even when the frame rate varies.
function penPaths() {
  return tracks.map((d) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    el.setAttribute('d', d);
    const length = el.getTotalLength();
    return {
      path: new Path2D(d),
      length,
      points: Array.from({ length: 145 }, (_, i) => el.getPointAtLength((length * i) / 144)),
    };
  });
}
export function scene(lite) {
  const rand = seed(31),
    twinkle = stars(lite ? 42 : 145),
    letters = penPaths();
  const warp = Array.from({ length: lite ? 160 : 680 }, () => [rand() * tau, rand(), rand(), rand()]);
  return {
    background(t) {
      return phase(t, 1.62, 3.48);
    },
    frame(c, { t, w, h, portrait: p, still, px, py }) {
      const size = Math.min(w, h * 1.65),
        cx = w * (p ? 0.5 : 0.39),
        cy = h * (p ? 0.41 : 0.42);
      if (t < 2.22) {
        const font = Math.min(Math.max(13, 0.02 * w), h * 0.052, 24);
        layer(c, 1 - phase(t, 1.52, 2.13), () => {
          c.font = font + "px ui-monospace, 'DejaVu Sans Mono', monospace";
          c.textAlign = 'left';
          const rows = [
            'closing chapter 2026…',
            'preserving memories…',
            'loading possibilities…',
            'initializing 2027…',
          ];
          for (let i = 0; i < rows.length; i++) {
            const n = Math.floor((t - i * 0.36) * 83);
            if (n < 0) continue;
            const x = w * 0.5 - font * 8.35,
              y = h * 0.5 + font * 1.75 * (i - 1.5);
            c.fillStyle = '#f4ae6c';
            c.fillText('>', x, y);
            c.fillStyle = i === 3 ? '#ffd09e' : '#f8f4ed';
            c.fillText(rows[i].slice(0, n) + (n < 29 ? '▌' : ''), x + font * 1.4, y);
          }
        });
      }
      if (t > 1.18 && t < 3.75) {
        const power = phase(t, 1.2, 2.73);
        layer(c, phase(t, 1.2, 1.85) * (1 - phase(t, 2.52, 3.75)), () => {
          c.globalCompositeOperation = 'lighter';
          glow(c, cx, cy, size * 0.41, size * 0.31, '#6e98ba4a');
          for (const [theta, depth, hue, off] of warp) {
            // Perspective projection of a star tunnel with a smoothly accelerating camera.
            const z = 0.025 + ((depth + 3 - t * 0.11 - power * 0.95) % 1);
            const radius = size * (0.018 + 0.17 * off);
            const a = theta + 0.32 * power;
            const x = radius * cos(a),
              y = radius * sin(a),
              z0 = z + 0.006 + power * 0.092;
            line(
              c,
              cx + x / z0,
              cy + y / z0,
              cx + x / z,
              cy + y / z,
              hue < 0.16 ? '#ffb975b8' : '#b9ddffb0',
              0.26 + 0.35 / z,
            );
          }
        });
      }
      if (t < 2.4) return;
      twinkle(c, t, w, h * 0.53, 0.64);
      if (!still) {
        const s = ((t + 1.93) % 6.9) / 1.32;
        if (s < 1) {
          const x = w * (0.88 - s * 0.35),
            y = h * (0.01 + s * 0.21);
          layer(c, sin(s * Math.PI), () => {
            line(c, x, y, x + w * 0.072, y - h * 0.044, '#fff2cd89', 1.2);
            flare(c, x, y, size * 0.012, '#ffdcac');
          });
        }
        shells(
          c,
          t,
          [
            [5.05, 0.085, 0.7, 0.043, 8.7],
            [5.65, p ? 0.35 : 0.54, p ? 0.64 : 0.72, 0.036, 8.7],
            [7.8, 0.23, 0.72, 0.025, 9],
          ],
          w,
          h,
          lite,
          ['#ffbd73', '#ffc384'],
        );
      }
      const width = p ? Math.min(0.87 * w, h * 0.615) : Math.min(0.435 * w, h * 0.86);
      const scale = width / 610;
      const x0 = p ? (w - width) / 2 : w * 0.081,
        y0 = (p ? h * 0.284 : h * 0.306) - 96 * scale;
      c.save();
      c.translate(x0 + px * 1.8, y0 + py * 1.8);
      c.scale(scale, scale);
      c.lineJoin = 'round';
      c.lineCap = 'round';
      letters.forEach(({ path, length, points }, i) => {
        const start = 2.77 + i * 0.44 - (i === 5 ? 0.26 : 0);
        const f = phase(t, start, start + (i === 4 ? 0.2 : i === 5 ? 0.68 : 0.49));
        if (!f) return;
        c.setLineDash([length * f, 2 * length]);
        c.shadowColor = '#f98327';
        c.shadowBlur = scale * 10;
        c.strokeStyle = '#ff8834';
        c.lineWidth = i === 5 ? 1.5 : 2.7;
        c.stroke(path);
        c.shadowBlur = 0;
        c.lineWidth = i === 5 ? 0.78 : 1.5;
        c.strokeStyle = '#fff1bd';
        c.stroke(path);
        if (f < 1 || i === 5) {
          const { x, y } = points[Math.round(f * 144)];
          flare(c, x, y, f < 1 ? 19 : 12 + sin(4 * t) * 2, '#ffbd64');
          if (!still)
            for (let j = 0; j < 32; j++) {
              const idx = Math.max(0, Math.round(144 * f) - j);
              const v = points[idx];
              c.fillStyle = j % 2 ? '#ffdf88bd' : '#fff9c6';
              c.fillRect(v.x + sin(t + 6 * j) * 5, v.y + sin(t * 1.45 + j * 24) * j * 0.25, 1.1, 1.1);
            }
        }
      });
      c.restore();
      layer(c, 0.22 + 0.13 * sin(t * 0.69), () =>
        glow(c, w * 0.31, h * (p ? 0.72 : 0.672), w * 0.2, h * 0.048, '#ffa34b97'),
      );
    },
  };
}
