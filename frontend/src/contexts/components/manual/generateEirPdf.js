import jsPDF from "jspdf";

function clamp01(v) {
  const n = Number(v);
  return Number.isNaN(n) ? 0 : Math.min(1, Math.max(0, n));
}

function normalizeBox(box) {
  const [x1, y1, x2, y2] = (box || []).map(clamp01);
  return [Math.min(x1, x2), Math.min(y1, y2), Math.max(x1, x2), Math.max(y1, y2)];
}

async function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${url}`));
    img.src = url;
  });
}

const MAX_PDF_BYTES = 300 * 1024;
const IMAGE_QUALITY = 0.45;
const EIR_IMAGE_MAX_WIDTH_PX = 320;
const LOGO_MAX_WIDTH_PX = 128;

function canvasToJpeg(canvas, quality = IMAGE_QUALITY) {
  return canvas.toDataURL("image/jpeg", quality);
}

function canvasToPng(canvas) {
  return canvas.toDataURL("image/png");
}

async function annotatedImageBase64(item, maxWidthPx = EIR_IMAGE_MAX_WIDTH_PX) {
  const img = await loadImage(item.url);
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, maxWidthPx / img.width);
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  item.damages.forEach((d, idx) => {
    if (!d.box) return;
    const [x1, y1, x2, y2] = normalizeBox(d.box);
    const bx = x1 * canvas.width;
    const by = y1 * canvas.height;
    const bw = (x2 - x1) * canvas.width;
    const bh = (y2 - y1) * canvas.height;

    ctx.strokeStyle = "#FF0000";
    ctx.lineWidth = Math.max(canvas.width / 400, 2);
    ctx.strokeRect(bx, by, bw, bh);

    ctx.fillStyle = "rgba(255,0,0,0.8)";
    const fontSize = Math.max(canvas.width / 40, 16);
    ctx.font = `bold ${fontSize}px Helvetica`;
    const labelText = `${idx + 1}. ${d.label}`;
    const textY = by > fontSize + 4 ? by - 4 : by + bh + fontSize;
    ctx.fillText(labelText, bx + 2, textY);
  });

  return canvasToJpeg(canvas);
}

export async function generateEirPdf({ containerId, totalDamages, items }) {
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  const PW = doc.internal.pageSize.getWidth();   // 210
  const PH = doc.internal.pageSize.getHeight();  // 297
  const ML = 10;
  const CW = PW - ML * 2; // 190

  const now = new Date();
  const dateStr = now.toLocaleDateString("en-GB");
  const eirNo = `EIR-${String(now.getFullYear()).slice(-2)}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${(containerId || "???").replace(/\s+/g, "").toUpperCase()}`;
  const allLabels = [...new Set(items.flatMap((it) => (it.damages || []).map((d) => d.label)))];

  // ── Drawing helpers ────────────────────────────────────────────────────────

  const hline = (y, x1 = ML, x2 = PW - ML, lw = 0.3, gray = 0) => {
    doc.setDrawColor(gray, gray, gray);
    doc.setLineWidth(lw);
    doc.line(x1, y, x2, y);
  };

  const box = (x, y, w, h) => {
    doc.setDrawColor(0);
    doc.setLineWidth(0.3);
    doc.rect(x, y, w, h);
  };

  const vline = (x, y1, y2) => {
    doc.setDrawColor(0);
    doc.setLineWidth(0.3);
    doc.line(x, y1, x, y2);
  };

  const fieldLabel = (text, x, y) => {
    doc.setFontSize(5.5);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(80);
    doc.text(text, x, y);
  };

  const fieldValue = (text, x, y, size = 8.5) => {
    doc.setFontSize(size);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(0);
    doc.text(text || "", x, y);
    doc.setFont("helvetica", "normal");
  };

  const checkbox = (x, y, size = 3, checked = false) => {
    doc.setDrawColor(0);
    doc.setLineWidth(0.3);
    doc.rect(x, y, size, size);
    if (checked) {
      doc.setLineWidth(0.5);
      doc.line(x + 0.4, y + 0.4, x + size - 0.4, y + size - 0.4);
      doc.line(x + size - 0.4, y + 0.4, x + 0.4, y + size - 0.4);
    }
  };

  const smallText = (text, x, y, size = 7, color = 0) => {
    doc.setFontSize(size);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(color);
    doc.text(text, x, y);
  };

  const addFittedImage = async (item, x, y, w, h) => {
    const imgBase64 = await annotatedImageBase64(item);
    const img = await loadImage(item.url);
    const aspect = img.height / img.width;
    let iw = w;
    let ih = iw * aspect;

    if (ih > h) {
      ih = h;
      iw = ih / aspect;
    }

    const ix = x + (w - iw) / 2;
    const iy = y + (h - ih) / 2;
    doc.addImage(imgBase64, "JPEG", ix, iy, iw, ih, undefined, "FAST");
  };

  // ── PAGE 1: FORM ───────────────────────────────────────────────────────────

  let y = ML;

  // --- Header ---
  try {
    const logoImg = await loadImage("/Sri_Lanka_Ports_Authority_logo.svg");
    const canvas = document.createElement("canvas");
    const logoScale = Math.min(1, LOGO_MAX_WIDTH_PX / logoImg.width);
    canvas.width = Math.max(1, Math.round(logoImg.width * logoScale));
    canvas.height = Math.max(1, Math.round(logoImg.height * logoScale));
    canvas.getContext("2d").drawImage(logoImg, 0, 0, canvas.width, canvas.height);
    const logoW = 16;
    const logoH = (logoImg.height / logoImg.width) * logoW;
    doc.addImage(canvasToPng(canvas), "PNG", ML, y, logoW, logoH, undefined, "FAST");
  } catch { /* logo optional */ }

  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(0, 51, 102);
  doc.text("SRI LANKA PORTS AUTHORITY", PW / 2, y + 5, { align: "center" });

  doc.setFontSize(10);
  doc.setTextColor(0);
  doc.text("EQUIPMENT INTERCHANGE RECEIPT", PW / 2, y + 11, { align: "center" });

  doc.setFontSize(7.5);
  doc.setFont("helvetica", "normal");
  doc.text(`EIR No. ${eirNo}`, PW - ML, y + 5, { align: "right" });

  y += 17;
  hline(y, ML, PW - ML, 0.5, 0);

  // --- Row 1: Movement type ---
  const R1H = 8;
  box(ML, y, CW, R1H);

  smallText("Movement Type:", ML + 2, y + 5, 7);
  const movements = ["IN", "OUT", "LOAD", "EMPTY"];
  let cx = ML + 30;
  for (const m of movements) {
    checkbox(cx, y + 2.3, 3.5);
    smallText(m, cx + 4.5, y + 5.3, 7);
    cx += 20;
  }
  // Reposition box on right
  const rmX = ML + CW * 0.67;
  box(rmX, y, CW * 0.33, R1H);
  checkbox(rmX + 2, y + 2.3, 3.5);
  smallText("REPOSITION FOR MAINTENANCE", rmX + 6.5, y + 5.3, 6.5);

  y += R1H;

  // --- Row 2: Seals ---
  const R2H = 8;
  const sealW = CW / 3;
  box(ML, y, sealW, R2H);
  box(ML + sealW, y, sealW, R2H);
  box(ML + sealW * 2, y, sealW, R2H);
  fieldLabel("Custom Seal #", ML + 1.5, y + 3.5);
  fieldLabel("MSC Seal #", ML + sealW + 1.5, y + 3.5);
  fieldLabel("Shipper's Seal #", ML + sealW * 2 + 1.5, y + 3.5);

  y += R2H;

  // --- Row 3: Container # | Chassis # | Date ---
  const R3H = 9;
  const cW = CW / 3;
  box(ML, y, cW, R3H);
  box(ML + cW, y, cW, R3H);
  box(ML + cW * 2, y, cW, R3H);
  fieldLabel("Container #", ML + 1.5, y + 3.5);
  fieldValue(containerId || "", ML + 1.5, y + 8);
  fieldLabel("Chassis #", ML + cW + 1.5, y + 3.5);
  fieldLabel("Date", ML + cW * 2 + 1.5, y + 3.5);
  fieldValue(dateStr, ML + cW * 2 + 1.5, y + 8, 8);

  y += R3H;

  // --- Row 4: Size checkboxes + Type checkboxes ---
  const R4H = 9;
  const sizeZoneW = CW * 0.38;
  const typeZoneW = CW - sizeZoneW;
  box(ML, y, sizeZoneW, R4H);
  box(ML + sizeZoneW, y, typeZoneW, R4H);

  fieldLabel("Size (Circle)", ML + 1.5, y + 3.5);
  let sx = ML + 18;
  for (const s of ["20'", "40'", "45'", "48'"]) {
    checkbox(sx, y + 2.8, 3);
    smallText(s, sx + 4, y + 5.6, 6.5);
    sx += 14;
  }

  fieldLabel("Type (Circle)", ML + sizeZoneW + 1.5, y + 3.5);
  const typeItems = ["Dry Box", "Reefer", "Flattrack", "Open Top", "Tank", "Van"];
  const typeInitOffset = 20;
  const typeSpacing = (typeZoneW - typeInitOffset) / typeItems.length;
  let tx = ML + sizeZoneW + typeInitOffset;
  for (const t of typeItems) {
    checkbox(tx, y + 2.8, 3);
    smallText(t, tx + 4, y + 5.6, 6);
    tx += typeSpacing;
  }

  y += R4H;

  // --- Container Remarks ---
  const R5H = 13;
  box(ML, y, CW, R5H);
  fieldLabel("CONTAINER REMARKS:", ML + 1.5, y + 3.5);
  doc.setFontSize(7.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(0);
  const remarkText = allLabels.length > 0
    ? `Auto-detected damage(s): ${allLabels.join(", ")}. Total: ${totalDamages}. See attached photos.`
    : "No damages auto-detected.";
  doc.text(remarkText, ML + 1.5, y + 8, { maxWidth: CW - 3 });

  y += R5H;

  // --- Container photos section (3 top + 2 bottom) ---
  const IMG_LABELS = ["Front", "Left Side", "Rear", "Right Side", "Roof"];
  const photoHeaderH = 7;
  const photoGap = 1;
  const photoCellH = 46;
  const photoSectionH = photoHeaderH + photoGap + 2 * photoCellH + photoGap;

  box(ML, y, CW, photoSectionH);
  doc.setFillColor(0, 51, 102);
  doc.rect(ML, y, CW, photoHeaderH, "F");
  doc.setFontSize(7.5);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(255);
  doc.text("Container Images", ML + 2, y + 5);
  doc.setTextColor(0);

  const imgAreaY = y + photoHeaderH + photoGap;
  const row1CellW = CW / 3;
  const row2CellW = CW / 2;

  const renderCell = async (cellX, cellY, cellW, label, item) => {
    box(cellX, cellY, cellW, photoCellH - photoGap);
    fieldLabel(label, cellX + 1.5, cellY + 4);
    if (!item) {
      doc.setFontSize(7);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(130);
      doc.text("No image uploaded", cellX + cellW / 2, cellY + 24, { align: "center" });
      doc.setTextColor(0);
      return;
    }
    try {
      await addFittedImage(item, cellX + 2, cellY + 6, cellW - 4, photoCellH - 8);
    } catch {
      doc.setFontSize(7);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(200, 0, 0);
      doc.text("Could not load image", cellX + cellW / 2, cellY + 24, { align: "center" });
      doc.setTextColor(0);
    }
  };

  // Row 1: Front, Left Side, Rear
  for (let i = 0; i < 3; i++) {
    await renderCell(ML + i * row1CellW, imgAreaY, row1CellW, IMG_LABELS[i], items[i]);
  }
  // Row 2: Right Side, Roof
  for (let i = 0; i < 2; i++) {
    await renderCell(ML + i * row2CellW, imgAreaY + photoCellH, row2CellW, IMG_LABELS[3 + i], items[3 + i]);
  }

  y += photoSectionH;

  // --- Signatures row ---
  const sigH = 18;
  box(ML, y, CW, sigH);
  vline(ML + CW * 0.5, y, y + sigH);
  vline(ML + CW * 0.75, y, y + sigH);

  fieldLabel("CUSTOMER SIGNATURE", ML + 2, y + 4);
  hline(y + 13, ML + 2, ML + CW * 0.5 - 4, 0.3, 100);

  fieldLabel("CARRIER / CONSIGNEE / SHIPPER", ML + CW * 0.5 + 2, y + 4);
  hline(y + 13, ML + CW * 0.5 + 2, ML + CW * 0.75 - 2, 0.3, 100);

  fieldLabel("TRUCK #", ML + CW * 0.75 + 2, y + 4);

  y += sigH;

  // Inspector / date row
  const inspH = 12;
  box(ML, y, CW, inspH);
  vline(ML + CW / 3, y, y + inspH);
  vline(ML + 2 * CW / 3, y, y + inspH);

  fieldLabel("TERMINAL INSPECTOR SIGNATURE", ML + 2, y + 4);
  hline(y + 9, ML + 2, ML + CW / 3 - 2, 0.3, 100);

  fieldLabel("DATE", ML + CW / 3 + 2, y + 4);
  fieldValue(dateStr, ML + CW / 3 + 2, y + 9, 7.5);

  fieldLabel("MSC SHIPPING OR AGENTS", ML + 2 * CW / 3 + 2, y + 4);
  hline(y + 9, ML + 2 * CW / 3 + 2, PW - ML - 2, 0.3, 100);

  y += inspH;

  // Footer separator
  hline(y + 3, ML, PW - ML, 0.5, 0);

  // Generated note
  doc.setFontSize(6);
  doc.setTextColor(130);
  doc.text(
    `Generated by SLPA Container Inspection System  ·  ${now.toLocaleString()}`,
    PW / 2,
    y + 7,
    { align: "center" }
  );

  doc.setFontSize(6.5);
  doc.setTextColor(150);
  doc.text("Page 1 / 1", PW - ML, PH - 4, { align: "right" });

  const filename = `EIR_${(containerId || "inspection").replace(/\s+/g, "_")}.pdf`;
  const pdfBlob = doc.output("blob");

  if (pdfBlob.size > MAX_PDF_BYTES) {
    console.warn(
      `Generated PDF is ${(pdfBlob.size / 1024).toFixed(1)}KB, above the 300KB target.`
    );
  }

  doc.save(filename);
}
