export const ONLINE_BOOKING_PACKAGES = [
  { id: "express-service", name: "Express Service", detail: "3 working hours", projectType: "Other" },
  { id: "mould-care", name: "Mould Care", detail: "2 working hours on site", projectType: "Other" },
  { id: "express-refresh", name: "Express Refresh", detail: "20 working hours", projectType: "Painting" },
  { id: "express-renovation", name: "Express Renovation", detail: "Based on floor area", projectType: "Renovation" },
];

const packageById = new Map(ONLINE_BOOKING_PACKAGES.map((item) => [item.id, item]));

export function getOnlineBookingPackage(id) {
  return packageById.get(String(id || "").trim()) || null;
}
