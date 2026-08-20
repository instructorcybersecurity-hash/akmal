/**
 * File Upload Utility for Happenings.co ERP
 * Converts user-uploaded Files (images, PDFs, documents) to Data URLs (base64)
 * with instant visual thumbnail preview support and Supabase Storage fallback.
 */

export interface UploadedFileResult {
  id: string;
  name: string;
  size: number;
  type: string;
  dataUrl: string;
  uploadedAt: string;
}

export function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Failed to read file as Data URL string"));
      }
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
}

export async function processImageUpload(file: File): Promise<UploadedFileResult> {
  if (!file.type.startsWith("image/") && file.type !== "application/pdf") {
    throw new Error("Invalid file type. Please upload an image (PNG, JPG, WebP) or PDF file.");
  }
  
  // Max 100MB check
  if (file.size > 100 * 1024 * 1024) {
    throw new Error("File size exceeds 100MB limit.");
  }

  const dataUrl = await readFileAsDataURL(file);
  return {
    id: `file-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    name: file.name,
    size: file.size,
    type: file.type,
    dataUrl,
    uploadedAt: new Date().toISOString(),
  };
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}
