export const ONLINE_BOOKING_PACKAGES = [
  { id: "consultation", name: "Project Consultation", projectType: "Other" },
  { id: "painting", name: "Interior painting", projectType: "Painting" },
  { id: "exterior-painting", name: "Exterior painting", projectType: "Painting" },
  { id: "apartment-renovation", name: "Apartment Renovations", projectType: "Renovation" },
  { id: "plastering", name: "Plastering", projectType: "Plastering" },
  { id: "facades", name: "Facade Renovations", projectType: "Renovation" },
  { id: "drywall", name: "Drywall", projectType: "Renovation" },
  { id: "spray-painting", name: "Spray Painting", projectType: "Painting" },
  { id: "express-service", name: "Express Service", detail: "4 working hours on site by a qualified painter EFZ", projectType: "Other" },
  { id: "express-refresh", name: "Express Refresh", projectType: "Painting" },
  { id: "express-renovation", name: "Express Renovation", projectType: "Renovation" },
];

export function getOnlineBookingPackage(id) {
  return ONLINE_BOOKING_PACKAGES.find(item => item.id === id) || null;
}
