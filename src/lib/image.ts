/**
 * Comprime y redimensiona una foto de cámara o galería en el cliente
 * a JPEG <= 960px para que siempre quepa dentro del límite de Server Actions (< 1 MB)
 * y se guarde rápido en Supabase o en el almacén local.
 */
export async function compressImageToDataUrl(
  file: File,
  maxWidth = 960,
  quality = 0.76,
): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Selecciona una imagen válida (JPG, PNG o WebP).");
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("No se pudo leer la imagen."));
    };
    reader.onerror = () => reject(new Error("Error al leer la imagen."));
    reader.readAsDataURL(file);
  });

  // Si ya pesa menos de 180 KB, devolver tal cual
  if (rawDataUrl.length < 240_000) {
    return rawDataUrl;
  }

  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const targetW = Math.max(1, Math.round(img.width * scale));
      const targetH = Math.max(1, Math.round(img.height * scale));

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }

      ctx.drawImage(img, 0, 0, targetW, targetH);
      const compressed = canvas.toDataURL("image/jpeg", quality);
      resolve(compressed);
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}
