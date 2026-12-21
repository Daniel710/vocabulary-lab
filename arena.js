// Perspective projection with a static sky layer and camera-relative weapon.
const arena = (() => {
  const canvas = document.querySelector("canvas"),
    ctx = canvas.getContext("2d");
  const sky = document.createElement("canvas");
  let c = ctx,
    w,
    h,
    f,
    horizon,
    dpr,
    aimX = 0,
    aimY = 0,
    yaw = 0,
    pitch = 0,
    flash,
    particles = [],
    sightOn = false,
    locked = false,
    running = false,
    last = 0;
  const reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const cyan = "#60fff9",
    pink = "#ff479c";
  function rect(x, y, width, height, color) {
    c.fillStyle = color;
    c.fillRect(x, y, width, height);
  }
  function poly(color, ...points) {
    c.fillStyle = color;
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    c.fill();
  }
  function line(a, b, color, width = 1) {
    c.beginPath();
    c.moveTo(...a);
    c.lineTo(...b);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  function glow(x, y, r, color) {
    let g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "transparent");
    rect(x - r, y - r, 2 * r, 2 * r, g);
  }
  function resize() {
    w = innerWidth;
    h = innerHeight;
    f = Math.max(h * 0.85, w * 0.62);
    horizon = h * 0.57;
    dpr = Math.min(1.6, devicePixelRatio);
    sky.width = canvas.width = w * dpr;
    sky.height = canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    c = sky.getContext("2d");
    c.scale(dpr, dpr);
    let seed = 452;
    function rand() {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    }
    const bg = c.createLinearGradient(0, 0, 0, h);
    ["#060824", "#33136c", "#eb4598", "#23104f", "#060d25"].forEach((v, i) =>
      bg.addColorStop(i / 4, v),
    );
    rect(0, 0, w, h, bg);
    for (let i = 0; i < 500; i++)
      rect(rand() * w, rand() * horizon, rand() * 2, 1, "#fefcff88");
    let r = Math.min(h * 0.175, w * 0.22),
      x = w * 0.51,
      y = horizon - r * 0.95;
    glow(x, y, r * 2.5, "#ff4285");
    c.save();
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.clip();
    let sun = c.createLinearGradient(0, y - r, 0, y + r);
    sun.addColorStop(0, "#fff3ad");
    sun.addColorStop(0.42, "#ff9965");
    sun.addColorStop(1, "#ff1c99");
    for (let i = 0; i < 24; i++)
      rect(
        x - r,
        y - r + (i * r) / 12,
        2 * r,
        (r / 12) * (1.04 - i * 0.027),
        sun,
      );
    c.restore();
    for (let layer = 0; layer < 3; layer++) {
      for (let left = -5; left < w;) {
        let width = (12 + rand() * 36) * (1 + layer * 0.48);
        let edge = Math.min(1, (Math.abs(left + width / 2 - w * 0.51) / w) * 2);
        let top =
          horizon -
          h * (0.025 + rand() * (0.12 + edge * 0.48)) * (0.55 + layer * 0.21);
        if (layer === 2 && edge < 0.26) top += h * 0.09;
        let color = ["#793678", "#392568", "#130f38"][layer];
        rect(left, top, width, horizon - top + 4, color);
        rect(left + width * 0.24, top - 9, width * 0.4, 10, color);
        rect(left + width * 0.33, top - 32, 1, 32, color);
        rect(left + width * 0.33, top - 32, 2, 2, pink);
        for (let k = left + 4; k < left + width - 4; k += 6)
          for (let j = top + 6; j < horizon; j += 7)
            if (rand() < 0.34)
              rect(k, j, 3, 2, rand() > 0.6 ? "#79d7ff80" : "#ff94d970");
        left += width + rand() * 5;
      }
    }
    c = ctx;
    draw(performance.now());
  }
  function project(x, y, z) {
    return [w / 2 + ((x - yaw) / z) * f, horizon + ((pitch - y) / z) * f];
  }
  function city() {
    c.drawImage(sky, 0, 0, w, h);
    const p = project;
    for (let side of [-1, 1]) {
      let color = side === 1 ? pink : cyan;
      for (let i = 13; i >= 0; i--) {
        let z = 4 + i * 4,
          x = side * (5.2 + Math.sin(i * 23) * 0.9),
          high = 3 + Math.abs(Math.sin(i * 9.1)) * 7;
        let a = p(x, high, z),
          b = p(x, high, z + 3.7),
          d = p(x, -2, z),
          e = p(x, -2, z + 3.7);
        poly("#100e32", a, b, e, d);
        poly("#1a1544", a, p(x + side * 5, high, z), p(x + side * 5, -2, z), d);
        line(a, d, color, 1.8);
        line(a, b, "#bcabff");
        for (let j = 0.25; j < high + 1.6; j += 0.38) {
          line(
            p(x, high - j, z + 0.3),
            p(x, high - j, z + 3.5),
            j % 2 < 0.6 ? color : "#494485",
            Math.max(1, (f / z) * 0.065),
          );
        }
        if (i % 2 === 0) {
          let sign = p(x, high * 0.56, z);
          glow(...sign, 60, color + "66");
          line(sign, p(x, high * 0.56 - 2, z), color, (f / z) * 0.17);
        }
      }
    }
    const ground = c.createLinearGradient(0, horizon, 0, h);
    ground.addColorStop(0, "#621950");
    ground.addColorStop(0.28, "#131438");
    ground.addColorStop(1, "#04091d");
    rect(0, horizon, w, h, ground);
    for (let k = -14; k <= 14; k++)
      line(p(k, -1.7, 120), p(k, -1.7, 1), "#6450bb88", 1.3);
    for (let z = 3; z <= 70; z += 1.35)
      line(p(-22, -1.7, z), p(22, -1.7, z), "#8058d699", 1);
    for (let s of [-1, 1]) {
      let color = s > 0 ? pink : cyan;
      for (let j = 20; j > 0; j--) {
        let z = j * 3;
        poly(
          "#14152e",
          p(s * 3.3, -1.7, z),
          p(s * 3.3, -1.7, z + 3),
          p(s * 3.3, -1, z + 3),
          p(s * 3.3, -1, z),
        );
        line(p(s * 3.3, -1, z), p(s * 3.3, -1, z + 3), color, 3);
        line(p(s * 2.6, -1.69, z), p(s * 2.6, -1.69, z + 2.6), color, 3);
        glow(...p(s * 2.6, -1.69, z), (f / z) * 0.55, color + "55");
      }
    }
  }
  // Layered barrel, sight, cooling fins and stock in local weapon coordinates.
  function gun(t, kick) {
    c.save();
    let scale = Math.min(h / 660, w / 620);
    // Pivot at the stock. The artwork runs diagonally from muzzle to grip.
    const gripX = w * (0.54 + aimX * 0.34),
      gripY = h - scale * 8;
    const targetX = w * (aimX + 0.5),
      targetY = h * (aimY + 0.5);
    const angle = Math.atan2(gripY - targetY, gripX - targetX);
    const reach = Math.min(
      196 * scale,
      Math.hypot(gripX - targetX, gripY - targetY) * 0.82,
    );
    const recoil = kick * scale * 22;
    const sway = reduced ? 0 : Math.sin(t / 530) * scale * 2;
    c.translate(gripX, gripY);
    c.rotate(angle);
    c.translate(-reach + recoil + sway, 0);
    c.rotate(-Math.atan2(165, 134));
    c.scale(scale, scale);
    let muzzle = c.getTransform().transformPoint(new DOMPoint());
    poly(
      "#05081c",
      [0, 6],
      [29, 0],
      [210, 160],
      [230, 340],
      [65, 340],
      [-10, 44],
    );
    poly("#293363", [-10, 44], [0, 6], [21, 9], [109, 125], [76, 170]);
    poly("#151735", [24, 4], [50, 9], [241, 148], [214, 214], [97, 121]);
    poly("#565c98", [0, 6], [27, -4], [53, 7], [25, 16]);
    poly("#111329", [25, 16], [53, 7], [161, 77], [102, 102]);
    line([29, 16], [103, 99], cyan, 4);
    line([1, 27], [64, 127], "#987aff", 4);
    for (let i = 0; i < 5; i++)
      line([62 + i * 12, 22 + i * 8], [45 + i * 12, 30 + i * 10], "#4862a3", 5);
    poly(
      "#090d23",
      [68, 77],
      [110, 56],
      [179, 91],
      [252, 173],
      [144, 223],
      [76, 128],
    );
    poly("#3e497f", [68, 77], [110, 56], [157, 79], [104, 109]);
    poly("#202c58", [104, 109], [157, 79], [257, 163], [163, 225]);
    poly("#59659b", [68, 77], [104, 109], [163, 225], [112, 193]);
    poly("#090e28", [122, 112], [158, 92], [226, 151], [167, 193]);
    for (let i = 0; i < 4; i++)
      line([136 + i * 10, 114 + i * 13], [158 + i * 14, 101 + i * 12], cyan, 5);
    line([83, 106], [146, 217], pink, 4);
    poly(
      "#121332",
      [58, 72],
      [56, 42],
      [81, 30],
      [104, 42],
      [108, 70],
      [81, 83],
    );
    poly("#173758", [64, 64], [63, 46], [82, 37], [97, 46], [99, 63], [80, 73]);
    line([64, 46], [82, 37], cyan, 3);
    line([82, 37], [97, 46], cyan, 3);
    rect(80, 52, 4, 4, pink);
    glow(82, 54, 16, pink + "aa");
    glow(157, 129, 60, "#29eaff55");
    c.restore();
    return [muzzle.x / dpr, muzzle.y / dpr];
  }
  function draw(t) {
    if (!reduced) yaw += (aimX * 0.46 - yaw) * 0.15;
    if (!reduced) pitch += (aimY * 0.18 - pitch) * 0.15;
    city();
    let elapsed = flash ? t - flash.t : 1000,
      kick = Math.max(0, 1 - elapsed / 180);
    let muzzle = gun(t, kick);
    if (running && sightOn) {
      const point = [w * (aimX + 0.5), h * (aimY + 0.5)];
      line(muzzle, point, locked ? "#61ffbbaa" : "#ff4f9688", 2);
      line(muzzle, point, "#fff9", 0.65);
      glow(...point, 18, locked ? "#65ffaacc" : "#ff3377aa");
    }
    if (kick) {
      c.globalAlpha = kick;
      let end = [flash.x, flash.y];
      line(muzzle, end, flash.color, 8);
      line(muzzle, end, "white", 2);
      glow(...muzzle, 65, cyan);
      glow(...end, 85, flash.color);
      c.globalAlpha = 1;
    }
    particles = particles.filter((a) => {
      let dt = (t - a.t) / 620;
      if (dt >= 1) return false;
      c.globalAlpha = 1 - dt;
      let x = a.x + a.vx * dt,
        y = a.y + a.vy * dt + 170 * dt * dt;
      poly(a.color, [x, y], [x + a.vx * 0.08, y + 4], [x + 4, y + 10]);
      c.globalAlpha = 1;
      return true;
    });
  }
  function frame(t) {
    if (!running) return;
    if (t - last > 30) {
      draw(t);
      last = t;
    }
    requestAnimationFrame(frame);
  }
  window.addEventListener("resize", resize);
  resize();
  return {
    aim(x, y, on, over) {
      aimX = x / w - 0.5;
      aimY = y / h - 0.5;
      sightOn = on;
      locked = over;
    },
    play(on) {
      if (on === running) return;
      running = on;
      if (on) requestAnimationFrame(frame);
      else {
        flash = null;
        particles = [];
        draw(performance.now());
      }
    },
    fire(x, y, ok) {
      let t = performance.now(),
        color = ok ? cyan : pink;
      flash = { x, y, t, color };
      if (!reduced)
        for (let i = 0; i < 32; i++)
          particles.push({
            x,
            y,
            t,
            color: i % 3 ? color : "white",
            vx: Math.random() * 350 - 175,
            vy: Math.random() * 300 - 245,
          });
    },
  };
})();
