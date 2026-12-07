// --------------------------------
// DEFAULT SETTINGS
// --------------------------------

const defaults = {
  printerCost: 27000,
  lifespan: 1500,
  machineRate: 20,
  maintenance: 5,
  spoolPrice: 650,
  spoolWeight: 1000,
  waste: 10,
  electricity: 3,
  laborRate: 70,
  margin: 35,
  minimum: 35,
  color2: 5,
  color3: 10,
  color4: 15,
  gradient: 25
};

const settings = Object.keys(defaults);

const inputs = [
  "grams","colors","hours","minutes","colorStyle",
  "custom","customExtra","prep","finish",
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

const setText = (id,value) => {
  $(id).textContent = value;
};

function roundedPrice(value) {
  return Math.ceil(value / 5) * 5;
}

// --------------------------------
// MAIN CALCULATOR
// --------------------------------

function calculate() {

  const printTime = num("hours") + num("minutes") / 60;

  const material = num("grams") *
    (num("spoolPrice") / Math.max(1,num("spoolWeight")));

  const waste = material * num("waste") / 100;

  const machine = printTime * num("machineRate");

  const electricity = printTime * num("electricity");

  const maintenance = printTime * num("maintenance");

  const labor = num("labor") +
    (num("prep") > 0 ? 0 : 0);

  const preparation = num("prep");

  const finishingCost = num("finish");

  const packaging = num("packaging");

  const other = num("other");

  const custom = num("custom") + num("customExtra");

  // Labor for manual work is separate from print time.
  const totalLabor = labor;

  const productionCost =
    material + waste + machine + electricity +
    maintenance + totalLabor + preparation +
    finishingCost + packaging + other;

  // Customer-facing color fees.
  const colorCount = num("colors");

  let colorFee = 0;

  if (colorCount === 2) colorFee = num("color2");
  if (colorCount === 3) colorFee = num("color3");
  if (colorCount === 4) colorFee = num("color4");

  if ($("colorStyle").value === "gradient") {
    colorFee += num("gradient");
  }

  // The preparation and finishing selections are customer-facing
  // add-ons as well as production expenses.
  const customerAddons =
    colorFee + custom + preparation + finishingCost;

  // Base price covers production costs and target margin.
  const margin = Math.min(90,num("margin")) / 100;

  const basePrice = productionCost / (1-margin);

  const minimum = num("minimum");

  const baseSellingPrice = Math.max(minimum,basePrice);

  const totalPrice = roundedPrice(
    baseSellingPrice + colorFee + custom
  );

  const profit = totalPrice - productionCost;

  const actualMargin = totalPrice > 0
    ? profit / totalPrice * 100 : 0;

  // --------------------------------
  // OPERATOR DISPLAY
  // --------------------------------

  setText("sellingPrice",money(totalPrice));
  setText("totalCost",money(productionCost));
  setText("profit",money(profit));
  setText("actualMargin",actualMargin.toFixed(1)+"%");
  setText("materialCost",money(material));

  setText("bMaterial",money(material));
  setText("bWaste",money(waste));
  setText("bMachine",money(machine));
  setText("bElectric",money(electricity));
  setText("bMaintenance",money(maintenance));
  setText("bLabor",money(totalLabor));
  setText("bPrep",money(preparation));
  setText("bFinish",money(finishingCost));
  setText("bPack",money(packaging));
  setText("bOther",money(other));
  setText("bTotal",money(productionCost));

  setText("bColor",money(colorFee));
  setText("bCustom",money(custom));
  setText("bFinishFee",money(finishingCost));

  // --------------------------------
  // CUSTOMER DISPLAY
  // --------------------------------

  setText("quoteProduct",
    $("product").value.trim() || "Custom 3D Print");

  setText("qBase",money(baseSellingPrice));
  setText("qColor",money(colorFee));
  setText("qCustom",money(custom));

  setText("qPrep",money(preparation + finishingCost));
  setText("qOther",money(packaging + other));

  setText("quoteTotal",money(totalPrice));

  // Keep values for copy functions.
  window.currentQuote = {
    product: $("product").value.trim() || "Custom 3D Print",
    material,
    waste,
    machine,
    electricity,
    maintenance,
    labor: totalLabor,
    preparation,
    finishingCost,
    packaging,
    other,
    productionCost,
    colorFee,
    custom,
    baseSellingPrice,
    totalPrice,
    profit,
    actualMargin,
    printTime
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
    $("customerCard").scrollIntoView({
      behavior:"smooth",
      block:"start"
    });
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

Base printing: ${money(q.baseSellingPrice)}
Color options: ${money(q.colorFee)}
Customization: ${money(q.custom)}
Preparation & finishing: ${money(q.preparation+q.finishingCost)}
Other / packaging: ${money(q.packaging+q.other)}

TOTAL: ${money(q.totalPrice)}

Final price subject to confirmation before production.`;

  copyText(text);
}

function copyOperator() {
  const q = window.currentQuote;

  const text =
`PRINTCOST - OPERATOR SUMMARY
Product: ${q.product}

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

Production Cost: ${money(q.productionCost)}
Selling Price: ${money(q.totalPrice)}
Gross Profit: ${money(q.profit)}
Actual Margin: ${q.actualMargin.toFixed(1)}%`;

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
// DOWNLOAD DIGITAL QUOTATION PNG
// --------------------------------

function downloadQuoteImage() {

  const q = window.currentQuote;

  if (!q) {
    alert("Please calculate a quotation first.");
    return;
  }

  // Customer-facing items only.
  const items = [
    { label: "Base printing", value: q.baseSellingPrice },
    { label: "Color options", value: q.colorFee },
    { label: "Customization", value: q.custom },
    {
      label: "Preparation & finishing",
      value: q.preparation + q.finishingCost
    },
    {
      label: "Other / packaging",
      value: q.packaging + q.other
    }
  ];

  // Remove zero-value optional items.
  const visibleItems = items.filter((item, index) =>
    index === 0 || item.value > 0
  );

  // Account for rounding to the nearest ₱5.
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

  const headerHeight = 230;
  const infoHeight = 160;
  const sectionHeight = 95;
  const totalHeight = 205;
  const noteHeight = 170;
  const footerHeight = 145;

  const receiptHeight =
    headerHeight +
    infoHeight +
    sectionHeight +
    visibleItems.length * rowHeight +
    totalHeight +
    noteHeight +
    footerHeight;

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

  // Estimate label
  roundedRect(
    x + 55,
    y + 150,
    390,
    43,
    20,
    "rgba(255,255,255,0.65)"
  );

  drawText(
    "ESTIMATE ONLY  •  NOT OFFICIAL RECEIPT",
    x + 250,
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
      money(item.value),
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
    "ESTIMATED TOTAL",
    x + 75,
    cursorY + 65,
    "700 17px Arial",
    "#696d99"
  );

  drawText(
    money(q.totalPrice),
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
    "This is an estimated quotation only. Final pricing is subject to design review and confirmation before printing.",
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
    link.download =
      "PrintCost-Quotation-" + (safeName || "custom-print") + ".png";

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

  calculate();
}

// --------------------------------
// AUTO CALCULATE
// --------------------------------

[...inputs,...settings,"product"].forEach(id=>{
  $(id).addEventListener("input",calculate);
  $(id).addEventListener("change",calculate);
});

// --------------------------------
// DARK / LIGHT MODE
// --------------------------------

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);

  const button = document.getElementById("themeToggle");

  button.textContent = theme === "dark"
    ? "☀️ Light Mode"
    : "🌙 Dark Mode";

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

calculate();