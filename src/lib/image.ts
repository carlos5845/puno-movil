/**
 * Acepta cualquier formato de imagen (PNG, JPG, JPEG, WebP, GIF, BMP, AVIF, etc.),
 * la redimensiona en el navegador a <= 960px y la devuelve como Data URL lista
 * para guardarse en Supabase o en el almacén local sin exceder el límite de Server Actions.
 */
const IMAGE_EXT_REGEX = /\.(png|jpe?g|webp|gif|bmp|avif|svg|heic|heif)$/i;

export async function compressImageToDataUrl(
  file: File,
  maxWidth = 960,
  quality = 0.78,
): Promise<string> {
  const isImageByMime = file.type.startsWith("image/");
  const isImageByExt = IMAGE_EXT_REGEX.test(file.name);

  if (!isImageByMime && !isImageByExt) {
    throw new Error(
      "Formato no soportado. Usa PNG, JPG, JPEG, WebP o GIF.",
    );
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

  // Si es GIF animado o ya pesa poco (< 300 KB), conservar formato original (PNG/JPG/WebP/GIF)
  if (file.type === "image/gif" || rawDataUrl.length < 400_000) {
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
      const outputMime =
        file.type === "image/png" ? "image/png" : "image/jpeg";
      const compressed =
        outputMime === "image/png"
          ? canvas.toDataURL("image/png")
          : canvas.toDataURL("image/jpeg", quality);

      // Si el PNG comprimido sigue siendo muy pesado (> 700 KB), convertir a JPEG
      if (compressed.length > 900_000) {
        resolve(canvas.toDataURL("image/jpeg", quality));
        return;
      }

      resolve(compressed);
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}
