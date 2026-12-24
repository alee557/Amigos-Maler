export const germanPublicRoutes = {
  "/about": "/ueber-uns",
  "/services": "/dienstleistungen",
  "/property-value-preservation": "/werterhalt",
  "/partners": "/partner-werden",
  "/contact": "/kontakt",
  "/interior-painting": "/dienstleistungen/innenmalerarbeiten",
  "/Facade-Renovation": "/dienstleistungen/fassadenarbeiten",
  "/appartment-renovation": "/dienstleistungen/wohnungsrenovation",
  "/Drywall": "/dienstleistungen/trockenbau",
  "/spray-painting": "/dienstleistungen/spritzlackierung",
  "/mold": "/schadensservice/schimmelbeseitigung",
  "/water-damage": "/schadensservice/wasserschaden",
  "/dienstleistungen/farbe-und-tapete": "/dienstleistungen/farben-und-tapeten",
  "/offer-calculator": "/angebotsrechner"
};

export const germanRoutesEnabled = process.env.GERMAN_PUBLIC_URLS === "enabled";

export function publicPath(path) {
  return germanRoutesEnabled ? germanPublicRoutes[path] || path : path;
}
