const treeEl = document.getElementById("tree");
const crumbEl = document.getElementById("crumb");
const statusEl = document.getElementById("status");
const app = document.getElementById("app");
const q = document.getElementById("q");
const menuEl = document.getElementById("menu");
const toastEl = document.getElementById("toast");
const dlg = document.getElementById("dlg");
const dlgForm = document.getElementById("dlg-form");
const dlgTitle = document.getElementById("dlg-title");
const dlgMsg = document.getElementById("dlg-msg");
const lblTitle = document.getElementById("lbl-title");
const rowTitle = document.getElementById("row-title");
const rowUrl = document.getElementById("row-url");
const fTitle = document.getElementById("f-title");
const fUrl = document.getElementById("f-url");
const dlgCancel = document.getElementById("dlg-cancel");
const okBtn = document.getElementById("dlg-ok");
const selbar = document.getElementById("selbar");
const selcount = document.getElementById("selcount");
const selclear = document.getElementById("selclear");
const selectedCards = new Set();

let root = null;
let selectedId = null;
let initialized = false;
const nodes = new Map();
const parentOf = new Map();
const expanded = new Set();
const stats = new Map();
let dragState = null;

function isFolder(n) { return !!n && Array.isArray(n.children); }
function foldersOf(node) { return (node.children || []).filter(isFolder); }
function bookmarksOf(node) {
  return (node.children || [])
    .filter(c => c.url)
    .map(c => ({
      id: c.id,
      parentId: parentOf.get(c.id),
      title: c.title || c.url,
      url: c.url
    }));
}

function index(node, parent) {
  nodes.set(node.id, node);
  parentOf.set(node.id, parent ? parent.id : null);
  for (const c of node.children || []) index(c, node);
}

// 递归统计：子文件夹数（不含自身）与书签数（含所有子孙）
function computeStats(node) {
  let folders = 0;
  let bookmarks = 0;
  for (const c of node.children || []) {
    if (c.url) {
      bookmarks++;
    } else if (c.children) {
      const s = computeStats(c);
      folders += 1 + s.folders;
      bookmarks += s.bookmarks;
    }
  }
  const s = { folders, bookmarks };
  stats.set(node.id, s);
  return s;
}

function pathNodes(node) {
  const parts = [];
  let cur = node;
  while (cur && cur.id !== "0") {
    parts.unshift({ id: cur.id, title: cur.title || "未命名" });
    cur = nodes.get(parentOf.get(cur.id));
  }
  return parts;
}

function pathOf(node) {
  return pathNodes(node).map(p => p.title);
}

function isTopLevel(id) { return parentOf.get(id) === "0"; }

function isInside(id, ancestorId) {
  let cur = id;
  while (cur) {
    if (cur === ancestorId) return true;
    cur = parentOf.get(cur);
  }
  return false;
}

function hostOf(url) {
  try {
    const u = new URL(url);
    return u.hostname || u.protocol.replace(":", "");
  } catch {
    return "";
  }
}

function iconFor(url) {
  if (!/^https?:\/\//i.test(url)) return "";
  return chrome.runtime.getURL("/_favicon/") +
    "?pageUrl=" + encodeURIComponent(url) + "&size=32";
}

/* ---------- 左侧目录树 ---------- */
function renderTree() {
  const ul = document.createElement("ul");
  ul.className = "tree";
  for (const f of foldersOf(root)) ul.appendChild(treeItem(f));
  treeEl.replaceChildren(ul);
}

function treeItem(node) {
  const li = document.createElement("li");
  const kids = foldersOf(node);
  const isOpen = expanded.has(node.id);

  const row = document.createElement("div");
  row.className = "row" + (node.id === selectedId ? " active" : "");

  const caret = document.createElement("button");
  caret.type = "button";
  caret.className = "caret" + (kids.length ? "" : " hidden") + (isOpen ? " open" : "");
  caret.textContent = "▸";
  caret.setAttribute("aria-label", isOpen ? "折叠" : "展开");
  caret.addEventListener("click", e => {
    e.stopPropagation();
    if (expanded.has(node.id)) expanded.delete(node.id);
    else expanded.add(node.id);
    renderTree();
  });

  const name = document.createElement("span");
  name.className = "name";
  name.textContent = node.title || "未命名";

  const count = document.createElement("span");
  count.className = "count";
  const n = (stats.get(node.id) || { bookmarks: 0 }).bookmarks;
  count.textContent = n ? String(n) : "";

  row.append(caret, name, count);
  row.addEventListener("click", () => selectFolder(node.id));

  row.addEventListener("contextmenu", e => {
    e.preventDefault();
    const top = isTopLevel(node.id);
    const items = [
      { label: "全部打开", run: () => openAllBookmarks(node) },
      { sep: true },
      { label: "新建书签", run: () => openDialog("bookmark", { parentId: node.id }) },
      { label: "新建文件夹", run: () => openDialog("folder", { parentId: node.id }) }
    ];
    if (!top) {
      items.push(
        { sep: true },
        { label: "重命名", run: () => openDialog("rename", { id: node.id, title: node.title || "" }) },
        { label: "删除", run: () => openDialog("del-folder", { id: node.id, title: node.title || "未命名" }) }
      );
    }
    showMenu(e.clientX, e.clientY, `在「${node.title || "未命名"}」中`, items);
  });

  // 拖动排序 / 移动（顶层文件夹不可拖）
  if (!isTopLevel(node.id)) {
    row.draggable = true;
    row.addEventListener("dragstart", e => {
      dragState = { type: "folder", id: node.id };
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", node.id);
    });
    row.addEventListener("dragend", endDrag);
  }
  row.addEventListener("dragover", e => {
    if (!dragState) return;
    if (dragState.type === "folder") {
      if (dragState.id === node.id) return;
      if (isInside(node.id, dragState.id)) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      const r = row.getBoundingClientRect();
      const y = (e.clientY - r.top) / r.height;
      let pos = y < 0.3 ? "before" : y > 0.7 ? "after" : "into";
      if (pos !== "into" && isTopLevel(node.id)) pos = "into";
      clearDropMarks();
      row.classList.add("drop-" + pos);
      row.dataset.dropPos = pos;
      return;
    }
    // 卡片（单个或已多选）拖到目录树节点：整行作为「移入」目标
    if (dragState.type === "bookmarks" || dragState.type === "bookmark") {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      clearDropMarks();
      row.classList.add("drop-into");
      row.dataset.dropPos = "into";
    }
  });
  row.addEventListener("drop", async e => {
    if (!dragState) return;
    if (dragState.type === "bookmarks" || dragState.type === "bookmark") {
      e.preventDefault();
      e.stopPropagation();
      const ids = dragState.type === "bookmarks" ? dragState.ids.slice() : [dragState.id];
      const targetId = node.id;
      const targetTitle = node.title || "未命名";
      expanded.add(targetId);
      endDrag();
      await moveBookmarksToFolder(ids, targetId);
      clearSelection();
      await load();
      if (typeof toast === "function") toast(`已移动 ${ids.length} 项到「${targetTitle}」`);
      return;
    }
    if (dragState.type !== "folder") return;
    e.preventDefault();
    e.stopPropagation();
    const pos = row.dataset.dropPos || "into";
    const dragId = dragState.id;
    let targetParentId, index;
    if (pos === "into") {
      targetParentId = node.id;
      const list = (nodes.get(node.id).children || []).filter(c => c.id !== dragId);
      index = list.length;
    } else {
      targetParentId = parentOf.get(node.id);
      const parent = nodes.get(targetParentId);
      const list = (parent.children || []).filter(c => c.id !== dragId);
      const i = list.findIndex(c => c.id === node.id);
      index = pos === "before" ? i : i + 1;
    }
    expanded.add(targetParentId);
    endDrag();
    await chrome.bookmarks.move(dragId, { parentId: targetParentId, index });
    await load();
  });

  li.appendChild(row);

  if (kids.length && isOpen) {
    const sub = document.createElement("ul");
    sub.className = "tree";
    for (const k of kids) sub.appendChild(treeItem(k));
    li.appendChild(sub);
  }
  return li;
}

function selectFolder(id) {
  selectedId = id;
  q.value = "";
  clearSelection();
  // 展开所有祖先，保证该文件夹在目录树里可见
  let cur = parentOf.get(id);
  while (cur && cur !== "0") {
    expanded.add(cur);
    cur = parentOf.get(cur);
  }
  renderTree();
  renderContent();
}

/* ---------- 面包屑悬停：子文件夹浮层 ---------- */
let crumbPop = null;
let crumbPopTimer = null;
let crumbPopSuppressUntil = 0;
let crumbPopFor = null;

function hideCrumbPop() {
  if (crumbPopTimer) { clearTimeout(crumbPopTimer); crumbPopTimer = null; }
  if (crumbPop) { crumbPop.remove(); crumbPop = null; }
  crumbPopFor = null;
}

function scheduleHideCrumbPop() {
  if (crumbPopTimer) clearTimeout(crumbPopTimer);
  crumbPopTimer = setTimeout(hideCrumbPop, 160);
}

function showCrumbPop(seg, nodeId) {
  hideCrumbPop();
  const node = nodes.get(nodeId);
  if (!node) return;
  const kids = foldersOf(node);
  const pop = document.createElement("div");
  pop.className = "crumb-pop";

  const head = document.createElement("div");
  head.className = "crumb-pop-title";
  head.textContent = `「${node.title || "未命名"}」的子文件夹`;
  pop.appendChild(head);

  if (!kids.length) {
    const empty = document.createElement("div");
    empty.className = "crumb-pop-empty";
    empty.textContent = "没有子文件夹";
    pop.appendChild(empty);
  } else {
    for (const k of kids) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "crumb-pop-item" + (k.id === selectedId ? " active" : "");
      const nm = document.createElement("span");
      nm.className = "crumb-pop-name";
      nm.textContent = k.title || "未命名";
      const cnt = document.createElement("span");
      cnt.className = "crumb-pop-count";
      const n = (stats.get(k.id) || { bookmarks: 0 }).bookmarks;
      cnt.textContent = n ? String(n) : "";
      b.append(nm, cnt);
      b.addEventListener("click", () => {
        crumbPopSuppressUntil = Date.now() + 450;
        hideCrumbPop();
        selectFolder(k.id);
      });
      pop.appendChild(b);
    }
  }

  document.body.appendChild(pop);
  const r = seg.getBoundingClientRect();
  const pr = pop.getBoundingClientRect();
  pop.style.left = Math.max(8, Math.min(window.innerWidth - pr.width - 8, r.left)) + "px";
  pop.style.top = (r.bottom + 6) + "px";
  crumbPop = pop;
  crumbPopFor = nodeId;
  pop.addEventListener("mouseenter", () => {
    if (crumbPopTimer) { clearTimeout(crumbPopTimer); crumbPopTimer = null; }
  });
  pop.addEventListener("mouseleave", scheduleHideCrumbPop);
}

/* ---------- 卡片多选与批量移动 ---------- */
let anchorId = null;

function clearSelection() {
  selectedCards.clear();
  anchorId = null;
  updateSelBar();
}

function updateSelBar() {
  const n = selectedCards.size;
  selbar.hidden = n === 0;
  if (n) selcount.textContent = `已选 ${n} 项，拖到左侧文件夹即可移动`;
}

function refreshCardSelection() {
  for (const el of app.querySelectorAll(".card")) {
    const on = selectedCards.has(el.dataset.id);
    el.classList.toggle("selected", on);
    const pk = el.querySelector(".pick");
    if (pk) {
      pk.classList.toggle("on", on);
      pk.setAttribute("aria-checked", on ? "true" : "false");
    }
  }
  updateSelBar();
}

function toggleSelect(id) {
  if (selectedCards.has(id)) {
    selectedCards.delete(id);
    if (anchorId === id) anchorId = null;
  } else {
    selectedCards.add(id);
    anchorId = id;
  }
  refreshCardSelection();
}

// Shift 连选：从连选起点到当前卡片（含）之间的全部卡片
function selectRange(toId) {
  const ids = [...app.querySelectorAll(".card")].map(el => el.dataset.id);
  const to = ids.indexOf(toId);
  if (to < 0) return;
  let from = anchorId ? ids.indexOf(anchorId) : -1;
  if (from < 0) {
    from = to;
    anchorId = toId;
  }
  const [a, b] = from <= to ? [from, to] : [to, from];
  selectedCards.clear();
  for (let i = a; i <= b; i++) selectedCards.add(ids[i]);
  refreshCardSelection();
}

selclear.addEventListener("click", () => {
  selectedCards.clear();
  anchorId = null;
  refreshCardSelection();
});

/* ---------- 鼠标左键框选 ---------- */
const marqueeEl = document.createElement("div");
marqueeEl.className = "marquee";

function cardsInRect(r) {
  const ids = [];
  for (const el of app.querySelectorAll(".card")) {
    const b = el.getBoundingClientRect();
    if (b.right > r.left && b.left < r.right && b.bottom > r.top && b.top < r.bottom) {
      ids.push(el.dataset.id);
    }
  }
  return ids;
}

app.addEventListener("mousedown", e => {
  if (e.button !== 0) return;
  if (e.target.closest(".card")) return;
  const ar = app.getBoundingClientRect();
  if (e.clientX >= ar.left + app.clientWidth) return; // 避开滚动条
  const startX = e.clientX;
  const startY = e.clientY;
  const base = (e.shiftKey || e.ctrlKey || e.metaKey) ? new Set(selectedCards) : new Set();
  let active = false;

  const onMove = ev => {
    if (!active) {
      if (Math.abs(ev.clientX - startX) < 4 && Math.abs(ev.clientY - startY) < 4) return;
      active = true;
      document.body.appendChild(marqueeEl);
      marqueeEl.style.display = "block";
    }
    const rect = {
      left: Math.min(startX, ev.clientX),
      top: Math.min(startY, ev.clientY),
      right: Math.max(startX, ev.clientX),
      bottom: Math.max(startY, ev.clientY)
    };
    marqueeEl.style.left = rect.left + "px";
    marqueeEl.style.top = rect.top + "px";
    marqueeEl.style.width = (rect.right - rect.left) + "px";
    marqueeEl.style.height = (rect.bottom - rect.top) + "px";
    selectedCards.clear();
    for (const id of base) selectedCards.add(id);
    for (const id of cardsInRect(rect)) selectedCards.add(id);
    anchorId = null;
    refreshCardSelection();
  };

  const onUp = () => {
    document.removeEventListener("mousemove", onMove);
    document.removeEventListener("mouseup", onUp);
    marqueeEl.remove();
    marqueeEl.style.display = "none";
    // 空白处单击（未拖出选框）：清空已有选择
    if (!active && !base.size && selectedCards.size) {
      selectedCards.clear();
      anchorId = null;
      refreshCardSelection();
    }
  };

  document.addEventListener("mousemove", onMove);
  document.addEventListener("mouseup", onUp);
  e.preventDefault();
});

async function moveBookmarksToFolder(ids, folderId) {
  const parent = nodes.get(folderId);
  let index = (parent.children || []).length;
  for (const id of ids) {
    await chrome.bookmarks.move(id, { parentId: folderId, index });
    index++;
  }
}

/* ---------- 右键菜单、拖动状态、提示 ---------- */
function showMenu(x, y, title, items) {
  menuEl.replaceChildren();
  if (title) {
    const t = document.createElement("div");
    t.className = "menu-title";
    t.textContent = title;
    menuEl.appendChild(t);
  }
  for (const it of items) {
    if (it.sep) {
      const s = document.createElement("div");
      s.className = "menu-sep";
      menuEl.appendChild(s);
      continue;
    }
    const b = document.createElement("button");
    b.type = "button";
    b.className = "menu-item";
    b.textContent = it.label;
    b.addEventListener("click", () => {
      hideMenu();
      it.run();
    });
    menuEl.appendChild(b);
  }
  menuEl.style.display = "block";
  const r = menuEl.getBoundingClientRect();
  menuEl.style.left = Math.min(x, window.innerWidth - r.width - 8) + "px";
  menuEl.style.top = Math.min(y, window.innerHeight - r.height - 8) + "px";
}

function hideMenu() {
  menuEl.style.display = "none";
}

function clearDropMarks() {
  for (const el of document.querySelectorAll(".drop-before, .drop-after, .drop-into")) {
    el.classList.remove("drop-before", "drop-after", "drop-into");
  }
}

function endDrag() {
  dragState = null;
  clearDropMarks();
  for (const el of document.querySelectorAll(".dragging")) el.classList.remove("dragging");
}

let toastTimer;
function toast(text) {
  toastEl.textContent = text;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1600);
}

document.addEventListener("click", hideMenu);
document.addEventListener("click", hideCrumbPop);
window.addEventListener("scroll", hideCrumbPop, true);
window.addEventListener("resize", hideCrumbPop);
document.addEventListener("contextmenu", e => {
  if (!e.defaultPrevented) hideMenu();
});
window.addEventListener("blur", hideMenu);
window.addEventListener("resize", hideMenu);
window.addEventListener("scroll", hideMenu, true);

/* ---------- 新建 / 重命名 / 编辑 / 删除 对话框 ---------- */
let dlgCtx = null;

function openDialog(mode, ctx) {
  dlgCtx = Object.assign({ mode }, ctx);
  dlgTitle.textContent = {
    bookmark: "新建书签",
    folder: "新建文件夹",
    rename: "重命名",
    edit: "编辑书签",
    "del-folder": "删除文件夹",
    "del-bookmark": "删除书签",
    "open-all": "全部打开"
  }[mode];

  const isDelete = mode === "del-folder" || mode === "del-bookmark";
  const showTitle = !isDelete && mode !== "open-all";
  const showUrl = mode === "bookmark" || mode === "edit";

  let msg = "";
  if (mode === "del-folder") msg = `将删除文件夹「${ctx.title}」及其中全部书签，无法撤销。`;
  if (mode === "del-bookmark") msg = `将删除书签「${ctx.title}」，无法撤销。`;
  if (mode === "open-all") msg = `将在后台标签页打开「${ctx.title}」里的 ${ctx.count} 个书签，当前页面保持不动。`;
  dlgMsg.textContent = msg;
  dlgMsg.style.display = msg ? "" : "none";

  rowTitle.style.display = showTitle ? "" : "none";
  rowUrl.style.display = showUrl ? "" : "none";
  lblTitle.textContent = (mode === "folder" || mode === "rename") ? "名称" : "标题";
  fTitle.value = ctx.title || "";
  fUrl.value = ctx.url || "";

  okBtn.textContent = isDelete ? "删除" : (mode === "open-all" ? "打开" : "保存");
  okBtn.classList.toggle("danger", isDelete);

  dlg.showModal();
  if (showTitle) {
    fTitle.focus();
    fTitle.select();
  } else {
    okBtn.focus();
  }
}

dlgCancel.addEventListener("click", () => dlg.close());

dlgForm.addEventListener("submit", async e => {
  e.preventDefault();
  if (!dlgCtx) return;
  const { mode } = dlgCtx;

  if (mode === "del-folder" || mode === "del-bookmark") {
    const fallback = parentOf.get(dlgCtx.id) || null;
    if (selectedId && isInside(selectedId, dlgCtx.id)) selectedId = fallback;
    if (mode === "del-folder") await chrome.bookmarks.removeTree(dlgCtx.id);
    else await chrome.bookmarks.remove(dlgCtx.id);
    dlg.close();
    await load();
    return;
  }

  if (mode === "open-all") {
    const urls = dlgCtx.urls || [];
    dlg.close();
    await openUrls(urls);
    return;
  }

  const title = fTitle.value.trim();
  if (!title) { fTitle.focus(); return; }

  if (mode === "bookmark" || mode === "edit") {
    let url = fUrl.value.trim();
    if (!url) { fUrl.focus(); return; }
    if (!/^[a-z][a-z0-9+.-]*:/i.test(url)) url = "https://" + url;

    if (mode === "bookmark") {
      await chrome.bookmarks.create({ parentId: dlgCtx.parentId, title, url });
      dlg.close();
      selectedId = dlgCtx.parentId;
      q.value = "";
      expanded.add(dlgCtx.parentId);
      await load();
    } else {
      await chrome.bookmarks.update(dlgCtx.id, { title, url });
      dlg.close();
      await load();
    }
    return;
  }

  if (mode === "folder") {
    await chrome.bookmarks.create({ parentId: dlgCtx.parentId, title });
    dlg.close();
    selectedId = dlgCtx.parentId;
    q.value = "";
    expanded.add(dlgCtx.parentId);
    await load();
    return;
  }

  if (mode === "rename") {
    await chrome.bookmarks.update(dlgCtx.id, { title });
    dlg.close();
    await load();
  }
});

// 递归收集某文件夹（含所有子文件夹）下的书签
function allBookmarks(node) {
  const out = [];
  const walk = n => {
    for (const c of n.children || []) {
      if (c.url) out.push({ id: c.id, title: c.title || c.url, url: c.url });
      else if (c.children) walk(c);
    }
  };
  walk(node);
  return out;
}

async function openUrls(urls) {
  let n = 0;
  for (const url of urls) {
    try {
      await Promise.resolve(chrome.tabs.create({ url, active: false }));
      n++;
    } catch (e) {}
  }
  toast(n ? `已在后台打开 ${n} 个书签` : "打开失败，请检查链接");
}

function openAllBookmarks(node) {
  const list = allBookmarks(node);
  const name = node.title || "未命名";
  if (!list.length) {
    toast(`「${name}」里没有书签`);
    return;
  }
  if (list.length > 10) {
    openDialog("open-all", { title: name, count: list.length, urls: list.map(b => b.url) });
    return;
  }
  openUrls(list.map(b => b.url));
}

function openInNewTab(url) {
  // active: false -> 新标签页在后台打开，当前页面保持不动
  Promise.resolve(chrome.tabs.create({ url, active: false }))
    .then(() => toast("已在新标签页后台打开"))
    .catch(() => toast("打开失败，请检查链接"));
}

async function copyLink(url) {
  try {
    await navigator.clipboard.writeText(url);
    toast("已复制链接");
  } catch {
    toast("复制失败，请检查剪贴板权限");
  }
}

app.addEventListener("contextmenu", e => {
  if (e.target.closest(".card")) return;
  if (!selectedId || !nodes.has(selectedId)) return;
  e.preventDefault();
  const node = nodes.get(selectedId);
  showMenu(e.clientX, e.clientY, `在「${node.title || "未命名"}」中`, [
    { label: "新建书签", run: () => openDialog("bookmark", { parentId: node.id }) },
    { label: "新建文件夹", run: () => openDialog("folder", { parentId: node.id }) }
  ]);
});

/* ---------- 右侧卡片区（递归收集） ---------- */
function collectGroups(node) {
  const groups = [];
  const direct = bookmarksOf(node);
  if (direct.length) groups.push({ label: null, items: direct });

  const walk = (folder, path) => {
    for (const c of folder.children || []) {
      if (!isFolder(c)) continue;
      const rel = [...path, c.title || "未命名"];
      const items = bookmarksOf(c);
      if (items.length) groups.push({ label: rel.join(" / "), items });
      walk(c, rel);
    }
  };
  walk(node, []);
  return groups;
}

function renderContent() {
  clearSelection();
  hideCrumbPop();
  if (!selectedId || !nodes.has(selectedId)) {
    crumbEl.textContent = "选择一个文件夹";
    statusEl.textContent = "";
    app.replaceChildren(emptyBox("从左侧目录树选择一个文件夹", "右侧会显示该文件夹内的书签卡片"));
    return;
  }

  const node = nodes.get(selectedId);
  const path = pathNodes(node);
  crumbEl.replaceChildren();
  path.forEach((p, i) => {
    if (i) crumbEl.append(" / ");
    const seg = document.createElement("span");
    seg.className = "crumb-seg";
    if (i === path.length - 1) {
      const b = document.createElement("b");
      b.textContent = p.title;
      seg.appendChild(b);
    } else {
      // 面包屑每一级都可点击，直接跳到对应文件夹
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "crumb-link";
      btn.textContent = p.title;
      btn.addEventListener("click", () => {
        crumbPopSuppressUntil = Date.now() + 450;
        selectFolder(p.id);
      });
      seg.appendChild(btn);
    }
    // 悬停该级：列出它的子文件夹，点一下即可进入子级
    // 用 mousemove 而不是 mouseenter：只有鼠标真的停在/划过该级才弹，
    // 搜索刷新导致面包屑重建时不会凭空冒出来
    seg.addEventListener("mousemove", () => {
      if (crumbPopFor === p.id) return;
      if (crumbPopTimer) clearTimeout(crumbPopTimer);
      // 刚点完面包屑跳转时，指针还停在原处，短暂不弹出浮层
      if (Date.now() < crumbPopSuppressUntil) return;
      crumbPopTimer = setTimeout(() => showCrumbPop(seg, p.id), 120);
    });
    seg.addEventListener("mouseleave", scheduleHideCrumbPop);
    crumbEl.append(seg);
  });

  const st = stats.get(node.id) || { folders: 0, bookmarks: 0 };
  const kw = q.value.trim().toLowerCase();
  const groups = collectGroups(node)
    .map(g => ({
      label: g.label,
      items: kw
        ? g.items.filter(it => (it.title + " " + it.url).toLowerCase().includes(kw))
        : g.items
    }))
    .filter(g => g.items.length);

  const matched = groups.reduce((n, g) => n + g.items.length, 0);
  const meta = document.createElement("span");
  meta.className = "meta";
  meta.textContent = kw
    ? ` · ${matched} / ${st.bookmarks} 个书签`
    : ` · ${st.bookmarks} 个书签`;
  crumbEl.append(meta);

  statusEl.textContent = `${st.folders} 个文件夹 · ${st.bookmarks} 个书签`;

  if (!matched) {
    if (kw) {
      app.replaceChildren(emptyBox("没有匹配的书签", "换个关键词试试"));
    } else {
      app.replaceChildren(emptyBox("这个文件夹里没有书签", foldersOf(node).length ? "它的子文件夹里也没有书签" : ""));
    }
    return;
  }

  const frag = document.createDocumentFragment();
  const single = groups.length === 1 && groups[0].label === null;
  for (const g of groups) {
    const section = document.createElement("section");
    section.className = "folder";
    if (!single) {
      const h = document.createElement("h2");
      h.textContent = g.label === null ? (node.title || "未命名") : g.label;
      section.appendChild(h);
    }
    const grid = document.createElement("div");
    grid.className = "grid";
    for (const it of g.items) grid.appendChild(cardFor(it));
    section.appendChild(grid);
    frag.appendChild(section);
  }
  app.replaceChildren(frag);
}

function emptyBox(big, sub) {
  const box = document.createElement("div");
  box.className = "empty";
  const b = document.createElement("div");
  b.className = "big";
  b.textContent = big;
  box.appendChild(b);
  if (sub) {
    const s = document.createElement("div");
    s.textContent = sub;
    box.appendChild(s);
  }
  return box;
}

function cardFor(it) {
  const a = document.createElement("a");
  const isSel = selectedCards.has(it.id);
  a.className = "card" + (isSel ? " selected" : "");
  a.dataset.id = it.id;
  a.href = it.url;
  a.target = "_blank";
  a.rel = "noopener";
  a.title = it.title + "\n" + it.url;

  const pick = document.createElement("span");
  pick.className = "pick" + (isSel ? " on" : "");
  pick.setAttribute("role", "checkbox");
  pick.setAttribute("aria-checked", isSel ? "true" : "false");
  pick.title = "选择";
  pick.addEventListener("click", e => {
    e.preventDefault();
    e.stopPropagation();
    if (e.shiftKey) selectRange(it.id);
    else toggleSelect(it.id);
  });
  a.appendChild(pick);

  const src = iconFor(it.url);
  if (src) {
    const img = document.createElement("img");
    img.className = "ico";
    img.loading = "lazy";
    img.alt = "";
    img.src = src;
    img.addEventListener("error", () => img.remove());
    a.appendChild(img);
  }

  const title = document.createElement("span");
  title.className = "title";
  title.textContent = it.title;

  const host = document.createElement("span");
  host.className = "host";
  host.textContent = hostOf(it.url);

  a.addEventListener("click", e => {
    if (e.shiftKey) {
      // Shift+点击卡片：从连选起点连选到当前卡片，不打开链接
      e.preventDefault();
      e.stopPropagation();
      selectRange(it.id);
      return;
    }
    if (!/^https?:\/\//i.test(it.url)) {
      e.preventDefault();
      chrome.tabs.create({ url: it.url });
    }
  });

  a.addEventListener("contextmenu", e => {
    e.preventDefault();
    e.stopPropagation();
    showMenu(e.clientX, e.clientY, it.title, [
      { label: "在新标签页打开", run: () => openInNewTab(it.url) },
      { label: "复制链接", run: () => copyLink(it.url) },
      { sep: true },
      { label: "编辑书签", run: () => openDialog("edit", { id: it.id, title: it.title, url: it.url }) },
      { label: "重命名", run: () => openDialog("rename", { id: it.id, title: it.title }) },
      { label: "删除", run: () => openDialog("del-bookmark", { id: it.id, title: it.title }) }
    ]);
  });

  // 拖动排序（同一文件夹内；拖到其他文件夹的卡片上则移动过去）
  a.draggable = true;
  a.addEventListener("dragstart", e => {
    if (selectedCards.has(it.id) && selectedCards.size > 1) {
      dragState = { type: "bookmarks", ids: [...selectedCards] };
    } else {
      dragState = { type: "bookmark", id: it.id };
    }
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", it.id);
    a.classList.add("dragging");
  });
  a.addEventListener("dragend", endDrag);
  a.addEventListener("dragover", e => {
    if (!dragState || dragState.type !== "bookmark") return;
    if (dragState.id === it.id) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    const r = a.getBoundingClientRect();
    const pos = (e.clientY - r.top) / r.height < 0.5 ? "before" : "after";
    clearDropMarks();
    a.classList.add("drop-" + pos);
    a.dataset.dropPos = pos;
  });
  a.addEventListener("drop", async e => {
    if (!dragState || dragState.type !== "bookmark") return;
    e.preventDefault();
    e.stopPropagation();
    const pos = a.dataset.dropPos || "before";
    const dragId = dragState.id;
    const targetParentId = it.parentId;
    const parent = nodes.get(targetParentId);
    const list = (parent.children || []).filter(c => c.id !== dragId);
    const i = list.findIndex(c => c.id === it.id);
    const index = pos === "before" ? i : i + 1;
    endDrag();
    await chrome.bookmarks.move(dragId, { parentId: targetParentId, index });
    await load();
  });

  a.append(title, host);
  return a;
}

/* ---------- 数据加载 ---------- */
async function load() {
  const [treeRoot] = await chrome.bookmarks.getTree();
  root = treeRoot;
  nodes.clear();
  parentOf.clear();
  stats.clear();
  index(root, null);
  computeStats(root);

  if (!initialized) {
    initialized = true;
    for (const f of foldersOf(root)) expanded.add(f.id);
  }
  for (const id of [...expanded]) if (!nodes.has(id)) expanded.delete(id);
  if (selectedId && !nodes.has(selectedId)) selectedId = null;

  renderTree();
  renderContent();
}

let searchTimer;
q.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(renderContent, 150);
});

let reloadTimer;
const scheduleReload = () => {
  clearTimeout(reloadTimer);
  reloadTimer = setTimeout(load, 300);
};
chrome.bookmarks.onCreated.addListener(scheduleReload);
chrome.bookmarks.onRemoved.addListener(scheduleReload);
chrome.bookmarks.onChanged.addListener(scheduleReload);
chrome.bookmarks.onMoved.addListener(scheduleReload);

load();
