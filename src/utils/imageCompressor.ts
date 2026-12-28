import imageCompression from "browser-image-compression";

export interface CompressedSheetResult {
  dataUrl: string;
  originalBytes: number;
  compressedBytes: number;
  width: number;
  height: number;
}

export interface CompressSheetOptions {
  targetMinKB?: number;
  targetMaxKB?: number;
  maxDimension?: number;
  onProgress?: (percent: number) => void;
}

const DEFAULT_MAX_KB = 480; // Safely inside the 300KB–500KB target range
const DEFAULT_MAX_DIMENSION = 2048;

export function estimateDataUrlBytes(dataUrl: string): number {
  if (!dataUrl || typeof dataUrl !== "string") return 0;
  const commaIdx = dataUrl.indexOf(",");
  if (commaIdx === -1) return dataUrl.length;
  const base64 = dataUrl.slice(commaIdx + 1);
  const padding = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  return Math.max(0, Math.floor((base64.length * 3) / 4) - padding);
}

export function formatBytesReadable(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 KB";
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Failed to read compressed image data."));
      }
    };
    reader.onerror = () => reject(new Error("FileReader error while converting image."));
    reader.readAsDataURL(blob);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Unable to decode grade sheet photo."));
    img.src = src;
  });
}

function applyPixelContrastFallback(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
) {
  try {
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    const contrastFactor = 1.28;
    const brightnessShift = 6;
    for (let i = 0; i < data.length; i += 4) {
      data[i] = Math.min(255, Math.max(0, (data[i] - 128) * contrastFactor + 128 + brightnessShift));
      data[i + 1] = Math.min(255, Math.max(0, (data[i + 1] - 128) * contrastFactor + 128 + brightnessShift));
      data[i + 2] = Math.min(255, Math.max(0, (data[i + 2] - 128) * contrastFactor + 128 + brightnessShift));
    }
    ctx.putImageData(imageData, 0, 0);
  } catch {
    // Ignore pixel fallback failures on constrained canvases
  }
}

async function createHighContrastFile(
  input: File | string,
  maxDimension: number
): Promise<{ file: File; originalBytes: number; width: number; height: number }> {
  let sourceUrl: string;
  let originalBytes: number;
  let shouldRevoke = false;

  if (typeof input === "string") {
    sourceUrl = input;
    originalBytes = estimateDataUrlBytes(input);
  } else {
    originalBytes = input.size;
    sourceUrl = URL.createObjectURL(input);
    shouldRevoke = true;
  }

  try {
    const img = await loadImageElement(sourceUrl);
    let targetW = img.naturalWidth || img.width || 1600;
    let targetH = img.naturalHeight || img.height || 1200;

    if (targetW > maxDimension || targetH > maxDimension) {
      if (targetW >= targetH) {
        targetH = Math.round((targetH * maxDimension) / targetW);
        targetW = maxDimension;
      } else {
        targetW = Math.round((targetW * maxDimension) / targetH);
        targetH = maxDimension;
      }
    }

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, targetW);
    canvas.height = Math.max(1, targetH);
    const ctx = canvas.getContext("2d");

    if (!ctx) {
      if (typeof input !== "string") {
        return { file: input, originalBytes, width: targetW, height: targetH };
      }
      const res = await fetch(input);
      const blob = await res.blob();
      return {
        file: new File([blob], "grade-sheet.jpg", { type: "image/jpeg" }),
        originalBytes,
        width: targetW,
        height: targetH,
      };
    }

    // White paper backdrop before drawing
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const supportsFilter = typeof ctx.filter === "string";
    if (supportsFilter) {
      // High contrast + crisp ink separation while keeping handwritten digits clean
      ctx.filter = "contrast(1.32) brightness(1.04) saturate(0.85)";
    }

    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    if (!supportsFilter) {
      applyPixelContrastFallback(ctx, canvas.width, canvas.height);
    } else {
      ctx.filter = "none";
    }

    const contrastBlob: Blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error("Canvas export failed during contrast optimization."));
        },
        "image/jpeg",
        0.92
      );
    });

    const baseName =
      typeof input === "string"
        ? `sheet_${Date.now()}.jpg`
        : `${input.name.replace(/\.[^.]+$/, "") || "sheet"}.jpg`;

    return {
      file: new File([contrastBlob], baseName, { type: "image/jpeg" }),
      originalBytes,
      width: canvas.width,
      height: canvas.height,
    };
  } finally {
    if (shouldRevoke) {
      URL.revokeObjectURL(sourceUrl);
    }
  }
}

/**
 * Enhances contrast for printed/handwritten OCR legibility and compresses
 * raw 4MB–10MB smartphone photos down to ~300KB–500KB using browser-image-compression.
 */
export async function compressScoreSheetImage(
  input: File | string,
  options: CompressSheetOptions = {}
): Promise<CompressedSheetResult> {
  const maxKB = options.targetMaxKB ?? DEFAULT_MAX_KB;
  const maxDimension = options.maxDimension ?? DEFAULT_MAX_DIMENSION;
  const onProgress = options.onProgress;

  onProgress?.(10);
  const { file: highContrastFile, originalBytes, width, height } =
    await createHighContrastFile(input, maxDimension);

  onProgress?.(35);

  const primaryOptions = {
    maxSizeMB: maxKB / 1024,
    maxWidthOrHeight: maxDimension,
    useWebWorker: true,
    fileType: "image/jpeg" as const,
    initialQuality: 0.86,
    onProgress: (pct: number) => {
      onProgress?.(35 + Math.round(pct * 0.45));
    },
  };

  let compressedBlob: File | Blob = await imageCompression(highContrastFile, primaryOptions);

  // Enforce the <= 500KB ceiling if the sheet texture kept the file slightly larger
  if (compressedBlob.size > 500 * 1024) {
    compressedBlob = await imageCompression(
      compressedBlob instanceof File
        ? compressedBlob
        : new File([compressedBlob], highContrastFile.name, { type: "image/jpeg" }),
      {
        maxSizeMB: 0.41, // ~420 KB target
        maxWidthOrHeight: Math.min(maxDimension, 1650),
        useWebWorker: true,
        fileType: "image/jpeg",
        initialQuality: 0.78,
        onProgress: (pct: number) => {
          onProgress?.(80 + Math.round(pct * 0.15));
        },
      }
    );
  }

  onProgress?.(98);
  const dataUrl = await blobToDataUrl(compressedBlob);
  onProgress?.(100);

  return {
    dataUrl,
    originalBytes,
    compressedBytes: compressedBlob.size,
    width,
    height,
  };
}
