const MAX_PHOTO_BYTES = 1024 * 1024; // 1 MB

export async function readPhotoAsDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Selecciona un archivo de imagen válido (JPG, PNG o WebP).");
  }
  if (file.size > MAX_PHOTO_BYTES) {
    throw new Error("La imagen no puede superar 1 MB.");
  }

  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("No se pudo leer la imagen seleccionada."));
      }
    };
    reader.onerror = () => reject(new Error("Error al leer la imagen."));
    reader.readAsDataURL(file);
  });
}
