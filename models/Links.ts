/**
 * Supported link types for automatic icon and color detection
 */
export type LinkKind =
  | "bit"
  | "paybox"
  | "whatsapp"
  | "instagram"
  | "facebook"
  | "phone"
  | "email"
  | "external";

/**
 * Data structure representing a single actionable link/button
 */
export type LinkItem = {
  id: string;
  label: string;
  url: string;
  kind: LinkKind;
  primary?: boolean;
  align?: "left" | "center" | "right";
  buttonColor?: string;
  textColor?: string;
  widthMode?: "full" | "auto";
  position?: "left" | "center" | "right";
};

/**
 * Model Logic: Detect the link type based on the provided URL string
 */
export function detectLinkKind(url: string): LinkKind {
  const u = url.toLowerCase();
  // Check for payment services
  if (u.includes("bitpay") || u.includes("bit.ly") || u.includes("bit.com"))
    return "bit";
  if (u.includes("paybox")) return "paybox";

  // Check for social media and communication
  if (u.includes("wa.me") || u.includes("whatsapp")) return "whatsapp";
  if (u.includes("instagram.com")) return "instagram";
  if (u.includes("facebook.com")) return "facebook";

  // Check for system protocols
  if (u.startsWith("tel:")) return "phone";
  if (u.startsWith("mailto:")) return "email";

  return "external";
}

/**
 * Metadata for UI styling (icons and branding colors)
 */
export const LINK_META: Record<
  LinkKind,
  { icon: string; defaultColor: string }
> = {
  bit: { icon: "card", defaultColor: "#1DB954" },
  paybox: { icon: "wallet", defaultColor: "#FF5A5F" },
  whatsapp: { icon: "logo-whatsapp", defaultColor: "#25D366" },
  instagram: { icon: "logo-instagram", defaultColor: "#C13584" },
  facebook: { icon: "logo-facebook", defaultColor: "#1877F2" },
  phone: { icon: "call", defaultColor: "#4CAF50" },
  email: { icon: "mail", defaultColor: "#607D8B" },
  external: { icon: "link", defaultColor: "#7B2EFF" },
};
