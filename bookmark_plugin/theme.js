/* ---------- 整体页面调色：快速色、色板数据、不透明度 ---------- */
const QUICK_COLORS = [
  { name: "樱花粉", hex: "#FF8DC5" },
  { name: "薰衣草紫", hex: "#DAC3FC" },
  { name: "抹茶绿", hex: "#B7D28D" },
  { name: "柠檬黄", hex: "#E7F3B0" },
  { name: "海洋蓝", hex: "#B8F1ED" }
];

const PALETTES = [
  { name: "1. 马卡龙色系（Macaron）", colors: [
    { name: "樱花粉", en: "Sakura Pink", hex: "#FF8DC5", rgb: "255,141,197" },
    { name: "草莓奶霜", en: "Strawberry Cream", hex: "#F16D7A", rgb: "241,109,122" },
    { name: "玫瑰粉", en: "Rose Pink", hex: "#E27386", rgb: "226,115,134" },
    { name: "马卡龙粉", en: "Macaron Pink", hex: "#F1B8E4", rgb: "241,184,228" },
    { name: "薰衣草紫", en: "Lavender", hex: "#DAC3FC", rgb: "218,195,252" },
    { name: "杏仁饼紫", en: "Almond Purple", hex: "#D9B8F1", rgb: "217,184,241" },
    { name: "抹茶绿", en: "Matcha", hex: "#B7D28D", rgb: "183,210,141" },
    { name: "薄荷绿", en: "Mint", hex: "#B5EAD7", rgb: "181,234,215" },
    { name: "柠檬黄", en: "Lemon", hex: "#E7F3B0", rgb: "231,243,176" },
    { name: "海洋蓝", en: "Ocean Blue", hex: "#B8F1ED", rgb: "184,241,237" }
  ]},
  { name: "2. 莫兰迪色系（Morandi）", colors: [
    { name: "雾霾蓝", en: "", hex: "#A3B8CC", rgb: "163,184,204" },
    { name: "烟灰粉", en: "", hex: "#C9A9A6", rgb: "201,169,166" },
    { name: "燕麦色", en: "", hex: "#E0DACC", rgb: "224,218,204" },
    { name: "奶茶色", en: "", hex: "#C8B6A6", rgb: "200,182,166" },
    { name: "豆沙红", en: "", hex: "#B5857E", rgb: "181,133,126" },
    { name: "灰绿", en: "", hex: "#B8D2C7", rgb: "184,210,199" },
    { name: "灰紫", en: "", hex: "#B6A2DE", rgb: "182,162,222" },
    { name: "驼色", en: "", hex: "#BFA188", rgb: "191,161,136" },
    { name: "灰蓝（深）", en: "", hex: "#516B91", rgb: "81,107,145" }
  ]},
  { name: "3. 奶油系（Cream / Milky）", colors: [
    { name: "奶白色", en: "Milky White", hex: "#FAF9F6", rgb: "250,249,246" },
    { name: "奶油色", en: "Cream", hex: "#FFFDD0", rgb: "255,253,208" },
    { name: "奶油白", en: "Buttery White", hex: "#FEFCED", rgb: "254,252,237" },
    { name: "汝窑（粉调奶油白）", en: "", hex: "#F5F0E6", rgb: "245,240,230" },
    { name: "燕麦色", en: "Oat", hex: "#E8DCC8", rgb: "232,220,200" },
    { name: "奶咖色", en: "Milk Coffee", hex: "#D8C3A5", rgb: "216,195,165" },
    { name: "香槟色", en: "Champagne", hex: "#F7E7CE", rgb: "247,231,206" },
    { name: "焦糖色", en: "Caramel", hex: "#C68B59", rgb: "198,139,89" }
  ]},
  { name: "4. 粉彩系（Pastel）", colors: [
    { name: "柔粉", en: "Soft Pink", hex: "#FFB6C1", rgb: "255,182,193" },
    { name: "薄荷绿", en: "Mint", hex: "#98D8C8", rgb: "152,216,200" },
    { name: "薰衣草紫", en: "Lavender", hex: "#C8A2C8", rgb: "200,162,200" },
    { name: "浅奶油色", en: "Light Cream", hex: "#FFF8E7", rgb: "255,248,231" },
    { name: "黄油黄", en: "Butter Yellow", hex: "#FFFACD", rgb: "255,250,205" },
    { name: "天蓝", en: "Sky Blue", hex: "#BEE3F8", rgb: "190,227,248" },
    { name: "纯白", en: "White", hex: "#FFFFFF", rgb: "255,255,255" }
  ]},
  { name: "5. 亚洲轻色系", colors: [
    { name: "米白", en: "Rice White", hex: "#F5F5F0", rgb: "245,245,240" },
    { name: "月白", en: "Moon White", hex: "#D6ECF0", rgb: "214,236,240" },
    { name: "雾灰", en: "Mist Grey", hex: "#D3D4CC", rgb: "211,212,204" },
    { name: "藕粉", en: "Lotus Pink", hex: "#EDD1D8", rgb: "237,209,216" },
    { name: "豆青", en: "Bean Green", hex: "#B8D2C7", rgb: "184,210,199" },
    { name: "茶褐", en: "Tea Brown", hex: "#A29988", rgb: "162,153,136" },
    { name: "雪青", en: "Snow Blue-Purple", hex: "#B0A4E3", rgb: "176,164,227" },
    { name: "丁香色", en: "Lilac", hex: "#CCA4E3", rgb: "204,164,227" }
  ]},
  { name: "6. 冰淇淋色系（Ice Cream）", colors: [
    { name: "玫瑰石英粉", en: "Rose Quartz", hex: "#F7CAC9", rgb: "247,202,201" },
    { name: "宁静蓝", en: "Serenity", hex: "#92A8D1", rgb: "146,168,209" },
    { name: "薄荷绿", en: "", hex: "#A8E6CF", rgb: "168,230,207" },
    { name: "抹茶绿", en: "", hex: "#C5E1A5", rgb: "197,225,165" },
    { name: "香芋紫", en: "", hex: "#D1C4E9", rgb: "209,196,233" },
    { name: "樱花粉", en: "", hex: "#FFD3E0", rgb: "255,211,224" },
    { name: "柠檬黄", en: "", hex: "#FFF9C4", rgb: "255,249,196" }
  ]},
  { name: "7. 雾霾色系", colors: [
    { name: "雾霾蓝", en: "", hex: "#A3B8CC", rgb: "163,184,204" },
    { name: "烟灰粉", en: "", hex: "#C9A9A6", rgb: "201,169,166" },
    { name: "豆沙绿", en: "", hex: "#B7C4A8", rgb: "183,196,168" },
    { name: "雾霾紫", en: "", hex: "#B8AEC8", rgb: "184,174,200" },
    { name: "雾霾灰", en: "", hex: "#C8C8C4", rgb: "200,200,196" },
    { name: "雾霾黄（奶咖灰）", en: "", hex: "#D6CDBF", rgb: "214,205,191" }
  ]},
  { name: "8. 洛可可色系（Rococo）", colors: [
    { name: "洛可可粉", en: "", hex: "#F8D9E8", rgb: "248,217,232" },
    { name: "薄荷绿", en: "", hex: "#C7E9D0", rgb: "199,233,208" },
    { name: "象牙白", en: "Ivory", hex: "#FFFFF0", rgb: "255,255,240" },
    { name: "金黄", en: "Gold", hex: "#D4AF37", rgb: "212,175,55" },
    { name: "香槟色", en: "Champagne", hex: "#F7E7CE", rgb: "247,231,206" },
    { name: "粉蓝", en: "Powder Blue", hex: "#C6DBEF", rgb: "198,219,239" },
    { name: "淡鹅黄", en: "Pale Yellow", hex: "#FAE7B5", rgb: "250,231,181" }
  ]}
];

const THEME_KEY = "bk-theme";
const themeState = {
  color: null,
  alpha: 0.6,
  name: "",
  bg: { data: null, name: "", dim: 0.35, on: false }
};

function loadTheme() {
  try {
    const raw = localStorage.getItem(THEME_KEY);
    if (!raw) return;
    const o = JSON.parse(raw);
    if (typeof o.color === "string" && /^#[0-9a-f]{6}$/i.test(o.color)) themeState.color = o.color;
    if (typeof o.alpha === "number" && isFinite(o.alpha)) themeState.alpha = Math.min(1, Math.max(0, o.alpha));
    if (typeof o.name === "string") themeState.name = o.name;
    if (o.bg && typeof o.bg === "object") {
      if (typeof o.bg.data === "string" && /^data:image\//.test(o.bg.data)) themeState.bg.data = o.bg.data;
      if (typeof o.bg.name === "string") themeState.bg.name = o.bg.name;
      if (typeof o.bg.dim === "number" && isFinite(o.bg.dim)) themeState.bg.dim = Math.min(1, Math.max(0, o.bg.dim));
      if (typeof o.bg.on === "boolean") themeState.bg.on = o.bg.on;
    }
  } catch (e) {}
}

function saveTheme() {
  try {
    localStorage.setItem(THEME_KEY, JSON.stringify(themeState));
    return true;
  } catch (e) {
    return false;
  }
}

function applyTheme() {
  const body = document.body;
  const themed = !!themeState.color;
  body.classList.toggle("themed", themed);
  if (!themed) {
    body.style.removeProperty("--theme");
    for (const k of ["--tint-strong", "--tint-mid", "--tint-soft", "--tint-faint"]) {
      body.style.removeProperty(k);
    }
  } else {
    body.style.setProperty("--theme", themeState.color);
    const a = themeState.alpha;
    const pct = v => (a * v).toFixed(1) + "%";
    body.style.setProperty("--tint-strong", pct(55));
    body.style.setProperty("--tint-mid", pct(30));
    body.style.setProperty("--tint-soft", pct(22));
    body.style.setProperty("--tint-faint", pct(10));
  }
  updateSwatches();
  updateThemeCurrent();
  applyBg();
}

function setTheme(hex, name) {
  themeState.color = hex;
  themeState.name = name || "";
  applyTheme();
  saveTheme();
}

function clearTheme() {
  themeState.color = null;
  themeState.name = "";
  applyTheme();
  saveTheme();
}

/* ---------- 顶部调色入口：5 个快速色点 ---------- */
const swatchWrap = document.getElementById("quick-swatches");

for (const c of QUICK_COLORS) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "swatch";
  b.style.setProperty("--c", c.hex);
  b.dataset.color = c.hex;
  b.title = `${c.name} ${c.hex}`;
  b.setAttribute("aria-label", c.name);
  b.addEventListener("click", () => {
    if (themeState.color && themeState.color.toUpperCase() === c.hex.toUpperCase()) {
      clearTheme();
      if (typeof toast === "function") toast("已恢复默认配色");
    } else {
      setTheme(c.hex, c.name);
      if (typeof toast === "function") toast(`已切换：${c.name}`);
    }
  });
  swatchWrap.appendChild(b);
}

function updateSwatches() {
  for (const b of swatchWrap.querySelectorAll(".swatch")) {
    const on = !!themeState.color && b.dataset.color.toUpperCase() === themeState.color.toUpperCase();
    b.classList.toggle("active", on);
  }
}

/* ---------- 调色盘图标：设置菜单 ---------- */
const themeDlg = document.getElementById("theme-dlg");
const themeGroups = document.getElementById("theme-groups");
const themeCurrent = document.getElementById("theme-current");

function renderThemeGroups() {
  const frag = document.createDocumentFragment();
  for (const group of PALETTES) {
    const sec = document.createElement("section");
    sec.className = "theme-group";
    const h = document.createElement("h4");
    h.textContent = group.name;
    sec.appendChild(h);
    const grid = document.createElement("div");
    grid.className = "theme-grid";
    for (const c of group.colors) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tile";
      const on = !!themeState.color && themeState.color.toUpperCase() === c.hex.toUpperCase();
      if (on) b.classList.add("active");
      b.title = c.en ? `${c.name} ${c.en} ${c.hex}` : `${c.name} ${c.hex}`;
      const chip = document.createElement("span");
      chip.className = "tile-chip";
      chip.style.background = c.hex;
      const txt = document.createElement("span");
      txt.className = "tile-txt";
      const nm = document.createElement("span");
      nm.className = "tile-name";
      nm.textContent = c.name;
      const val = document.createElement("span");
      val.className = "tile-val";
      val.textContent = `${c.hex} · RGB ${c.rgb}`;
      txt.append(nm, val);
      b.append(chip, txt);
      b.addEventListener("click", () => {
        setTheme(c.hex, c.name);
        themeDlg.close();
        if (typeof toast === "function") toast(`已切换：${c.name}`);
      });
      grid.appendChild(b);
    }
    sec.appendChild(grid);
    frag.appendChild(sec);
  }
  themeGroups.replaceChildren(frag);
}

function updateThemeCurrent() {
  if (!themeState.color) {
    themeCurrent.textContent = "当前：默认配色";
  } else {
    themeCurrent.textContent =
      `当前：${themeState.name || "自定义"} ${themeState.color} · 不透明度 ${Math.round(themeState.alpha * 100)}%`;
  }
}

document.getElementById("btn-theme").addEventListener("click", () => {
  renderThemeGroups();
  syncHslFromTheme();
  themeDlg.showModal();
});
document.getElementById("theme-close").addEventListener("click", () => themeDlg.close());
themeDlg.addEventListener("click", e => {
  if (e.target === themeDlg) themeDlg.close();
});
document.getElementById("theme-reset").addEventListener("click", () => {
  clearTheme();
  renderThemeGroups();
  if (typeof toast === "function") toast("已恢复默认配色");
});

/* ---------- 自定义 HSL 调色 ---------- */
const hslH = document.getElementById("hsl-h");
const hslS = document.getElementById("hsl-s");
const hslL = document.getElementById("hsl-l");
const hslHv = document.getElementById("hsl-hv");
const hslSv = document.getElementById("hsl-sv");
const hslLv = document.getElementById("hsl-lv");
const hslPreview = document.getElementById("hsl-preview");
const hslHex = document.getElementById("hsl-hex");

function hslToHex(h, s, l) {
  s /= 100;
  l /= 100;
  const k = n => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const to = x => Math.round(255 * x).toString(16).padStart(2, "0");
  return "#" + to(f(0)) + to(f(8)) + to(f(4));
}

function hexToHsl(hex) {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function updateHslPreview() {
  const h = Number(hslH.value);
  const s = Number(hslS.value);
  const l = Number(hslL.value);
  const hex = hslToHex(h, s, l);
  hslHv.textContent = String(h);
  hslSv.textContent = s + "%";
  hslLv.textContent = l + "%";
  hslPreview.style.background = hex;
  hslHex.textContent = hex.toUpperCase();
  // 三条滑块各自的轨道渐变，让取值范围一目了然
  hslH.style.setProperty("--track", "linear-gradient(90deg, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)");
  hslS.style.setProperty("--track", `linear-gradient(90deg, hsl(${h} 0% ${l}%), hsl(${h} 100% ${l}%))`);
  hslL.style.setProperty("--track", `linear-gradient(90deg, hsl(${h} ${s}% 0%), hsl(${h} ${s}% 50%), hsl(${h} ${s}% 100%))`);
  return hex;
}

function syncHslFromTheme() {
  const cur = themeState.color ? hexToHsl(themeState.color) : { h: 180, s: 70, l: 80 };
  hslH.value = String(cur.h);
  hslS.value = String(cur.s);
  hslL.value = String(cur.l);
  updateHslPreview();
}

function onHslInput() {
  const hex = updateHslPreview();
  setTheme(hex, "自定义 HSL");
}

hslH.addEventListener("input", onHslInput);
hslS.addEventListener("input", onHslInput);
hslL.addEventListener("input", onHslInput);

/* ---------- 本地图片背景 ---------- */
const bgPick = document.getElementById("bg-pick");
const bgClear = document.getElementById("bg-clear");
const bgFile = document.getElementById("bg-file");
const bgOn = document.getElementById("bg-on");
const bgDim = document.getElementById("bg-dim");
const bgDimv = document.getElementById("bg-dimv");
const bgPreview = document.getElementById("bg-preview");
const bgName = document.getElementById("bg-name");

function applyBg() {
  const body = document.body;
  const bg = themeState.bg;
  const on = !!(bg && bg.data && bg.on);
  body.classList.toggle("has-bg", on);
  if (on) {
    body.style.setProperty("--bg-image", `url("${bg.data.replace(/"/g, "%22")}")`);
    body.style.setProperty("--bg-dim", String(bg.dim));
  } else {
    body.style.removeProperty("--bg-image");
  }
  syncBgUI();
}

function syncBgUI() {
  const bg = themeState.bg;
  const has = !!(bg && bg.data);
  bgOn.checked = has && !!bg.on;
  bgOn.disabled = !has;
  bgClear.disabled = !has;
  bgDim.disabled = !has;
  const v = Math.round((bg ? bg.dim : 0.35) * 100);
  bgDim.value = String(v);
  bgDimv.textContent = v + "%";
  bgDim.style.setProperty("--track", `linear-gradient(90deg, transparent, ${has ? "var(--accent)" : "var(--sub)"})`);
  if (has) {
    bgPreview.classList.add("has");
    bgPreview.style.backgroundImage = `url("${bg.data.replace(/"/g, "%22")}")`;
    bgPreview.textContent = "";
    bgName.textContent = bg.name ? `已选：${bg.name}` : "已选择本地图片";
  } else {
    bgPreview.classList.remove("has");
    bgPreview.style.backgroundImage = "";
    bgPreview.textContent = "未选择图片";
    bgName.textContent = "图片只保存在本机浏览器，不会上传";
  }
}

// 本地图片压缩为缩小后的 JPEG dataURL，避免撑爆 localStorage
function readImageFile(file, cb) {
  const reader = new FileReader();
  reader.onerror = () => cb(null);
  reader.onload = () => {
    const img = new Image();
    img.onerror = () => cb(null);
    img.onload = () => {
      const max = 1600;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const cv = document.createElement("canvas");
      cv.width = w;
      cv.height = h;
      const ctx = cv.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      let q = 0.82;
      let data = cv.toDataURL("image/jpeg", q);
      while (data.length > 1.5e6 && q > 0.4) {
        q -= 0.12;
        data = cv.toDataURL("image/jpeg", q);
      }
      cb(data, w, h);
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

bgPick.addEventListener("click", () => bgFile.click());

bgFile.addEventListener("change", () => {
  const file = bgFile.files && bgFile.files[0];
  bgFile.value = "";
  if (!file) return;
  if (!/^image\//.test(file.type)) {
    if (typeof toast === "function") toast("请选择图片文件");
    return;
  }
  readImageFile(file, data => {
    if (!data) {
      if (typeof toast === "function") toast("图片读取失败，换一张试试");
      return;
    }
    const prev = Object.assign({}, themeState.bg);
    themeState.bg = { data, name: file.name, dim: prev.dim, on: true };
    if (!saveTheme()) {
      themeState.bg = prev;
      applyBg();
      if (typeof toast === "function") toast("图片太大，浏览器存储空间不足，换一张小一点的");
      return;
    }
    applyBg();
    if (typeof toast === "function") toast("已设为页面背景");
  });
});

bgOn.addEventListener("change", () => {
  if (!themeState.bg.data) return;
  themeState.bg.on = bgOn.checked;
  saveTheme();
  applyBg();
});

bgDim.addEventListener("input", () => {
  themeState.bg.dim = Number(bgDim.value) / 100;
  bgDimv.textContent = bgDim.value + "%";
  applyBg();
  saveTheme();
});

bgClear.addEventListener("click", () => {
  themeState.bg = { data: null, name: "", dim: themeState.bg.dim, on: false };
  saveTheme();
  applyBg();
  if (typeof toast === "function") toast("已清除背景图片");
});

/* ---------- 最右侧调节图标：不透明度 ---------- */
const opPop = document.getElementById("opacity-pop");
const opRange = document.getElementById("op-range");
const opVal = document.getElementById("op-val");
const btnOpacity = document.getElementById("btn-opacity");

function syncOpacityUI() {
  const v = Math.round(themeState.alpha * 100);
  opRange.value = String(v);
  opVal.textContent = v + "%";
}

btnOpacity.addEventListener("click", e => {
  e.stopPropagation();
  if (!opPop.hidden) {
    opPop.hidden = true;
    btnOpacity.classList.remove("active");
    return;
  }
  syncOpacityUI();
  opPop.hidden = false;
  const r = btnOpacity.getBoundingClientRect();
  const w = opPop.offsetWidth;
  opPop.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.right - w)) + "px";
  opPop.style.top = (r.bottom + 8) + "px";
  btnOpacity.classList.add("active");
});

opRange.addEventListener("input", () => {
  themeState.alpha = Number(opRange.value) / 100;
  opVal.textContent = opRange.value + "%";
  applyTheme();
  saveTheme();
});

document.addEventListener("click", e => {
  if (opPop.hidden) return;
  if (e.target.closest("#opacity-pop") || e.target.closest("#btn-opacity")) return;
  opPop.hidden = true;
  btnOpacity.classList.remove("active");
});

/* ---------- 初始化 ---------- */
loadTheme();
applyTheme();
syncOpacityUI();
syncHslFromTheme();
