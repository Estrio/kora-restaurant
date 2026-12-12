// Uploads a photo straight from the browser to Cloudinary with an
// unsigned upload preset. No secret is needed (or allowed) here.
// The preset itself limits size, formats and folder (see README).

const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME as string | undefined;
const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET as string | undefined;

export const cloudinaryReady = Boolean(cloudName && uploadPreset);

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // Cloudinary free plan image limit

export async function uploadImage(file: File): Promise<string> {
  if (!cloudName || !uploadPreset) {
    throw new Error("Cloudinary isn't set up yet.");
  }
  if (!file.type.startsWith("image/")) {
    throw new Error("Please choose a photo (JPG, PNG or WebP).");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("That photo is over 10 MB. Please pick a smaller one.");
  }

  const body = new FormData();
  body.append("file", file);
  body.append("upload_preset", uploadPreset);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
    { method: "POST", body },
  );
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result?.error?.message ?? "Upload failed. Please try again.");
  }

  const url: unknown = result.secure_url;
  if (typeof url !== "string" || !url.startsWith(`https://res.cloudinary.com/${cloudName}/`)) {
    throw new Error("Cloudinary sent back an unexpected link, so nothing was saved.");
  }
  return url;
}
