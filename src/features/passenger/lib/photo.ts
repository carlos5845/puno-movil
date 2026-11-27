import { compressImageToDataUrl } from "@/lib/image";

export async function readPhotoAsDataUrl(file: File): Promise<string> {
  return compressImageToDataUrl(file);
}
