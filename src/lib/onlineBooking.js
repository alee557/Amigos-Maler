export const ONLINE_BOOKING_PACKAGES = [
  { id: "express-service", name: "Express Service", detail: "4 working hours on site by a qualified painter EFZ", projectType: "Other" },
];

const packageById = new Map(ONLINE_BOOKING_PACKAGES.map((item) => [item.id, item]));

export function getOnlineBookingPackage(id) {
  return packageById.get(String(id || "").trim()) || null;
}
