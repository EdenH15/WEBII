/**
 * Defines the type of media: either a static image or a video file
 */
export type MediaKind = "image" | "video";

/**
 * Defines the visual clipping shape of the media element
 */
export type MediaShape = "rect" | "square" | "circle" | "rounded" | "cover";

/**
 * Model representing the media data stored in the database
 */
export type MediaData = {
  kind: MediaKind;
  uri: string | null;
  width: number;
  height: number;
  x: number; // Horizontal offset
  y: number; // Vertical offset
  scale?: number; // Zoom level
  shape: MediaShape;
};

/**
 * Model Logic: Uploads a local file to Cloudinary server (Independent of UI)
 */
export async function uploadToCloudinary(localUri: string): Promise<string> {
  const data = new FormData();
  data.append("file", {
    uri: localUri,
    type: "image/jpeg",
    name: "upload.jpg",
  } as any);
  data.append("upload_preset", "webii_unsigned");

  const cloudName = "ddfh04sld";
  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: "POST",
      body: data,
    },
  );

  const json = await res.json();
  // Return the secure URL if the upload was successful
  if (json.secure_url) return json.secure_url;
  throw new Error("Upload failed");
}
