const formatRub = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  maximumFractionDigits: 0
});

const defaultServices = [
  { id: "socket", category: "Электромонтаж", name: "Монтаж розетки", unit: "шт.", labor: 1200, material: 650 },
  { id: "switch", category: "Электромонтаж", name: "Монтаж выключателя", unit: "шт.", labor: 950, material: 420 },
  { id: "cable-vvg", category: "Электромонтаж", name: "Прокладка кабеля ВВГнг-LS 3х2.5", unit: "м", labor: 180, material: 135 },
  { id: "breaker", category: "Электромонтаж", name: "Установка автомата в щите", unit: "шт.", labor: 900, material: 780 },
  { id: "panel", category: "Электромонтаж", name: "Сборка распределительного щита", unit: "шт.", labor: 8500, material: 12500 },
  { id: "camera", category: "Видеонаблюдение", name: "Монтаж IP-камеры", unit: "шт.", labor: 2500, material: 4800 },
  { id: "nvr", category: "Видеонаблюдение", name: "Настройка видеорегистратора", unit: "шт.", labor: 3500, material: 0 },
  { id: "utp", category: "Интернет / СКС", name: "Прокладка кабеля UTP cat.5e", unit: "м", labor: 120, material: 55 },
  { id: "rj45", category: "Интернет / СКС", name: "Монтаж розетки RJ-45", unit: "шт.", labor: 750, material: 380 },
  { id: "patch", category: "Интернет / СКС", name: "Монтаж патч-панели", unit: "шт.", labor: 2800, material: 4200 },
  { id: "intercom", category: "Домофоны", name: "Установка видеодомофона", unit: "шт.", labor: 4500, material: 9800 },
  { id: "lock", category: "Домофоны", name: "Монтаж электромагнитного замка", unit: "шт.", labor: 3200, material: 5200 },
  { id: "smart-relay", category: "Умный дом", name: "Монтаж умного реле", unit: "шт.", labor: 1800, material: 2600 },
  { id: "smart-setup", category: "Умный дом", name: "Настройка сценария умного дома", unit: "шт.", labor: 2200, material: 0 },
  { id: "service", category: "Обслуживание", name: "Выезд и диагностика", unit: "шт.", labor: 1500, material: 0 },
  { id: "clip-6", category: "Расходники", name: "Клипса кабельная 6 мм", unit: "шт.", labor: 0, material: 6 },
  { id: "screw-dowel", category: "Расходники", name: "Дюбель-саморез 6х40", unit: "шт.", labor: 0, material: 5 },
  { id: "clip-utp", category: "Расходники", name: "Клипса для UTP", unit: "шт.", labor: 0, material: 5 },
  { id: "tie-nylon", category: "Расходники", name: "Стяжка нейлоновая", unit: "шт.", labor: 0, material: 4 }
];

const autoNorms = {
  "cable-vvg": [
    { serviceId: "clip-6", perUnit: 2, min: 1, note: "2 клипсы на 1 м кабеля" },
    { serviceId: "screw-dowel", perUnit: 2, min: 1, note: "1 саморез на 1 клипсу" }
  ],
  utp: [
    { serviceId: "clip-utp", perUnit: 1.5, min: 1, note: "1-2 клипсы на 1 м кабеля" },
    { serviceId: "screw-dowel", perUnit: 1.5, min: 1, note: "1 саморез на 1 клипсу" },
    { serviceId: "tie-nylon", perUnit: 0.25, min: 1, note: "стяжки для группировки линий" }
  ]
};

const templates = {
  flat: [
    ["socket", 12],
    ["switch", 5],
    ["cable-vvg", 80],
    ["breaker", 6],
    ["panel", 1]
  ],
  cctv: [
    ["camera", 4],
    ["utp", 120],
    ["nvr", 1],
    ["service", 1]
  ],
  network: [
    ["utp", 150],
    ["rj45", 8],
    ["patch", 1],
    ["service", 1]
  ]
};

const state = {
  services: mergeServices(load("samtsov_services", defaultServices)),
  lines: load("samtsov_lines", []),
  meta: load("samtsov_meta", {
    clientName: "",
    clientPhone: "",
    objectAddress: "",
    objectType: "Квартира",
    comment: "",
    complexity: 1,
    discount: 0,
    markup: 0
  })
};

const el = {
  tabs: document.querySelectorAll(".nav-item"),
  panels: {
    estimate: document.getElementById("estimatePanel"),
    prices: document.getElementById("pricesPanel"),
    templates: document.getElementById("templatesPanel")
  },
  clientName: document.getElementById("clientName"),
  clientPhone: document.getElementById("clientPhone"),
  objectAddress: document.getElementById("objectAddress"),
  objectType: document.getElementById("objectType"),
  comment: document.getElementById("comment"),
  categoryFilter: document.getElementById("categoryFilter"),
  serviceSelect: document.getElementById("serviceSelect"),
  quantityInput: document.getElementById("quantityInput"),
  serviceCount: document.getElementById("serviceCount"),
  estimateRows: document.getElementById("estimateRows"),
  emptyState: document.getElementById("emptyState"),
  complexity: document.getElementById("complexity"),
  discount: document.getElementById("discount"),
  markup: document.getElementById("markup"),
  laborTotal: document.getElementById("laborTotal"),
  materialTotal: document.getElementById("materialTotal"),
  adjustmentTotal: document.getElementById("adjustmentTotal"),
  grandTotal: document.getElementById("grandTotal"),
  laborTotalTop: document.getElementById("laborTotalTop"),
  materialTotalTop: document.getElementById("materialTotalTop"),
  laborBreakdown: document.getElementById("laborBreakdown"),
  materialBreakdown: document.getElementById("materialBreakdown"),
  priceList: document.getElementById("priceList"),
  printMeta: document.getElementById("printMeta"),
  printLaborRows: document.getElementById("printLaborRows"),
  printMaterialRows: document.getElementById("printMaterialRows"),
  printTotals: document.getElementById("printTotals")
};

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}

function mergeServices(savedServices) {
  const saved = Array.isArray(savedServices) ? savedServices : [];
  const savedById = new Map(saved.map((service) => [service.id, service]));
  return defaultServices.map((service) => ({ ...service, ...savedById.get(service.id) }));
}

function save() {
  localStorage.setItem("samtsov_services", JSON.stringify(state.services));
  localStorage.setItem("samtsov_lines", JSON.stringify(state.lines));
  localStorage.setItem("samtsov_meta", JSON.stringify(state.meta));
}

function money(value) {
  return formatRub.format(Math.round(value || 0));
}

function init() {
  hydrateMeta();
  renderCategories();
  renderServices();
  renderRows();
  renderPrices();
  bindEvents();
  recalc();
}

function hydrateMeta() {
  Object.keys(state.meta).forEach((key) => {
    if (el[key]) {
      el[key].value = state.meta[key];
    }
  });
}

function bindEvents() {
  el.tabs.forEach((tab) => {
    tab.addEventListener("click", () => switchTab(tab.dataset.tab));
  });

  ["clientName", "clientPhone", "objectAddress", "objectType", "comment", "complexity", "discount", "markup"].forEach((key) => {
    el[key].addEventListener("input", () => {
      const numeric = ["complexity", "discount", "markup"].includes(key);
      state.meta[key] = numeric ? Number(el[key].value || 0) : el[key].value;
      save();
      recalc();
    });
  });

  el.categoryFilter.addEventListener("change", renderServices);
  document.getElementById("addLine").addEventListener("click", addSelectedLine);
  document.getElementById("printEstimate").addEventListener("click", () => {
    preparePrint();
    window.print();
  });
  document.getElementById("exportCsv").addEventListener("click", exportCsv);
  document.getElementById("savePrices").addEventListener("click", savePricesFromInputs);
  document.getElementById("resetDemo").addEventListener("click", resetDemo);

  document.querySelectorAll("[data-quick]").forEach((button) => {
    button.addEventListener("click", () => addQuick(button.dataset.quick));
  });

  document.querySelectorAll("[data-template]").forEach((button) => {
    button.addEventListener("click", () => addTemplate(button.dataset.template));
  });
}

function switchTab(tabName) {
  el.tabs.forEach((tab) => tab.classList.toggle("is-active", tab.dataset.tab === tabName));
  Object.entries(el.panels).forEach(([name, panel]) => {
    panel.classList.toggle("is-visible", name === tabName);
  });
}

function renderCategories() {
  const categories = ["Все направления", ...new Set(state.services.map((item) => item.category))];
  el.categoryFilter.innerHTML = categories.map((category) => `<option>${category}</option>`).join("");
  el.serviceCount.textContent = `${state.services.length} позиций в прайсе`;
}

function renderServices() {
  const category = el.categoryFilter.value;
  const services = category === "Все направления"
    ? state.services
    : state.services.filter((item) => item.category === category);

  el.serviceSelect.innerHTML = services
    .map((item) => `<option value="${item.id}">${item.name} - ${money(item.labor + item.material)} / ${item.unit}</option>`)
    .join("");
}

function addSelectedLine() {
  const service = state.services.find((item) => item.id === el.serviceSelect.value);
  addLine(service, Number(el.quantityInput.value || 1));
}

function addQuick(name) {
  const service = state.services.find((item) => item.name === name);
  const qty = name.includes("розетки") || name.includes("розетка") ? 5 : name.includes("кабеля") ? 30 : 4;
  addLine(service, qty);
}

function addTemplate(templateName) {
  templates[templateName].forEach(([serviceId, qty]) => {
    addLine(state.services.find((item) => item.id === serviceId), qty, false);
  });
  renderRows();
  recalc();
  save();
  switchTab("estimate");
}

function addLine(service, quantity, rerender = true) {
  if (!service) return;
  const lineId = createId();
  state.lines.push({
    lineId,
    serviceId: service.id,
    category: service.category,
    name: service.name,
    unit: service.unit,
    quantity,
    labor: service.labor,
    material: service.material
  });
  addAutoLines(lineId, service.id, quantity);
  if (rerender) {
    renderRows();
    recalc();
    save();
  }
}

function addAutoLines(parentLineId, serviceId, quantity) {
  const norms = autoNorms[serviceId] || [];
  norms.forEach((norm) => {
    const service = state.services.find((item) => item.id === norm.serviceId);
    if (!service) return;
    state.lines.push({
      lineId: createId(),
      serviceId: service.id,
      parentLineId,
      auto: true,
      normNote: norm.note,
      category: service.category,
      name: service.name,
      unit: service.unit,
      quantity: normalizedQuantity(quantity, norm),
      labor: service.labor,
      material: service.material
    });
  });
}

function syncAutoLines(parentLine) {
  const norms = autoNorms[parentLine.serviceId] || [];
  norms.forEach((norm) => {
    const line = state.lines.find((item) => item.parentLineId === parentLine.lineId && item.serviceId === norm.serviceId);
    if (line) {
      line.quantity = normalizedQuantity(parentLine.quantity, norm);
    }
  });
}

function normalizedQuantity(baseQuantity, norm) {
  return Math.max(norm.min || 0, Math.ceil(Number(baseQuantity || 0) * norm.perUnit));
}

function createId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return `line-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function renderRows() {
  el.estimateRows.innerHTML = state.lines.map((line) => {
    const sum = line.quantity * (line.labor + line.material);
    return `
      <tr data-line="${line.lineId}">
        <td>${line.category}</td>
        <td>
          <div class="row-title">
            <strong>${line.name}</strong>
            ${line.auto ? '<em class="auto-badge">Авто по норме</em>' : ''}
            <span>${line.normNote || `Услуга ${money(line.labor)} + материал ${money(line.material)} / рынок Алтайского края`}</span>
          </div>
        </td>
        <td>${line.unit}</td>
        <td><input class="line-input" data-field="quantity" type="number" min="0" step="1" value="${line.quantity}" ${line.auto ? "disabled" : ""}></td>
        <td><input class="line-input" data-field="labor" type="number" min="0" step="1" value="${line.labor}"></td>
        <td><input class="line-input" data-field="material" type="number" min="0" step="1" value="${line.material}"></td>
        <td><strong>${money(sum)}</strong></td>
        <td><button class="icon-button remove-line" title="Удалить">x</button></td>
      </tr>
    `;
  }).join("");

  el.emptyState.classList.toggle("is-visible", state.lines.length === 0);

  document.querySelectorAll(".line-input").forEach((input) => {
    input.addEventListener("input", updateLineFromInput);
  });
  document.querySelectorAll(".remove-line").forEach((button) => {
    button.addEventListener("click", removeLine);
  });
}

function updateLineFromInput(event) {
  const row = event.target.closest("tr");
  const line = state.lines.find((item) => item.lineId === row.dataset.line);
  if (!line) return;

  if (event.target.dataset.field === "quantity") {
    line.quantity = Number(event.target.value || 0);
    syncAutoLines(line);
  } else if (event.target.dataset.field === "labor") {
    line.labor = Number(event.target.value || 0);
  } else {
    line.material = Number(event.target.value || 0);
  }

  renderRows();
  recalc();
  save();
}

function removeLine(event) {
  const row = event.target.closest("tr");
  state.lines = state.lines.filter((item) => item.lineId !== row.dataset.line && item.parentLineId !== row.dataset.line);
  renderRows();
  recalc();
  save();
}

function calculate() {
  const labor = state.lines.reduce((sum, line) => sum + line.quantity * line.labor, 0);
  const material = state.lines.reduce((sum, line) => sum + line.quantity * line.material, 0);
  const subtotal = labor * Number(state.meta.complexity || 1) + material;
  const markup = subtotal * Number(state.meta.markup || 0) / 100;
  const discount = (subtotal + markup) * Number(state.meta.discount || 0) / 100;
  const total = subtotal + markup - discount;
  return { labor, material, subtotal, markup, discount, adjustment: markup - discount + (labor * (Number(state.meta.complexity || 1) - 1)), total };
}

function recalc() {
  const totals = calculate();
  el.laborTotal.textContent = money(totals.labor);
  el.materialTotal.textContent = money(totals.material);
  el.adjustmentTotal.textContent = money(totals.adjustment);
  el.grandTotal.textContent = money(totals.total);
  el.laborTotalTop.textContent = money(totals.labor);
  el.materialTotalTop.textContent = money(totals.material);
  renderBreakdowns();
}

function renderBreakdowns() {
  el.laborBreakdown.innerHTML = renderBreakdownItems(getLaborRows(), "услуги");
  el.materialBreakdown.innerHTML = renderBreakdownItems(getMaterialRows(), "материалы");
}

function renderBreakdownItems(rows, emptyLabel) {
  if (rows.length === 0) {
    return `<div class="breakdown-empty">Пока нет позиций в разделе "${emptyLabel}".</div>`;
  }
  return rows.map((row) => `
    <div class="breakdown-item">
      <div>
        <strong>${row.name}</strong>
        <span>${row.category}, ${row.quantity} ${row.unit} x ${money(row.price)}</span>
      </div>
      <strong>${money(row.sum)}</strong>
    </div>
  `).join("");
}

function getLaborRows() {
  return state.lines
    .filter((line) => line.labor > 0)
    .map((line) => ({
      category: line.category,
      name: line.auto ? `${line.name} (авто по норме)` : line.name,
      unit: line.unit,
      quantity: line.quantity,
      price: line.labor,
      sum: line.quantity * line.labor
    }));
}

function getMaterialRows() {
  return state.lines
    .filter((line) => line.material > 0)
    .map((line) => ({
      category: line.category,
      name: line.auto ? `${line.name} (авто по норме)` : line.name,
      unit: line.unit,
      quantity: line.quantity,
      price: line.material,
      sum: line.quantity * line.material
    }));
}

function renderPrices() {
  el.priceList.innerHTML = state.services.map((service) => `
    <div class="price-row" data-service="${service.id}">
      <div>
        <strong>${service.name}</strong>
        <span>${service.category}, ${service.unit}</span>
      </div>
      <label>Ед.<input data-field="unit" value="${service.unit}"></label>
      <label>Услуга<input data-field="labor" type="number" min="0" step="1" value="${service.labor}"></label>
      <label>Материал АК<input data-field="material" type="number" min="0" step="1" value="${service.material}"></label>
    </div>
  `).join("");
}

function savePricesFromInputs() {
  document.querySelectorAll(".price-row").forEach((row) => {
    const service = state.services.find((item) => item.id === row.dataset.service);
    service.unit = row.querySelector('[data-field="unit"]').value;
    service.labor = Number(row.querySelector('[data-field="labor"]').value || 0);
    service.material = Number(row.querySelector('[data-field="material"]').value || 0);
  });
  save();
  renderCategories();
  renderServices();
  renderPrices();
}

function preparePrint() {
  const now = new Date();
  const totals = calculate();
  el.printMeta.innerHTML = [
    ["Клиент", state.meta.clientName || "Не указан"],
    ["Телефон", state.meta.clientPhone || "Не указан"],
    ["Адрес", state.meta.objectAddress || "Не указан"],
    ["Тип объекта", state.meta.objectType],
    ["Дата", now.toLocaleDateString("ru-RU")],
    ["Комментарий", state.meta.comment || "Без комментария"]
  ].map(([label, value]) => `<div><strong>${label}:</strong> ${value}</div>`).join("");

  el.printLaborRows.innerHTML = getLaborRows().map((line) => `
    <tr>
      <td>${line.category}</td>
      <td>${line.name}</td>
      <td>${line.unit}</td>
      <td>${line.quantity}</td>
      <td>${money(line.price)}</td>
      <td>${money(line.sum)}</td>
    </tr>
  `).join("");

  el.printMaterialRows.innerHTML = getMaterialRows().map((line) => `
    <tr>
      <td>${line.category}</td>
      <td>${line.name}</td>
      <td>${line.unit}</td>
      <td>${line.quantity}</td>
      <td>${money(line.price)}</td>
      <td>${money(line.sum)}</td>
    </tr>
  `).join("");

  el.printTotals.innerHTML = `
    <div><span>Услуги:</span><strong>${money(totals.labor)}</strong></div>
    <div><span>Материалы, рынок АК:</span><strong>${money(totals.material)}</strong></div>
    <div><span>Корректировки:</span><strong>${money(totals.adjustment)}</strong></div>
    <div><span>Итого:</span><strong>${money(totals.total)}</strong></div>
  `;
}

function exportCsv() {
  const totals = calculate();
  const rows = [
    ["Услуги и работы"],
    ["Раздел", "Услуга", "Ед.", "Кол-во", "Цена услуги", "Сумма"],
    ...getLaborRows().map((line) => [
      line.category,
      line.name,
      line.unit,
      line.quantity,
      line.price,
      line.sum
    ]),
    [],
    ["Материалы, рынок Алтайского края"],
    ["Раздел", "Материал", "Ед.", "Кол-во", "Цена материала", "Сумма"],
    ...getMaterialRows().map((line) => [
      line.category,
      line.name,
      line.unit,
      line.quantity,
      line.price,
      line.sum
    ]),
    [],
    ["Итого услуги", "", "", "", "", totals.labor],
    ["Итого материалы", "", "", "", "", totals.material],
    ["Итого общая сумма", "", "", "", "", totals.total]
  ];
  const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(";")).join("\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "smeta-samtsov-sistemy.csv";
  link.click();
  URL.revokeObjectURL(link.href);
}

function resetDemo() {
  state.services = structuredClone(defaultServices);
  state.lines = [];
  state.meta = {
    clientName: "",
    clientPhone: "",
    objectAddress: "",
    objectType: "Квартира",
    comment: "",
    complexity: 1,
    discount: 0,
    markup: 0
  };
  hydrateMeta();
  renderCategories();
  renderServices();
  renderRows();
  renderPrices();
  recalc();
  save();
}

init();
