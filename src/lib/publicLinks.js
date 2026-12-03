function secureLink(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : null;
  } catch { return null; }
}
const DEFAULT_FACEBOOK_URL = "https://www.facebook.com/share/1DnZ26jwVJ/?mibextid=wwXIfr";
const DEFAULT_INSTAGRAM_URL = "https://www.instagram.com/amigos.maler.gmbh?gwpx=MWttMWI0d29zd25yaQ%3D%3D&utm_source=qr";

export const whatsapp = "41622129012";
export const immoWhatsapp = whatsapp;
export const reviews = secureLink(process.env.NEXT_PUBLIC_GOOGLE_REVIEWS_URL);
export const facebook = secureLink(process.env.NEXT_PUBLIC_FACEBOOK_URL) || DEFAULT_FACEBOOK_URL;
export const instagram = secureLink(process.env.NEXT_PUBLIC_INSTAGRAM_URL) || DEFAULT_INSTAGRAM_URL;
