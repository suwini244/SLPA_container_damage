/**
 * Resize/compress images before upload.
 * Uses createImageBitmap when available, otherwise <img> + canvas
 * (more reliable inside Android WebView / Expo).
 */
const MAX_EDGE = 1600;
const JPEG_QUALITY = 0.75;

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to decode image"));
    };
    img.src = url;
  });
}

function canvasToJpegBlob(canvas, quality) {
  return new Promise((resolve) => {
    if (canvas.toBlob) {
      canvas.toBlob((blob) => resolve(blob), "image/jpeg", quality);
      return;
    }
    try {
      const dataUrl = canvas.toDataURL("image/jpeg", quality);
      const raw = dataUrl.split(",")[1] || "";
      const binary = atob(raw);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
      resolve(new Blob([bytes], { type: "image/jpeg" }));
    } catch {
      resolve(null);
    }
  });
}

async function drawAndEncode(source, width, height, scale) {
  const targetW = Math.max(1, Math.round(width * scale));
  const targetH = Math.max(1, Math.round(height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.drawImage(source, 0, 0, targetW, targetH);
  return canvasToJpegBlob(canvas, JPEG_QUALITY);
}

export async function compressImageForUpload(file) {
  if (!file || !(file instanceof Blob)) return file;
  if (file.type && !file.type.startsWith("image/") && file.type !== "") {
    return file;
  }

  try {
    let width;
    let height;
    let blob;

    if (typeof createImageBitmap === "function") {
      const bitmap = await createImageBitmap(file);
      width = bitmap.width;
      height = bitmap.height;
      const scale = Math.min(1, MAX_EDGE / Math.max(width, height));
      if (scale === 1 && file.size <= 1.5 * 1024 * 1024) {
        bitmap.close?.();
        return file;
      }
      blob = await drawAndEncode(bitmap, width, height, scale);
      bitmap.close?.();
    } else {
      const img = await loadImageElement(file);
      width = img.naturalWidth || img.width;
      height = img.naturalHeight || img.height;
      const scale = Math.min(1, MAX_EDGE / Math.max(width, height));
      if (scale === 1 && file.size <= 1.5 * 1024 * 1024) return file;
      blob = await drawAndEncode(img, width, height, scale);
    }

    if (!blob || blob.size === 0) return file;
    return blob;
  } catch {
    return file;
  }
}

export function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read image"));
    reader.readAsDataURL(blob);
  });
}

/** Android Expo WebView multipart uploads are flaky — prefer JSON base64 there. */
export function shouldUseBase64Upload() {
  const ua = navigator.userAgent || "";
  // Any Android / iOS phone browser embedded in Expo WebView
  return /Android|iPhone|iPad|iPod/i.test(ua) || /\bwv\b/i.test(ua);
}
