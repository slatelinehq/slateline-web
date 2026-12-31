export type CompressedImageResult = {
  file: File;
  originalBytes: number;
  compressedBytes: number;
  width: number;
  height: number;
  mimeType: "image/webp" | "image/jpeg";
};

const MAX_DIMENSION = 1200;
const TARGET_MAX_BYTES = 220 * 1024; // 220 KB target
const QUALITY_STEPS = [0.82, 0.68, 0.55] as const;

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: "image/webp" | "image/jpeg",
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

function replaceExtension(filename: string, ext: "webp" | "jpg"): string {
  const base = filename.replace(/\.[^/.]+$/, "").trim() || "dish";
  return `${base}.${ext}`;
}

export async function compressDishImage(
  inputFile: File
): Promise<CompressedImageResult> {
  if (!inputFile.type.startsWith("image/")) {
    throw new Error("Please select a valid image file (JPEG, PNG, or WebP).");
  }

  let bitmap: ImageBitmap | null = null;
  let imgWidth = 0;
  let imgHeight = 0;

  try {
    bitmap = await createImageBitmap(inputFile);
    imgWidth = bitmap.width;
    imgHeight = bitmap.height;
  } catch {
    throw new Error("Could not read this image file. Try another photo.");
  }

  try {
    const scale = Math.min(1, MAX_DIMENSION / Math.max(imgWidth, imgHeight));
    const width = Math.max(1, Math.round(imgWidth * scale));
    const height = Math.max(1, Math.round(imgHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas image processing is unavailable in this browser.");
    }

    ctx.drawImage(bitmap, 0, 0, width, height);

    // Check WebP encoding support with a quick probe, falling back to JPEG if needed
    let mimeType: "image/webp" | "image/jpeg" = "image/webp";
    const probe = await canvasToBlob(canvas, "image/webp", QUALITY_STEPS[0]);
    if (!probe || probe.type !== "image/webp") {
      mimeType = "image/jpeg";
    }

    let bestBlob: Blob | null = mimeType === "image/webp" ? probe : null;

    for (const quality of QUALITY_STEPS) {
      // Reuse probe blob for webp's first step
      const blob =
        mimeType === "image/webp" && quality === QUALITY_STEPS[0] && probe
          ? probe
          : await canvasToBlob(canvas, mimeType, quality);

      if (!blob) continue;
      bestBlob = blob;

      if (blob.size <= TARGET_MAX_BYTES) {
        break;
      }
    }

    if (!bestBlob) {
      throw new Error("Failed to compress the image. Please try another photo.");
    }

    const ext = mimeType === "image/webp" ? "webp" : "jpg";
    const compressedFile = new File(
      [bestBlob],
      replaceExtension(inputFile.name, ext),
      {
        type: mimeType,
        lastModified: Date.now(),
      }
    );

    return {
      file: compressedFile,
      originalBytes: inputFile.size,
      compressedBytes: compressedFile.size,
      width,
      height,
      mimeType,
    };
  } finally {
    bitmap.close();
  }
}

export function formatBytesKb(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

const AVATAR_SIZE = 400;
const AVATAR_TARGET_MAX_BYTES = 120 * 1024;

export async function compressAvatarImage(
  inputFile: File
): Promise<CompressedImageResult> {
  if (!inputFile.type.startsWith("image/")) {
    throw new Error("Please select a valid image file (JPEG, PNG, or WebP).");
  }

  let bitmap: ImageBitmap | null = null;
  try {
    bitmap = await createImageBitmap(inputFile);
  } catch {
    throw new Error("Could not read this image file. Try another photo.");
  }

  try {
    const side = Math.min(bitmap.width, bitmap.height);
    const sx = Math.floor((bitmap.width - side) / 2);
    const sy = Math.floor((bitmap.height - side) / 2);

    const canvas = document.createElement("canvas");
    canvas.width = AVATAR_SIZE;
    canvas.height = AVATAR_SIZE;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas image processing is unavailable in this browser.");
    }

    ctx.drawImage(bitmap, sx, sy, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE);

    let mimeType: "image/webp" | "image/jpeg" = "image/webp";
    const probe = await canvasToBlob(canvas, "image/webp", QUALITY_STEPS[0]);
    if (!probe || probe.type !== "image/webp") {
      mimeType = "image/jpeg";
    }

    let bestBlob: Blob | null = mimeType === "image/webp" ? probe : null;

    for (const quality of QUALITY_STEPS) {
      const blob =
        mimeType === "image/webp" && quality === QUALITY_STEPS[0] && probe
          ? probe
          : await canvasToBlob(canvas, mimeType, quality);

      if (!blob) continue;
      bestBlob = blob;
      if (blob.size <= AVATAR_TARGET_MAX_BYTES) break;
    }

    if (!bestBlob) {
      throw new Error("Failed to compress avatar image. Please try another.");
    }

    const ext = mimeType === "image/webp" ? "webp" : "jpg";
    const compressedFile = new File(
      [bestBlob],
      replaceExtension(inputFile.name, ext),
      { type: mimeType, lastModified: Date.now() }
    );

    return {
      file: compressedFile,
      originalBytes: inputFile.size,
      compressedBytes: compressedFile.size,
      width: AVATAR_SIZE,
      height: AVATAR_SIZE,
      mimeType,
    };
  } finally {
    bitmap.close();
  }
}
