import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

function clamp01(v) {
  const n = Number(v);
  if (Number.isNaN(n)) return 0;
  return Math.min(1, Math.max(0, n));
}

function normalizeBox(box) {
  const [x1, y1, x2, y2] = (box || []).map(clamp01);
  return [
    Math.min(x1, x2),
    Math.min(y1, y2),
    Math.max(x1, x2),
    Math.max(y1, y2),
  ];
}

function normalizeAngleDeg(angle) {
  const a = Number(angle);
  if (Number.isNaN(a)) return 0;
  return ((a % 360) + 360) % 360;
}

const MAX_PDF_BYTES = 300 * 1024;
const REPORT_IMAGE_MAX_WIDTH_PX = 520;
const REPORT_IMAGE_QUALITY = 0.58;
const LOGO_MAX_WIDTH_PX = 128;

export async function generateInspectionReportPdf({
  containerId,
  totalDamages,
  items,
}) {
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const date = new Date().toLocaleString();

  const MARGIN_X = 15;
  const BOTTOM_MARGIN = 15;

  const IMG_MAX_W = 90;
  const TABLE_LEFT_X = 110;
  const TABLE_W = pageWidth - TABLE_LEFT_X - MARGIN_X;

  const TITLE_GAP = 8;
  const BLOCK_GAP = 12;

  const safeAddPageIfNeeded = (neededHeight, currentY) => {
    if (currentY + neededHeight > pageHeight - BOTTOM_MARGIN) {
      doc.addPage();
      return 20;
    }
    return currentY;
  };

  const loadImage = (url) =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Failed to load image"));
      img.src = url;
    });

  // Header & Logo
  try {
    const logoUrl = "/Sri_Lanka_Ports_Authority_logo.svg";
    const logoImg = await loadImage(logoUrl);
    const canvas = document.createElement("canvas");
    const logoScale = Math.min(1, LOGO_MAX_WIDTH_PX / logoImg.width);
    canvas.width = Math.max(1, Math.round(logoImg.width * logoScale));
    canvas.height = Math.max(1, Math.round(logoImg.height * logoScale));
    const ctx = canvas.getContext("2d");
    ctx.drawImage(logoImg, 0, 0, canvas.width, canvas.height);
    const logoBase64 = canvas.toDataURL("image/png");

    const logoWidth = 20;
    const logoHeight = (logoImg.height / logoImg.width) * logoWidth;
    doc.addImage(logoBase64, "PNG", 15, 10, logoWidth, logoHeight, undefined, "FAST");
  } catch (e) {
    console.warn("Logo failed to load", e);
  }

  doc.setFontSize(22);
  doc.setTextColor(0, 51, 102);
  doc.text("SRI LANKA PORTS AUTHORITY", pageWidth / 2, 20, {
    align: "center",
  });

  doc.setFontSize(16);
  doc.setTextColor(0, 0, 0);
  doc.text("Container Inspection Report", pageWidth / 2, 32, {
    align: "center",
  });
  doc.setDrawColor(200, 200, 200);
  doc.line(10, 38, pageWidth - 10, 38);

  doc.setFontSize(11);
  doc.text(`Container ID: ${containerId || "N/A"}`, 15, 48);
  doc.text(`Total Damages: ${totalDamages}`, 15, 55);
  doc.text(`Date: ${date}`, 15, 62);
  doc.text(`Responsible Role: Terminal Operations Inspector`, 15, 69);

  let currentY = 80;

  for (let i = 0; i < items.length; i++) {
    const item = items[i];

    let img, imgHeight, imgBase64;

    try {
      img = await loadImage(item.url);
      imgHeight = (img.height / img.width) * IMG_MAX_W;

      const canvas = document.createElement("canvas");
      const scale = Math.min(1, REPORT_IMAGE_MAX_WIDTH_PX / img.width);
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

            const angleDeg = normalizeAngleDeg(d.angle ?? 0);
            const angleRad = (angleDeg * Math.PI) / 180;
            const cx = bx + bw / 2;
            const cy = by + bh / 2;

            ctx.strokeStyle = "#FF0000";
            ctx.lineWidth = Math.max(canvas.width / 400, 2);

            ctx.save();
            if (angleDeg) {
              ctx.translate(cx, cy);
              ctx.rotate(angleRad);
              ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
            } else {
              ctx.strokeRect(bx, by, bw, bh);
            }
            ctx.restore();

            ctx.fillStyle = "#FF0000";
            ctx.font = `bold ${Math.max(canvas.width / 30, 24)}px Helvetica`;
            if (angleDeg) {
              ctx.save();
              ctx.translate(cx, cy);
              ctx.rotate(angleRad);
              ctx.fillText(`${idx + 1}`, -bw / 2 + 6, -bh / 2 + 28);
              ctx.restore();
            } else {
              ctx.fillText(`${idx + 1}`, bx + 5, by > 40 ? by - 10 : by + 40);
            }
          });

          imgBase64 = canvas.toDataURL("image/jpeg", REPORT_IMAGE_QUALITY);
        } catch {
      currentY = safeAddPageIfNeeded(20, currentY);
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text(`Image ${i + 1}: ${item.file.name}`, MARGIN_X, currentY);
      doc.setFont("helvetica", "italic");
      doc.setTextColor(200, 0, 0);
      doc.text(`Could not process this image.`, MARGIN_X, currentY + 7);
      doc.setTextColor(0, 0, 0);
      doc.setFont("helvetica", "normal");
      currentY += 20;
      continue;
    }

    const damageData = item.damages.map((d, index) => [
      index + 1,
      d.label,
      `${((d.confidence ?? 1) * 100).toFixed(1)}%`,
    ]);

    const estimatedTableHeight = 10 + damageData.length * 6;
    const blockHeight =
      TITLE_GAP + Math.max(imgHeight, estimatedTableHeight) + BLOCK_GAP + 6;

    currentY = safeAddPageIfNeeded(blockHeight, currentY);

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(0, 0, 0);
    doc.text(`Image ${i + 1}: ${item.file.name}`, MARGIN_X, currentY);
    currentY += TITLE_GAP;

    const imgY = currentY;
    const imageBottomY = imgY + imgHeight;

    doc.addImage(imgBase64, "JPEG", MARGIN_X, imgY, IMG_MAX_W, imgHeight, undefined, "FAST");

    try {
      autoTable(doc, {
        startY: imgY,
        margin: { left: TABLE_LEFT_X, right: MARGIN_X },
        tableWidth: TABLE_W,
        head: [["#", "Type", "Confidence"]],
        body: damageData,
        theme: "striped",
        styles: { fontSize: 8, cellPadding: 1.5 },
        headStyles: { fillColor: [0, 51, 102] },
        pageBreak: "avoid",
      });

      const tableBottomY = doc.lastAutoTable?.finalY ?? imgY;
      currentY = Math.max(imageBottomY, tableBottomY) + BLOCK_GAP;
    } catch {
      doc.setFontSize(10);
      doc.setFont("helvetica", "italic");
      doc.setTextColor(200, 0, 0);
      doc.text("Table failed to render.", TABLE_LEFT_X, imgY + 5);
      doc.setTextColor(0, 0, 0);
      doc.setFont("helvetica", "normal");
      currentY = imageBottomY + BLOCK_GAP;
    }
  }

  const totalPages = doc.internal.getNumberOfPages();
  for (let j = 1; j <= totalPages; j++) {
    doc.setPage(j);
    doc.setFontSize(10);
    doc.setTextColor(150);
    doc.text(`Page ${j} of ${totalPages}`, pageWidth / 2, pageHeight - 10, {
      align: "center",
    });
  }

  const filename = `Container_Report_${containerId || "inspection"}.pdf`;
  const pdfBlob = doc.output("blob");

  if (pdfBlob.size > MAX_PDF_BYTES) {
    console.warn(
      `Generated PDF is ${(pdfBlob.size / 1024).toFixed(1)}KB, above the 300KB target.`
    );
  }

  doc.save(filename);
}
