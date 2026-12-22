/* season-christmas: CHRISTMAS 1999 in the player's own house (docs/EVENTS-1999.md 4.13). Loaded by js/season.js only while
 * the event is on (1 to 31 December in the 1999 calendar, or the owner's clock). Progress is server state (mods/season.js).
 *   Lounge: an artificial tree you dress from the box from the loft (lights, tinsel, baubles, candy canes, star), stockings,
 *           foil garlands, cards on a string, a candle arch in the window, the presents, Father Christmas's snack.
 *   Kitchen: the advent calendar (a door a day), the list, and Christmas dinner with crackers on the 25th.
 *   Hall, landing, stairs: paper chains, tinsel on the banister, mistletoe. Out the front: a string of big coloured bulbs,
 *           a wreath, a light-up snowman, and a flurry of snow on Christmas Eve and Christmas Day. Bedroom: fairy lights.
 * Everything is solid geometry, batched per room and switched by visibility. The family's lines are the recorded c4.xmas.*
 * ones; anything else is the player's own thought. The tune the tree lights play is traditional. */
(function () {
  'use strict';
  const SE = window.Season, C = window.SeasonCat, H = window.House, R = window.Room;
  if (!SE || !C || !H?.ok || !R || window.Christmas) return;
  const T = H.T, K = H.K, M = K.mat, D2R = Math.PI / 180, GY = 353, GC = 95, UY = 73, UC = -185;
  const E = C.byId.christmas99, EID = E.id, cast = s => SE.cast(s), sf = H.sfx, rnd = K.rnd;
  const srv = () => SE.st(EID) || {}, done = o => !!srv().obj?.[o], got = (o, s) => done(o) || !!srv().steps?.[o]?.[s];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const think = (title, text, ms) => H.say(cast(title), esc(cast(text)), ms || 4600);
  const slow = () => H.Q?.adapt >= 3 || /low|potato/.test(H.Q?.tier || '');
  const V = (x, y, z) => new T.Vector3(x, y, z);
  let on = false, phase = null;
  const name = id => { try { return id === 'me' ? cast('{me}') : Cast.n(id); } catch (e) { return id === 'me' ? 'Me' : 'Sis'; } };

  // The recorded family lines, each once per account (shared line memory). Text always comes from the recording's own script.
  function say(id, ph) {
    const line = window.VoiceLines?.[id]; if (!line || !window.st?.speakLine) return;
    st.speakLine(id, line[0], cast(line[1]), { once: true, context: { kind: 'seasonPhase', event: EID, phase: ph || phase } });
  }
  const snd = {
    rustle() { sf.noise(.25, .05, 3000, 0, 'highpass', 5000); },
    clink() { [2100, 2790].forEach((f, i) => sf.tone(f, .18, 'sine', .025, i * .05)); },
    paper() { for (let i = 0; i < 4; i++) sf.noise(.16, .07, 2400, i * .11, 'highpass', 5200); },
    tada() { [523, 659, 784, 1047].forEach((f, i) => sf.tone(f, .22, 'triangle', .05, i * .1)); },
    flap() { sf.noise(.05, .05, 1800, 0, 'bandpass', 900); sf.tone(300, .05, 'sine', .03); },
    bang() { sf.noise(.12, .2, 2600, 0, 'lowpass', 500); sf.tone(150, .09, 'square', .06, 0, 50); },
    // the lights' own little sound chip: a traditional tune, one beepy square wave
    tune() { const b = .2, N = { D: 587, G: 784, A: 880, B: 988, C: 1047, D2: 1175, E: 659, F: 740, E2: 1319 };
      let t = 0; for (const [n, l] of [['D', 2], ['G', 2], ['G', 1], ['A', 1], ['G', 1], ['F', 1], ['E', 2], ['E', 2], ['E', 2], ['A', 2], ['A', 1], ['B', 1], ['A', 1], ['G', 1], ['F', 2], ['D', 2], ['D', 2], ['B', 2], ['B', 1], ['C', 1], ['B', 1], ['A', 1], ['G', 2], ['E', 2], ['D', 1], ['D', 1], ['E', 2], ['A', 2], ['F', 2], ['G', 4]]) { sf.tone(N[n], l * b * .85, 'square', .012, t); t += l * b; } return t; },
  };

  // ================================================================ materials
  const mats = {}, BULB = ['#ff3b30', '#39d353', '#3f8cff', '#ffb52e'], bulbs = [];
  function mm() {
    if (mats.ok) return mats; mats.ok = true;
    ['#2a6b3c', '#37804b', '#1f5531'].forEach((c, i) => { mats['fir' + i] = M({ c, side: 2, sh: 5, sp: '#0c160e' }); });
    mats.core = M({ c: '#0f2517', sh: 1, sp: '#000' }); mats.trunk = M({ c: '#4a3524', sh: 3 }); mats.cord = M({ c: '#17301d', sh: 8 });
    mats.silver = M({ c: '#dfe5ea', side: 2, sh: 95, sp: '#ffffff' }); mats.goldT = M({ c: '#e0ac3a', side: 2, sh: 95, sp: '#fff0b8' }); mats.redT = M({ c: '#c4202c', side: 2, sh: 90, sp: '#ffb0b0' });
    mats.red = M({ c: '#b5141f', sh: 110, sp: '#ffd0d0' }); mats.gold = M({ c: '#d39a28', sh: 110, sp: '#fff2c0' }); mats.cap = M({ c: '#cfc7b0', sh: 80, sp: '#fff' });
    mats.white = M({ c: '#f5f3ec', sh: 12 }); mats.fluff = M({ c: '#f6f4ee', sh: 1, sp: '#111' }); mats.felt = M({ c: '#b3202a', sh: 2, sp: '#180808' });
    mats.star = M({ c: '#ffd65a', e: '#7a4c00', sh: 100, sp: '#fff4c8' }); mats.berry = M({ c: '#c01522', sh: 80, sp: '#ffc0c0' });
    mats.card = M({ c: '#b28d5e', sh: 2 }); mats.cardIn = M({ c: '#8a6a44', sh: 2 }); mats.wood = M({ c: '#fff', map: window.HouseArt?.t?.('pine') || null, sh: 10 });
    mats.black = M({ c: '#1c1c20', sh: 30, sp: '#444' }); mats.steel = M({ c: '#a8abb0', sh: 70, sp: '#bbb' }); mats.china = M({ c: '#f3f0e6', sh: 60, sp: '#777' });
    mats.paperBack = M({ c: '#efece2', sh: 2 }); mats.flame = M({ c: '#ffd890', e: '#ffb040', basic: true });
    BULB.forEach((c, i) => { mats['b' + i] = M({ c, e: c, sh: 60, sp: '#fff' }).clone(); mats['b' + i].userData.on = new T.Color(c); bulbs.push(mats['b' + i]); });
    return mats;
  }
  const foil = ['#c8202c', '#d9a02c', '#1f8a4a', '#2a62c0'].map(c => ({ c, side: 2, sh: 45, sp: '#4a4a4a' }));
  const chainCol = ['#c02430', '#f2ede0', '#1f7a42', '#d8a432'].map(c => ({ c, sh: 5, side: 2 }));

  // ================================================================ builders
  const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const swag = (a, b, sag, n) => { const p = []; for (let i = 0; i <= n; i++) { const t = i / n, q = lerp3(a, b, t); q[1] += sag * 4 * t * (1 - t); p.push(q); } return p; };
  function along(pts, t) { const f = Math.min(pts.length - 1.0001, Math.max(0, t * (pts.length - 1))), i = Math.floor(f); return { p: lerp3(pts[i], pts[i + 1], f - i), d: V(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]).normalize() }; }
  // Needles or tinsel strands: real little blades standing out all round a run of points (one triangle each).
  function blades(list, seed) { // list: [{ pts, n, len, w, lean, tip }]
    const lite = slow() ? .4 : 1, r = rnd(seed), P = [], N = [], U = [], a = V(0, 0, 0), b = V(0, 0, 0), dir = V(0, 0, 0), side = V(0, 0, 0);
    for (const L of list) for (let i = 0, n = Math.ceil(L.n * lite); i < n; i++) { // (a slow device gets fewer, wider blades: the same shape for less than half the work)
      const t = (i + r() * .9) / n, q = along(L.pts, t), an = r() * Math.PI * 2;
      a.set(Math.abs(q.d.y) > .9 ? 1 : 0, Math.abs(q.d.y) > .9 ? 0 : 1, 0).cross(q.d).normalize(); b.copy(q.d).cross(a);
      dir.copy(a).multiplyScalar(Math.cos(an)).addScaledVector(b, Math.sin(an));
      const nx = dir.x, ny = dir.y, nz = dir.z; dir.addScaledVector(q.d, L.lean || 0).normalize(); side.copy(dir).cross(q.d).normalize();
      const len = L.len * (.7 + r() * .5) * (1 - (L.tip || 0) * t), w = L.w / 2 * (lite < 1 ? 1.9 : 1);
      P.push(q.p[0] - side.x * w, q.p[1] - side.y * w, q.p[2] - side.z * w, q.p[0] + side.x * w, q.p[1] + side.y * w, q.p[2] + side.z * w, q.p[0] + dir.x * len, q.p[1] + dir.y * len, q.p[2] + dir.z * len);
      for (let k = 0; k < 3; k++) { N.push(nx, ny - .35, nz); U.push(0, 0); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.normalizeNormals(); return g;
  }
  const tube = (B, pts, r, m, seg) => B.geo(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(...p))), seg || pts.length * 2, r, 5, false), 0, 0, 0, m);
  function tinsel(B, pts, m, o) { o = o || {}; let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); const n = Math.round(L * (o.k || 15)), len = o.len || 2.6; B.geo(blades([{ pts, n, len, w: .2, lean: .35 }, { pts, n: n >> 1, len: len * .62, w: .34, lean: -.3 }], o.seed || 5), 0, 0, 0, m); tube(B, pts, len * .1, m); }
  // a strand of evergreen with berries
  function garland(B, pts, seed, o) { o = o || {}; const m = mm(), L = 60; for (let i = 0; i < 2; i++) B.geo(blades([{ pts, n: (o.n || 420), len: o.len || 4.6, w: .7, lean: .5 }], seed + i), 0, 0, 0, m['fir' + i]); tube(B, pts, .7, m.core); const r = rnd(seed + 9); for (let i = 0; i < (o.berries || 12); i++) { const q = along(pts, (i + .5) / (o.berries || 12)); for (let k = 0; k < 2; k++) B.ball(q.p[0] + (r() - .5) * 3, q.p[1] + (r() - .5) * 3 , q.p[2] + (o.out || 0) + (r() - .5) * 2, .85, .85, .85, m.berry, 7); } }
  // coloured fairy lights on a cord; every fourth bulb shares a colour (and so flashes together)
  function lights(B, pts, n, s) { const m = mm(); tube(B, pts, .16 * (s || 1), m.cord, pts.length * 2); for (let i = 0; i < n; i++) { const q = along(pts, (i + .5) / n).p, k = s || 1; B.cyl(q[0], q[1] + .3 * k, q[2], .42 * k, .42 * k, 1 * k, 6, m.cord); B.ball(q[0], q[1] + 1.6 * k, q[2], .72 * k, 1.25 * k, .72 * k, m['b' + i % 4], 7); } }
  // a 1990s foil garland: a concertina of thin foil discs, fat in the middle of each section
  function foilGarland(B, a, b, sag) { const pts = swag(a, b, sag, 24), n = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.9); for (let i = 0; i < n; i++) { const t = (i + .5) / n, q = along(pts, t), k = 2.2 + 3.6 * Math.abs(Math.sin(t * Math.PI * 7)), ry = Math.atan2(q.d.x, q.d.z) / D2R, rx = 90 - Math.asin(q.d.y) / D2R; B.geo(new T.CylinderGeometry(k, k, .16, 7), q.p[0], q.p[1], q.p[2], M(foil[Math.floor(t * 7) % 4]), { ry, rx }); } tube(B, pts, .25, M(foil[1]), 24); }
  function paperChain(B, a, b, sag) { const pts = swag(a, b, sag, 24), n = Math.max(4, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 3.5)); for (let i = 0; i <= n; i++) { const q = along(pts, i / n), ry = Math.atan2(q.d.x, q.d.z) / D2R, rx = -Math.asin(q.d.y) / D2R; B.geo(new T.CylinderGeometry(2.3, 2.3, 1.6, 10, 1, true), q.p[0], q.p[1], q.p[2], M(chainCol[i % 4]), { ry, rx, rz: i % 2 ? 90 : 0 }); } }
  // printed quads out of a shared sheet (cards, labels): cell [col,row] of a cols x rows canvas
  function cell(B, map, cols, rows, c, r, x, y, z, w, h, o) { const g = new T.PlaneGeometry(w, h), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, (c + u.getX(i)) / cols, 1 - (r + u.getY(i)) / rows); return B.geo(g, x, y, z, M({ c: '#fff', map, sh: 3 }), o); }
  const starGeo = (R1, d) => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI, r = i % 2 ? R1 * .45 : R1; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .5, bevelThickness: .9, bevelSegments: 1 }); g.translate(0, 0, -d / 2); return g; };
  function sockGeo() { const s = new T.Shape(); s.moveTo(-5, 0); s.lineTo(5, 0); s.lineTo(5.2, 17); s.bezierCurveTo(6, 20, 13, 20, 13.4, 25); s.bezierCurveTo(13.6, 29, 9, 30, 5, 29.6); s.bezierCurveTo(-2, 29.4, -6.2, 28, -6, 22); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: 2, bevelEnabled: true, bevelSize: .8, bevelThickness: 1, bevelSegments: 2, curveSegments: 8 }); g.translate(0, 0, -1); return g; }
  function toeGeo() { const s = new T.Shape(); s.moveTo(7.6, 19.4); s.bezierCurveTo(10.6, 19.8, 13.6, 21, 13.8, 25); s.bezierCurveTo(13.9, 29.2, 10, 30.2, 6.6, 29.9); s.bezierCurveTo(8.8, 26.6, 9, 22.6, 7.6, 19.4); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: 2, bevelEnabled: true, bevelSize: .8, bevelThickness: 1, bevelSegments: 2, curveSegments: 8 }); g.translate(0, 0, -1); return g; }
  function stocking(B, who, full) { // hangs from the origin, facing +z
    const m = mm(), col = { mom: '#1f6a3c', dad: '#28486e', me: '#b3202a', sister: '#b04a86' }[who], cloth = M({ c: col, sh: 2, sp: '#101010', side: 2 });
    B.geo(sockGeo(), 0, 3, 0, cloth, { sz: full ? 1.9 : 1 }); B.geo(toeGeo(), 0, 3, 0, m.fluff, { sz: full ? 1.98 : 1.08 }); B.rbox(0, 5, 0, 12.6, 7, full ? 9.6 : 5, 1.6, m.fluff);
    const lab = K.tex('xm.cuff.' + who + '.' + name(who), 128, 56, (g, w, h) => { g.fillStyle = '#f6f4ee'; g.fillRect(0, 0, w, h); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 34px "Comic Sans MS","Z003",cursive'; g.fillText(who === 'mom' ? 'Mom' : who === 'dad' ? 'Dad' : name(who), w / 2, h / 2, w - 12); }, { clamp: true });
    B.panel(0, 5, (full ? 4.8 : 2.5) + .12, 10.4, 4.6, .1, M({ c: '#fff', map: lab, sh: 2 }));
    B.geo(new T.TorusGeometry(1.5, .3, 5, 12), -4.2, .2, 0, cloth, { ry: 90 });
    if (full) { B.ball(-1.5, 0, 0, 2.6, 2.6, 2.4, M({ c: '#e8821a', sh: 14 }), 12); B.cyl(2.6, -1.8, .4, .5, .5, 9, 8, m.white, { rz: 12 }); B.box(3.2, -3, -1, 3, 6, 1.4, M({ c: '#d9a02c', sh: 80, sp: '#fff' }), { rz: 14 }); }
  }
  const WRAP = [['#b3202a', '#e8c860', 'star'], ['#1f6a3c', '#f2ede0', 'dot'], ['#24427e', '#dfe6f2', 'flake'], ['#d8b04a', '#a01828', 'stripe'], ['#efe9da', '#b3202a', 'tree']];
  function wrapMat(i) { const [a, b, kind] = WRAP[i % WRAP.length]; return M({ c: '#fff', sh: 22, sp: '#333', map: K.tex('xm.wrap.' + i % WRAP.length, 128, 128, (g, w, h) => {
    g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = g.strokeStyle = b; g.lineWidth = 3;
    if (kind === 'stripe') { for (let k = -4; k < 8; k++) { g.beginPath(); g.moveTo(k * 32, 0); g.lineTo(k * 32 + 14, 0); g.lineTo(k * 32 + 142, 128); g.lineTo(k * 32 + 128, 128); g.fill(); } return; }
    for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { const cx = 21 + x * 43, cy = 21 + y * 43; g.save(); g.translate(cx, cy); if ((x + y) % 2) g.scale(.65, .65);
      if (kind === 'dot') { g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); }
      if (kind === 'star') { g.beginPath(); for (let k = 0; k < 10; k++) { const an = k * Math.PI / 5, r = k % 2 ? 5 : 13; g[k ? 'lineTo' : 'moveTo'](Math.sin(an) * r, -Math.cos(an) * r); } g.fill(); }
      if (kind === 'flake') for (let k = 0; k < 3; k++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, -14); g.lineTo(0, 14); g.moveTo(-4, -10); g.lineTo(0, -6); g.lineTo(4, -10); g.stroke(); }
      if (kind === 'tree') { g.beginPath(); g.moveTo(0, -15); g.lineTo(11, 11); g.lineTo(-11, 11); g.fill(); g.fillRect(-2, 11, 4, 5); } g.restore(); }
  }) }); }
  function parcel(B, x, y, z, w, h, d, ry, i, tag) { // a wrapped present: paper, ribbon round both ways, a proper looped bow
    const P = B.at(x, y, z, ry), m = mm(), rib = [m.goldT, m.redT, m.silver, m.redT, M({ c: '#1f7a42', side: 2, sh: 80, sp: '#cfe' })][i % 5];
    P.rbox(0, -h / 2, 0, w, h, d, .5, wrapMat(i), { uv: 24 }); P.box(0, -h / 2, 0, 2.2, h + .5, d + .5, rib); P.box(0, -h / 2, 0, w + .5, h + .5, 2.2, rib);
    for (const s of [-1, 1]) { P.geo(new T.TorusGeometry(2.4, .55, 5, 14), s * 2.5, -h - 1.6, 0, rib, { rz: s * 24, sz: 2 }); P.box(s * 2.4, -h - .5, 2.4, 1.6, .2, 5, rib, { ry: s * 34 }); } P.ball(0, -h - 1, 0, 1, .9, 1, rib, 8);
    if (tag) { const t = K.tex('xm.tag.' + tag, 128, 72, (g, W, Hh) => { g.fillStyle = '#f8f4e4'; g.fillRect(0, 0, W, Hh); g.strokeStyle = '#b3202a'; g.lineWidth = 4; g.strokeRect(4, 4, W - 8, Hh - 8); g.fillStyle = '#25305a'; g.textAlign = 'center'; g.font = '700 26px "Comic Sans MS","Z003",cursive'; g.fillText('To ' + tag, W / 2, 45, W - 18); }, { clamp: true }); P.box(w * .26, -h - .5, d * .24, 8.4, .2, 4.8, { t: M({ c: '#fff', map: t, sh: 2 }), all: m.paperBack }, { ry: 12 }); }
    P.shadow(0, 0, 0, w * 1.25, d * 1.25, .5, { sq: true });
  }

  // ================================================================ the tree
  const TREE = { x: -236, y: GY, z: 642, R: 41, H: 172 }, PIECES = ['lights', 'tinsel', 'red', 'gold', 'candy', 'star'];
  const radiusAt = h => TREE.R * Math.pow(Math.max(0, 1 - (h - 24) / (TREE.H - 26)), .88) + 1; // h = height above the floor
  const tips = [];
  function firTree(B, s) { // the bare tree at the origin; s scales it (the little one on the bedroom sill skips the tips)
    const m = mm(), r = rnd(1999), lists = [[], [], []], tiers = 16;
    for (let k = 0; k < tiers; k++) {
      const h = 26 + k * (TREE.H - 34) / tiers, rk = radiusAt(h), nb = Math.round(4 + rk / 3.1), turn = r() * 6;
      for (let i = 0; i < nb; i++) {
        const a = turn + (i + (r() - .5) * .35) / nb * Math.PI * 2, L = rk * (.9 + r() * .16), c = Math.cos(a), q = Math.sin(a), y0 = -(h + 4 + r() * 3), droop = 3 + L * .17;
        const P = t => [c * L * t, y0 + droop * t * t - 3 * t * (1 - t), q * L * t], pts = [P(.12), P(.4), P(.7), P(1)], g = lists[(r() * 3) | 0];
        g.push({ pts, n: Math.round(9 + L * 1.55), len: 5.4, w: .95, lean: .9, tip: .35 });
        for (const sd of [-1, 1]) if (L > 12) { const b = P(.48), an = a + sd * .62, l2 = L * .42; g.push({ pts: [b, [b[0] + Math.cos(an) * l2, b[1] + droop * .5, b[2] + Math.sin(an) * l2]], n: Math.round(5 + l2 * 1.3), len: 4.6, w: .9, lean: .9, tip: .35 }); }
        if (s === 1) tips.push({ p: P(.93), a, h, L });
      }
    }
    lists.forEach((l, i) => B.geo(blades(l, 40 + i), 0, 0, 0, m['fir' + i]));
    B.geo(blades([{ pts: [[0, -(TREE.H - 18), 0], [0, -(TREE.H + 2), 0]], n: 60, len: 4.6, w: .9, lean: 1.4, tip: .5 }], 77), 0, 0, 0, m.fir1);
    B.lathe(0, 0, 0, [[.4, -(TREE.H - 8)], [4, -132], [12, -70], [17, -34], [15, -30], [1, -29]], 12, m.core); B.cyl(0, -20, 0, 2, 2.4, 34, 8, m.trunk);
    // a bucket in Christmas paper with a red ribbon, and gravel to keep it up
    B.cyl(0, -9, 0, 14, 11, 18, 20, { s: wrapMat(1), t: m.cardIn, u: m.cardIn }); B.cyl(0, -17.4, 0, 14.5, 14.3, 2, 20, m.redT); B.shadow(0, 0, 0, 74, 74, .55);
  }
  const helix = (turns, h0, h1, k, off, n) => { const p = []; for (let i = 0; i <= n; i++) { const t = i / n, h = h0 + (h1 - h0) * t, a = off + t * turns * Math.PI * 2, r = radiusAt(h) * k; p.push([Math.cos(a) * r, -h + Math.sin(t * turns * 19) * .8, Math.sin(a) * r]); } return p; };
  const usedTips = new Set();
  function hang(n, seed, fn) { const r = rnd(seed), free = tips.filter(t => !usedTips.has(t) && t.L > 7 && t.h > 38), list = []; let guard = 0; while (list.length < n && guard++ < 900 && free.length) { const t = free[(r() * free.length) | 0]; if (usedTips.has(t) || [...usedTips].some(o => Math.hypot(o.p[0] - t.p[0], o.p[1] - t.p[1], o.p[2] - t.p[2]) < 8)) continue; usedTips.add(t); list.push(t); fn(t, list.length); } }
  const bauble = (B, x, y, z, s, m) => { B.ball(x, y, z, s, s, s, m, slow() ? 9 : 14); B.cyl(x, y - s - .3, z, .7, .7, 1, 7, mm().cap); B.cyl(x, y - s - 1.8, z, .08, .08, 2.4, 3, mm().cap); };
  function candyCane(B, x, y, z, ry, s) { const g = B.at(x, y, z, ry, { sx: s, sy: s, sz: s }), m = mm(), pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; if (t < .6) pts.push([0, 5 - t / .6 * 9, 0]); else { const a = (t - .6) / .4 * Math.PI; pts.push([1.9 - Math.cos(a) * 1.9, -4 - Math.sin(a) * 1.9, 0]); } } for (let i = 0; i < 14; i++) { const a = V(...pts[i]), b = V(...pts[i + 1]); g.geo(new T.TubeGeometry(new T.LineCurve3(a, b), 1, .62, 7, false), 0, 0, 0, i % 2 ? m.white : m.red); } }
  const DRESS = {
    lights(B) { lights(B, helix(6.5, 34, 158, .97, .4, 110), 84, .95); },
    tinsel(B) { tinsel(B, helix(5, 40, 150, 1.0, 2.2, 90), mm().silver, { k: 13, len: 3, seed: 21 }); },
    red(B) { hang(24, 3, (t, i) => bauble(B, t.p[0], t.p[1] + 5.6, t.p[2], i % 3 ? 3.1 : 3.8, mm().red)); },
    gold(B) { hang(22, 8, (t, i) => bauble(B, t.p[0], t.p[1] + 5.4, t.p[2], i % 3 ? 2.9 : 3.6, mm().gold)); },
    candy(B) { hang(11, 15, t => candyCane(B, t.p[0], t.p[1] + 1.5, t.p[2], -t.a / D2R, 1)); },
    star(B) { B.geo(starGeo(8.4, 1.4), 0, -(TREE.H + 3), 0, mm().star, { ry: 118 }); B.cyl(0, -(TREE.H - 6), 0, .9, 1.7, 6, 10, mm().star); },
  };

  // ================================================================ what's in each room
  const DEC = {}; // room -> { group, parts: { name: group }, blocks }
  // each builder gets part(name) -> a kit builder for that switchable part ('all' is always up)
  const atlas = () => K.tex('xm.cards', 512, 256, g => {
    const F = [['#b3202a', '#fff'], ['#dfeaf4', '#c02430'], ['#1d3566', '#ffe08a'], ['#1f6a3c', '#fff'], ['#f4efe0', '#1f6a3c'], ['#ffd98a', '#8a1a22'], ['#7a1a3a', '#fff'], ['#cfe6ea', '#24427e']];
    F.forEach(([bg, fg], i) => { const x = i % 4 * 128, y = (i >> 2) * 128; g.save(); g.beginPath(); g.rect(x, y, 128, 128); g.clip(); g.translate(x + 64, y + 60); g.fillStyle = bg; g.fillRect(-64, -60, 128, 128);
      const tri = (a, b, c, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.fill(); }, dot = (a, b, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); };
      if (i === 0 || i === 4) { for (let k = 0; k < 3; k++) tri([0, -44 + k * 16], [22 + k * 7, -8 + k * 18], [-22 - k * 7, -8 + k * 18], i ? '#1f6a3c' : '#f4efe0'); dot(0, -44, 6, '#e8b83a'); }
      if (i === 1) { dot(0, 2, 26, '#7a5436'); dot(4, 8, 19, '#c8322a'); dot(10, -12, 4, '#111'); tri([24, -8], [38, -3], [23, 2], '#e0a030'); g.fillStyle = '#5a3a20'; g.fillRect(-46, 28, 92, 5); }
      if (i === 2) { g.fillStyle = '#ffe08a'; g.beginPath(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, r = k % 2 ? 7 : k % 4 ? 20 : 40; g[k ? 'lineTo' : 'moveTo'](Math.sin(a) * r, -Math.cos(a) * r - 4); } g.fill(); }
      if (i === 3 || i === 7) { dot(0, 16, 25, '#fff'); dot(0, -18, 17, '#fff'); dot(-5, -21, 2.4, '#111'); dot(6, -21, 2.4, '#111'); tri([0, -17], [16, -13], [0, -11], '#e87a1a'); g.fillStyle = i === 3 ? '#c02430' : '#24427e'; g.fillRect(-15, -6, 30, 6); g.fillStyle = '#1a1a1a'; g.fillRect(-13, -50, 26, 16); g.fillRect(-20, -36, 40, 4); }
      if (i === 5) { dot(0, 6, 28, '#4a2618'); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 28, Math.PI, 0); g.bezierCurveTo(20, 16, 12, -2, 4, 10); g.bezierCurveTo(-6, 18, -14, -2, -28, 0); g.fill(); dot(-3, -28, 5, '#c02430'); dot(6, -29, 5, '#c02430'); }
      if (i === 6) { g.fillStyle = '#f4efe0'; g.fillRect(-9, -14, 18, 52); g.fillStyle = '#ffc84a'; g.beginPath(); g.ellipse(0, -28, 7, 14, 0, 0, 7); g.fill(); }
      g.fillStyle = fg; g.textAlign = 'center'; g.font = '700 13px Georgia,serif'; g.fillText(['Merry Christmas', "Season's Greetings", 'Peace', 'Happy Christmas', 'Noel', 'Eat, Drink!', 'Merry Christmas', 'Brrrr!'][i], 0, 58); g.restore(); });
  }, { clamp: true });
  function cardString(B, a, b, n, ry, first) { const pts = swag(a, b, 7, 16), r = rnd(12); tube(B, pts, .14, mm().redT, 24); for (let i = 0; i < n; i++) { const q = along(pts, (i + .5) / n).p, w = 11 + r() * 3, h = 13 + r() * 3, C2 = B.at(q[0], q[1], q[2], ry + (r() - .5) * 8); C2.box(0, h / 2, .9, w, h, .16, mm().paperBack, { rx: -5 }); C2.box(0, h / 2, -.9, w, h, .16, mm().paperBack, { rx: 5 }); cell(C2, atlas(), 4, 2, (i * 3 + (first || 0)) % 8 % 4, (i * 3 + (first || 0)) % 8 >> 2, 0, h / 2, 1.02, w - .5, h - .5, { rx: -5 }); } }

  const BUILD = {
    lounge(r, part, d) {
      const B = part('all'), m = mm(), m2 = -231.4;
      tips.length = 0; usedTips.clear(); firTree(B.at(TREE.x, TREE.y, TREE.z), 1);
      for (const id of PIECES) DRESS[id](part('tree.' + id).at(TREE.x, TREE.y, TREE.z));
      // foil garlands from the corners to the light, cards over the telly
      for (const [x, z] of [[-277, 309], [192, 309], [-277, 697], [192, 697]]) foilGarland(B, [x, GC + 2, z], [-60 + Math.sign(x + 60) * 9, GC + 6, 500 + Math.sign(z - 500) * 9], 13);
      cardString(B, [-262, GC + 47, 307.6], [-96, GC + 47, 307.6], 8, 0); cardString(B, [-84, GC + 47, 307.6], [82, GC + 47, 307.6], 8, 0, 4);
      // the mantelpiece: evergreen along the front edge, and Mom and Dad's stockings
      garland(B, swag([m2, GY - 112.5, 431], [m2, GY - 112.5, 500], 5, 12), 31, { n: 900, berries: 9, len: 4.8, out: 0 }); garland(B, swag([m2, GY - 112.5, 500], [m2, GY - 112.5, 569], 5, 12), 35, { n: 900, berries: 9, len: 4.8, out: 0 });
      stocking(B.at(m2 + 2.6, GY - 110, 442, 90), 'mom'); stocking(B.at(m2 + 2.6, GY - 110, 461, 90), 'dad');
      const mine = B.at(m2 + 2.6, GY - 110, 538, 90), hers = B.at(m2 + 2.6, GY - 110, 557, 90); for (const s of [mine, hers]) s.cyl(-4.2, 0, 0, .3, .3, 3, 6, m.goldT, { rx: 90 });
      stocking(part('sock.mine').at(m2 + 2.6, GY - 110, 538, 90), 'me'); stocking(part('sock.sister').at(m2 + 2.6, GY - 110, 557, 90), 'sister');
      stocking(part('sock.mineFull').at(m2 + 2.6, GY - 110, 538, 90), 'me', true); stocking(part('sock.sisterFull').at(m2 + 2.6, GY - 110, 557, 90), 'sister', true);
      tinsel(B, [[-237, GY - 201, 456], [-236.4, GY - 205, 470], [-236.4, GY - 203.4, 500], [-236.4, GY - 205, 530], [-237, GY - 201, 544]], m.redT, { k: 17, len: 3 });
      // the candle arch on the window sill (seven little bulbs, a plug and no real fire)
      const A = B.at(-60, 295.4, 692.6), arch = M({ c: '#b98a52', sh: 14 }); A.rbox(0, -1.2, 0, 46, 2.4, 4.6, .5, arch);
      for (let i = 0; i < 7; i++) { const x = (i - 3) * 6.6, h = 27 - Math.abs(i - 3) * 6; A.cyl(x, -h / 2 - 2, 0, .55, .55, h, 6, arch); A.cyl(x, -h - 2.2, 0, 1.5, 1.1, 1, 10, arch); A.cyl(x, -h - 5.4, 0, .75, .75, 6, 9, m.white); A.ball(x, -h - 9.7, 0, .8, 1.6, .8, m.flame, 8); }
      const rail = []; for (let i = 0; i <= 12; i++) { const x = (i - 6) * 3.3; rail.push([x, -(27 - Math.abs(i - 6) * 3) - 1, 0]); } tube(A, rail, .5, arch);
      // spray-on snow in the corners of the window
      const snow = K.tex('xm.spray', 128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); const q = rnd(6); for (let i = 0; i < 1500; i++) { const x = q() * w, y = q() * h, k = 1 - (x + h - y) / 130; if (k > q() * .8) { g.fillStyle = 'rgba(255,255,255,' + (.25 + k * .6) + ')'; g.beginPath(); g.arc(x, y, 1 + q() * 3.4, 0, 7); g.fill(); } } }, { clamp: true }), sm = M({ c: '#fff', map: snow, tr: true, dw: false, sh: 1, e: '#30343a' });
      for (const x of [-168, -58]) B.plane(x + 25, 275, 701.6, 46, 46, sm, { ry: 0 }); 
      // other people's presents, there from the start of the month
      parcel(B, -262, GY, 604, 22, 13, 16, 8, 0, 'Mom'); parcel(B, -212, GY, 676, 17, 17, 17, 20, 1, 'Dad'); parcel(B, -256, GY, 678, 26, 8, 19, -12, 3, 'Gran'); parcel(B, -222, GY, 600, 15, 7, 21, -14, 2, name('sister')); parcel(B, -221, GY - 7, 600, 11, 6, 13, 8, 4);
      // the box from the loft (until Christmas Day)
      const bx = part('box').at(BOX.x, GY, BOX.z, BOX.ry), lbl = K.tex('xm.boxlabel', 256, 96, (g, w, h) => { g.fillStyle = '#b28d5e'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a211a'; g.textAlign = 'center'; g.font = '700 32px "Comic Sans MS","Z003",cursive'; g.fillText('XMAS DECS', w / 2, 44); g.font = '700 19px "Comic Sans MS","Z003",cursive'; g.fillText('lights: TANGLED (sorry) - Dad', w / 2, 76, w - 16); }, { clamp: true });
      bx.box(0, -.5, 0, 46, 1, 34, m.cardIn); for (const s of [-1, 1]) { bx.box(0, -9, s * 16.6, 46, 17, .8, s > 0 ? { f: M({ c: '#fff', map: lbl, sh: 2 }), all: m.card } : m.card); bx.box(s * 22.6, -9, 0, .8, 17, 33, m.card); bx.box(0, -16.4, s * 21.6, 46, .6, 10.6, m.card, { rx: s * -24 }); bx.box(s * 27.4, -16.4, 0, 10.4, .6, 32, m.card, { rz: s * 24 }); }
      bx.box(0, -7, 0, 44.4, .5, 32.4, M({ c: '#d8d0ba', sh: 1 })); bx.shadow(0, 0, 0, 56, 44, .6, { sq: true });
      // Father Christmas's stool by the fire
      const S = B.at(STOOL.x, GY, STOOL.z, 90); S.rbox(0, -24, 0, 38, 2.6, 22, .8, m.wood); for (const [x, z] of [[-15, -7], [15, -7], [-15, 7], [15, 7]]) S.cyl(x, -11.5, z, 1.5, 1.2, 23, 8, m.wood); S.shadow(0, 0, 0, 44, 28, .5, { sq: true });
      plate(part('snack.left').at(STOOL.x, GY - 25.4, STOOL.z, 90), true);
      // the wrapping paper mountain (the balls to pick up are things of their own)
      d.block(-268, 610, -204, 684); d.block(BOX.x - 27, BOX.z - 21, BOX.x + 27, BOX.z + 21, 'box'); d.block(STOOL.x - 13, STOOL.z - 20, STOOL.x + 13, STOOL.z + 20);
    },
    hall(r, part) {
      const B = part('all'), m = mm(), pitch = z => UY + .8 * (z - 250);
      paperChain(B, [207, GC + 7, 64], [207, GC + 7, 255], 15); paperChain(B, [207, GC + 7, 255], [207, GC + 7, 476], 17); paperChain(B, [207, GC + 7, 564], [207, GC + 7, 696], 12); paperChain(B, [209, GC + 7, 62], [407, GC + 7, 62], 16);
      const rail = []; for (let i = 0; i <= 60; i++) { const z = 402 + i * 3.1, a = i * .95; rail.push([330 + Math.cos(a) * 4.8, pitch(z) - 92 + Math.sin(a) * 5, z]); } tinsel(B, rail, m.goldT, { k: 11, len: 3, seed: 8 });
      // mistletoe under the hall light
      const Q = B.at(268, GC, 640); Q.cyl(0, 6, 0, .12, .12, 12, 4, m.redT); const leaf = M({ c: '#7d9a4a', sh: 14, side: 2 }); for (let i = 0; i < 14; i++) { const a = i * 2.4, l = 4 + i % 3 * 1.6; Q.ball(Math.cos(a) * l * .6, 14 + i % 5 * 1.7, Math.sin(a) * l * .6, 2.6, .5, .95, leaf, 7, { ry: -a / D2R, rz: 38 }); if (i % 2) Q.ball(Math.cos(a) * 2, 15 + i % 4 * 1.6, Math.sin(a) * 2, .65, .65, .65, m.white, 7); } for (const s of [-1, 1]) Q.geo(new T.TorusGeometry(2.2, .45, 5, 12), s * 2.2, 11.6, 0, m.redT, { rz: s * 20 });
      // the wreath, on the outside of the front door itself (it swings with it)
      const pv = H.DOORS.front?.pivot; if (pv && !pv.getObjectByName('xm-wreath')) { const bb = new T.Box3(); pv.updateWorldMatrix(true, true); const inv = new T.Matrix4().copy(pv.matrixWorld).invert(), t = new T.Box3(); pv.traverse(o => { if (o.isMesh && o.geometry && !o.userData.contactShadow) { o.geometry.computeBoundingBox(); t.copy(o.geometry.boundingBox).applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld)); bb.union(t); } });
        const w = new T.Group(); w.name = 'xm-wreath'; w.visible = false; pv.add(w); const batch = K.batch(), W = K.into(batch).at((bb.min.x + bb.max.x) / 2, GY - 137, 3.6), ring = []; for (let i = 0; i <= 30; i++) { const a = i / 30 * Math.PI * 2; ring.push([Math.cos(a) * 12.5, Math.sin(a) * 12.5, 0]); }
        garland(W, ring, 60, { n: 1100, len: 5.6, berries: 14, out: 3.4 }); for (const s of [-1, 1]) { W.geo(new T.TorusGeometry(3.6, .9, 6, 14), s * 3.8, 13, 2.8, m.redT, { rz: s * 18, sy: .75 }); W.box(s * 2.4, 19, 3, 2.8, 10, .4, m.redT, { rz: s * -16 }); } W.ball(0, 13, 3.4, 1.7, 1.5, 1.3, m.redT, 9); batch.build(w); w.traverse(o => { o.userData.noPick = true; }); extras.push(w); }
    },
    landing(r, part) { const B = part('all'); paperChain(B, [252, UC + 6, 262], [252, UC + 6, 470], 15); paperChain(B, [252, UC + 6, 470], [252, UC + 6, 696], 15); },
    kitchen(r, part, d) {
      const B = part('all'), m = mm();
      for (const [x, z] of [[-277, -172], [192, -172], [-277, 291], [192, 291]]) paperChain(B, [x, GC + 5, z], [-42 + Math.sign(x) * 60, GC + 9, 60 + Math.sign(z - 60) * 10], 14);
      // Christmas dinner (the 25th): a cloth, four places, the bird, the pudding
      const D = part('dinner').at(-60, GY - 76, 110), L = part('cloth').at(-60, GY - 76, 110), cloth = M({ c: '#a81c28', sh: 3, sp: '#180606' }); L.rbox(0, -.75, 0, 124, 1.5, 84, .5, cloth); for (const s of [-1, 1]) { L.box(0, 5, s * 41.8, 124, 12, .5, cloth); L.box(s * 61.8, 5, 0, .5, 12, 84, cloth); L.box(0, 10.6, s * 42.1, 124, .9, .4, m.goldT); L.box(s * 62.1, 10.6, 0, .4, .9, 84, m.goldT); }
      // Christmas Eve: the tray for Father Christmas
      const Y = part('tray').at(-60, GY - 77.5, 110); Y.rbox(0, -.5, 0, 52, 1, 24, .5, m.wood); for (const s of [-1, 1]) { Y.box(0, -1.6, s * 11.6, 52, 1.6, .9, m.wood); Y.box(s * 25.6, -1.6, 0, .9, 1.6, 24, m.wood); } Y.shadow(0, -.1, 0, 60, 32, .35, { sq: true });
      for (const [x, z, ry] of PLACES) { const P = D.at(x, -1.5, z, ry); P.lathe(0, 0, 0, [[0, -.7], [7.6, -.8], [11.6, -2], [12, -1.8], [8, 0], [0, 0]], 24, m.china); P.ball(-3, -2, 1, 3, 1.5, 2.4, M('#c98a3e'), 9); P.ball(2.4, -1.8, 3, 2.2, 1.3, 1.8, M('#d9a455'), 8); for (let i = 0; i < 5; i++) P.ball(1 + i % 3 * 2, -1.7, -3.4 + (i >> 1) * 1.6, 1.05, 1.05, 1.05, M('#5f8f34'), 7); P.box(5, -1.5, 0, 1, 1, 4.6, M('#e07a22'), { ry: 20 }); P.box(-14, -.2, 0, .9, .3, 15, m.steel); P.box(14, -.2, 0, .9, .3, 15, m.steel); }
      const Bd = D.at(-16, -1.5, 0), skin = M({ c: '#a85f26', sh: 34, sp: '#6a4420' }); Bd.lathe(0, 0, 0, [[0, -.7], [16, -.8], [20, -2.4], [20.4, -2], [16, 0], [0, 0]], 28, m.china, { sz: .72 }); Bd.ball(0, -8, 0, 13, 7.4, 8.8, skin, 18); Bd.ball(5, -10.5, 0, 7.6, 5.6, 6.4, skin, 14); for (const s of [-1, 1]) { Bd.ball(-7, -6.6, s * 7, 6.6, 4, 3.4, skin, 12, { ry: s * 16, rz: -14 }); Bd.cyl(-14.4, -8, s * 5.6, .9, 1.1, 5, 8, skin, { rz: 76 }); Bd.cyl(-17.4, -8.7, s * 5.4, 1.5, 1.5, 2.2, 8, m.white, { rz: 76 }); Bd.ball(6, -7.6, s * 8, 4.6, 2.4, 2, skin, 10); } for (let i = 0; i < 9; i++) { const a = i * .7; Bd.ball(Math.cos(a) * 16, -2.4, Math.sin(a) * 10.6, 1.5, 1.3, 1.5, i % 3 ? M('#c98a3e') : M('#7a3b22'), 7); }
      const Pd = D.at(24, -1.5, 0); Pd.cyl(0, -.5, 0, 9.5, 8, 1, 22, m.china); Pd.ball(0, -7, 0, 7, 6.6, 7, M({ c: '#3c2015', sh: 20 }), 16); Pd.lathe(0, 0, 0, [[.1, -14.2], [4, -13.3], [6.4, -10.4], [6.9, -8], [6.3, -8.4]], 16, M({ c: '#f3e8c8', sh: 40 })); for (const a of [0, 140]) Pd.ball(Math.cos(a * D2R) * 1.8, -14.4, Math.sin(a * D2R) * 1.8, 2.4, .5, 1.1, M({ c: '#1f5a30', sh: 30 }), 8, { ry: -a }); Pd.ball(0, -15, 0, .9, .9, .9, m.berry, 8);
      for (const x of [6, 43]) { const Cn = D.at(x, -1.5, x > 20 ? -14 : 14); Cn.cyl(0, -.6, 0, 3, 3.6, 1.2, 14, m.goldT); Cn.cyl(0, -8, 0, .95, 1.05, 14, 10, m.redT); Cn.ball(0, -16.6, 0, .7, 1.7, .7, m.flame, 8); }

    },
    drive(r, part) {
      const B = part('all'), m = mm(), Z = 706.5;
      // big outdoor bulbs along the front of the house, over the bay and down each side of the door
      const run = []; for (let i = 0; i < 9; i++) { const s = swag([-292 + i * 78, 122, Z], [-292 + (i + 1) * 78, 122, Z], 9, 8); run.push(...(i ? s.slice(1) : s)); } lights(B, run, 54, 2.1); for (let i = 0; i <= 9; i++) B.box(-292 + i * 78, 121, Z - 1.4, 1.2, 3, 3, m.steel);
      lights(B, [[250, GY - 6, Z], [250, GY - 100, Z], [250, GY - 198, Z]], 11, 1.7); lights(B, [[350, GY - 6, Z + 1], [350, GY - 60, Z + 1], [350, GY - 118, Z + 1]], 7, 1.7);
      // a light-up plastic snowman
      const S = B.at(392, GY, 742, -24), glow = M({ c: '#f6f8ff', e: '#3a4050', sh: 30, sp: '#fff' }); S.cyl(0, -1.5, 0, 14, 15, 3, 20, m.black); S.ball(0, -18, 0, 17, 16.5, 16, glow, 20); S.ball(0, -44, 0, 13, 12.6, 12.6, glow, 18); S.ball(0, -64, 0, 10, 9.6, 9.8, glow, 18); S.cyl(0, -73, 0, 12, 12, 1.4, 20, m.black); S.cyl(0, -81, 0, 7.6, 8, 15, 18, m.black); S.cyl(0, -75.4, 0, 8.3, 8.4, 3, 18, m.redT);
      S.geo(new T.TorusGeometry(9.2, 2, 7, 22), 0, -55.4, 0, m.felt, { rx: 90 }); S.box(5, -47, 11, 4.4, 16, 1.6, m.felt, { rz: -8, rx: -10 }); S.cyl(0, -63.4, 13.6, 1.5, .2, 8, 9, M('#e87a1a'), { rx: 90 }); for (const x of [-3.6, 3.6]) S.ball(x, -67, 9, 1.2, 1.5, .8, m.black, 9); for (let i = 0; i < 5; i++) S.ball((i - 2) * 2, -59.4 - Math.abs(i - 2) * .9, 9.1, .7, .7, .6, m.black, 7); for (const y of [-50, -43, -36]) S.ball(0, y, 12.8, 1.4, 1.4, .9, m.black, 8); S.shadow(0, 0, 0, 44, 44, .55);
      const b = H.block('G', 374, 724, 410, 760, { off: true }); DEC.drive.blocks.push(b);
    },
    garden(r, part) { const B = part('all'), y = GY - 178; lights(B, swag([-329, y, -300], [-329, y, -640], 14, 20), 26, 1.8); lights(B, swag([-329, y, -640], [-329, y, -980], 14, 20), 26, 1.8); },
    bedroom(r, part) {
      const B = part('all'), z = -53.2; lights(B, [...swag([-104, -176, z], [-24, -176, z], 9, 10), ...swag([-24, -176, z], [56, -176, z], 9, 10).slice(1), ...swag([56, -176, z], [106, -176, z], 6, 8).slice(1)], 40, 1.05); for (const x of [-104, -24, 56, 106]) B.cyl(x, -176.4, z - .8, .7, .7, 2.4, 8, mm().red, { rx: 90 });
      // my own (extremely small) tree, on the windowsill
      const S = B.at(194, -14, -52, 0, { sx: .15, sy: .15, sz: .15 }); firTree(S, .15); S.geo(starGeo(11, 2), 0, -(TREE.H + 10), 0, mm().star); const q = rnd(4); for (let i = 0; i < 16; i++) { const h = 34 + i * 7, a = i * 2.4, rr = radiusAt(h) * .95; S.ball(Math.cos(a) * rr, -h, Math.sin(a) * rr, 4, 4, 4, i % 2 ? mm().red : mm().gold, 8); }
    },
  };
  const extras = [], BOX = { x: -190, z: 575, ry: 9 }, STOOL = { x: -203, z: 452 }, PLACES = [[-14, -28, 180], [-14, 28, 0], [-46, 0, -90], [46, 0, 90]];
  function buildDecor(id) {
    const r = H.ROOMS[id]; if (!r?.built || DEC[id] || !BUILD[id]) return;
    const group = new T.Group(); group.name = 'seasonal:' + EID + ':' + id; group.visible = false; r.group.add(group);
    const d = DEC[id] = { group, parts: {}, blocks: [], block(x0, z0, x1, z1, tag) { const b = H.block('G', x0, z0, x1, z1, { off: true }); b.xm = tag || 'all'; this.blocks.push(b); } }, batches = {};
    const part = n => { if (!d.parts[n]) { const g = d.parts[n] = new T.Group(); g.name = group.name + ':' + n; group.add(g); batches[n] = K.batch(); } return K.into(batches[n]); };
    try { BUILD[id](r, part, d); } catch (e) { console.error('christmas decor', id, e); }
    for (const n in batches) { batches[n].build(d.parts[n]); d.parts[n].traverse(o => { if (o.isMesh && o.material?.transparent) o.userData.noPick = true; }); }
  }

  // ================================================================ the snack: a mince pie, milk, a carrot
  const pie = B => { const c = M({ c: '#d19a52', sh: 8 }); B.cyl(0, -1.1, 0, 3.8, 2.9, 2.2, 16, c); B.cyl(0, -2.4, 0, 4, 3.8, .5, 16, M({ c: '#dcab66', sh: 8 })); B.geo(starGeo(2, .2), 0, -2.8, 0, M('#e9c58a'), { rx: 90 }); };
  const milk = (B, full) => { B.cyl(0, -5.4, 0, 3.1, 2.6, 10.8, 18, K.glazing(.5)); B.cyl(0, full ? -4.4 : -.6, 0, full ? 2.75 : 2.5, 2.4, full ? 8 : .7, 18, mm().white); };
  const carrot = (B, half) => { B.cyl(half ? 3 : 0, -1.4, 0, 1.4, half ? 1 : .25, half ? 7 : 13, 10, M({ c: '#e2761e', sh: 10 }), { rz: 90 }); const g = M('#3f8a35'); for (let i = 0; i < 4; i++) B.cyl(half ? 8.4 : 8.6, -1.6, (i - 1.5) * .7, .15, .35, 5, 5, g, { rz: 90 + (i - 1.5) * 8, ry: (i - 1.5) * 9 }); };
  function plate(B, eaten) { B.lathe(-9, 0, 0, [[0, -.5], [5, -.6], [7.4, -1.5], [7.6, -1.3], [5, 0], [0, 0]], 22, mm().china); if (eaten) { const r = rnd(5); for (let i = 0; i < 9; i++) B.ball(-9 + (r() - .5) * 8, -.9, (r() - .5) * 8, .5, .35, .5, M('#d19a52'), 5); milk(B.at(4, 0, -4), false); carrot(B.at(8, 0, 4), true); } }

  // ================================================================ things to pick up, hang, open and pull
  const IT = {}, PICKM = new T.MeshBasicMaterial({ visible: false }), GIFT = {};
  let itemsBuilt = false, advTex = null, listTex = null;
  function pickBox(room, x, y, z, w, h, d) { const o = new T.Mesh(new T.BoxGeometry(w, h, d), PICKM); o.position.set(x, y, z); o.userData.xmOwn = 1; H.ROOMS[room].group.add(o); return o; }
  function spot(id, room, def) { def.obj.userData.xmOwn = 1; H.spot(id, Object.assign({ room }, def)); IT[id] = 'spot'; }
  function thing(id, room, p, label, kind, build, when, extra) {
    const g = new T.Group(), b = K.batch(); build(K.into(b)); b.build(g);
    // a solid thing to aim at: the middle of a loop of fairy lights is a hole
    const bb = new T.Box3().setFromObject(g), sz = bb.getSize(V(0, 0, 0)), hit = new T.Mesh(new T.BoxGeometry(Math.max(7, sz.x), Math.max(5, sz.y), Math.max(7, sz.z)), PICKM); bb.getCenter(hit.position); hit.castShadow = false; g.add(hit);
    const t = R.grabbable(id, Object.assign({ obj: g, noSave: true, home: { room, x: p[0], y: p[1], z: p[2], ry: p[3] || 0 }, label, kind, holdD: 40 }, extra || {})); if (t) { t.noSave = true; t.when = when; IT[id] = 'thing'; }
  }
  function snap(id, room, x, y, z, box, kind, hint, onSnap, r) { R.addSnap(id, { room, x, y, z, r: r || 46, box, pose: { x, y, z, hide: true }, hide: true, hint, accepts: k => k === kind && on, onSnap }); IT[id] = 'snap'; }
  const step = (o, s, x) => SE.step(EID, o, s, x);
  const PIECE = {
    lights: ['Fairy lights (Dad has untangled them)', B => { for (let i = 0; i < 3; i++) lights(B, Array.from({ length: 13 }, (_, k) => { const a = k / 12 * 6.2; return [Math.cos(a) * (4.6 + i * .5), -2 - i * 1.5 + Math.sin(a * 3) * .5, Math.sin(a) * (4 + i * .4)]; }), 9, .8); }],
    tinsel: ['Silver tinsel', B => tinsel(B, Array.from({ length: 31 }, (_, k) => { const a = k / 30 * 12.5; return [Math.cos(a) * 4.4, -2.4 - k * .1, Math.sin(a) * 4.4]; }), mm().silver, { k: 12 })],
    red: ['Red baubles', B => { for (let i = 0; i < 5; i++) bauble(B, (i % 3 - 1) * 5, -2.6 - (i > 2 ? 3 : 0), i > 2 ? 0 : (i % 2) * 3, 2.6, mm().red); }],
    gold: ['Gold baubles', B => { for (let i = 0; i < 5; i++) bauble(B, (i % 3 - 1) * 5, -2.6 - (i > 2 ? 3 : 0), i > 2 ? 0 : (i % 2) * 3, 2.5, mm().gold); }],
    candy: ['Candy canes', B => { for (let i = 0; i < 4; i++) candyCane(B, i * 1.7 - 3, -5.4, i % 2 * 1.6, i * 24, 1); }],
    star: ['The star', B => { B.geo(starGeo(7, 1.4), 0, -7, 0, mm().star); }],
  };
  function buildItems() {
    const c = Math.cos(BOX.ry * D2R), s = Math.sin(BOX.ry * D2R), inBox = (x, z) => [BOX.x + x * c + z * s, GY - 8, BOX.z - x * s + z * c, BOX.ry];
    PIECES.forEach((id, i) => {
      thing('xm.piece.' + id, 'lounge', inBox(-14.5 + i % 3 * 14.5, i < 3 ? -9.4 : 1.2), PIECE[id][0], 'xm.piece.' + id, PIECE[id][1], () => open() && busy() && !got('xm-tree', id));
      snap('xm.s.' + id, 'lounge', TREE.x + 10, id === 'star' ? GY - 158 : GY - 92, TREE.z - 10, id === 'star' ? [70, 80, 70] : [92, 150, 92], 'xm.piece.' + id, id === 'star' ? 'Put the star on top' : 'Hang this on the tree', () => { step('xm-tree', id); id === 'tinsel' ? snd.rustle() : snd.clink(); const n = PIECES.filter(p => p === id || got('xm-tree', p)).length; if (id === 'lights') say('c4.xmas.dad'); else if (n >= 3 && id !== 'star') say('c4.xmas.sis'); }, 62);
    });
    [['mine', 'me', -11, 10], ['sister', 'sister', 11, 10]].forEach(([id, who, x, z]) => {
      const p = inBox(x, z); p[1] = GY - 9; thing('xm.sock.' + id, 'lounge', p, id === 'mine' ? 'My stocking' : cast("{sister}'s stocking"), 'xm.sock.' + id, B => stocking(B.at(11, -2, 2.6, 0, { sx: .64, sy: .64, sz: .64 }).at(0, 0, 0, 0, { rx: -90, rz: 90 }), who), () => open() && busy() && !got('xm-stockings', id));
      snap('xm.s.sock.' + id, 'lounge', -227, GY - 96, id === 'mine' ? 538 : 557, [16, 36, 17], 'xm.sock.' + id, 'Hang it on the hook', () => { step('xm-stockings', id); snd.rustle(); }, 30);
    });
    spot('xm.tree', 'lounge', { label: () => 'The Christmas tree (press the box on the lights)', obj: pickBox('lounge', TREE.x, GY - 95, TREE.z, 62, 150, 62), act: treeButton });

    // the advent calendar and the list, on the kitchen wall
    const kit = H.ROOMS.kitchen.group, wall = 294.3;
    advTex = K.tex('xm.advent', 768, 560, () => {}, { clamp: true });
    const ag = new T.Group(); ag.position.set(91, GY - 152, wall); ag.rotation.y = Math.PI; kit.add(ag); { const b = K.batch(), B = K.into(b); B.wshadow(1, 1.5, -.4, 56, 42, .4); B.box(0, 0, 0, 50, 36.5, .7, { f: M({ c: '#fff', map: advTex, pr: 1 }), all: M('#24427e') }); B.cyl(0, -17, .6, .7, .7, 1, 9, mm().red, { rx: 90 }); b.build(ag); }
    spot('xm.advent', 'kitchen', { label: () => nextDoor() ? 'The advent calendar: open door ' + nextDoor() : 'The advent calendar', obj: ag, act: openDoor });
    listTex = K.tex('xm.list', 320, 420, () => {}, { clamp: true });
    const lg = new T.Group(); lg.position.set(140, GY - 150, wall); lg.rotation.y = Math.PI; kit.add(lg); { const b = K.batch(), B = K.into(b); B.wshadow(.8, 1.2, -.4, 30, 38, .35); B.box(0, 0, 0, 25, 33, .3, { f: M({ c: '#fff', map: listTex, pr: 1 }), all: mm().paperBack }, { rz: -2 }); B.cyl(0, -15, .5, .8, .8, 1.1, 9, mm().red, { rx: 90 }); B.cyl(14.4, -13, .5, .08, .08, 9, 4, mm().white, { rz: 8 }); B.cyl(14.2, -3.5, .7, .4, .4, 11, 6, M('#d8a432'), { rz: -4 }); B.cyl(14.6, 2.6, .7, .4, .08, 1.4, 6, M('#dcc29a'), { rz: -4 }); b.build(lg); }
    spot('xm.list', 'kitchen', { label: () => busy() ? 'My list: move the tick' : 'My list', obj: lg, act: moveTick });

    // Christmas Eve's snack: from the worktop to the stool
    [['pie', 'A mince pie', -76, B => pie(B)], ['milk', 'A glass of milk', -61, B => milk(B, true)], ['carrot', 'A carrot for the reindeer', -45, B => carrot(B.at(0, 0, 0, 90))]].forEach(([id, label, x, build]) => {
      thing('xm.snack.' + id, 'kitchen', [x, GY - 78.5, 110], label, 'xm.snack.' + id, build, () => open() && phase === 'eve' && !got('xm-plate', id));
      snap('xm.s.snack.' + id, 'lounge', STOOL.x, GY - 28, STOOL.z, [26, 16, 42], 'xm.snack.' + id, 'Leave it here for Father Christmas', () => { step('xm-plate', id); snd.clink(); if (['pie', 'milk', 'carrot'].every(x => x === id || got('xm-plate', x))) { think('Father Christmas', 'Pie, milk, carrot. Perfect. (The mince pie will be gone by morning. It always is. Dad always looks very innocent.)', 5600); setTimeout(() => say('c4.xmas.eve.dad', 'eve'), 6200); } }, 40);
    });
    const sb = K.batch(), S = K.into(sb).at(STOOL.x, GY - 25.4, STOOL.z, 90); snackShown = {}; // the three as they stand on the stool
    for (const [id, x, z, f] of [['pie', -9, 0, pie], ['milk', 4, -4, B => milk(B, true)], ['carrot', 7, 5, B => carrot(B)]]) { const g = new T.Group(), b = K.batch(), B = K.into(b).at(STOOL.x, GY - 25.4, STOOL.z, 90); if (id === 'pie') plate(B); f(B.at(x, id === 'pie' ? -.6 : 0, z)); b.build(g); g.userData.xmOwn = 1; H.ROOMS.lounge.group.add(g); snackShown[id] = g; }

    // my presents: a wrapped box that turns into what was in it
    for (const id of ['p1', 'p2', 'p3']) { const P = MINE[id], g = new T.Group(); g.position.set(P.x, 0, P.z); H.ROOMS.lounge.group.add(g); const w = new T.Group(), o = new T.Group(); g.add(w, o); const b = K.batch(); parcel(K.into(b), 0, GY, 0, ...P.size, P.ry, P.wrap, name('me')); b.build(w); GIFT[id] = { g, w, o, made: '' }; spot('xm.' + id, 'lounge', { label: () => got('xm-presents', id) ? giftName(id) : P.label, obj: pickBox('lounge', P.x, GY - P.size[1] / 2 - 4, P.z, P.size[0] + 4, P.size[1] + 10, P.size[2] + 4), act: () => unwrap(id) }); }
    spot('xm.sockgift', 'lounge', { label: () => got('xm-presents', 'stocking') ? 'My stocking (empty)' : 'My stocking (it is FULL)', obj: pickBox('lounge', -226, GY - 96, 538, 14, 40, 18), act: () => unwrap('stocking') });

    // crackers beside each plate, and the paper left all over the lounge floor
    [[11, -28], [11, 28], [-46, 21], [46, 21]].forEach(([x, z], i) => { const id = 'c' + (i + 1), g = new T.Group(); g.position.set(-60 + x, GY - 79.4, 110 + z); H.ROOMS.kitchen.group.add(g); const b = K.batch(); cracker(K.into(b), i); b.build(g); spot('xm.' + id, 'kitchen', { label: 'Pull a cracker', obj: g, act: () => pull(i) }); });
    [[-128, 535], [-196, 508], [145, 505], [-20, 395], [70, 560]].forEach(([x, z], i) => thing('xm.paper.w' + (i + 1), 'lounge', [x, GY, z], 'Screwed-up wrapping paper', 'xm.paper', B => { const g = new T.IcosahedronGeometry(5.6, 1), p = g.attributes.position, seen = {}, q = rnd(i + 3); for (let k = 0; k < p.count; k++) { const key = [p.getX(k), p.getY(k), p.getZ(k)].map(v => v.toFixed(2)).join(), f = seen[key] || (seen[key] = .72 + q() * .42); p.setXYZ(k, p.getX(k) * f, p.getY(k) * f, p.getZ(k) * f); } g.computeVertexNormals(); B.geo(g, 0, -4.6, 0, wrapMat(i)); B.shadow(0, 0, 0, 14, 14, .4); }, () => open() && phase === 'tail' && !got('xm-tidy', 'w' + (i + 1))));
    snap('xm.s.kbin', 'kitchen', 170, GY - 62, 20, [34, 2, 34], 'xm.paper', 'In the bin with it', t => { step('xm-tidy', t.id.split('.').pop()); snd.rustle(); }, 30); H.SNAPS['xm.s.kbin'].glow = () => H.SPOTS['hs.bin']?.obj; H.SNAPS['xm.s.kbin'].round = true;
  }
  let snackShown = {};
  const busy = () => phase === 'lead' || phase === 'eve';
  // Brand-new players (chapter 1) see the house dressed, but the jobs wait until the tutorial is done, as the server insists.
  const open = () => !!srv().open;
  function notYet(title) { if (open()) return false; think(title, 'Christmas things AFTER my jobs. Mom has made that extremely clear.'); return true; }
  const MINE = {
    p1: { x: -190, z: 570, size: [30, 22, 24], ry: 10, wrap: 0, label: 'The BIG one. From Mom and Dad' }, p2: { x: -181, z: 630, size: [24, 7, 18], ry: -12, wrap: 1, label: 'A squashy one. From Gran' }, p3: { x: -203, z: 612, size: [11, 11, 11], ry: 24, wrap: 4, label: 'From {sister}. It rattles' },
  };
  MINE.p3.label = cast(MINE.p3.label);
  function cracker(B, i) { const m = mm(), col = i % 2 ? m.goldT : M({ c: '#1f7a42', side: 2, sh: 80, sp: '#dfe' }); B.cyl(0, 0, 0, 1.9, 1.9, 9, 14, col, { rz: 90 }); for (const s of [-1, 1]) { B.cyl(s * 5.2, 0, 0, s > 0 ? 1.9 : .7, s > 0 ? .7 : 1.9, 1.6, 12, col, { rz: 90 }); B.cyl(s * 6.2, 0, 0, .75, .75, .8, 10, m.redT, { rz: 90 }); B.cyl(s * 8.2, 0, 0, s > 0 ? .8 : 2.1, s > 0 ? 2.1 : .8, 3.4, 12, col, { rz: 90 }); } B.cyl(0, 0, 0, 1.98, 1.98, 2.4, 14, m.redT, { rz: 90 }); }

  // ---------------------------------------------------------------- the tree lights' little control box: steady, twinkle, chase, and the tune
  const MODES = ['steady', 'twinkle', 'chase']; let mode = 1, tuneUntil = 0, flashT = 0; try { mode = Math.max(0, Math.min(2, +(localStorage.getItem('jhp_xm_lights') ?? 1) | 0)); } catch (e) {}
  function treeButton() {
    if (busy() && notYet('The Christmas tree')) return;
    if (busy() && !got('xm-tree', 'lights')) return think('The Christmas tree', PIECES.some(p => got('xm-tree', p)) ? 'Looking good. It needs its lights, though.' : 'A tree. A very bare tree. The box of decorations is just there.');
    mode = (mode + 1) % 3; try { localStorage.setItem('jhp_xm_lights', mode); } catch (e) {} snd.flap(); paintBulbs(performance.now());
    if (performance.now() > tuneUntil) tuneUntil = performance.now() + snd.tune() * 1000 + 400;
    think('The tree lights', ['Steady. Mom likes steady. "Tasteful."', 'Twinkle! And it plays a TUNE. One tune. For ever.', 'CHASE mode. Dad says it makes the telly flicker. Worth it.'][mode], 3600);
  }
  function paintBulbs(now) { const k = Math.floor(now / (mode === 2 ? 260 : 620)); bulbs.forEach((b, i) => { const f = !on ? 1 : mode === 0 || slow() ? 1 : mode === 1 ? ((k + i * 2) % 5 ? 1 : .22) : (k % 4 === i ? 1.15 : .2); b.emissive.copy(b.userData.on).multiplyScalar(f); }); H.dirty(); }

  // ---------------------------------------------------------------- the advent calendar
  const PICS = ['bell', 'candle', 'robin', 'star', 'holly', 'drum', 'sock', 'tree', 'moon', 'cane', 'house', 'flake', 'mitten', 'bauble', 'sledge', 'gift', 'pudding', 'penguin', 'boot', 'horn', 'snowman', 'pie', 'reindeer', 'sleigh'];
  const DOORTXT = ['A bell. The chocolate tastes slightly of cardboard. Perfect.', 'A candle. The chocolate is candle-shaped. Or a finger. Hard to tell.', 'A robin! Eaten in one second flat.', 'A star. Chocolate for breakfast is LEGAL in December.', 'Some holly. Spiky picture, smooth chocolate.', 'A drum. {sister} wanted this one. Too late.', 'A stocking. A tiny taste of things to come.', 'A tree, a third of the way there. Not that I am counting.', 'The moon. It is made of chocolate, whatever Dad says about cheese.', 'A candy cane. Double figures!', 'A little house with a light on.', 'A snowflake. Halfway!', 'A mitten. Just the one. Like all my mittens.', 'A bauble. The chocolate had fallen down behind door 20.', 'A sledge. Ten sleeps.', 'A present. Inside a door. Inside a calendar. Clever.', 'A pudding. Better than actual pudding.', 'A penguin. They do not live at the North Pole, but nobody told the calendar.', 'A boot with snow on.', 'A horn. Toot.', 'A snowman. The chocolate one will not melt. It will not get the chance.', 'A mince pie. In chocolate. This is the future.', 'A reindeer! One more sleep after this one.', 'The big double door: the SLEIGH, and a chocolate twice the size. It is CHRISTMAS EVE!'];
  const lastDoor = () => { const t = SE.today(); return t.mm === 12 ? Math.min(24, t.dd) : 0; };
  function nextDoor() { const a = srv().advent || {}, t = lastDoor(); if (t && !a[t]) return t; for (let i = 1; i < t; i++) if (!a[i]) return i; return 0; }
  function openDoor() {
    if (notYet('The advent calendar')) return;
    const n = nextDoor(); if (!n) return think('The advent calendar', lastDoor() >= 24 ? 'All twenty-four. An empty calendar means a full stocking.' : 'No more doors today. I have checked. I have checked TWICE.');
    if (!step('xm-advent', 'open', n)) return; const s = srv(); (s.advent || (s.advent = {}))[n] = 1; snd.flap(); setTimeout(snd.rustle, 180); paintAdvent(); think('Door ' + n, DOORTXT[n - 1], 4600);
  }
  // the doors are shuffled over a snowy village; 24 is the big one in the middle at the bottom
  const CELLS = (() => { const r = rnd(24), a = Array.from({ length: 23 }, (_, i) => i + 1), out = {}; for (let i = 22; i; i--) { const j = (r() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } let k = 0; for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) { if (y === 0 && (x < 2 || x === 5) || y >= 3 && (x === 2 || x === 3)) continue; if (k < 23) out[a[k++]] = [32 + x * 121, 34 + y * 102, 92, 80]; } out[24] = [276, 344, 214, 176]; return out; })();
  function pic(g, kind, s) { // a tiny two-colour picture, s = half size
    const c = (x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x * s, y * s, r * s, 0, 7); g.fill(); }, p = (f, ...q) => { g.fillStyle = f; g.beginPath(); q.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * s, y * s)); g.fill(); }, b = (f, x, y, w, h) => { g.fillStyle = f; g.fillRect(x * s, y * s, w * s, h * s); };
    const Rd = '#c02430', Gn = '#1f7a42', Go = '#e0a82e', Wh = '#fff', Br = '#6b4226', Bk = '#222', Bl = '#3a68b0';
    ({ bell() { c(0, -.2, .5, Go); p(Go, [-.5, -.2], [.5, -.2], [.75, .5], [-.75, .5]); c(0, .62, .18, Br); }, candle() { b(Rd, -.2, -.1, .4, .9); c(0, -.4, .22, Go); p(Go, [-.18, -.45], [.18, -.45], [0, -.95]); }, robin() { c(0, 0, .6, Br); c(.1, .15, .42, Rd); c(.25, -.3, .08, Bk); p(Go, [.55, -.2], [.9, -.1], [.55, 0]); }, star() { p(Go, [0, -.9], [.25, -.25], [.9, -.2], [.4, .2], [.55, .85], [0, .45], [-.55, .85], [-.4, .2], [-.9, -.2], [-.25, -.25]); }, holly() { p(Gn, [-.9, .3], [-.4, -.4], [0, .2], [.4, -.4], [.9, .3], [.3, .6], [-.3, .6]); c(-.15, .1, .2, Rd); c(.2, .15, .2, Rd); }, drum() { b(Rd, -.65, -.3, 1.3, .9); b(Go, -.7, -.4, 1.4, .2); b(Go, -.7, .5, 1.4, .2); }, sock() { b(Rd, -.35, -.5, .55, 1); b(Rd, -.35, .2, 1, .45); b(Wh, -.45, -.75, .75, .3); }, tree() { p(Gn, [0, -.9], [.7, .5], [-.7, .5]); b(Br, -.12, .5, .24, .35); c(0, -.85, .14, Go); }, moon() { c(0, 0, .7, Go); c(.3, -.15, .55, '#f6eed8'); }, cane() { g.strokeStyle = Rd; g.lineWidth = .28 * s; g.beginPath(); g.arc(.05 * s, -.35 * s, .35 * s, Math.PI, 0); g.moveTo(-.3 * s, -.35 * s); g.lineTo(-.3 * s, .8 * s); g.stroke(); }, house() { b(Rd, -.55, -.1, 1.1, .85); p(Br, [-.75, -.05], [0, -.8], [.75, -.05]); b(Go, -.18, .2, .36, .55); }, flake() { g.strokeStyle = Bl; g.lineWidth = .14 * s; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; g.beginPath(); g.moveTo(Math.cos(a) * .8 * s, Math.sin(a) * .8 * s); g.lineTo(-Math.cos(a) * .8 * s, -Math.sin(a) * .8 * s); g.stroke(); } }, mitten() { c(0, -.2, .5, Bl); b(Bl, -.5, -.2, 1, .6); c(.6, .05, .22, Bl); b(Wh, -.55, .4, 1.1, .3); }, bauble() { c(0, .1, .65, Rd); b(Go, -.14, -.75, .28, .25); c(-.2, -.1, .13, Wh); }, sledge() { b(Br, -.7, -.05, 1.4, .18); b(Br, -.5, .1, .12, .35); b(Br, .4, .1, .12, .35); b(Rd, -.85, .42, 1.7, .14); }, gift() { b(Gn, -.6, -.35, 1.2, 1); b(Rd, -.12, -.35, .24, 1); c(-.22, -.5, .2, Rd); c(.22, -.5, .2, Rd); }, pudding() { c(0, .15, .65, Br); p(Wh, [-.6, 0], [-.4, -.42], [.4, -.42], [.6, 0], [.3, .2], [0, 0], [-.3, .2]); c(0, -.55, .15, Rd); }, penguin() { c(0, .1, .6, Bk); c(0, .2, .4, Wh); c(0, -.5, .35, Bk); p(Go, [-.12, -.45], [.12, -.45], [0, -.25]); }, boot() { b(Bk, -.35, -.7, .55, 1.2); b(Bk, -.35, .3, 1, .4); b(Wh, -.45, -.8, .75, .25); }, horn() { p(Go, [-.8, -.12], [.3, -.12], [.85, -.6], [.85, .6], [.3, .12], [-.8, .12]); }, snowman() { c(0, .35, .5, Wh); c(0, -.35, .35, Wh); b(Bk, -.25, -.95, .5, .35); p(Go, [0, -.35], [.35, -.28], [0, -.22]); }, pie() { p('#d19a52', [-.8, -.1], [.8, -.1], [.55, .5], [-.55, .5]); b('#e4b878', -.85, -.25, 1.7, .2); }, reindeer() { c(0, .15, .45, Br); c(0, .4, .15, Rd); c(-.15, 0, .07, Bk); c(.15, 0, .07, Bk); g.strokeStyle = Br; g.lineWidth = .1 * s; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * .2 * s, -.2 * s); g.lineTo(d * .5 * s, -.8 * s); g.moveTo(d * .38 * s, -.5 * s); g.lineTo(d * .75 * s, -.55 * s); g.stroke(); } }, sleigh() { p(Rd, [-.9, -.35], [-.6, .3], [.6, .3], [.85, -.1], [.4, 0], [-.4, 0]); b(Go, -.8, .42, 1.6, .1); c(.05, -.3, .32, Br); c(-.3, -.2, .25, Gn); } }[kind] || (() => {}))();
  }
  function paintAdvent() {
    if (!advTex) return; const g = advTex.userData.g, w = 768, h = 560, r = rnd(99), a = srv().advent || {}, top = lastDoor();
    const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#12234f'); sky.addColorStop(.6, '#3a5a98'); sky.addColorStop(1, '#93aed2'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; for (let i = 0; i < 150; i++) { g.globalAlpha = .4 + r() * .6; g.beginPath(); g.arc(r() * w, r() * h * .8, .8 + r() * 2.2, 0, 7); g.fill(); } g.globalAlpha = 1;
    g.fillStyle = '#dfe9f5'; g.beginPath(); g.moveTo(0, 330); g.bezierCurveTo(160, 250, 300, 340, 420, 300); g.bezierCurveTo(560, 250, 660, 330, 768, 290); g.lineTo(768, 560); g.lineTo(0, 560); g.fill();
    for (let i = 0; i < 7; i++) { const x = 40 + i * 108, y = 300 + (i % 3) * 22, s = 52 + (i % 2) * 16; g.fillStyle = ['#8a3a30', '#a8743a', '#6a4a6a'][i % 3]; g.fillRect(x, y, s, s * .8); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - 10, y + 3); g.lineTo(x + s / 2, y - 34); g.lineTo(x + s + 10, y + 3); g.fill(); g.fillStyle = '#ffd766'; g.fillRect(x + 8, y + 12, 11, 13); g.fillRect(x + s - 20, y + 12, 11, 13); }
    for (let i = 0; i < 9; i++) { const x = 20 + i * 92, y = 470 + (i % 2) * 34; g.fillStyle = '#1f5a38'; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x, y - 74 + k * 20); g.lineTo(x + 18 + k * 7, y - 34 + k * 20); g.lineTo(x - 18 - k * 7, y - 34 + k * 20); g.fill(); } }
    g.fillStyle = '#c02430'; g.fillRect(24, 24, 226, 88); g.fillRect(630, 24, 114, 88); g.fillStyle = '#ffe9a8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 30px Georgia,serif'; g.fillText('24 SLEEPS', 137, 54); g.font = 'italic 20px Georgia,serif'; g.fillText('to Christmas', 137, 88); g.font = '700 22px Georgia,serif'; g.fillText('CHOCCY', 687, 54); g.fillText('DOOR', 687, 84);
    for (let n = 1; n <= 24; n++) { const [x, y, cw, ch] = CELLS[n], open = !!a[n];
      if (open) { g.fillStyle = '#f6eed8'; g.fillRect(x, y, cw, ch); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 3; g.strokeRect(x, y, cw, ch); g.save(); g.translate(x + cw / 2, y + ch / 2); pic(g, PICS[n - 1], Math.min(cw, ch) * .38); g.restore(); g.fillStyle = '#c9b48e'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 15, y + 6); g.lineTo(x - 15, y + ch + 5); g.lineTo(x, y + ch); g.fill(); }
      else { g.fillStyle = n % 3 ? 'rgba(38,66,126,.62)' : 'rgba(150,30,44,.62)'; g.fillRect(x, y, cw, ch); g.setLineDash([7, 5]); g.strokeStyle = n === top ? '#ffd766' : 'rgba(255,255,255,.85)'; g.lineWidth = n === top ? 5 : 2.4; g.strokeRect(x, y, cw, ch); g.setLineDash([]); g.font = '700 ' + (n === 24 ? 76 : 42) + 'px Georgia,serif'; g.lineWidth = 7; g.strokeStyle = 'rgba(16,28,66,.85)'; g.strokeText(n, x + cw / 2, y + ch / 2 + 2); g.fillStyle = n % 2 ? '#fff' : '#ffd766'; g.fillText(n, x + cw / 2, y + ch / 2 + 2); } }
    advTex.needsUpdate = true; H.dirty();
  }

  // ---------------------------------------------------------------- the list
  const giftOf = id => E.gifts.find(g => g.id === id) || E.gifts[0], wished = () => giftOf(srv().wish);
  function moveTick() {
    if (notYet('My list')) return;
    if (!busy()) return think('My list', 'It worked. The list WORKED.');
    const i = E.gifts.findIndex(g => g.id === srv().wish), g = E.gifts[(i + 1) % E.gifts.length], first = !done('xm-list');
    if (!step('xm-list', 'wish', g.id)) return; const s = srv(); s.wish = g.id; paintList(); sf.noise(.12, .035, 2600, 0, 'bandpass', 3400);
    think('Dear Father Christmas', g.name + ', please. If it is not too much trouble. (Press again to change my mind.)', 4200);
    if (first) { say('c4.xmas.list.mom'); say('c4.xmas.list.dad'); }
  }
  function paintList() {
    if (!listTex) return; const g = listTex.userData.g, w = 320, h = 420, hand = '"Comic Sans MS","Z003",cursive'; g.fillStyle = '#f7f4e6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b9cbe0'; g.lineWidth = 1.5; for (let y = 88; y < h; y += 34) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.strokeStyle = '#e4a0a0'; g.beginPath(); g.moveTo(40, 0); g.lineTo(40, h); g.stroke();
    g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#1f3a8a'; g.font = '700 25px ' + hand; g.fillText('Dear Father Christmas,', 18, 46, w - 30); g.font = '700 21px ' + hand; g.fillText('I have been mostly good.', 48, 80, w - 60);
    E.gifts.forEach((x, i) => { const y = 122 + i * 42; g.strokeStyle = '#1f3a8a'; g.lineWidth = 3; g.strokeRect(50, y - 20, 22, 22); g.fillStyle = '#1f3a8a'; g.font = '700 21px ' + hand; g.fillText(x.name, 84, y, w - 94); if (srv().wish === x.id) { g.strokeStyle = '#c02430'; g.lineWidth = 6; g.beginPath(); g.moveTo(52, y - 12); g.lineTo(61, y); g.lineTo(80, y - 29); g.stroke(); } });
    g.fillStyle = '#1f3a8a'; g.font = '700 20px ' + hand; g.fillText('(just the ONE with the tick)', 46, 342, w - 56); g.fillText('from ' + name('me') + ' x', 150, 386, 160); listTex.needsUpdate = true; H.dirty();
  }

  // ---------------------------------------------------------------- unwrapping
  const giftName = id => id === 'p1' ? wished().name + '!' : id === 'p2' ? "Gran's jumper" : 'Soap on a rope';
  const GIFTS = { // solid models, standing on the origin (y down)
    dog(B) { const s = M({ c: '#c9ccd2', sh: 80, sp: '#fff' }), b = M({ c: '#2a62c0', sh: 60, sp: '#cde' }), k = mm().black; for (const x of [-7, 7]) for (const z of [-4, 4]) { B.cyl(x, -5, z, 1.4, 1.7, 9, 10, s); B.rbox(x + .8, -1, z, 4.8, 2, 3.6, .8, k); B.ball(x, -9.6, z, 2.1, 2.1, 1.6, b, 10); } B.rbox(0, -13.6, 0, 20, 8.6, 9.4, 2.4, s); B.rbox(0, -18.2, 0, 11, 1.4, 6, .5, b); B.cyl(9.6, -19, 0, 1.7, 2, 6, 10, k, { rz: -24 }); B.rbox(13.4, -24.6, 0, 11, 8.6, 9.4, 2.4, s); B.rbox(19, -22.6, 0, 6.4, 4.8, 6.2, 1.6, s); B.ball(22.3, -23.6, 0, 1.1, 1, 1.3, k, 8); B.rbox(15.6, -26, 0, 7.6, 3.2, 9.8, 1, k); for (const z of [-2.5, 2.5]) B.ball(19.2, -26.1, z, .5, 1, 1, M({ c: '#ff5a3a', e: '#e02a10' }), 8); for (const z of [-5.4, 5.4]) B.rbox(11, -25, z, 4, 8, 1.4, .6, b, { rx: z * 3 }); B.cyl(-12, -19, 0, .4, .5, 7, 7, k, { rz: 34 }); B.ball(-14, -22, 0, 1.2, 1.2, 1.2, M({ c: '#ff5a3a', e: '#e02a10' }), 8); B.shadow(2, 0, 0, 38, 18, .5); },
    board(B) { const deck = M({ c: '#c08a4a', sh: 20 }), g = M({ c: '#24252a', sh: 2 }), w = M({ c: '#e8a01a', sh: 40 }), P = B.at(0, 0, 0, 0); P.rbox(0, -10, 0, 46, 1.4, 18, .6, deck); for (const s of [-1, 1]) { P.cyl(s * 23, -10, 0, 9, 9, 1.4, 22, deck); P.cyl(s * 22.8, -10.86, 0, 8.4, 8.4, .3, 22, g); P.rbox(s * 14, -7.4, 0, 6, 3.6, 5, .6, mm().steel); P.cyl(s * 14, -4, 0, .6, .6, 15, 8, mm().steel, { rx: 90 }); for (const z of [-7, 7]) { P.cyl(s * 14, -3.4, z, 3.4, 3.4, 3.6, 16, w, { rx: 90 }); P.cyl(s * 14, -3.4, z + Math.sign(z) * 1.9, 1.2, 1.2, .3, 10, mm().steel, { rx: 90 }); } } P.box(0, -10.86, 0, 45, .3, 16.8, g); P.geo(starGeo(5, .2), 0, -11.1, 0, M({ c: '#e8a01a', sh: 5 }), { rx: 90 }); P.shadow(0, 0, 0, 66, 22, .5); },
    guitar(B) { const b = M({ c: '#c01522', sh: 100, sp: '#fdd' }), n = M({ c: '#a8743a', sh: 20 }), P = B.at(-4, 0, 0, 0, { rz: 0 }).at(0, -2, 0, 0, { rx: 12 }); P.ball(0, -15, 0, 14, 14, 2.4, b, 24); P.ball(0, -32, 0, 10.6, 10, 2.3, b, 20); for (const s of [-1, 1]) P.ball(s * 7, -39, 0, 3.6, 6, 2, b, 12, { rz: s * 24 }); P.ball(3, -22, 1.5, 7.4, 11, 1.4, mm().white, 16); P.rbox(0, -62, 1.6, 4.4, 54, 2, .5, n); P.box(0, -62, 2.8, 4, 53, .5, M({ c: '#3a2416', sh: 10 })); for (let i = 0; i < 12; i++) P.box(0, -38 - i * 4.1, 3.12, 4, .3, .2, mm().steel); P.rbox(0, -94, 1, 6.6, 12, 1.6, .7, b); for (let i = 0; i < 6; i++) P.cyl((i % 2 ? 1 : -1) * 4, -90 - (i >> 1) * 3.6, 1, .8, .8, 1.8, 8, mm().steel, { rz: 90 }); for (const y of [-17, -25]) P.rbox(0, y, 3, 8, 2.6, 1, .4, mm().black); P.rbox(0, -9.5, 3, 8.4, 2, 1.2, .4, mm().steel); for (let i = 0; i < 6; i++) P.cyl(-1.6 + i * .64, -49, 3.7, .06, .06, 80, 3, mm().steel); B.rbox(20, -8.5, 2, 17, 17, 11, 1, mm().black); B.box(20, -7, 7.6, 14, 11, .4, M({ c: '#5a5148', sh: 2 })); for (let i = 0; i < 4; i++) B.cyl(15 + i * 3.3, -14.6, 7.8, .8, .8, .8, 9, mm().steel, { rx: 90 }); B.shadow(6, 0, 1, 50, 20, .5); },
    scope(B) { const t = M({ c: '#f0f1f4', sh: 80, sp: '#fff' }), k = mm().black; for (const a of [90, 210, 330]) { const x = Math.cos(a * D2R), z = Math.sin(a * D2R); B.geo(new T.TubeGeometry(new T.LineCurve3(V(x * 16, 0, z * 16), V(x * 2, -36, z * 2)), 1, 1.1, 8, false), 0, 0, 0, M({ c: '#b98a52', sh: 20 })); B.ball(x * 16, -.8, z * 16, 1.4, .9, 1.4, k, 8); } B.cyl(0, -37.6, 0, 3, 3.4, 4, 14, k); const P = B.at(0, -42, 0, 20, { rz: 26 }); P.cyl(4, 0, 0, 3.8, 3.8, 42, 20, t, { rz: 90 }); P.cyl(26, 0, 0, 4.6, 4.6, 6, 20, k, { rz: 90 }); P.cyl(29.1, 0, 0, 3.8, 3.8, .3, 20, M({ c: '#3a5a8a', sh: 120, sp: '#fff' }), { rz: 90 }); P.cyl(-18.6, 0, 0, 2.4, 2.4, 5, 14, k, { rz: 90 }); P.cyl(-22, -2, 0, 1.4, 1.4, 5, 12, k); P.cyl(-4, -5.6, 0, 1, 1, 13, 10, k, { rz: 90 }); B.shadow(0, 0, 0, 40, 40, .4); },
    car(B) { const b = M({ c: '#1f8a4a', sh: 90, sp: '#dfe' }), k = mm().black; for (const x of [-11, 11]) for (const z of [-8, 8]) { B.cyl(x, -4.6, z, 4.6, 4.6, 5, 16, k, { rx: 90 }); B.cyl(x, -4.6, z + Math.sign(z) * 2.6, 2.2, 2.2, .4, 10, M({ c: '#e8c22a', sh: 50 }), { rx: 90 }); } B.rbox(0, -7.4, 0, 32, 4, 12, 1.4, k); B.rbox(1, -11, 0, 30, 4.6, 13, 1.8, b); B.rbox(-3, -15.2, 0, 14, 5, 10.6, 1.8, M({ c: '#26313c', sh: 110, sp: '#fff' })); B.rbox(-3.6, -18, 0, 11, 1.2, 10.8, .5, b); B.box(8, -13.4, 0, 14, .3, 3, mm().goldT); B.rbox(-14.6, -17.6, 0, 4.6, .9, 14, .4, b); for (const z of [-4.6, 4.6]) { B.box(-14, -15, z, 1, 4.6, .8, k); B.ball(16, -11, z, .8, 1.3, 1.3, M({ c: '#fff2c0', e: '#6a5a20' }), 8); } B.cyl(-10, -26, 4, .12, .2, 16, 5, k); B.rbox(6, -2.4, 20, 15, 4.8, 9, 1.4, k); for (const x of [2.4, 9.6]) { B.cyl(x, -5.4, 20, .5, .7, 2, 8, mm().steel); B.ball(x, -6.6, 20, 1, .8, 1, mm().red, 8); } B.cyl(12.6, -11, 17, .2, .3, 15, 5, mm().steel); B.shadow(0, 0, 4, 44, 36, .45); },
  };
  const jumper = B => { const t = K.tex('xm.jumper', 256, 192, (g, w, h) => { g.fillStyle = '#1f5a48'; g.fillRect(0, 0, w, h); const px = (x, y, c) => { g.fillStyle = c; g.fillRect(x * 8, y * 8, 8, 8); }; for (let x = 0; x < 32; x++) { for (const y of [2, 21]) px(x, y + (x % 4 < 2 ? 0 : 1), '#f2ede0'); if (x % 2) { px(x, 5, '#c8323a'); px(x, 18, '#c8323a'); } } ['..x.x....', 'x.x.x.x..', 'xxx.xxx..', '..xxx....', '..xxxr...', '..xxxxxxx', '....xxxxx', '....x...x', '....x...x'].forEach((l, y) => [...l].forEach((c, x) => { if (c !== '.') { px(3 + x, 8 + y, c === 'r' ? '#c8323a' : '#f2ede0'); px(28 - x, 8 + y, c === 'r' ? '#c8323a' : '#f2ede0'); } })); g.fillStyle = 'rgba(0,0,0,.13)'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1); }, { clamp: true }), k = M({ c: '#1f5a48', sh: 1, sp: '#050505' }); B.rbox(0, -2.6, 0, 26, 5.2, 20, 2, k); B.box(0, -5.3, .6, 23, .3, 16, { t: M({ c: '#fff', map: t, sh: 1 }), all: k }); B.geo(new T.TorusGeometry(4.6, 1.2, 7, 18), 0, -5.6, -8, k, { rx: 90, sy: .6 }); B.shadow(0, 0, 0, 32, 26, .45, { sq: true }); };
  const soap = B => { const s = M({ c: '#7ec4d8', sh: 60, sp: '#fff' }), w = mm().white; B.rbox(0, -2.4, 0, 14, 4.8, 6.4, 2, s); for (const x of [-6, 6]) B.ball(x, -2.4, 2.4, 3.2, 2.3, 4, s, 12); B.box(-4, -5, -.4, 3.4, .6, 1, w); B.box(-4, -5, -.4, 1, .6, 3.4, w); for (const [x, z] of [[3, -.4], [5.4, -.4], [4.2, -1.8], [4.2, 1]]) B.cyl(x, -5, z, .7, .7, .6, 8, w); tube(B, [[0, -3, -3], [2, -1, -8], [-5, -.7, -11], [-9, -.7, -7], [-3, -1, -6], [0, -3, -3]], .5, w, 24); B.shadow(0, 0, 0, 20, 14, .4); };
  function makeGift(id) { const G = GIFT[id]; if (!G) return; const key = id === 'p1' ? wished().id : id; if (G.made === key) return; G.made = key; while (G.o.children.length) { const c = G.o.children[0]; G.o.remove(c); c.geometry?.dispose(); } const b = K.batch(), B = K.into(b).at(0, GY, 0, id === 'p1' ? 90 : MINE[id].ry + 50); (id === 'p1' ? GIFTS[key] : id === 'p2' ? jumper : soap)(B); b.build(G.o); }
  const opening = new Set(), refused = new Set();
  function unwrap(id) {
    if (busy()) return think('Presents', 'No peeking. Mom has COUNTED them.');
    if (notYet('Presents')) return;
    if (got('xm-presents', id)) return id === 'stocking' ? think('My stocking', 'Empty. There is one chocolate coin stuck in the toe. There always is.') : think(giftName(id), { p1: { dog: 'It sits. It barks. It walked into the skirting board. I LOVE it.', board: 'Mom: "Not in the house." Dad: "Can I have a go?"', guitar: 'It has its own AMP. I know one chord. Everybody is about to know one chord.', scope: 'I can see the moon! And next door\'s telly.', car: 'Two speeds: fast, and into the sofa.' }[wished().id], p2: 'Gran knitted it herself. The reindeer have very surprised faces. It fits if I do not breathe.', p3: 'Soap. On a rope. Shaped like a joypad. {sister} chose it all by herself. It is... actually brilliant.' }[id], 5200);
    if (opening.has(id) || !step('xm-presents', id)) return; opening.add(id); snd.paper();
    const p = id === 'stocking' ? { x: -222, z: 538, y: GY - 108 } : { x: MINE[id].x, z: MINE[id].z, y: GY - 12 }; burst(H.ROOMS.lounge.group, p.x, p.y, p.z, id === 'stocking' ? 3 : MINE[id].wrap, 20);
    setTimeout(() => { if (refused.delete('xm-presents.' + id)) { opening.delete(id); return sync(); } snd.tada(); const s = srv(); (s.steps || (s.steps = {}))['xm-presents'] = Object.assign({}, s.steps['xm-presents'], { [id]: 1 }); opening.delete(id); sync();
      think(id === 'stocking' ? 'My stocking' : giftName(id), { stocking: 'A satsuma, a net of chocolate coins, a candy cane, a tiny torch and new socks. A CLASSIC stocking.', p1: 'It is ' + wished().name.toLowerCase() + '! It is REALLY ' + wished().name.toLowerCase() + '! THANK YOU! THANK YOU!', p2: 'A jumper from Gran, with reindeer on. Gran: "You\'ll grow into it."', p3: 'From {sister}: soap on a rope, shaped like a joypad!' }[id], 5200);
      if (['p1', 'p2', 'p3', 'stocking'].every(k => got('xm-presents', k))) setTimeout(() => say('c4.xmas.thanks'), 5400); }, 620);
  }
  function burst(parent, x, y, z, wrap, n) { // torn paper flying up and fluttering down
    const g = new T.Group(); parent.add(g); const m = Array.isArray(wrap) ? wrap.map(c => M({ c, side: 2 })) : [wrapMat(wrap), mm().paperBack], bits = [];
    for (let i = 0; i < n; i++) { const o = new T.Mesh(new T.BoxGeometry(2 + Math.random() * 5, .14, 2 + Math.random() * 4), m[i % m.length]); o.position.set(x, y, z); o.userData.noPick = true; g.add(o); bits.push({ o, vx: (Math.random() - .5) * 90, vy: -60 - Math.random() * 90, vz: (Math.random() - .5) * 90, s: Math.random() * 9 }); }
    const t0 = performance.now(); let last = t0; H.anims.set('xm.burst' + t0 + Math.random(), now => { const dt = Math.min(.05, (now - last) / 1000), age = (now - t0) / 1000; last = now; for (const b of bits) { b.vy += 190 * dt; if (b.vy > 34) b.vy = 34; b.vx *= .985; b.vz *= .985; b.o.position.x += b.vx * dt; b.o.position.y += b.vy * dt; b.o.position.z += b.vz * dt; b.o.rotation.x += b.s * dt; b.o.rotation.z += b.s * .7 * dt; b.o.scale.setScalar(Math.max(.01, Math.min(1, (2.1 - age) * 2))); } H.dirty(); if (age > 2.1) { parent.remove(g); bits.forEach(b => b.o.geometry.dispose()); return false; } return true; });
  }

  // ---------------------------------------------------------------- crackers
  const JOKES = [['What do you get if you cross a snowman with a dog?', 'Frostbite.'], ['What do snowmen have for breakfast?', 'Snowflakes.'], ['Why did the turkey join the band?', 'Because it had the drumsticks.'], ['Why is it always cold at Christmas?', 'Because it is in Decembrrr.']], PRIZE = ['a tiny set of screwdrivers', 'a plastic comb', 'a fortune-telling fish', 'nail clippers (Dad: "Swapsies?")'];
  function pull(i) {
    const id = 'c' + (i + 1); if (notYet('The crackers')) return; if (got('xm-crackers', id) || opening.has(id) || !step('xm-crackers', id)) return; opening.add(id);
    const o = H.SPOTS['xm.' + id]?.obj; snd.bang(); if (o) burst(H.ROOMS.kitchen.group, o.position.x, o.position.y - 4, o.position.z, ['#d9a02c', '#c02430', '#1f7a42'], 16);
    const s = srv(); (s.steps || (s.steps = {}))['xm-crackers'] = Object.assign({}, s.steps['xm-crackers'], { [id]: 1 }); setTimeout(() => { opening.delete(id); sync(); }, 60);
    H.say('BANG!', esc(JOKES[i][0]) + '<br><b>' + esc(JOKES[i][1]) + '</b><br>' + esc('(Everybody groans.) A paper hat, and ' + PRIZE[i] + '.'), 7200);
  }

  // ================================================================ hats: Father Christmas hats and paper crowns on the family
  const HATS = {};
  function hat(kind, S) { // built y up, on the head bone
    const g = new T.Group(), P = S.head, y0 = P.c[1] - S.headY, z0 = P.c[2] + .6, rx = P.r[0], ry = P.r[1], rz = P.r[2], base = y0 + ry * .5, m = mm(), add = (geo, mat, x, y, z) => { const o = new T.Mesh(geo, mat); o.position.set(x || 0, y || 0, z || 0); o.userData.noPick = true; g.add(o); return o; };
    if (kind === 'santa') { const band = add(new T.TorusGeometry(1, .2, 8, 28), m.fluff, 0, base, z0); band.rotation.x = Math.PI / 2; band.scale.set(rx * 1.0, rz * 1.03, 9.5); const N = 7, seg = 18, pos = [], idx = []; for (let i = 0; i <= N; i++) { const t = i / N, k = 1 - Math.pow(t, 1.9), cx = t * t * rx * 1.15, cy = base + Math.sin(Math.min(1, t * 1.25) * Math.PI / 2) * ry * .95 - Math.max(0, t - .7) * ry * 1.3; for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2; pos.push(cx + Math.cos(a) * (rx * 1.07 * k + .5), cy, z0 + Math.sin(a) * (rz * 1.1 * k + .5)); } } for (let i = 0; i < N; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); cg.setAttribute('uv', new T.Float32BufferAttribute(new Array(pos.length / 3 * 2).fill(0), 2)); cg.setIndex(idx); cg.computeVertexNormals(); add(cg, M({ c: '#b3202a', sh: 2, sp: '#180808', side: 2 })); add(new T.SphereGeometry(rx * .2, 12, 9), m.fluff, rx * 1.2, base + ry * .52, z0); }
    else { const n = 40, pos = [], idx = [], col = { mom: '#7a4ab0', dad: '#e0a82e', sister: '#d84a86' }[kind.slice(6)] || '#2a9a5a'; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, z = i % 4 < 2 ? i % 4 / 2 : 1 - (i % 4 - 2) / 2; for (const h of [0, ry * (.3 + z * .34)]) pos.push(Math.cos(a) * rx * 1.06, base + h, z0 + Math.sin(a) * rz * 1.06); } for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); cg.setAttribute('uv', new T.Float32BufferAttribute(new Array(pos.length / 3 * 2).fill(0), 2)); cg.setIndex(idx); cg.computeVertexNormals(); add(cg, M({ c: col, sh: 6, side: 2 })); }
    return g;
  }
  function hats() {
    const chars = window.HouseFamily?.chars; if (!chars) return;
    for (const id of ['mom', 'dad', 'sister']) { const rig = chars[id]?.rig, want = !on ? '' : phase === 'day' ? (id !== 'mom' && !done('xm-crackers') ? 'santa' : done('xm-crackers') ? 'crown.' + id : '') : phase === 'eve' && id === 'sister' ? 'santa' : ''; const h = HATS[id];
      if (h && (h.kind !== want || h.rig !== rig)) { h.g.parent?.remove(h.g); delete HATS[id]; H.dirty(); }
      if (want && rig?.bones?.head && !HATS[id]) { try { const g = hat(want, rig.S); rig.bones.head.add(g); HATS[id] = { kind: want, rig, g }; H.dirty(); } catch (e) { console.error('christmas hat', id, e); } } }
  }

  // ================================================================ snow: Christmas Eve and Christmas Day, out the front and the back
  const FLAKES = {}; let snowT = 0;
  const snowing = () => on && (phase === 'eve' || phase === 'day') && !slow();
  function snowIn(id, x0, x1, z0, z1, n) { const r = H.ROOMS[id]; if (!r?.built || FLAKES[id]) return; const p = new Float32Array(n * 3), v = []; for (let i = 0; i < n; i++) { p[i * 3] = x0 + Math.random() * (x1 - x0); p[i * 3 + 1] = GY - Math.random() * 520; p[i * 3 + 2] = z0 + Math.random() * (z1 - z0); v.push([22 + Math.random() * 26, Math.random() * 6, 5 + Math.random() * 9]); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); const c = document.createElement('canvas'); c.width = c.height = 32; const q = c.getContext('2d'), gr = q.createRadialGradient(16, 16, 1, 16, 16, 15); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.5, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, 32, 32);
    const o = new T.Points(g, new T.PointsMaterial({ map: new T.CanvasTexture(c), size: 3.4, transparent: true, depthWrite: false, opacity: .85, color: 0xdfe6f2 })); o.frustumCulled = false; o.userData.noPick = true; o.raycast = () => {}; o.renderOrder = 3; o.name = 'xm-snow'; r.group.add(o); FLAKES[id] = { o, v, x0, x1 }; }
  let toldSnow = false;
  function tick(now) {
    if (!on) return false; let moved = false;
    const seen = ['lounge', 'drive', 'hall', 'bedroom', 'garden', 'kitchen'].some(id => H.ROOMS[id]?.group.visible);
    if (seen && mode && !slow() && now - flashT > (mode === 2 ? 260 : 310)) { flashT = now; paintBulbs(now); moved = true; }
    if (!snowing()) return moved; const dt = Math.min(.1, (now - snowT) / 1000); snowT = now;
    for (const id in FLAKES) { const f = FLAKES[id]; if (!H.ROOMS[id].group.visible) continue; const a = f.o.geometry.attributes.position, p = a.array; for (let i = 0; i < f.v.length; i++) { p[i * 3 + 1] += f.v[i][0] * dt; p[i * 3] += Math.sin(now / 900 + f.v[i][1]) * f.v[i][2] * dt; if (p[i * 3 + 1] > GY - 1) p[i * 3 + 1] = GY - 520; } a.needsUpdate = true; moved = true; }
    if (moved) H.dirty(); if (!toldSnow && H.here === 'drive' && H.mode === 'walk') { toldSnow = true; think("It's SNOWING!", 'It is not settling. It is barely trying. But it is SNOW, and it is CHRISTMAS, and it COUNTS.', 5200); } return moved;
  }

  // ================================================================ mood: the tree, the front of the house, the bedroom lights
  const dark = () => { const p = document.getElementById('bootPower')?.classList; return !!p && (p.contains('rm-night') || p.contains('rm-dusk')); };
  const lit = () => !busy() || got('xm-tree', 'lights');
  const LAMPS = { lounge: () => lit() ? [{ x: TREE.x + 30, y: GY - 90, z: TREE.z - 34, c: '#ffb070', i: dark() ? 1.25 : .3, d: 330 }] : [], drive: () => [{ x: 40, y: 140, z: 760, c: '#ffb080', i: dark() ? .55 : 0, d: 420 }, { x: 392, y: GY - 50, z: 775, c: '#cfdcff', i: dark() ? .5 : 0, d: 190 }], bedroom: () => [{ x: 10, y: -160, z: -20, c: '#ff9a7a', i: dark() ? .4 : 0, d: 260 }] };
  function wrapMood(id) { const r = H.ROOMS[id]; if (!r || r._xmMood) return; r._xmMood = true; const L0 = r.lights; r.lights = () => { const L = (typeof L0 === 'function' ? L0.call(r) : L0 || []).slice(); return on ? L.concat(LAMPS[id]()) : L; }; }

  // ================================================================ on, off, in step with the server
  let ticking = false;
  function buildAll() {
    mm(); for (const id in BUILD) buildDecor(id); for (const id in LAMPS) if (H.ROOMS[id]?.built) wrapMood(id);
    snowIn('drive', -330, 710, 716, 1540, 900); snowIn('garden', -330, 430, -1200, -190, 700);
    if (!itemsBuilt && H.ROOMS.lounge?.built && H.ROOMS.kitchen?.built && window.HouseRooms?.ready) { itemsBuilt = true; buildItems(); }
    if (!ticking && H.ambient?.add) { ticking = true; H.ambient.add(tick); }
  }
  function sync() {
    if (!on) return; const day = phase === 'day', late = day || phase === 'tail'; let blocks = false;
    for (const id in DEC) { const d = DEC[id]; d.group.visible = true; for (const n in d.parts) { const [k, v] = n.split('.'); d.parts[n].visible = k === 'all' || (k === 'tree' ? late || got('xm-tree', v) : n === 'sock.mine' ? (late ? got('xm-presents', 'stocking') : got('xm-stockings', 'mine')) : n === 'sock.sister' ? phase === 'tail' || !late && got('xm-stockings', 'sister') : n === 'sock.mineFull' ? late && !got('xm-presents', 'stocking') : n === 'sock.sisterFull' ? day : k === 'box' ? open() && busy() : k === 'snack' ? late : k === 'dinner' ? day : k === 'cloth' ? day || phase === 'eve' : k === 'tray' ? open() && phase === 'eve' : true); }
      for (const b of d.blocks) { const off = b.xm === 'box' && !(open() && busy()); if (b.off !== off) { b.off = off; blocks = true; } } }
    for (const w of extras) w.visible = true; for (const id in FLAKES) FLAKES[id].o.visible = snowing();
    const L = H.ROOMS.lounge; if (L?.plant && L.plant.position.z !== 388) { L.plant.position.set(-255, 0, 388); L.plant.updateMatrixWorld(true); if (L.plantBlock) Object.assign(L.plantBlock, { x0: -272, x1: -238, z0: 372, z1: 404 }); blocks = true; }
    if (H.ROOMS.kitchen?.tableProps) H.ROOMS.kitchen.tableProps.visible = !day && phase !== 'eve';
    for (const id in IT) if (IT[id] === 'thing') { const t = H.THINGS[id]; if (!t || t.st === 'held' || t.st === 'anim') continue; const ok = !!t.when?.(); t.at.hide = !ok; t.obj.visible = ok; if (H.SPOTS[id]) H.SPOTS[id].off = !ok; }
    for (const id in snackShown) snackShown[id].visible = phase === 'eve' && got('xm-plate', id);
    for (const id in GIFT) { const open = got('xm-presents', id) && !opening.has(id); GIFT[id].g.visible = late; GIFT[id].w.visible = !open; GIFT[id].o.visible = open; if (open) makeGift(id); if (H.SPOTS['xm.' + id]) { H.SPOTS['xm.' + id].off = !late; H.SPOTS['xm.' + id].obj.visible = late; } } // (an unseen press area still blocks whatever is behind it: the decorations box stands here until the 25th)
    if (H.SPOTS['xm.sockgift']) { H.SPOTS['xm.sockgift'].off = !late; H.SPOTS['xm.sockgift'].obj.visible = late; }
    for (let i = 1; i <= 4; i++) { const s = H.SPOTS['xm.c' + i]; if (s) { const up = day && !got('xm-crackers', 'c' + i); s.obj.visible = up; s.off = !up; } }
    if (blocks) H._.grids.dirty = true; paintAdvent(); paintList(); hats(); H.relight?.(); H.dirty();
  }
  function lines() {
    if (!open()) return;
    const h = SE.today().hour;
    if (phase === 'lead') say('c4.xmas.mom'); if (phase === 'eve' && h >= 17) say('c4.xmas.eve');
    if (phase === 'day' && h < 14) { say('c4.xmas.morn'); if (h < 9) say('c4.xmas.morn.mom'); say('c4.xmas.morn.dad'); } // ("It's six in the morning")
  }
  function enable(ph) { const change = !on || phase !== ph; on = true; phase = ph; buildAll(); if (change) { paintBulbs(performance.now()); fade(); } lines(); sync(); }
  function disable() {
    if (!on) return; on = false; if (IT[H.held()] === 'thing') H.putBack();
    for (const id in DEC) { DEC[id].group.visible = false; for (const b of DEC[id].blocks) b.off = true; } for (const w of extras) w.visible = false; for (const id in FLAKES) FLAKES[id].o.visible = false;
    for (const id in IT) { if (IT[id] === 'thing') { const t = H.THINGS[id]; if (t) { t.obj.parent?.remove(t.obj); delete H.THINGS[id]; } H.unspot(id); } else if (IT[id] === 'spot') { const s = H.SPOTS[id]; s?.obj?.parent?.remove(s.obj); H.unspot(id); } else delete H.SNAPS[id]; delete IT[id]; }
    for (const id in GIFT) { GIFT[id].g.parent?.remove(GIFT[id].g); delete GIFT[id]; } for (const id in snackShown) snackShown[id].parent?.remove(snackShown[id]); snackShown = {}; itemsBuilt = false;
    const L = H.ROOMS.lounge; if (L?.plant) { L.plant.position.set(-250, 0, 660); L.plant.updateMatrixWorld(true); if (L.plantBlock) Object.assign(L.plantBlock, { x0: -268, z0: 646, x1: -232, z1: 676 }); }
    if (H.ROOMS.kitchen?.tableProps) H.ROOMS.kitchen.tableProps.visible = true; if (ticking) { H.ambient.delete(tick); ticking = false; }
    H._.grids.dirty = true; phase = null; hats(); fade(); H.relight?.(); H.dirty();
  }
  function fade() { try { if (H.live && H.ui?.fade && !document.querySelector('.hs-loading,#houseEntry')) { H.ui.fade(true, 180); setTimeout(() => H.ui.fade(false, 420), 220); } } catch (e) {} }
  H.on('built', () => { if (on) { buildAll(); sync(); } });
  let wasOpen = false; SE.on('state', () => { if (!on) return; if (open() && !wasOpen) lines(); wasOpen = open(); sync(); });
  // The server said no (too quick, or not today): whatever left the hand goes back where it came from.
  window.Net?.on('seStep', m => {
    if (m.e !== EID || m.ok) return; refused.add(m.o + '.' + m.s);
    for (const id in IT) if (IT[id] === 'thing') { const t = H.THINGS[id]; if (t?.st === 'snap' && t.when?.()) { t.at = Object.assign({}, t.home); t.st = 'rest'; t.snap = null; H.place(t); } }
    if (m.o !== 'xm-presents') refused.delete(m.o + '.' + m.s); Net.send({ t: 'seMe' }); if (on) sync();
  });
  setInterval(() => { if (on) hats(); }, 1500); // (the family come and go)

  function targets(c) {
    const held = H.held(), left = (o, ids, f) => ids.filter(x => !got(o, x)).map(f);
    switch (c.o.id) {
      case 'xm-tree': return held?.startsWith('xm.piece.') ? ['xm.s.' + held.slice(9)] : left('xm-tree', PIECES, x => 'xm.piece.' + x).slice(0, 2);
      case 'xm-stockings': return held?.startsWith('xm.sock.') ? ['xm.s.sock.' + held.slice(8)] : left('xm-stockings', ['mine', 'sister'], x => 'xm.sock.' + x);
      case 'xm-advent': return ['xm.advent']; case 'xm-list': return ['xm.list'];
      case 'xm-plate': return held?.startsWith('xm.snack.') ? ['xm.s.snack.' + held.slice(9)] : left('xm-plate', ['pie', 'milk', 'carrot'], x => 'xm.snack.' + x).slice(0, 2);
      case 'xm-presents': return left('xm-presents', ['p1', 'p2', 'p3', 'stocking'], x => x === 'stocking' ? 'xm.sockgift' : 'xm.' + x).slice(0, 2);
      case 'xm-crackers': return left('xm-crackers', ['c1', 'c2', 'c3', 'c4'], x => 'xm.' + x).slice(0, 1);
      case 'xm-tidy': return held?.startsWith('xm.paper.') ? ['xm.s.kbin'] : left('xm-tidy', ['w1', 'w2', 'w3', 'w4', 'w5'], x => 'xm.paper.' + x).slice(0, 2);
    } return [];
  }
  function describe(id) {
    if (!id.startsWith('xm.')) return null; const D = { 'xm.advent': ['The advent calendar', "F: open today's door"], 'xm.list': ['My list for Father Christmas', 'F: move the tick'], 'xm.sockgift': ['My stocking', 'F: empty it out'], 'xm.p1': ['The big present', 'F: unwrap it'], 'xm.p2': ["Gran's present", 'F: unwrap it'], 'xm.p3': [cast("{sister}'s present"), 'F: unwrap it'], 'xm.s.kbin': ['The kitchen bin', 'E: in the bin'] }[id];
    if (D) return { label: D[0], action: D[1] }; if (/^xm\.c\d$/.test(id)) return { label: 'A Christmas cracker', action: 'F: pull it' };
    if (id.startsWith('xm.s.snack')) return { label: "Father Christmas's stool", action: 'E: put it here' }; if (id.startsWith('xm.s.sock')) return { label: 'The hook on the mantelpiece', action: 'E: hang it up' }; if (id.startsWith('xm.s.')) return { label: 'The Christmas tree', action: 'E: hang it up' };
    const t = H.THINGS[id]; return t ? { label: t.label, action: 'E: pick it up' } : null;
  }
  window.Christmas = { get on() { return on; }, get phase() { return phase; }, DEC, _: { sync, tips, TREE, MINE, HATS, FLAKES, unwrap, pull, openDoor, moveTick, nextDoor } };
  SE.pack(EID, { on: enable, off: disable, targets, describe });
})();
