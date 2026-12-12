const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");

const sliderA = document.getElementById("sliderA");
const sliderB = document.getElementById("sliderB");
const sliderH = document.getElementById("sliderH");
const valA = document.getElementById("valA");
const valB = document.getElementById("valB");
const valH = document.getElementById("valH");
const showRaysCheckbox = document.getElementById("showRays");

const state = {
  vpA_ratio: 0.15,
  vpB_ratio: 0.85,
  horizon_ratio: 0.28,
  showRays: true,
  dragging: null,
};

function intersect(p1, p2, p3, p4) {
  const denom = (p1.x - p2.x) * (p3.y - p4.y) - (p1.y - p2.y) * (p3.x - p4.x);
  if (Math.abs(denom) < 1e-6) return { x: p1.x, y: p1.y };
  const t =
    ((p1.x - p3.x) * (p3.y - p4.y) - (p1.y - p3.y) * (p3.x - p4.x)) / denom;
  return {
    x: p1.x + t * (p2.x - p1.x),
    y: p1.y + t * (p2.y - p1.y),
  };
}

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  draw();
}

function draw() {
  const w = canvas.getBoundingClientRect().width;
  const h = canvas.getBoundingClientRect().height;
  ctx.clearRect(0, 0, w, h);

  const horizonY = h * state.horizon_ratio;
  const vpA = { x: w * state.vpA_ratio, y: horizonY };
  const vpB = { x: w * state.vpB_ratio, y: horizonY };

  const centerX = w * 0.5;
  const frontTop = { x: centerX, y: h * 0.48 };
  const frontBot = { x: centerX, y: h * 0.8 };

  const distA = Math.max(40, centerX - vpA.x);
  const distB = Math.max(40, vpB.x - centerX);

  const leftSpan = Math.min(distA * 0.45, w * 0.16);
  const rightSpan = Math.min(distB * 0.45, w * 0.16);

  const leftX = centerX - leftSpan;
  const rightX = centerX + rightSpan;

  const leftTop = intersect(
    frontTop,
    vpA,
    { x: leftX, y: 0 },
    { x: leftX, y: h },
  );
  const leftBot = intersect(
    frontBot,
    vpA,
    { x: leftX, y: 0 },
    { x: leftX, y: h },
  );
  const rightTop = intersect(
    frontTop,
    vpB,
    { x: rightX, y: 0 },
    { x: rightX, y: h },
  );
  const rightBot = intersect(
    frontBot,
    vpB,
    { x: rightX, y: 0 },
    { x: rightX, y: h },
  );

  const backTop = intersect(leftTop, vpB, rightTop, vpA);
  const backBot = intersect(leftBot, vpB, rightBot, vpA);

  const showTopFace = horizonY < frontTop.y;
  const showBottomFace = horizonY > frontBot.y;

  if (state.showRays) {
    ctx.save();
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);

    ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
    [frontTop, frontBot, rightTop, rightBot].forEach((pt) => {
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.lineTo(vpA.x, vpA.y);
      ctx.stroke();
    });

    ctx.strokeStyle = "rgba(244, 114, 182, 0.35)";
    [frontTop, frontBot, leftTop, leftBot].forEach((pt) => {
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.lineTo(vpB.x, vpB.y);
      ctx.stroke();
    });
    ctx.restore();
  }

  if (showTopFace) {
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.moveTo(frontTop.x, frontTop.y);
    ctx.lineTo(leftTop.x, leftTop.y);
    ctx.lineTo(backTop.x, backTop.y);
    ctx.lineTo(rightTop.x, rightTop.y);
    ctx.closePath();
    ctx.fill();
  }

  if (showBottomFace) {
    ctx.fillStyle = "#0c4a6e";
    ctx.beginPath();
    ctx.moveTo(frontBot.x, frontBot.y);
    ctx.lineTo(leftBot.x, leftBot.y);
    ctx.lineTo(backBot.x, backBot.y);
    ctx.lineTo(rightBot.x, rightBot.y);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = "#0284c7";
  ctx.beginPath();
  ctx.moveTo(frontTop.x, frontTop.y);
  ctx.lineTo(leftTop.x, leftTop.y);
  ctx.lineTo(leftBot.x, leftBot.y);
  ctx.lineTo(frontBot.x, frontBot.y);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#0369a1";
  ctx.beginPath();
  ctx.moveTo(frontTop.x, frontTop.y);
  ctx.lineTo(rightTop.x, rightTop.y);
  ctx.lineTo(rightBot.x, rightBot.y);
  ctx.lineTo(frontBot.x, frontBot.y);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.moveTo(backTop.x, backTop.y);
  ctx.lineTo(backBot.x, backBot.y);

  if (!showTopFace) {
    ctx.moveTo(leftTop.x, leftTop.y);
    ctx.lineTo(backTop.x, backTop.y);
    ctx.lineTo(rightTop.x, rightTop.y);
  }
  if (!showBottomFace) {
    ctx.moveTo(leftBot.x, leftBot.y);
    ctx.lineTo(backBot.x, backBot.y);
    ctx.lineTo(rightBot.x, rightBot.y);
  }
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = "#e0f2fe";
  ctx.lineWidth = 2;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(frontTop.x, frontTop.y);
  ctx.lineTo(frontBot.x, frontBot.y);

  ctx.moveTo(frontTop.x, frontTop.y);
  ctx.lineTo(leftTop.x, leftTop.y);
  ctx.lineTo(leftBot.x, leftBot.y);
  ctx.lineTo(frontBot.x, frontBot.y);

  ctx.moveTo(frontTop.x, frontTop.y);
  ctx.lineTo(rightTop.x, rightTop.y);
  ctx.lineTo(rightBot.x, rightBot.y);
  ctx.lineTo(frontBot.x, frontBot.y);

  if (showTopFace) {
    ctx.moveTo(leftTop.x, leftTop.y);
    ctx.lineTo(backTop.x, backTop.y);
    ctx.lineTo(rightTop.x, rightTop.y);
  }
  if (showBottomFace) {
    ctx.moveTo(leftBot.x, leftBot.y);
    ctx.lineTo(backBot.x, backBot.y);
    ctx.lineTo(rightBot.x, rightBot.y);
  }
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(0, horizonY);
  ctx.lineTo(w, horizonY);
  ctx.stroke();

  ctx.fillStyle = "#facc15";
  ctx.font = "600 12px system-ui, sans-serif";
  const labelY = horizonY < 26 ? horizonY + 18 : horizonY - 8;
  ctx.fillText("ЛИНИЯ ГОРИЗОНТА (Уровень глаз)", 14, labelY);
  ctx.restore();

  drawVanishingPoint(vpA, "Точка A", "#38bdf8");
  drawVanishingPoint(vpB, "Точка B", "#f472b6");
}

function drawVanishingPoint(pt, label, color) {
  ctx.save();
  ctx.fillStyle = color + "33";
  ctx.beginPath();
  ctx.arc(pt.x, pt.y, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(pt.x, pt.y, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 13px system-ui, sans-serif";
  ctx.textAlign = "center";
  const textY = pt.y < 32 ? pt.y + 26 : pt.y - 18;
  ctx.fillText(label, pt.x, textY);
  ctx.restore();
}

sliderA.addEventListener("input", (e) => {
  state.vpA_ratio = parseFloat(e.target.value) / 100;
  valA.textContent = `${e.target.value}%`;
  draw();
});

sliderB.addEventListener("input", (e) => {
  state.vpB_ratio = parseFloat(e.target.value) / 100;
  valB.textContent = `${e.target.value}%`;
  draw();
});

sliderH.addEventListener("input", (e) => {
  state.horizon_ratio = parseFloat(e.target.value) / 100;
  valH.textContent = `${e.target.value}%`;
  draw();
});

showRaysCheckbox.addEventListener("change", (e) => {
  state.showRays = e.target.checked;
  draw();
});

function getPointerPos(e) {
  const rect = canvas.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  return { x: clientX - rect.left, y: clientY - rect.top };
}

canvas.addEventListener("mousedown", (e) => {
  const pos = getPointerPos(e);
  const w = canvas.getBoundingClientRect().width;
  const h = canvas.getBoundingClientRect().height;
  const horizonY = h * state.horizon_ratio;
  const vpAx = w * state.vpA_ratio;
  const vpBx = w * state.vpB_ratio;

  if (Math.hypot(pos.x - vpAx, pos.y - horizonY) < 25) state.dragging = "A";
  else if (Math.hypot(pos.x - vpBx, pos.y - horizonY) < 25)
    state.dragging = "B";
  else if (Math.abs(pos.y - horizonY) < 14) state.dragging = "H";
});

window.addEventListener("mousemove", (e) => {
  const pos = getPointerPos(e);
  const w = canvas.getBoundingClientRect().width;
  const h = canvas.getBoundingClientRect().height;
  const horizonY = h * state.horizon_ratio;

  if (!state.dragging) {
    const vpAx = w * state.vpA_ratio;
    const vpBx = w * state.vpB_ratio;
    if (
      Math.hypot(pos.x - vpAx, pos.y - horizonY) < 25 ||
      Math.hypot(pos.x - vpBx, pos.y - horizonY) < 25
    ) {
      canvas.style.cursor = "ew-resize";
    } else if (Math.abs(pos.y - horizonY) < 14) {
      canvas.style.cursor = "ns-resize";
    } else {
      canvas.style.cursor = "default";
    }
    return;
  }

  if (state.dragging === "A") {
    let pct = Math.max(3, Math.min(44, (pos.x / w) * 100));
    state.vpA_ratio = pct / 100;
    sliderA.value = pct.toFixed(1);
    valA.textContent = `${pct.toFixed(1)}%`;
  } else if (state.dragging === "B") {
    let pct = Math.max(56, Math.min(97, (pos.x / w) * 100));
    state.vpB_ratio = pct / 100;
    sliderB.value = pct.toFixed(1);
    valB.textContent = `${pct.toFixed(1)}%`;
  } else if (state.dragging === "H") {
    let pct = Math.max(8, Math.min(92, (pos.y / h) * 100));
    state.horizon_ratio = pct / 100;
    sliderH.value = pct.toFixed(1);
    valH.textContent = `${pct.toFixed(1)}%`;
  }
  draw();
});

window.addEventListener("mouseup", () => (state.dragging = null));
window.addEventListener("resize", resizeCanvas);
resizeCanvas();
