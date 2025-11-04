(function () {
  const $ = (id) => document.getElementById(id);

  const uMag = $('uMag');
  const uAng = $('uAng');
  const vMag = $('vMag');
  const vAng = $('vAng');
  const uMagVal = $('uMagVal');
  const uAngVal = $('uAngVal');
  const vMagVal = $('vMagVal');
  const vAngVal = $('vAngVal');
  const lockEq = $('lockEq');
  const showProj = $('showProj');
  const randomize = $('randomize');
  const reset = $('reset');
  const canvas = $('csCanvas');
  const ctx = canvas.getContext('2d');
  const lhsVal = $('lhsVal');
  const rhsVal = $('rhsVal');
  const lhsBar = $('lhsBar');
  const rhsBar = $('rhsBar');
  const eqNote = $('eqNote');

  const theme = {
    black: getCSSVar('--hw-black', '#231f20'),
    red: getCSSVar('--hw-red', '#c8102e'),
    gold: getCSSVar('--hw-gold', '#f0b323'),
    axis: getCSSVar('--hw-gray-300', '#e5e7eb'),
    text: '#000'
  };

  function getCSSVar(name, fallback) {
    const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v || fallback;
  }

  function degToRad(d) { return (d * Math.PI) / 180; }
  function round(n, p = 2) { return Math.round(n * 10 ** p) / 10 ** p; }

  function vecFromPolar(mag, deg) {
    const r = degToRad(deg);
    return [mag * Math.cos(r), mag * Math.sin(r)];
  }

  function dot(ax, ay, bx, by) { return ax * bx + ay * by; }
  function norm(ax, ay) { return Math.hypot(ax, ay); }

  function project(bx, by, ax, ay) {
    const denom = dot(ax, ay, ax, ay);
    if (denom === 0) return [0, 0];
    const scale = dot(bx, by, ax, ay) / denom;
    return [scale * ax, scale * ay];
  }

  function state() {
    let uA = parseFloat(uAng.value);
    let vA = parseFloat(vAng.value);
    if (lockEq.checked) {
      // Snap v angle to be colinear with u (preserve current sign of dot approximately)
      const sameDir = Math.cos(degToRad(vA - uA)) >= 0;
      vA = sameDir ? uA : modAngle(uA + 180);
      vAng.value = String(Math.round(vA));
      vAngVal.textContent = `${Math.round(vA)}°`;
    }
    const [ux, uy] = vecFromPolar(parseFloat(uMag.value), parseFloat(uA));
    const [vx, vy] = vecFromPolar(parseFloat(vMag.value), parseFloat(vA));
    return { ux, uy, vx, vy };
  }

  function modAngle(a) {
    let x = a % 360; if (x > 180) x -= 360; if (x < -180) x += 360; return x;
  }

  function updateLabels() {
    uMagVal.textContent = parseFloat(uMag.value).toFixed(1);
    vMagVal.textContent = parseFloat(vMag.value).toFixed(1);
    uAngVal.textContent = `${Math.round(parseFloat(uAng.value))}°`;
    vAngVal.textContent = `${Math.round(parseFloat(vAng.value))}°`;
  }

  function draw() {
    const { ux, uy, vx, vy } = state();
    const uLen = norm(ux, uy);
    const vLen = norm(vx, vy);
    const dp = dot(ux, uy, vx, vy);
    const lhs = Math.abs(dp);
    const rhs = uLen * vLen;
    lhsVal.textContent = round(lhs, 3).toFixed(3);
    rhsVal.textContent = round(rhs, 3).toFixed(3);
    const ratio = rhs > 0 ? Math.min(1, lhs / rhs) : 0;
    lhsBar.style.width = `${(ratio * 100).toFixed(1)}%`;
    rhsBar.style.width = '100%';
    eqNote.textContent = (rhs === 0 || Math.abs(lhs - rhs) < 1e-6)
      ? 'Equality holds (vectors are colinear or one is zero).'
      : 'Strict inequality (vectors are not colinear).';

    // Canvas sizing & clear
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Determine scale so vectors fit nicely
    const margin = 24;
    const halfW = (w - margin * 2) / 2;
    const halfH = (h - margin * 2) / 2;
    const maxVec = Math.max(1, uLen, vLen);
    const scale = 0.9 * Math.min(halfW, halfH) / maxVec;

    // Transform helpers
    const cx = w / 2; const cy = h / 2;
    const toX = (x) => cx + x * scale;
    const toY = (y) => cy - y * scale;

    // Draw axes
    ctx.save();
    ctx.strokeStyle = theme.axis;
    ctx.lineWidth = 1;
    line(cx - halfW, cy, cx + halfW, cy);
    line(cx, cy - halfH, cx, cy + halfH);
    ctx.restore();

    // Draw vector u
    drawVector(0, 0, ux, uy, theme.black);
    // Draw vector v
    drawVector(0, 0, vx, vy, theme.red);

    // Draw projection of v on u
    if (showProj.checked) {
      const [px, py] = project(vx, vy, ux, uy);
      drawVector(0, 0, px, py, theme.gold, [6, 4]);
      // Dashed connector from v to its projection on u
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = theme.gold;
      ctx.lineWidth = 1.2;
      line(toX(px), toY(py), toX(vx), toY(vy));
      ctx.restore();
    }

    // Angle arc between u and v
    drawAngleArc(ux, uy, vx, vy);

    function drawVector(x0, y0, x1, y1, color, dash) {
      ctx.save();
      if (dash) ctx.setLineDash(dash);
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 2.5;
      line(toX(x0), toY(y0), toX(x1), toY(y1));
      // Arrowhead
      const angle = Math.atan2(y1 - y0, x1 - x0);
      const ah = 8; // px arrowhead
      const ax = toX(x1) - Math.cos(angle) * ah;
      const ay = toY(y1) + Math.sin(angle) * ah * -1; // invert Y
      ctx.beginPath();
      ctx.moveTo(toX(x1), toY(y1));
      ctx.lineTo(ax + Math.cos(angle + Math.PI / 2) * 4, ay - Math.sin(angle + Math.PI / 2) * 4);
      ctx.lineTo(ax + Math.cos(angle - Math.PI / 2) * 4, ay - Math.sin(angle - Math.PI / 2) * 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function drawAngleArc(ux, uy, vx, vy) {
      const a1 = Math.atan2(uy, ux);
      const a2 = Math.atan2(vy, vx);
      let d = a2 - a1;
      while (d > Math.PI) d -= 2 * Math.PI;
      while (d < -Math.PI) d += 2 * Math.PI;
      const r = 22;
      ctx.save();
      ctx.strokeStyle = theme.black;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, -a1, -(a1 + d), d < 0);
      ctx.stroke();
      // Angle label
      const mid = a1 + d / 2;
      const lx = cx + Math.cos(mid) * (r + 12);
      const ly = cy - Math.sin(mid) * (r + 12);
      ctx.fillStyle = theme.black;
      ctx.font = '12px Source Sans Pro, Arial, sans-serif';
      const deg = Math.abs((d * 180) / Math.PI);
      ctx.fillText(`${round(deg, 1)}°`, lx - 10, ly + 4);
      ctx.restore();
    }

    function line(x1, y1, x2, y2) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  }

  function onInput() {
    updateLabels();
    draw();
  }

  function onRandomize() {
    uMag.value = (Math.random() * 5).toFixed(1);
    vMag.value = (Math.random() * 5).toFixed(1);
    uAng.value = String(Math.round(Math.random() * 360 - 180));
    vAng.value = String(Math.round(Math.random() * 360 - 180));
    onInput();
  }

  function onReset() {
    uMag.value = '3';
    uAng.value = '-20';
    vMag.value = '2.2';
    vAng.value = '55';
    lockEq.checked = false;
    showProj.checked = true;
    onInput();
  }

  // Event listeners
  [uMag, uAng, vMag, vAng, lockEq, showProj].forEach((el) => {
    el.addEventListener('input', onInput);
    el.addEventListener('change', onInput);
  });
  randomize.addEventListener('click', onRandomize);
  reset.addEventListener('click', onReset);

  // Initial render
  onInput();
})();


