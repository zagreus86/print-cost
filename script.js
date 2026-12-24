// v7
// --------------------------------
// DEFAULT SETTINGS
// --------------------------------

const defaults = {
  machineRate: 5,
  maintenance: 5,
  spoolPrice: 824,
  spoolWeight: 1000,
  waste: 10,
  electricity: 4,
  margin: 40,
  minimum: 35,
  color2: 5,
  color3: 10,
  color4: 15,
  gradient: 25
};

const settings = Object.keys(defaults);

const inputs = [
  "grams","colors","hours","minutes","colorStyle",
  "quantity","custom","customExtra","prep","finish",
  "packaging","other","labor"
];

// --------------------------------
// HELPERS
// --------------------------------

const $ = id => document.getElementById(id);

const num = id => {
  const v = parseFloat($(id).value);
  return Number.isFinite(v) ? Math.max(0,v) : 0;
};

const money = n => "₱" + n.toLocaleString("en-PH",{
  minimumFractionDigits:2,
  maximumFractionDigits:2
});

// Customer-facing amounts are shown in whole pesos (no cents).
const moneyWhole = n => "₱" + Math.round(n).toLocaleString("en-PH",{
  maximumFractionDigits:0
});

const setText = (id,value) => {
  $(id).textContent = value;
};

function formatDuration(totalMinutes) {
  const t = Math.round(totalMinutes);
  return Math.floor(t / 60) + " h " + (t % 60) + " min";
}

// Round up to the next whole peso (toFixed avoids float noise
// like 235.00000000001 turning into 236).
function roundedPrice(value) {
  return Math.ceil(Number(value.toFixed(2)));
}

// --------------------------------
// MAIN CALCULATOR
// --------------------------------

function calculate() {

  // --------------------------------
  // ORDER DETAILS
  // --------------------------------

  const quantity = Math.max(1, Math.floor(num("quantity")));

  // Grams and print time are entered exactly as the slicer shows them
  // for the WHOLE print, so they are split evenly across the items.
  const printTime = (num("hours") + num("minutes") / 60) / quantity;

  const gramsPerItem = num("grams") / quantity;

  // --------------------------------
  // PER-ITEM PRODUCTION COSTS
  // --------------------------------

  const material = gramsPerItem *
    (num("spoolPrice") / Math.max(1, num("spoolWeight")));

  const waste = material * num("waste") / 100;

  // Machine recovery is a manual rate (₱/hour).
  const machine = printTime * num("machineRate");

  const electricity = printTime * num("electricity");

  const maintenance = printTime * num("maintenance");

  const labor = num("labor");

  const preparation = num("prep");

  const finishingCost = num("finish");

  const packaging = num("packaging");

  const other = num("other");

  // All these costs are calculated per item.
  const unitProductionCost =
    material + waste + machine + electricity +
    maintenance + labor + preparation +
    finishingCost + packaging + other;

  // Multiply production costs by order quantity.
  const productionCost = unitProductionCost * quantity;

  // --------------------------------
  // ONE-TIME CUSTOMIZATION
  // --------------------------------

  // Customization is charged once per order,
  // not once for every printed item.
  const custom = Math.ceil(num("custom") + num("customExtra"));

  // --------------------------------
  // COLOR CHARGES
  // --------------------------------

  const colorCount = num("colors");

  let colorFee = 0;

  if (colorCount === 2) colorFee = num("color2");
  if (colorCount === 3) colorFee = num("color3");
  if (colorCount === 4) colorFee = num("color4");

  if ($("colorStyle").value === "gradient") {
    colorFee += num("gradient");
  }

  // Whole pesos per item, so prices never show cents.
  colorFee = Math.ceil(colorFee);

  // Color charges apply to each item.
  const totalColorFee = colorFee * quantity;

  // --------------------------------
  // SELLING PRICE
  // --------------------------------

  const margin = Math.min(90, num("margin")) / 100;

  const basePrice = productionCost / (1 - margin);

  const minimum = num("minimum");

  // What the costs and margin work out to for ONE item.
  const calculatedBase = basePrice / quantity;

  // The minimum applies to every item, even in bulk orders.
  // It covers base printing; color fees are added on top.
  const minApplied = calculatedBase < minimum;
  const unitBase = Math.max(minimum, calculatedBase);

  // Price per item is rounded UP to a whole peso, and the order
  // total is built from it, so the quote always adds up exactly.
  const unitSellingPrice = roundedPrice(unitBase + colorFee);

  // What the price per item would be without the minimum.
  const calculatedUnitPrice = roundedPrice(calculatedBase + colorFee);

  // Customization is added only once.
  const totalPrice = unitSellingPrice * quantity + custom;

  // Base printing shown to the customer (whatever is left after
  // color and customization), so the lines add up to the total.
  const displayBase = totalPrice - totalColorFee - custom;

  const profit = totalPrice - productionCost;

  const actualMargin = totalPrice > 0
    ? profit / totalPrice * 100
    : 0;

  // --------------------------------
  // OPERATOR DISPLAY
  // --------------------------------

  setText("sellingPrice", money(totalPrice));
  setText("totalCost", money(productionCost));
  setText("profit", money(profit));
  setText("actualMargin", actualMargin.toFixed(1) + "%");
  setText("materialCost", money(material * quantity));

  setText("opUnitPrice", money(unitSellingPrice));
  setText(
    "opUnitNote",
    minApplied
      ? "Minimum applied · calculated " + money(calculatedUnitPrice)
      : "Calculated from your costs and margin"
  );

  setText("bMaterial", money(material * quantity));
  setText("bWaste", money(waste * quantity));
  setText("bMachine", money(machine * quantity));
  setText("bElectric", money(electricity * quantity));
  setText("bMaintenance", money(maintenance * quantity));
  setText("bLabor", money(labor * quantity));
  setText("bPrep", money(preparation * quantity));
  setText("bFinish", money(finishingCost * quantity));
  setText("bPack", money(packaging * quantity));
  setText("bOther", money(other * quantity));
  setText("bTotal", money(productionCost));

  setText("bColor", money(totalColorFee));
  setText("bCustom", money(custom));

  // --------------------------------
  // CUSTOMER DISPLAY
  // --------------------------------

  const productName =
    $("product").value.trim() || "Custom 3D Print";

  setText("quoteProduct", productName);
  setText("qQuantity", quantity.toString());

  setText("qBase", moneyWhole(displayBase));
  setText("qUnitPrice", moneyWhole(unitSellingPrice));
  setText("qColor", moneyWhole(totalColorFee));

  // Customization is displayed once.
  setText("qCustom", moneyWhole(custom));

  setText("quoteTotal", moneyWhole(totalPrice));

  // --------------------------------
  // SAVE VALUES FOR COPY / EXPORT
  // --------------------------------

  window.currentQuote = {
    product: productName,
    quantity,

    material: material * quantity,
    waste: waste * quantity,
    machine: machine * quantity,
    electricity: electricity * quantity,
    maintenance: maintenance * quantity,
    labor: labor * quantity,
    preparation: preparation * quantity,
    finishingCost: finishingCost * quantity,
    packaging: packaging * quantity,
    other: other * quantity,

    unitProductionCost,
    productionCost,

    colorFee: totalColorFee,
    custom,

    baseSellingPrice: displayBase,
    unitSellingPrice,
    calculatedUnitPrice,
    minApplied,
    totalPrice,

    profit,
    actualMargin,
    printTime,

    // Whole-print figures, exactly as entered from the slicer.
    totalGrams: num("grams"),
    totalPrintMinutes: num("hours") * 60 + num("minutes")
  };
}

// --------------------------------
// VIEW SWITCHING
// --------------------------------

function setView(view) {

/*added */const scrollY = window.scrollY;
  const operator = view === "operator";

  $("operatorTab").classList.toggle("active",operator);
  $("customerTab").classList.toggle("active",!operator);

  document.querySelectorAll(".operator-only").forEach(el=>{
    el.classList.toggle("hidden",!operator);
  });

  // Customer mode only shows the quotation.
  $("customerCard").classList.toggle("hidden",operator);

  if (!operator) {
    /*$("customerCard").scrollIntoView({
      behavior:"smooth",
      block:"start"
    });*/
  }
/*added */window.scrollTo(0, scrollY);
}

// --------------------------------
// COPY SUMMARIES
// --------------------------------

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    alert("Copied successfully!");
  } catch(e) {
    const area = document.createElement("textarea");
    area.value = text;
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
    alert("Copied successfully!");
  }
}

function copyQuote() {
  const q = window.currentQuote;

  const text =
`3D PRINTING QUOTATION
Product: ${q.product}
Quantity: ${q.quantity}

Base printing: ${moneyWhole(q.baseSellingPrice)}
Price per item: ${moneyWhole(q.unitSellingPrice)}
Color options: ${moneyWhole(q.colorFee)}
Customization (one-time): ${moneyWhole(q.custom)}

TOTAL ORDER PRICE: ${moneyWhole(q.totalPrice)}

Final price subject to confirmation before production.`;

  copyText(text);
}

function copyOperator() {
  const q = window.currentQuote;

  const text =
`PRINTCOST - OPERATOR SUMMARY
Product: ${q.product}
Quantity: ${q.quantity}
Filament (whole print): ${Number(q.totalGrams.toFixed(1))} g
Print time (whole print): ${formatDuration(q.totalPrintMinutes)}

Material: ${money(q.material)}
Waste: ${money(q.waste)}
Machine: ${money(q.machine)}
Electricity: ${money(q.electricity)}
Maintenance: ${money(q.maintenance)}
Labor: ${money(q.labor)}
Preparation: ${money(q.preparation)}
Finishing: ${money(q.finishingCost)}
Packaging: ${money(q.packaging)}
Other: ${money(q.other)}

Total Production Cost: ${money(q.productionCost)}
Customization Revenue: ${money(q.custom)}
Color Revenue: ${money(q.colorFee)}

Price per item: ${money(q.unitSellingPrice)}${q.minApplied
  ? " (minimum applied, calculated " + money(q.calculatedUnitPrice) + ")"
  : ""}
Selling Price: ${money(q.totalPrice)}
Gross Profit: ${money(q.profit)}
Profit Margin: ${q.actualMargin.toFixed(1)}%`;

  copyText(text);
}

// --------------------------------
// RESET CURRENT JOB
// --------------------------------

function resetJob() {

  if (!confirm("Reset the current print job? Business settings will remain unchanged.")) {
    return;
  }

  const jobDefaults = {
    product: "",
    quantity: 1,
    grams: 5,
    colors: 1,
    hours: 0,
    minutes: 25,
    colorStyle: "none",
    custom: 0,
    customExtra: 0,
    prep: 0,
    finish: 0,
    packaging: 5,
    other: 0,
    labor: 0
  };

  Object.entries(jobDefaults).forEach(([id, value]) => {
    $(id).value = value;
  });

  calculate();
}


// --------------------------------
// MARGIN PRESETS
// --------------------------------

const marginPresets = {
    bulk: 40,
    standard: 65,
    intricate: 80
  };

function applyMarginPreset() {
  $("margin").value = marginPresets[$("pricingTier").value] ?? 40;
  calculate();
  saveSettings();
}

// --------------------------------
// DOWNLOAD DIGITAL QUOTATION PNG
// --------------------------------

function downloadQuoteImage(isOperator = false) {

  // Whole pesos for the customer copy, cents for the operator copy.
  const fmt = isOperator ? money : moneyWhole;

  const q = window.currentQuote;

  if (!q) {
    alert("Please calculate a quotation first.");
    return;
  }

  // Customer-facing items only.
  const items = [
    { label: "Base printing", value: q.baseSellingPrice },
    { label: "Color options", value: q.colorFee },
    { label: "Customization (one-time)", value: q.custom }
  ];

  // Remove zero-value optional items.
  const visibleItems = items.filter((item, index) =>
    index === 0 || item.value > 0
  );

  // Account for rounding to the nearest whole peso.
  const itemTotal = items.reduce(
    (sum, item) => sum + item.value, 0
  );

  const adjustment = q.totalPrice - itemTotal;

  if (adjustment > 0.001) {
    visibleItems.push({
      label: "Price adjustment",
      value: adjustment
    });
  }

  const width = 1080;
  const rowHeight = 88;

  const totalHeight = 205;

  // Count how many lines the product name needs, so the receipt
  // is tall enough for everything drawn below it.
  const measureCtx = document.createElement("canvas").getContext("2d");
  measureCtx.font = "700 32px Arial";

  let nameLines = 1;
  let nameLine = "";

  String(q.product).split(" ").forEach(word => {
    const test = nameLine ? nameLine + " " + word : word;

    if (measureCtx.measureText(test).width > width - 140 - 110 && nameLine) {
      nameLines++;
      nameLine = word;
    } else {
      nameLine = test;
    }
  });

  // Operator copy: cost breakdown rows. The core five always show;
  // the rest only show when they have an amount.
  const breakdown = [
    ["Filament", q.material, true],
    ["Failure allowance", q.waste, true],
    ["Machine recovery", q.machine, true],
    ["Electricity", q.electricity, true],
    ["Maintenance", q.maintenance, true],
    ["Labor", q.labor, false],
    ["Preparation", q.preparation, false],
    ["Finishing", q.finishingCost, false],
    ["Packaging", q.packaging, false],
    ["Other charges", q.other, false]
  ].filter(([, value, always]) => always || value > 0);

  const breakdownRowHeight = 46;

  // Height of the operator-only block (see the drawing code below).
  const operatorHeight = isOperator
    ? 567 + breakdown.length * breakdownRowHeight
    : 0;

  // Fixed parts of the layout + item rows + extra name lines
  // + the operator-only internal block (if any).
  const receiptHeight =
    1166 +
    visibleItems.length * rowHeight +
    (nameLines - 1) * 43 +
    operatorHeight;

  const canvas = document.createElement("canvas");

  canvas.width = width;
  canvas.height = receiptHeight + 100;

  const ctx = canvas.getContext("2d");

  const x = 70;
  const y = 45;
  const w = width - 140;
  const h = receiptHeight;

  // Helpers
  function roundedRect(x, y, w, h, radius, fill) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function dottedLine(x1, x2, y, color = "#d9d9e8") {
    ctx.save();
    ctx.setLineDash([7, 9]);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(x2, y);
    ctx.stroke();
    ctx.restore();
  }

  function drawText(text, x, y, font, color, align = "left") {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(text, x, y);
  }

  function wrapText(text, x, y, maxWidth, lineHeight, font, color) {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = "left";

    const words = String(text).split(" ");
    let line = "";
    let currentY = y;

    words.forEach(word => {
      const testLine = line ? line + " " + word : word;

      if (ctx.measureText(testLine).width > maxWidth && line) {
        ctx.fillText(line, x, currentY);
        line = word;
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    });

    if (line) {
      ctx.fillText(line, x, currentY);
    }

    return currentY;
  }

  

  // Background
  ctx.fillStyle = "#eef1fb";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Receipt shadow
  ctx.save();
  ctx.shadowColor = "rgba(70,70,120,0.15)";
  ctx.shadowBlur = 35;
  ctx.shadowOffsetY = 12;
  roundedRect(x, y, w, h, 28, "#ffffff");
  ctx.restore();

  // Header gradient
  const gradient = ctx.createLinearGradient(x, y, x + w, y + 220);
  gradient.addColorStop(0, "#dceaff");
  gradient.addColorStop(1, "#e9e0ff");

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, 235, [28, 28, 0, 0]);
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.restore();

  // Brand
  drawText(
    "PrintCost.",
    x + 55,
    y + 75,
    "800 48px Arial",
    "#5556a7"
  );

  drawText(
    "3D PRINTING QUOTATION",
    x + 55,
    y + 120,
    "700 21px Arial",
    "#65658f"
  );

  // Label pill
  const pillWidth = isOperator ? 390 : 300;

  roundedRect(
    x + 55,
    y + 150,
    pillWidth,
    43,
    20,
    "rgba(255,255,255,0.65)"
  );

  drawText(
    isOperator
      ? "OPERATOR COPY  •  NOT FOR CUSTOMER"
      : "NOT AN OFFICIAL RECEIPT",
    x + 55 + pillWidth / 2,
    y + 178,
    "700 14px Arial",
    "#66618f",
    "center"
  );

  // Product and date
  let cursorY = y + 285;

  drawText(
    "QUOTATION FOR",
    x + 55,
    cursorY,
    "700 15px Arial",
    "#8589a3"
  );

  cursorY += 48;

  cursorY = wrapText(
    q.product,
    x + 55,
    cursorY,
    w - 110,
    43,
    "700 32px Arial",
    "#30334a"
  );

  cursorY += 48;

  const dateText = new Date().toLocaleString("en-PH", {
    dateStyle: "medium",
    timeStyle: "short"
  });

  drawText(
    "DATE",
    x + 55,
    cursorY,
    "700 13px Arial",
    "#8589a3"
  );

  drawText(
    dateText,
    x + 55,
    cursorY + 32,
    "500 19px Arial",
    "#55566d"
  );

  // Quantity and price per item, on the same row as the date.
  drawText(
    "QUANTITY",
    x + 480,
    cursorY,
    "700 13px Arial",
    "#8589a3"
  );

  drawText(
    String(q.quantity),
    x + 480,
    cursorY + 32,
    "500 19px Arial",
    "#55566d"
  );

  drawText(
    "PRICE PER ITEM",
    x + w - 55,
    cursorY,
    "700 13px Arial",
    "#8589a3",
    "right"
  );

  drawText(
    fmt(q.unitSellingPrice),
    x + w - 55,
    cursorY + 32,
    "500 19px Arial",
    "#55566d",
    "right"
  );

  // Operator copy only: show what the price would be without the minimum.
  if (isOperator && q.minApplied) {
    drawText(
      "Calculated " + money(q.calculatedUnitPrice) + "  •  minimum applied",
      x + w - 55,
      cursorY + 58,
      "600 13px Arial",
      "#7775d9",
      "right"
    );
  }

  cursorY += 75;

  dottedLine(x + 55, x + w - 55, cursorY);

  cursorY += 65;

  drawText(
    "DESCRIPTION",
    x + 55,
    cursorY,
    "700 14px Arial",
    "#8589a3"
  );

  drawText(
    "AMOUNT",
    x + w - 55,
    cursorY,
    "700 14px Arial",
    "#8589a3",
    "right"
  );

  cursorY += 50;

  // Itemized charges
  visibleItems.forEach(item => {

    drawText(
      item.label,
      x + 55,
      cursorY,
      "500 22px Arial",
      "#44465f"
    );

    drawText(
      fmt(item.value),
      x + w - 55,
      cursorY,
      "700 22px Arial",
      "#30334a",
      "right"
    );

    cursorY += rowHeight;

    dottedLine(
      x + 55,
      x + w - 55,
      cursorY - 27,
      "#ececf4"
    );
  });

  cursorY += 20;

  // Total panel
  const totalGradient = ctx.createLinearGradient(
    x,
    cursorY,
    x + w,
    cursorY + totalHeight
  );

  totalGradient.addColorStop(0, "#e3efff");
  totalGradient.addColorStop(1, "#eee5ff");

  roundedRect(
    x + 40,
    cursorY,
    w - 80,
    totalHeight,
    20,
    totalGradient
  );

  drawText(
    "TOTAL",
    x + 75,
    cursorY + 65,
    "700 17px Arial",
    "#696d99"
  );

  drawText(
    fmt(q.totalPrice),
    x + 75,
    cursorY + 135,
    "800 48px Arial",
    "#5556a7"
  );

  drawText(
    "PHP",
    x + w - 75,
    cursorY + 135,
    "700 17px Arial",
    "#77799c",
    "right"
  );

  cursorY += totalHeight + 55;

  dottedLine(x + 55, x + w - 55, cursorY);

  cursorY += 55;

  // Operator copy only: internal figures for record keeping.
  if (isOperator) {
    drawText(
      "INTERNAL DETAILS  •  OPERATOR ONLY",
      x + 55,
      cursorY,
      "700 15px Arial",
      "#7775d9"
    );

    cursorY += 50;

    // Print details (whole print, as shown in the slicer)
    drawText(
      "PRINT DETAILS (WHOLE PRINT)",
      x + 55,
      cursorY,
      "700 13px Arial",
      "#8589a3"
    );

    cursorY += 40;

    [
      ["Filament used", Number(q.totalGrams.toFixed(1)) + " g"],
      ["Print time", formatDuration(q.totalPrintMinutes)]
    ].forEach(([label, value]) => {
      drawText(label, x + 55, cursorY, "500 20px Arial", "#44465f");
      drawText(
        value,
        x + w - 55,
        cursorY,
        "600 20px Arial",
        "#30334a",
        "right"
      );
      cursorY += breakdownRowHeight;
    });

    cursorY += 10;

    // Cost breakdown (order totals)
    drawText(
      "COST BREAKDOWN (ORDER TOTAL)",
      x + 55,
      cursorY,
      "700 13px Arial",
      "#8589a3"
    );

    cursorY += 40;

    breakdown.forEach(([label, value]) => {
      drawText(label, x + 55, cursorY, "500 20px Arial", "#44465f");
      drawText(
        money(value),
        x + w - 55,
        cursorY,
        "600 20px Arial",
        "#30334a",
        "right"
      );
      cursorY += breakdownRowHeight;
    });

    cursorY += 6;

    dottedLine(x + 55, x + w - 55, cursorY, "#ececf4");

    cursorY += 50;

    // Summary
    [
      ["Total production cost", money(q.productionCost), "#30334a"],
      ["Production cost per item", money(q.unitProductionCost), "#30334a"],
      ["Gross profit", money(q.profit), "#438f77"],
      ["Profit margin", q.actualMargin.toFixed(1) + "%", "#438f77"]
    ].forEach(([label, value, color]) => {
      drawText(label, x + 55, cursorY, "500 22px Arial", "#44465f");
      drawText(
        value,
        x + w - 55,
        cursorY,
        "700 22px Arial",
        color,
        "right"
      );
      cursorY += 56;
    });

    dottedLine(x + 55, x + w - 55, cursorY);

    cursorY += 55;
  }

  // Disclaimer
  drawText(
    "PLEASE NOTE",
    x + 55,
    cursorY,
    "700 15px Arial",
    "#7775d9"
  );

  cursorY += 35;

  wrapText(
    "This is a quotation only. Final pricing is subject to design review and confirmation before printing.",
    x + 55,
    cursorY,
    w - 110,
    29,
    "500 18px Arial",
    "#77788f"
  );

  cursorY += 90;

  // Footer
  dottedLine(x + 55, x + w - 55, cursorY);

  cursorY += 55;

  drawText(
    "NO PAYMENT HAS BEEN RECEIVED",
    x + w / 2,
    cursorY,
    "700 17px Arial",
    "#7775d9",
    "center"
  );

  drawText(
    "DIGITAL QUOTATION  •  NOT PROOF OF PAYMENT",
    x + w / 2,
    cursorY + 35,
    "500 13px Arial",
    "#999bb0",
    "center"
  );

  // Download image
  canvas.toBlob(blob => {

    if (!blob) {
      alert("Could not generate the quotation image.");
      return;
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    const safeName = q.product
      .replace(/[^a-z0-9]/gi, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .toLowerCase();

    link.href = url;
    // Operator copies include the date so they sort well for tracking.
    const dateStamp = new Date().toLocaleDateString("en-CA");

    link.download = isOperator
      ? "OperatorCopy-" + (safeName || "custom-print") +
        "-" + dateStamp + ".png"
      : "Quotation-" + (safeName || "custom-print") + ".png";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

  }, "image/png");
}

// --------------------------------
// RESET SETTINGS
// --------------------------------

function resetSettings() {

  if (!confirm("Restore all business settings to defaults?")) return;

  settings.forEach(id=>{
    $(id).value = defaults[id];
  });

  $("pricingTier").value = "bulk";

  // Forget the saved copy so the defaults are what gets stored again.
  try { localStorage.removeItem(SETTINGS_KEY); } catch (e) {}

  calculate();
}

// --------------------------------
// SAVE SETTINGS (survive a page refresh)
// --------------------------------

const SETTINGS_KEY = "printCostSettings";

function saveSettings() {
  try {
    const data = {};

    settings.forEach(id => {
      data[id] = $(id).value;
    });

    data.pricingTier = $("pricingTier").value;

    localStorage.setItem(SETTINGS_KEY, JSON.stringify(data));
  } catch (e) {
    // Storage unavailable (private mode, etc.): just don't save.
  }
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return;

    const data = JSON.parse(raw);

    settings.forEach(id => {
      if (data[id] !== undefined) $(id).value = data[id];
    });

    if (marginPresets[data.pricingTier]) {
      $("pricingTier").value = data.pricingTier;
    }
  } catch (e) {
    // Ignore a corrupted saved copy and keep the defaults.
  }
}

// --------------------------------
// AUTO CALCULATE
// --------------------------------

[...inputs, ...settings, "product"].forEach(id => {
  $(id).addEventListener("input", calculate);
  $(id).addEventListener("change", calculate);
});

// Save business settings whenever one of them changes.
settings.forEach(id => {
  $(id).addEventListener("input", saveSettings);
});

$("pricingTier").addEventListener("change", applyMarginPreset);

// --------------------------------
// DARK / LIGHT MODE
// --------------------------------

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);

  const dark = theme === "dark";
  const button = document.getElementById("themeToggle");

  // The slider is pure CSS; this just keeps screen readers in sync.
  button.setAttribute("aria-checked", dark ? "true" : "false");
  button.setAttribute(
    "title",
    dark ? "Switch to light mode" : "Switch to dark mode"
  );

  localStorage.setItem("printCostTheme", theme);
}

function toggleTheme() {
  const current =
    document.documentElement.getAttribute("data-theme") || "light";

  applyTheme(current === "light" ? "dark" : "light");
}

// Restore saved preference
applyTheme(localStorage.getItem("printCostTheme") || "light");

// --------------------------------
// INITIALIZE
// --------------------------------

loadSettings();
calculate();
