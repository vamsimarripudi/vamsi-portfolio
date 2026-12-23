// First commit. All dimensions are in switch units. The chassis, keycap,
// spring, studio, furniture and cable are independent solids.
import { halo, shells, scatter } from './festive.mjs';
import {
  T,
  group,
  plane,
  box,
  tube,
  cylinder,
  rod,
  ball,
  solid,
  flat,
  texture,
  label,
  grain,
  sun,
  combine,
  seeded,
  vec,
  ease,
  shoot,
  mix,
  exp,
  sin,
  cos,
  tau,
  PI,
  max,
} from './motion.mjs';
// Hand-built voxel graphics and an animated light chase around the keyboard.
function neon(scene, cam, room, keyboard, monitor, low) {
  const off = [0x1c0905, 0x001428, 0x260616, 0x1b0f05];
  const bright = [0xff631a, 0x20e5ff, 0xff316e, 0xffcd50];
  const fills = bright.map((x) => flat(x));
  const dark = flat(0x22111c);
  const rgb = group(scene);
  const tracks = Array.from({ length: 9 }, (_, j) => flat(off[j % 4]));
  for (let i = -4; i <= 4; i++)
    for (let j = -4; j <= 4; j++) {
      if (Math.abs(i) <= 1 && Math.abs(j) <= 1) continue;
      const light = tracks[(Math.abs(i) + Math.abs(j)) % tracks.length];
      box(rgb, light, i * 1.94, -0.256, j * 1.68, 1.93, 0.048, 1.68, 0.021, 1);
      box(rgb, light, i * 1.94, -0.156, j * 1.68 + 0.772, 1.43, 0.028, 0.057, 0.009, 1);
    }
  combine(rgb);
  const grid = keyboard.parent;
  const wire = group(grid);
  const p = (u) => [(u - 0.5) * 4.57, 3.64 - 0.3 * Math.abs(sin(u * PI * 2)), 1.288 - 0.17 * cos(u * tau)];
  tube(
    wire,
    dark,
    Array.from({ length: 51 }, (_, j) => p(j / 50)),
    0.015,
    52,
    6,
  );
  const bulbs = [];
  for (let i = 0; i < 15; i++) {
    const [x, y, z] = p((i + 0.5) / 15),
      color = (i * 3 + 2) % 4;
    cylinder(wire, dark, x, y - 0.037, z, 0.028, 0.11, 8);
    ball(wire, fills[color], x, y - 0.115, z, 0.054, 0.069, 0.055, 14);
    const b = halo(wire, bright[color], 0.55);
    b.position.set(x, y - 0.125, z + 0.052);
    bulbs.push(b);
  }
  combine(wire);
  const screen = group(monitor, 0, 0, 0.071);
  const pixels = ['01100110', '12211221', '12322221', '12222221', '01222210', '00122100', '00011000'];
  const glow = halo(screen, 0xff2369, 1.2);
  glow.position.z = 0.024;
  const ink = flat(0x140c29);
  plane(screen, ink, 0, 0, 0, 1.631, 0.798);
  const center = group(screen);
  const cherry = [null, flat(0xad1956), flat(0xff2766), flat(0xffd3c4)];
  for (const [j, row] of pixels.entries())
    for (let k = 0; k < row.length; k++) {
      if (+row[k] === 0) continue;
      box(center, cherry[+row[k]], (k - 3.5) * 0.08, (3 - j) * 0.081, 0.006, 0.08, 0.081, 0.01);
    }
  for (let k = 0; k < 18; k++) {
    const w = (k % 2 === 0 ? 1 : -1) * (0.43 + 0.046 * (k % 8));
    const h = 0.266 * sin(k * 4.1);
    box(screen, fills[k % 4], w, h, 0.006, 0.027, 0.027, 0.008);
    if (k % 3 === 0) {
      box(screen, fills[k % 4], w, h, 0.006, 0.083, 0.017, 0.008);
      box(screen, fills[k % 4], w, h, 0.006, 0.017, 0.083, 0.008);
    }
  }
  combine(center);
  const aurora = texture(960, 640, (ctx, w, h) => {
    ctx.fillStyle = '#0a0512';
    ctx.fillRect(0, 0, w, h);
    const smear = (x, y, r, color) => {
      const g = ctx.createRadialGradient(x * w, y * h, 0, x * w, y * h, r * h);
      g.addColorStop(0, color + 'ed');
      g.addColorStop(0.34, color + '82');
      g.addColorStop(1, color + '00');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    };
    smear(0.95, 0.32, 0.56, '#172681');
    smear(0.48, 0.48, 0.62, '#912044');
    smear(0.77, 0.68, 0.66, '#f75c0e');
    const random = seeded(602);
    for (let k = 0; k < 410; k++) {
      const x = random(),
        y = random();
      if (x < 0.32 && y > 0.18 && y < 0.8) continue;
      ctx.fillStyle = ['#b6acff4a', '#ffb96288', '#ff813955', '#ed3a805c'][k % 4];
      const r = 1 + random() ** 6 * 3;
      ctx.fillRect(x * w, y * h, r, r);
    }
  });
  const sunset = plane(
    cam,
    flat(0xffffff, { map: aurora, transparent: true, fog: false, depthWrite: false }),
    0,
    0,
    -35,
    1,
    1,
  );
  scene.add(cam);
  sunset.renderOrder = -50;
  const sparks = shells(
    scene,
    low,
    [
      [1.22, 4.87, 0.42, 0.164, 0.132, 0xff5019, 0xffd32e],
      [1.49, 4.95, 0.717, 0.106, 0.124, 0x008ef5, 0x16ffff],
      [4.43, 5.82, 0.541, 0.165, 0.16, 0xff4a21, 0xff9f25],
      [5.74, 5.18, 0.296, 0.128, 0.106, 0xff3468, 0xff8556],
      [5.99, 6.22, 0.913, 0.238, 0.158, 0x4838e2, 0x09edff],
      [6.48, 5.33, 0.437, 0.253, 0.145, 0xff266d, 0xfd9e2d],
      [7.14, 6.68, 0.971, 0.447, 0.092, 0xff7308, 0xffff29],
    ],
    true,
  );
  const scraps = scatter(scene, cam, low, 'key', 5.15);
  const flares = [];
  for (const [i, [sx, sy, r]] of [
    [0.39, 0.124, 0.23],
    [0.919, 0.34, 0.27],
    [0.194, 0.841, 0.19],
    [0.53, 0.035, 0.17],
    [0.814, 0.84, 0.16],
    [0.063, 0.191, 0.15],
  ].entries()) {
    const obj = group(scene);
    const mat = flat([0xff9b16, 0x13ebff, 0xffda49, 0xfd5f89, 0xffaa33, 0xffb321][i]);
    for (const [dx, dy] of [
      [0, 0],
      [0, 1],
      [1, 0],
      [-1, 0],
      [0, -1],
    ]) {
      box(obj, mat, dx * 0.233, dy * 0.233, 0, 0.236, 0.236, 0.22, 0.006);
    }
    combine(obj);
    const s = halo(obj, mat.color, 1.64);
    s.material.opacity = 0.57;
    flares.push({ obj, sx, sy, r });
  }
  return ({ t, w, h, scale, exit, a, portrait: m, lift }) => {
    const start = ease(0.84, 1.55, t);
    const fade = 1 - ease(0.06, 0.68, exit);
    const depth = 2 * Math.tan((cam.fov * PI) / 360);
    const hx = 0.5 - cam.view.offsetX / cam.view.fullWidth,
      hy = 0.5 - cam.view.offsetY / cam.view.fullHeight;
    const place = (sx, sy, d) => {
      const v = vec((sx - hx) * depth * d * a, (hy - sy) * depth * d, -d);
      return v.applyMatrix4(cam.matrixWorld);
    };
    cam.updateMatrixWorld(true);
    sunset.material.opacity = (0.33 + 0.67 * start) * fade;
    sunset.scale.set(35 * depth * a * 1.03, 35 * depth * 1.03, 1);
    sunset.position.set((0.5 - hx) * depth * 35 * a, (hy - 0.5) * depth * 35, -35);
    for (const [j, o] of tracks.entries()) {
      const hot = ease(0.77 + 0.076 * j, 1.06 + 0.076 * j, t);
      o.color
        .set(bright[j % 4])
        .multiplyScalar(0.004 + hot * (0.18 + 0.78 * Math.pow(0.5 + 0.5 * cos(t * 6.1 - j * 1.46), 2.6)));
    }
    wire.visible = lift > 0.61;
    wire.scale.setScalar(0.99);
    wire.scale.y = 0.8 + 0.2 * lift;
    wire.position.y = 0.17 * (1 - lift);
    for (const [j, b] of bulbs.entries()) {
      b.material.opacity = (0.71 + 0.26 * sin(t * 4.46 + j * 3.33)) * ease(4.4, 4.94, t);
    }
    // The monitor replaces its code with a beating pixel heart at the reveal.
    screen.visible = t > 5.125;
    center.scale.setScalar((0.99 + 0.093 * Math.sin(7.25 * t)) * ease(5.125, 5.48, t));
    glow.material.opacity = 0.35 + 0.17 * cos(t * 6.5);
    sparks(t, w, h, Math.min(h, w * 1.01) * scale * 0.63, (sx, sy, r, j) => {
      if (m) {
        sx = [0.112, 0.802, 0.553, 0.069, 0.96, 0.865, 0.096][j];
        sy = [0.426, 0.125, 0.406, 0.46, 0.35, 0.155, 0.663][j];
      }
      const d = 18.3 + 0.73 * j,
        p = place(sx, sy, d);
      return [p.x, p.y, p.z, d * depth * Math.min(1, a) * r * fade];
    });
    for (const [i, { obj, sx, sy, r }] of flares.entries()) {
      const v = place(
        m ? [0.79, 0.928, 0.101, 0.404, 0.83, 0.694][i] : sx,
        m ? [0.087, 0.265, 0.834, 0.353, 0.76, 0.371][i] : sy,
        9.43,
      );
      obj.visible = t > 4.5 && exit < 0.47;
      obj.position.copy(v);
      obj.position.y += 0.084 * sin(i * 4 + t * 2.1);
      obj.rotation.set(0.19 * sin(t * 2 + i), 0.58 * cos(t * 2.2 + i), 0.14 * sin(t + i));
      obj.scale.setScalar(r * ease(4.5, 5.46, t) * (0.93 + 0.22 * sin(5 * t + i)) * fade);
    }
    scraps(t, exit, a);
  };
}
export async function build(scene, cam, engine, low) {
  const random = seeded(14);
  engine.shadowMap.enabled = true;
  scene.background = new T.Color(0x0b0807);
  scene.fog = new T.FogExp2(0x100b08, 0.019);
  const rough = grain(256, 4, 54),
    vinyl = grain(256, 3, 90);
  const orange = solid(0xeb4406, {
    roughness: 0.43,
    bumpMap: rough,
    bumpScale: 0.04,
    map: vinyl,
    emissive: 0x2e0a01,
    metalness: 0.07,
  });
  const black = solid(0x242023, { map: rough, bumpMap: rough, bumpScale: 0.018, metalness: 0.27 });
  const plastic = solid(0x120f10, { roughness: 0.48 }),
    dark = solid(0x382820),
    gold = solid(0xe79443, { roughness: 0.3, metalness: 0.65 }),
    edge = solid(0xaaa39b, { metalness: 0.54, roughness: 0.29 }),
    ink = solid(0x080708);
  const warm = flat(0xffdb99),
    white = flat(0xfff7e3),
    orangeLight = flat(0xff630c);
  const deskWood = texture(384, 128, (c, w, h) => {
    c.fillStyle = '#a9602d';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2400; i++) {
      c.fillStyle = i % 2 ? '#50200826' : '#fbc08226';
      c.fillRect(random() * w, random() * h, 90 * random(), 1);
    }
  });
  const wood = solid(0xffffff, { map: deskWood }),
    panel = solid(0x443329, { map: rough }),
    clay = solid(0xff701c, { map: vinyl, roughness: 0.89 });
  const metal = solid(0x776d64, { metalness: 0.65, roughness: 0.26 }),
    cream = solid(0xf0dcb8);
  scene.add(new T.HemisphereLight(0xffede5, 0xefbea5, 0.56));
  sun(scene, 0xffe3c3, 2.18, [-4, 10, 6], [0, 1, 0], 5.8, low ? 512 : 1024);
  sun(scene, 0xff9a57, 2.0, [3, 6, -6]);
  sun(scene, 0xffdfc4, 1.25, [7, 3, 4]);
  const point = (parent, x, y, z, color, power, range) => {
    const l = new T.PointLight(color, power, range, 2);
    l.position.set(x, y, z);
    parent.add(l);
    return l;
  };
  const glow = point(scene, 0, 0.08, 1.5, 0xff740c, 3, 4);
  const keyboard = group(scene);
  const base = group(scene);
  const underlay = texture(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, '#08050aff');
    g.addColorStop(0.51, '#08050afa');
    g.addColorStop(0.69, '#08050ad0');
    g.addColorStop(1, '#08050a00');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
  const mat = plane(
    keyboard,
    flat(0xffffff, { map: underlay, transparent: true, depthWrite: false }),
    0,
    -0.44,
    0,
    30,
    26,
  );
  mat.renderOrder = -39;
  mat.rotation.x = -PI / 2;
  const graphite = solid(0x101011, { map: rough, roughness: 0.56, metalness: 0.29 });
  for (let u = -4; u <= 4; u++)
    for (let v = -4; v <= 4; v++) {
      if (Math.abs(u) <= 1 && Math.abs(v) <= 1) continue;
      const k = box(keyboard, graphite, u * 1.94, -0.29, v * 1.68, 1.84, 0.63, 1.59, 0.115, 2);
      taper(k, 0.14, 0.63);
    }
  combine(keyboard);
  function taper(o, amount, h) {
    const { position } = o.geometry.attributes;
    for (let j = 0; j < position.count; j++) {
      const shrink = 1 - amount * (position.getY(j) / h + 0.5);
      position.setX(j, position.getX(j) * shrink);
      position.setZ(j, position.getZ(j) * shrink);
    }
    o.geometry.computeVertexNormals();
  }
  function print(o, str, color, x, y, z, w, h) {
    const tex = label(str, '640 146px NY27Display,Arial', color);
    const mark = plane(o, flat(0xffffff, { map: tex, transparent: true, depthWrite: false }), x, y, z, w, h);
    mark.renderOrder = 3;
    return mark;
  }
  // Translucent lower switch with pins and an amber light guide.
  box(base, plastic, 0, -0.23, 0, 4.92, 0.17, 3.38, 0.11);
  box(base, solid(0x7b3413, { emissive: 0x431509, metalness: 0.42 }), 0, 0.045, 0, 4.32, 0.57, 3.06, 0.082);
  for (let i = -5; i <= 5; i++) {
    box(base, i % 2 ? gold : metal, i * 0.37, 0.023, 1.526, 0.08, 0.46, 0.045, 0.019, 1);
    if (i % 2) box(base, orangeLight, i * 0.37 + 0.13, 0.008, 1.54, 0.02, 0.39, 0.02);
  }
  const shell = solid(0xff9f4c, {
    transparent: true,
    opacity: 0.19,
    depthWrite: false,
    roughness: 0.15,
    metalness: 0.55,
  });
  box(base, shell, 0, 0.04, 0, 4.8, 0.54, 3.29, 0.094);
  for (const s of [-1, 1]) {
    box(base, plastic, s * 2.21, 0.04, 1.17, 0.22, 0.51, 0.65, 0.044);
    cylinder(base, gold, s * 1.75, -0.26, 1.26, 0.09, 0.42);
  }
  box(base, black, 0, 0.68, 0, 5.16, 0.83, 3.91, 0.15, 3);
  box(base, plastic, 0, 1.049, 0, 4.92, 0.12, 3.66, 0.06);
  box(base, wood, 0, 1.097, 0, 4.69, 0.056, 3.48, 0.03);
  print(base, '2027', '#fff1d9', 1.35, 0.7, 1.961, 1.1, 0.43);
  const jack = group(base, -1.46, 0.69, 1.975);
  for (const [mat, r, z] of [
    [metal, 0.362, 0.018],
    [ink, 0.322, 0.082],
    [gold, 0.264, 0.14],
    [black, 0.235, 0.16],
  ])
    cylinder(jack, mat, 0, 0, z, r, 0.09, 36).rotation.x = Math.PI / 2;
  const cablePts = [
    [-1.46, 0.69, 2.04],
    [-1.47, 0.68, 2.52],
    [-1.83, 0.58, 3.14],
    [-3.68, 0.18, 4.14],
    [-4.84, 0.14, 5.33],
    [-4.1, 0.12, 6.12],
  ];
  const braid = texture(256, 128, (c, w, h) => {
    c.fillStyle = '#ad2505';
    c.fillRect(0, 0, w, h);
    for (let j = -5; j < 38; j++)
      for (let i = -9; i < 44; i++) {
        c.save();
        c.translate(i * 8 + (j % 2) * 4, j * 6);
        c.rotate(i % 2 ? 0.7 : -0.7);
        c.fillStyle = '#fe6718';
        c.fillRect(-4, -3, 7, 4);
        c.fillStyle = '#fda147';
        c.fillRect(-4, -2, 5, 1);
        c.restore();
      }
  });
  braid.wrapS = braid.wrapT = T.RepeatWrapping;
  braid.repeat.set(3, 1);
  tube(
    base,
    solid(0xff8732, { map: braid, bumpMap: braid, bumpScale: 0.034, roughness: 0.7, emissive: 0x480c00 }),
    cablePts,
    0.186,
    68,
    16,
  );
  combine(base);
  // The cap lifts on twin telescoping hinges. The legends are attached to the geometry.
  const cap = group(scene);
  const roof = box(cap, orange, 0, 0, 0, 5.18, 0.86, 3.86, 0.185, 4);
  taper(roof, 0.115, 0.86);
  box(cap, solid(0x802106), 0, -0.403, 0, 4.76, 0.13, 3.43, 0.066);
  box(cap, orange, 0, -0.415, 1.715, 4.82, 0.07, 0.115, 0.034);
  const number = print(cap, '2027', '#ffdeb5', 1.31, -0.026, 1.84, 1.04, 0.425);
  number.rotation.x = -0.254;
  const arrow = group(cap, 0, 0.444, 0.03);
  // Physical inset key legend.
  box(arrow, white, -0.08, 0, 0.27, 1.98, 0.028, 0.228, 0.012);
  box(arrow, white, 0.802, 0, -0.225, 0.226, 0.028, 1.13, 0.012);
  for (const d of [-1, 1])
    box(arrow, white, -0.82, 0, 0.273 + d * 0.26, 0.83, 0.027, 0.215, 0.01).rotation.y = -d * 0.78;
  combine(cap);
  const mechanism = group(scene, 0, 1.16, 0);
  const plate = group(mechanism),
    switchCase = group(mechanism),
    spring = group(mechanism);
  box(plate, metal, 0, 0, 0, 3.1, 0.13, 2.17, 0.078);
  box(plate, black, 0, 0.067, 0, 2.96, 0.055, 2.03, 0.029);
  for (const x of [-1, 1])
    for (const z of [-1, 1]) cylinder(plate, gold, x * 1.23, 0.097, z * 0.8, 0.089, 0.036);
  const glass = solid(0xefc79f, {
    opacity: 0.38,
    transparent: true,
    roughness: 0.17,
    metalness: 0.39,
    depthWrite: false,
  });
  box(switchCase, glass, 0, 0, 0, 1.65, 0.81, 1.57, 0.11);
  box(switchCase, orange, 0, 0, 0, 0.57, 1.08, 0.56, 0.068);
  for (const s of [-1, 1]) {
    box(switchCase, gold, s * 0.61, -0.11, 0, 0.064, 0.93, 0.085);
    box(switchCase, edge, s * 0.74, 0.12, 0.66, 0.036, 0.34, 0.055);
  }
  cylinder(switchCase, plastic, 0, 0.44, 0, 0.55, 0.115);
  cylinder(switchCase, gold, 0, 0.5, 0, 0.4, 0.084);
  const coil = [];
  for (let j = 0; j <= 125; j++)
    coil.push([0.365 * cos((j * tau) / 25), j / 125, 0.365 * sin((j * tau) / 25)]);
  tube(spring, gold, coil, 0.04, 150, 10);
  const parts = [];
  for (const s of [-1, 1]) {
    const arm = group(scene, s * 2.37, 1.12, 1.04);
    cylinder(arm, metal, 0, 0.52, 0, 0.054, 1.04, 12);
    cylinder(arm, black, 0, 0.265, 0, 0.075, 0.526, 12);
    for (const y of [0, 0.525, 1]) {
      cylinder(arm, gold, 0, y, 0, 0.087, 0.05, 12);
      ball(arm, metal, 0, y, 0, 0.094, 0.064, 0.092);
    }
    parts.push(arm);
  }
  // A scale interior with slatted window, joinery, desk lamp and swivel chair.
  const room = group(scene, 0, 1.12, 0);
  const warmLamp = point(room, 1.36, 1.49, 0.35, 0xffae51, 2.55, 3.4);
  const windowFill = point(room, -1.81, 1.53, -0.15, 0xffcb81, 2.65, 4.3);
  box(room, panel, 0, 1.17, -1.7, 4.76, 2.34, 0.15, 0.04);
  box(room, dark, 2.29, 1.14, -0.21, 0.16, 2.33, 3.1, 0.05);
  box(room, dark, -2.29, 1.14, -0.21, 0.16, 2.33, 3.1, 0.05);
  for (const s of [-1, 1]) {
    box(room, wood, 2.24 * s, 1.19, 1.27, 0.22, 2.4, 0.13, 0.04);
    box(room, metal, 2.24 * s, 2.19, 1.36, 0.15, 0.17, 0.14, 0.04);
  }
  const windowLight = texture(256, 384, (c, w, h) => {
    c.fillStyle = '#ffeab9';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 750; i++) {
      c.fillStyle = ['#b7ba73aa', '#f2dfa390', '#61704399', '#faffd5c4'][i % 4];
      c.beginPath();
      c.arc(w * random(), (i < 480 ? 0.45 + random() * 0.6 : random() * 0.97) * h, 2 + random() * 18, 0, tau);
      c.fill();
    }
  });
  plane(room, flat(0xffffff, { map: windowLight }), -2.196, 1.28, -0.15, 2.28, 1.7).rotation.y = PI / 2;
  for (let i = 0; i < 10; i++)
    box(room, wood, -2.16, 2.08 - i * 0.106, -0.15, 0.22, 0.05, 2.28, 0.009, 1).rotation.z = -0.35;
  for (const z of [-1.29, 0, 0.97]) box(room, dark, -2.15, 1.26, z, 0.1, 1.76, 0.072);
  box(room, wood, -2.12, 0.37, -0.14, 0.34, 0.085, 2.44, 0.025);
  // oak desk
  box(room, wood, 0, 0.83, -0.635, 3.87, 0.113, 1.46, 0.044);
  for (const x of [-1.78, 1.78])
    for (const z of [-1.21, -0.046]) box(room, black, x, 0.41, z, 0.11, 0.82, 0.11, 0.022);
  for (const x of [-1.66, 1.66]) {
    box(room, dark, x, 0.36, -0.62, 0.52, 0.71, 1.19, 0.03);
    for (let j = 0; j < 3; j++) {
      box(room, wood, x, 0.13 + j * 0.23, -0.005, 0.487, 0.201, 0.034, 0.014);
      box(room, gold, x, 0.125 + j * 0.23, 0.015, 0.189, 0.029, 0.032, 0.012);
    }
  }
  const monitor = group(room, 0, 1.48, -0.96);
  cylinder(monitor, metal, 0, -0.35, 0, 0.054, 0.45);
  box(monitor, metal, 0, -0.56, 0, 0.55, 0.045, 0.32, 0.028);
  box(monitor, ink, 0, 0, 0, 1.72, 0.89, 0.112, 0.065, 3);
  const code = texture(768, 384, (ctx, w, h) => {
    ctx.fillStyle = '#151e24';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#242b35';
    ctx.fillRect(0, 0, w, 23);
    for (let j = 0; j < 3; j++) {
      ctx.fillStyle = ['#ff6347', '#febc4b', '#8fbc70'][j];
      ctx.beginPath();
      ctx.arc(14 + 14 * j, 12, 4, 0, tau);
      ctx.fill();
    }
    for (let i = 0; i < 26; i++) {
      let x = 42 + Math.floor(random() * 4) * 36;
      ctx.fillStyle = '#72777b';
      ctx.fillRect(12, 33 + 13 * i, 8, 5);
      for (let j = 0; j < 1 + random() * 7; j++) {
        ctx.fillStyle = ['#c5e4e1', '#8ad7ec', '#fcaa53', '#f67f47', '#f9e6b0'][Math.floor(random() * 5)];
        const l = 18 + random() * 99;
        ctx.fillRect(x, 33 + 13 * i, l, 6);
        x += l + 12;
      }
    }
  });
  plane(monitor, flat(0xffffff, { map: code }), 0, 0, 0.06, 1.627, 0.798);
  box(room, cream, -0.12, 0.926, -0.167, 1.04, 0.065, 0.32, 0.036);
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 4; j++)
      box(
        room,
        i === 11 ? orange : metal,
        -0.577 + i * 0.083,
        0.967,
        -0.274 + j * 0.072,
        0.068,
        0.016,
        0.059,
      );
  ball(room, cream, 0.65, 0.934, -0.212, 0.098, 0.048, 0.14);
  // lamp
  cylinder(room, metal, 1.43, 0.926, -0.8, 0.218, 0.075);
  rod(room, gold, [1.43, 0.95, -0.8], [1.65, 1.89, -0.92], 0.029);
  rod(room, gold, [1.65, 1.89, -0.92], [1.32, 1.97, -0.61], 0.027);
  cylinder(room, metal, 1.32, 1.8, -0.61, 0.108, 0.295, 32, 0.356);
  cylinder(room, warm, 1.32, 1.649, -0.61, 0.352, 0.018, 32);
  ball(room, warm, 1.32, 1.627, -0.61, 0.076);
  const pool = texture(128, 128, (c, w, h) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, '#0f0804d4');
    g.addColorStop(0.48, '#1f100789');
    g.addColorStop(1, '#10090000');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
  const contact = flat(0xffffff, { map: pool, transparent: true, depthWrite: false });
  for (const [x, y, z, w, h] of [
    [-0.39, 0.014, 0.61, 1.49, 1.33],
    [0, 0.014, -0.62, 4.46, 2],
    [-1.5, 0.014, 1, 1.23, 0.9],
    [1.6, 0.014, 0.86, 1.38, 1.3],
    [0, 0.89, -0.96, 1.45, 0.76],
    [-1.43, 0.89, -0.63, 0.68, 0.48],
    [1.43, 0.89, -0.8, 0.82, 0.7],
  ]) {
    plane(room, contact, x, y, z, w, h).rotation.x = -PI / 2;
  }
  const pot = group(room, -1.43, 0.898, -0.63);
  cylinder(pot, cream, 0, 0.134, 0, 0.176, 0.274, 24, 0.143);
  cylinder(pot, dark, 0, 0.278, 0, 0.15, 0.012);
  for (let i = 0; i < 16; i++) {
    let az = i * 2.4,
      r = 0.12 + 0.21 * random(),
      h = 0.47 + 0.52 * random(),
      x = r * cos(az),
      z = r * sin(az);
    rod(pot, 0x657342, [0, 0.27, 0], [x, h, z], 0.01, 5);
    const leaf = ball(pot, i % 2 ? 0x596b20 : 0x909431, x, h, z, 0.074, 0.171, 0.039, 10);
    leaf.rotation.set(0, -az, -0.95);
  }
  for (let j = 0; j < 4; j++) {
    const b = group(room, -1.51, 0.052 + j * 0.118, 1.015);
    b.rotation.y = j * 0.22;
    box(b, cream, 0, 0, 0, 0.716, 0.108, 0.472, 0.014);
    for (const s of [-1, 1]) box(b, j % 2 ? dark : gold, 0, s * 0.047, 0, 0.75, 0.016, 0.503);
  }
  const chair = group(room, -0.36, 0, 0.61);
  chair.rotation.y = -0.48;
  for (let j = 0; j < 5; j++) {
    const a = (j * tau) / 5,
      x = 0.44 * cos(a),
      z = 0.44 * sin(a);
    rod(chair, plastic, [0, 0.19, 0], [x, 0.092, z], 0.036);
    ball(chair, ink, x, 0.059, z, 0.064);
  }
  cylinder(chair, edge, 0, 0.321, 0, 0.052, 0.374);
  box(chair, clay, 0, 0.552, 0, 0.83, 0.155, 0.76, 0.09, 3);
  const back = box(chair, clay, 0, 0.932, 0.38, 0.845, 0.832, 0.204, 0.15, 4);
  back.rotation.x = 0.16;
  const bpos = back.geometry.attributes.position;
  for (let i = 0; i < bpos.count; i++) bpos.setZ(i, bpos.getZ(i) - 0.69 * bpos.getX(i) ** 2);
  back.geometry.computeVertexNormals();
  box(chair, plastic, 0, 0.48, 0, 0.583, 0.074, 0.53, 0.044);
  box(room, panel, 1.62, 0.285, 0.85, 0.84, 0.49, 0.77, 0.069);
  box(room, wood, 1.62, 0.565, 0.85, 0.885, 0.089, 0.821, 0.036);
  box(room, gold, 1.62, 0.353, 1.246, 0.25, 0.046, 0.045);
  combine(room);
  const celebrate = neon(scene, cam, room, keyboard, monitor, low);
  return ({ t, x, y, a, portrait: m, exit, w, h, scale }) => {
    const press = ease(0.55, 0.94, t) * (1 - ease(0.94, 1.34, t)),
      pop = ease(1.03, 2.54, t),
      expand = ease(3.01, 4.61, t),
      lift = ease(3.49, 5.21, t),
      settle = ease(4.21, 6.26, t);
    const bounce = sin((t - 2.54) * 9.8) * exp(-max(0, t - 2.54) * 3.1) * 0.092 * pop;
    const coverY = 1.71 - press * 0.32 + pop * 2.86 - 0.33 * lift + bounce;
    cap.position.set(0, coverY, -0.155 * lift);
    cap.rotation.x = 0.04 + lift * 0.086;
    cap.rotation.y = 0.055 * sin(PI * expand);
    const height = 1.95 * pop * (1 - expand);
    mechanism.scale.setScalar(max(0.002, 1 - expand));
    mechanism.visible = expand < 0.9999;
    switchCase.position.y = height * 0.51;
    plate.position.y = 0.093 + height * 0.31;
    spring.position.y = height * 0.51 + 0.44;
    spring.scale.y = 0.06 + pop * 1.43;
    parts.forEach((arm) => {
      arm.scale.y = max(0.04, cap.position.y - 1.55 - lift * 0.19);
      arm.visible = pop > 0.03;
    });
    room.scale.y = max(0.005, lift);
    room.visible = lift > 0.003;
    const sing = ease(4.52, 5.15, t);
    warmLamp.intensity = sing * (3.84 + 0.12 * sin(t * 1.9));
    windowFill.intensity = sing * 2.4;
    glow.intensity = 1.45 + press * 4.5 + pop * 1.9;
    const outro = ease(0, 1, exit);
    const radius = 12.5;
    const yaw = m ? 0.139 : 0.443;
    const orbit = yaw + x * 0.126 + 0.037 * sin(t * 0.72);
    const start = m ? vec(1.52, 4.3, 7.35) : vec(-3.66, 4.46, 5.52);
    const pos = start.lerp(vec(-3.36, 3.92, 10.6), pop);
    const aim = vec(0, 1.64 - 0.1 * press, 0).lerp(vec(0, 2.32, 0), pop);
    const camEnd = vec(radius * sin(orbit), 4.72 + y * 0.55 + 0.15 * cos(t * 0.95), radius * cos(orbit));
    pos.lerp(camEnd, ease(2.68, 5.91, t));
    aim.lerp(vec(0, 2.21, 0.05), settle);
    const focus = vec(0, 2.45, 1.7);
    if (outro > 0) {
      const curved = vec(...pos.toArray()).lerp(focus, outro),
        end = vec(0, 2.39, 0.8).lerp(vec(0, 2.6, -0.81), outro);
      pos.copy(curved).lerp(end, outro);
      aim.lerp(vec(0, 2.6, -0.905), outro);
    }
    const size = m ? max(13.74, 6.75 / a) : max(7.64, 12.1 / a);
    const fovEnd = (360 / PI) * Math.atan(size / (2 * 12.9));
    const intro = m ? max(42, fovEnd - 6) : 39;
    shoot(
      cam,
      a,
      pos.toArray(),
      aim.toArray(),
      mix(mix(intro, m ? max(40, fovEnd) : 34, pop), fovEnd, settle),
      0.5 + (m ? 0 : 0.195) * settle * (1 - outro),
      0.5 + (m ? 0.106 : 0.027) * settle * (1 - outro),
    );
    celebrate({ t, w, h, scale, exit, a, portrait: m, lift });
  };
}
