export type MediaKind = "image" | "video";
export type MediaShape = "rect" | "square" | "circle" | "rounded" | "cover";

// המודל של הנתונים שנשמרים ב-Database
export type MediaData = {
  kind: MediaKind;
  uri: string | null;
  width: number;
  height: number;
  x: number;
  y: number;
  scale?: number;
  shape: MediaShape;
};

// לוגיקת Model: העלאה לשרת (מנותק מה-UI)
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
  if (json.secure_url) return json.secure_url;
  throw new Error("Upload failed");
}
