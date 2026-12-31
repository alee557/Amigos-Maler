"use client";

import { whatsapp as whatsappNumber } from "@/lib/publicLinks";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAmigosTheme } from "@/lib/useAmigosTheme";
import { useLanguage } from "@/components/LanguageProvider";
import { ROOM_GUIDE, validArea } from "@/lib/offerCalculator/measuredQuote";
import { validateEmailPayload } from "@/lib/offerCalculator/validation";
import styles from "./OfferCalculator.module.css";

function ProgressAction({ id, reasons, busy, onClick, children }) {
  const hintId = useId();
  const blocked = reasons.length > 0;
  return (
    <div className={styles.progressActionWrap}>
      <button
        id={id}
        type="button"
        className={styles.primaryAction}
        disabled={busy}
        aria-disabled={blocked || undefined}
        aria-describedby={blocked ? hintId : undefined}
        onClick={(event) => {
          if (blocked) event.currentTarget.focus();
          else onClick();
        }}
      >
        {children}
      </button>
      {blocked && <span id={hintId} role="tooltip" className={styles.progressActionHint}>{reasons.join(" ")}</span>}
    </div>
  );
}
import {
  QuickCalculatorStep1,
  QuickCalculatorStep2,
  QuickCalculatorStep3,
  QuickCalculatorStep4,
  QuickQuoteBreakdown
} from "./QuickCalculatorSteps";
import {
  propertyTypes,
  quickPropertyTypes,
  roomTypes,
  componentOptions,
  facadeComponent,
  componentDetailGroups,
  componentDetailDefaults,
  serviceOptions,
  simpleServiceOptions,
  conditionOptions,
  workScopeOptions,
  roomSizeOptions,
  roomCountOptions,
  livingAreaOptions,
  individualWallCountOptions,
  wallSizeOptions,
  ceilingCountOptions,
  areaTypeOptions,
  areaWorkOptions,
  floorTypeOptions,
  specialWorkOptions,
  photoCategories,
  detailedStepMeta,
  simpleStepMeta,
  customerRequiredFields,
  initialState,
  titlesFromIds,
  toggle
} from "@/lib/offerCalculator/catalog";

function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}

function isValidSwissPostalCode(value) {
  return /^\d{4}$/.test(String(value || "").trim());
}

const homeQuickStepMeta = [
  { number: "01", key: "package", title: "Choose Package", icon: "step_property" },
  { number: "02", key: "location", title: "Location", icon: "step_location" },
  { number: "03", key: "size", title: "Size", icon: "step_quantities" },
  { number: "04", key: "condition", title: "Condition & Photos", icon: "step_condition" },
  { number: "05", key: "contact", title: "Your Details", icon: "step_verify" },
  { number: "06", key: "verify", title: "Verify E-Mail", icon: "step_verify" },
  { number: "07", key: "price", title: "Price", icon: "step_price" }
];

const COMPONENT_PRIMARY_SERVICE = {
  ceilings: "ceiling_paint_2_coats",
  walls: "wall_paint_2_coats",
  doors: "paint_doors",
  windows: "paint_windows",
  radiators: "paint_radiators",
  baseboards: "paint_baseboards",
  railings: "paint_railings",
  stairs: "paint_stairs",
  garage_doors: "paint_garage_doors",
  shutters: "paint_shutters",
  plaster_render: "plaster_render_work",
  pressure_cleaning: "pressure_clean",
  spray_painting: "spray_paint_items",
  facade: "wall_paint_2_coats"
};

const homeQuickImages = [
  "/assets/external/appartment-renovation/photo-1600210492486-724fe5c67fb0.webp",
  "/assets/external/appartment-renovation/photo-1600566753086-00f18fb6b3ea.webp",
  "/assets/external/appartment-renovation/photo-1600566753190-17f0baa2a6c3.webp",
  "/assets/external/appartment-renovation/photo-1600607687920-4e2a09cf159d.webp",
  "/assets/external/appartment-renovation/photo-1600607687939-ce8a6c25118c.webp",
  "/assets/external/appartment-renovation/photo-1616486338812-3dadae4b4ace.webp",
  "/assets/external/appartment-renovation/photo-1600585154340-be6161a56a0c.webp"
];
const homeQuickPropertyTypes = [
  ...ROOM_GUIDE.map(([id, rooms, area], index) => ({
    id, title: rooms + "-room apartment", subtitle: area + " m² guidance",
    roomCount: index + 1, roomLabel: rooms, packageBackTitle: rooms + "-room apartment", image: homeQuickImages[index]
  })),
  { id: "larger", title: "7 rooms or larger property", subtitle: "Individual assessment", image: "/assets/optimized/projects/penthouse.webp" },
  { id: "commercial", title: "Commercial property", subtitle: "Individual assessment", image: "/assets/optimized/projects/city-apartment.webp" },
  { id: "other", title: "Other property", subtitle: "Individual assessment", image: "/assets/optimized/projects/modern-villa.webp" }
];

const homeQuickConditionOptions = [
  {
    id: "good",
    title: "Good Condition",
    desc: "No major preparation work needed.",
    iconKey: "condition_good"
  },
  {
    id: "minor_repairs",
    title: "Minor Repairs",
    desc: "Small filling work or hairline cracks.",
    iconKey: "condition_minor"
  },
  {
    id: "renovation",
    title: "Renovation Required",
    desc: "More extensive preparation or remediation is needed.",
    iconKey: "condition_renovation"
  }
];

function quickPackageDetails(option) {
  if (Array.isArray(option.packageDetails) && option.packageDetails.length) {
    return option.packageDetails;
  }

  return [
    "Standard paint (walls/ceilings)",
    `Suited for ${option.title} ${option.subtitle || "spaces"}`,
    "Including base material",
    "Clean and professional execution"
  ];
}

const ADVANCED_COMPONENT_IDS_BY_PROPERTY = {
  apartment: ["ceilings", "walls", "doors", "windows", "radiators", "baseboards", "stairs", "railings", "spray_painting", "other"],
  single_family_home: ["ceilings", "walls", "doors", "windows", "radiators", "baseboards", "railings", "stairs", "garage_doors", "shutters", "plaster_render", "spray_painting", "other"],
  room: ["ceilings", "walls", "doors", "windows", "radiators", "baseboards", "spray_painting", "other"],
  commercial: ["ceilings", "walls", "doors", "windows", "radiators", "baseboards", "railings", "stairs", "spray_painting", "pressure_cleaning", "other"],
  facade: ["facade", "windows", "doors", "shutters", "garage_doors", "pressure_cleaning", "plaster_render", "other"],
  other: ["ceilings", "walls", "doors", "windows", "radiators", "baseboards", "railings", "stairs", "garage_doors", "shutters", "plaster_render", "pressure_cleaning", "spray_painting", "other"]
};

function advancedComponentOptionsForProperty(propertyType) {
  const allowedIds = ADVANCED_COMPONENT_IDS_BY_PROPERTY[propertyType] || ADVANCED_COMPONENT_IDS_BY_PROPERTY.other;
  return allowedIds
    .map((id) => (id === facadeComponent.id ? facadeComponent : componentOptions.find((option) => option.id === id)))
    .filter(Boolean);
}

function quantityKeysForComponents(options, componentIds) {
  const selected = new Set(componentIds);
  return new Set(options.filter((option) => selected.has(option.id)).map((option) => option.quantityKey));
}

function servicesForComponents(serviceIds, componentIds) {
  if (!componentIds.length) return [];
  return serviceIds.filter((serviceId) => {
    const service = serviceOptions.find((option) => option.id === serviceId);
    return service?.components.some((component) => componentIds.includes(component));
  });
}

function componentDetailTitle(key, value) {
  for (const fields of Object.values(componentDetailGroups)) {
    for (const field of fields) {
      if (field.id === key) {
        return field.choices.find((choice) => choice.id === value)?.title || value;
      }
    }
  }
  return value;
}


function ComponentIcon({ iconKey }) {
  const commonProps = {
    viewBox: "0 0 48 48",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2.6",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true"
  };

  switch (iconKey) {
    case "apartment":
      return (
        <svg {...commonProps}>
          <path d="M15 25 24 16l9 9" />
          <path d="M18 23v11h12V23" />
          <path d="M22 34v-7h4v7" />
        </svg>
      );
    case "house":
      return (
        <svg {...commonProps}>
          <path d="M11 24 24 12l13 12" />
          <path d="M15 22v15h18V22" />
          <path d="M21 37v-9h6v9" />
        </svg>
      );
    case "commercial":
      return (
        <svg {...commonProps}>
          <path d="M14 18h20v18H14V18Z" />
          <path d="M18 18v-5h12v5" />
          <path d="M19 24h2M27 24h2M19 30h2M27 30h2" />
        </svg>
      );
    case "room":
      return (
        <svg {...commonProps}>
          <path d="M14 15h20v22H14V15Z" />
          <path d="M20 21h8v8h-8V21Z" />
          <path d="M18 37v-5h12v5" />
        </svg>
      );
    case "ceilings":
    case "ceiling_lamp":
      return (
        <svg {...commonProps}>
          <path d="M12 12h24M24 12v8M16 26h16l-3-6H19l-3 6ZM21 26v2a3 3 0 0 0 6 0v-2M15 34l2-2M33 34l-2-2M24 33v3" />
        </svg>
      );
    case "walls":
    case "paint_roller":
      return (
        <svg {...commonProps}>
          <path d="M14 14h16a3 3 0 0 1 3 3v4a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3v-4a3 3 0 0 1 3-3Z" />
          <path d="M33 18h4v11H25v7" />
          <path d="M22 36h6" />
        </svg>
      );
    case "doors":
      return (
        <svg {...commonProps}>
          <path d="M14 10h20v28H14V10Z" />
          <path d="M23 10v28" />
          <path d="M29 24h1" />
        </svg>
      );
    case "windows":
      return (
        <svg {...commonProps}>
          <path d="M12 12h24v24H12V12Z" />
          <path d="M24 12v24" />
          <path d="M12 24h24" />
        </svg>
      );
    case "radiators":
      return (
        <svg {...commonProps}>
          <path d="M14 34V17a5 5 0 0 1 10 0v17" />
          <path d="M24 34V17a5 5 0 0 1 10 0v17" />
          <path d="M10 34h28" />
          <path d="M10 20h4" />
          <path d="M34 20h4" />
        </svg>
      );
    case "baseboards":
      return (
        <svg {...commonProps}>
          <path d="M10 34h24a6 6 0 0 0 0-12h-3" />
          <path d="M10 34c7-2 11-6 13-12l2-7 11 3-2 6" />
          <path d="M27 15l3-5" />
        </svg>
      );
    case "railings":
      return (
        <svg {...commonProps}>
          <path d="M10 14h28M10 34h28M16 14v20M22 14v20M28 14v20M34 14v20M10 10v28M38 10v28" />
        </svg>
      );
    case "stairs":
      return (
        <svg {...commonProps}>
          <path d="M10 36h7v-6h7v-6h7v-6h7v-6" />
          <path d="M10 36v-6" />
        </svg>
      );
    case "facade":
      return (
        <svg {...commonProps}>
          <path d="M12 36V16l12-6 12 6v20" />
          <path d="M18 36V24h12v12" />
          <path d="M18 18h.01M24 18h.01M30 18h.01" />
        </svg>
      );
    case "garage_doors":
      return (
        <svg {...commonProps}>
          <rect x="10" y="12" width="28" height="24" rx="2" />
          <path d="M10 18h28M10 24h28M10 30h28" />
          <path d="M22 33h4" />
        </svg>
      );
    case "shutters":
      return (
        <svg {...commonProps}>
          <rect x="10" y="12" width="10" height="24" rx="1" />
          <rect x="28" y="12" width="10" height="24" rx="1" />
          <path d="M12 17h6M12 22h6M12 27h6M12 31h6" />
          <path d="M30 17h6M30 22h6M30 27h6M30 31h6" />
        </svg>
      );
    case "plaster_render":
      return (
        <svg {...commonProps}>
          <path d="M12 28l14-14 8 8-14 14z" />
          <path d="M26 14l4-4 4 4-4 4" />
          <path d="M12 36h24" />
        </svg>
      );
    case "pressure_cleaning":
      return (
        <svg {...commonProps}>
          <path d="M12 26l12-12 6 6-12 12H12v-6z" />
          <path d="M30 14l4-4" />
          <path d="M34 18l3-1M31 22l3 2M27 25l2 4" />
        </svg>
      );
    case "spray_painting":
      return (
        <svg {...commonProps}>
          <path d="M14 22v14h8V22z" />
          <path d="M18 14v8M18 14l-4 4M18 14l4 4" />
          <path d="M26 12l2-2M29 15l3-1M28 19l3 2" />
        </svg>
      );
    case "condition_good":
      return (
        <svg {...commonProps}>
          <circle cx="24" cy="24" r="14" />
          <path d="m18 24 4 4 8-8" />
        </svg>
      );
    case "condition_minor":
      return (
        <svg {...commonProps}>
          <path d="M14 34l6-6 9 9-6 6-9-9Z" />
          <path d="M26 21l6-6a4 4 0 1 1 6 6l-6 6" />
        </svg>
      );
    case "condition_renovation":
      return (
        <svg {...commonProps}>
          <path d="M15 15l4 4-6 6-4-4 6-6ZM29 19l4-4a4 4 0 1 0-6-6l-4 4 6 6ZM18 30l12-12" />
        </svg>
      );
    case "pin":
      return (
        <svg {...commonProps}>
          <path d="M24 10a8 8 0 0 0-8 8c0 7 8 18 8 18s8-11 8-18a8 8 0 0 0-8-8Z" />
          <circle cx="24" cy="18" r="3" />
        </svg>
      );
    case "shield":
      return (
        <svg {...commonProps}>
          <path d="M24 10s10 3 12 5v10c0 9-7 15-12 17-5-2-12-8-12-17V15c2-2 12-5 12-5Z" />
          <path d="m19 24 4 4 7-7" />
        </svg>
      );
    case "lock":
      return (
        <svg {...commonProps}>
          <rect x="14" y="20" width="20" height="18" rx="3" />
          <path d="M18 20v-5a6 6 0 0 1 12 0v5" />
          <circle cx="24" cy="28" r="2" />
        </svg>
      );
    case "swiss_quality":
      return (
        <svg {...commonProps}>
          <circle cx="24" cy="24" r="15" />
          <path d="M24 16v16M16 24h16" strokeWidth="3" />
        </svg>
      );
    case "step_property":
      return (
        <svg {...commonProps}>
          <path d="M12 22 24 12l12 10" />
          <path d="M15 20v16h18V20" />
          <path d="M21 36v-8h6v8" />
        </svg>
      );
    case "step_components":
      return (
        <svg {...commonProps}>
          <rect x="12" y="12" width="10" height="10" rx="1.5" />
          <rect x="26" y="12" width="10" height="10" rx="1.5" />
          <rect x="12" y="26" width="10" height="10" rx="1.5" />
          <rect x="26" y="26" width="10" height="10" rx="1.5" />
        </svg>
      );
    case "step_services":
      return (
        <svg {...commonProps}>
          <path d="M14 15h16a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H14a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2Z" />
          <path d="M32 18h4v10H25v6" />
          <path d="M22 34h6" />
        </svg>
      );
    case "step_quantities":
      return (
        <svg {...commonProps}>
          <path d="M14 14h20v20H14Z" />
          <path d="M14 20h4M14 28h4M20 34v-4M28 34v-4" />
        </svg>
      );
    case "step_condition":
      return (
        <svg {...commonProps}>
          <path d="M14 34l6-6 9 9-6 6-9-9Z" />
          <path d="M26 21l6-6a4 4 0 1 1 6 6l-6 6" />
        </svg>
      );
    case "step_location":
      return (
        <svg {...commonProps}>
          <path d="M24 10a8 8 0 0 0-8 8c0 7 8 18 8 18s8-11 8-18a8 8 0 0 0-8-8Z" />
          <circle cx="24" cy="18" r="3" />
        </svg>
      );
    case "step_summary":
      return (
        <svg {...commonProps}>
          <path d="M16 12h16a2 2 0 0 1 2 2v22a2 2 0 0 1-2 2H16a2 2 0 0 1-2-2V14a2 2 0 0 1 2-2Z" />
          <path d="M20 12V9a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v3" />
          <path d="M19 20h10M19 26h10M19 32h6" />
        </svg>
      );
    case "step_verify":
      return (
        <svg {...commonProps}>
          <rect x="11" y="14" width="26" height="20" rx="2" />
          <path d="m11 16 13 10 13-10" />
        </svg>
      );
    case "step_price":
      return (
        <svg {...commonProps}>
          <circle cx="24" cy="24" r="14" />
          <path d="m17 24 5 5 9-10" strokeWidth="3" />
        </svg>
      );
    case "other":
    default:
      return (
        <svg {...commonProps}>
          <circle cx="16" cy="24" r="2" />
          <circle cx="24" cy="24" r="2" />
          <circle cx="32" cy="24" r="2" />
        </svg>
      );
  }
}


/* Renders the option groups belonging to the components the customer actually selected
   (spec §4/§6). A doors-only project sees door options and nothing else. */
function ComponentDetailFields({ components, details, onChange }) {
  const groups = components
    .filter((component) => componentDetailGroups[component])
    .map((component) => ({ component, groups: componentDetailGroups[component] }));

  if (!groups.length) return null;

  return (
    <>
      {groups.map(({ component, groups: fields }) => (
        <div key={component} className={styles.detailGroup}>
          <span className={styles.detailGroupTitle}>
            {componentOptions.find((option) => option.id === component)?.title || component} options
          </span>
          <div className={styles.quantityGrid}>
            {fields.map((field) => (
              <label key={field.id} className={styles.quantityField}>
                <span>{field.label}</span>
                <div>
                  <select
                    className={styles.detailSelect}
                    value={details[field.id] ?? field.choices[0].id}
                    onChange={(event) => onChange(field.id, event.target.value)}
                  >
                    {field.choices.map((choice) => (
                      <option key={choice.id} value={choice.id}>{choice.title}</option>
                    ))}
                  </select>
                </div>
              </label>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}

/* Both journeys ask for the location before pricing, so the travel cost is based on the
   customer's postcode rather than a flat fallback. */
function LocationFields({ postalCode, city, onChange, street = "", onStreetChange = null, locale = "en" }) {
  const isGerman = locale === "de";
  return (
    <div className={cx(styles.quantityGrid, styles.locationGrid)} style={{ marginTop: "16px" }}>
      {onStreetChange && (
        <label className={styles.quantityField}>
          <span>{isGerman ? "Strasse und Hausnummer" : "Street and house number"}</span>
          <div>
            <input
              type="text"
              value={street}
              placeholder={isGerman ? "z. B. Musterstrasse 12" : "e.g. Musterstrasse 12"}
              onChange={(event) => onStreetChange(event.target.value)}
            />
          </div>
        </label>
      )}
      <label className={styles.quantityField}>
          <span>{isGerman ? "Postleitzahl (PLZ)" : "Postal Code (PLZ)"}</span>
        <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
          <span className={styles.locationInputIcon}>
            <ComponentIcon iconKey="pin" />
          </span>
          <input
            className={styles.locationInput}
            type="text"
            inputMode="numeric"
            maxLength={4}
            value={postalCode}
            placeholder={isGerman ? "z. B. 4600 (Olten und Umgebung)" : "e.g. 4600 (Olten & surroundings)"}
            onChange={(event) => onChange("postalCode", event.target.value.replace(/\D/g, "").slice(0, 4))}
          />
        </div>
      </label>
      <label className={styles.quantityField}>
        <span>{isGerman ? "Ort" : "City / Town"}</span>
        <div>
          <input
            type="text"
            value={city}
            placeholder={isGerman ? "z. B. Olten" : "e.g. Olten"}
            onChange={(event) => onChange("locationCity", event.target.value)}
          />
        </div>
      </label>
    </div>
  );
}

function LockedPricePlaceholder() {
  const { t } = useLanguage();

  return (
    <div className={styles.lockedPrice} aria-label="Estimated price locked until e-mail verification">
      <span>{t("Estimated price locked")}</span>
      <strong>CHF ***</strong>
      <small>{t("Verify your e-mail to reveal the estimate.")}</small>
    </div>
  );
}

function DetailedMeasurementFields({ state, setState }) {
  const canCalculate = state.components.includes("walls") || state.components.includes("ceilings");
  if (!canCalculate) return null;

  const updateDimension = (key, value) => {
    setState((current) => {
      const next = { ...current, [key]: value };
      const length = Number(next.roomLength);
      const width = Number(next.roomWidth);
      const height = Number(next.roomHeight);
      const quantities = { ...current.quantities };

      if (length > 0 && width > 0) {
        if (current.components.includes("ceilings")) quantities.ceilingArea = String(Math.round(length * width * 10) / 10);
        if (current.components.includes("walls") && height > 0) quantities.wallArea = String(Math.round(2 * (length + width) * height * 10) / 10);
      }

      return { ...next, quantities };
    });
  };

  return (
    <div className={styles.autoMeasurementPanel}>
      <span className={styles.detailGroupTitle}>Optional automatic room calculation</span>
      <p>Enter room dimensions to calculate selected wall and ceiling areas automatically. You can still adjust the results below.</p>
      <div className={styles.autoMeasurementGrid}>
        {[["roomLength", "Length", "m"], ["roomWidth", "Width", "m"], ["roomHeight", "Height", "m"]].map(([key, label, unit]) => (
          <label className={styles.quantityField} key={key}>
            <span>{label}</span>
            <div><input type="number" min="0" step="0.1" inputMode="decimal" value={state[key]} onChange={(event) => updateDimension(key, event.target.value)} /><b>{unit}</b></div>
          </label>
        ))}
      </div>
    </div>
  );
}

export default function OfferCalculator({
  embedded = false,
  defaultFlow = "SELECT",
  detailedQuoteHref = "",
  homeQuickQuote = false,
  allowDetailed = true
}) {
  const router = useRouter();
  const { t, locale } = useLanguage();
  const { isDark, toggleTheme } = useAmigosTheme();
  const [step, setStep] = useState(0);
  const [state, setState] = useState(() => ({
    ...initialState,
    calculatorType: defaultFlow
  }));
  const [sessionId, setSessionId] = useState("");
  const [priceRange, setPriceRange] = useState("");
  const [quickBreakdown, setQuickBreakdown] = useState(null);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [photos, setPhotos] = useState([]);
  const [pendingPhotos, setPendingPhotos] = useState([]);
  const [quoteConsent, setQuoteConsent] = useState(false);
  const [showSiteVisitForm, setShowSiteVisitForm] = useState(false);
  const [isSoundOn, setIsSoundOn] = useState(false);
  const calculatorRootRef = useRef(null);
  const homeQuickStepAnchorRef = useRef(null);
  const progressNavRef = useRef(null);
  const progressDragRef = useRef({ active: false, moved: false, startX: 0, scrollLeft: 0 });
  const codeRefs = useRef([]);
  const previousHomeQuickStepRef = useRef(step);
  const previousCalculatorTypeRef = useRef(state.calculatorType);



  const isSimple = state.calculatorType === "SIMPLE";
  const isSelect = state.calculatorType === "SELECT";
  // Homepage block (spec §8): the Quick Quote runs directly, with the Detailed Quote
  // offered alongside as a link to its own page rather than as an in-place mode switch.
  const isHomeQuickQuote = embedded && isSimple && homeQuickQuote;
  const currentStepMeta = isHomeQuickQuote ? homeQuickStepMeta.map((item, index) => ({
    ...item,
    title: locale === "de" ? ["Malerpaket", "Standort", "Wohnfläche", "Zustand und Fotos", "Ihre Angaben", "E-Mail bestätigen", "Preis"][index] : item.title
  })) : (isSimple ? simpleStepMeta : detailedStepMeta);
  const homeQuickPackages = homeQuickPropertyTypes.map((option) => {
    if (locale !== "de") return option;
    const title = option.roomCount ? `${option.roomLabel}-Zimmer-Wohnung` : ({ larger: "Immobilie mit 7 oder mehr Zimmern", commercial: "Gewerbeimmobilie", other: "Andere Immobilie" }[option.id]);
    return { ...option, title, packageBackTitle: title, subtitle: option.roomCount ? `${ROOM_GUIDE[option.roomCount - 1][2]} m² (Richtwert)` : "Individuelle Beurteilung" };
  });
  // Detailed inputs run 0–4 since Location was added as step 05 (§7B); the simple flow
  // still ends its inputs at 3, with 4 as its contact screen.
  const inputStepCount = isSimple ? 4 : 5;

  const handleProgressPointerDown = (event) => {
    const node = progressNavRef.current;
    if (!node || node.scrollWidth <= node.clientWidth) return;
    progressDragRef.current = {
      active: true,
      moved: false,
      startX: event.clientX,
      scrollLeft: node.scrollLeft
    };
    node.setPointerCapture?.(event.pointerId);
  };

  const handleProgressPointerMove = (event) => {
    const node = progressNavRef.current;
    const drag = progressDragRef.current;
    if (!node || !drag.active) return;
    const distance = event.clientX - drag.startX;
    if (Math.abs(distance) > 4) drag.moved = true;
    node.scrollLeft = drag.scrollLeft - distance;
    if (drag.moved) event.preventDefault();
  };

  const handleProgressPointerUp = (event) => {
    progressDragRef.current.active = false;
    progressNavRef.current?.releasePointerCapture?.(event.pointerId);
  };

  useEffect(() => {
    const previousType = previousCalculatorTypeRef.current;
    previousCalculatorTypeRef.current = state.calculatorType;

    if (!embedded || previousType === state.calculatorType || !isSelect) return;

    window.requestAnimationFrame(() => {
      const node = calculatorRootRef.current;
      if (!node) return;
      const top = Math.max(0, node.getBoundingClientRect().top + window.scrollY - 12);
      window.scrollTo({ top, behavior: "auto" });
    });
  }, [embedded, isSelect, state.calculatorType]);

  useEffect(() => {
    if (!isHomeQuickQuote) {
      previousHomeQuickStepRef.current = step;
      return;
    }

    const previousStep = previousHomeQuickStepRef.current;
    previousHomeQuickStepRef.current = step;
    if (previousStep === step || step === 0) return;

    window.requestAnimationFrame(() => {
      const node = homeQuickStepAnchorRef.current;
      if (!node) return;
      const top = Math.max(0, node.getBoundingClientRect().top + window.scrollY - 8);
      window.scrollTo({ top, behavior: "auto" });
    });
  }, [isHomeQuickQuote, step]);

  const components = useMemo(() => {
    if (!isSimple) return advancedComponentOptionsForProperty(state.propertyType);
    return state.propertyType === "facade"
      ? [
          facadeComponent,
          ...componentOptions.filter((item) =>
            ["windows", "doors", "shutters", "garage_doors", "pressure_cleaning", "plaster_render", "other"].includes(item.id)
          )
        ]
      : componentOptions;
  }, [isSimple, state.propertyType]);

  const toggleComponent = useCallback((componentId) => {
    setState((current) => {
      const nextComponents = toggle(current.components, componentId);
      let nextServices = servicesForComponents(current.services, nextComponents);
      const nextComponentOptions = advancedComponentOptionsForProperty(current.propertyType);
      const allowedQuantityKeys = quantityKeysForComponents(nextComponentOptions, nextComponents);
      const nextQuantities = Object.fromEntries(
        Object.entries(current.quantities).filter(([key]) => allowedQuantityKeys.has(key))
      );
      // Preselect service when only 1 component is selected (§2.3)
      if (nextComponents.length === 1) {
        const primaryService = COMPONENT_PRIMARY_SERVICE[nextComponents[0]];
        if (primaryService && !nextServices.includes(primaryService)) {
          nextServices = [...nextServices, primaryService];
        }
      }
      return {
        ...current,
        components: nextComponents,
        services: nextServices,
        quantities: nextQuantities
      };
    });
  }, []);

  function selectDetailedProperty(option) {
    setEmailVerified(false);
    setCodeSent(false);
    setState((current) => {
      const nextComponentOptions = advancedComponentOptionsForProperty(option.id);
      const allowedComponentIds = new Set(nextComponentOptions.map((item) => item.id));
      const nextComponents = option.id === "facade"
        ? ["facade"]
        : current.components.filter((component) => allowedComponentIds.has(component));
      const nextServices = servicesForComponents(current.services, nextComponents);
      const allowedQuantityKeys = quantityKeysForComponents(nextComponentOptions, nextComponents);
      const nextQuantities = Object.fromEntries(
        Object.entries(current.quantities).filter(([key]) => allowedQuantityKeys.has(key))
      );

      return {
        ...current,
        propertyType: option.id,
        roomCount: option.roomCount || current.roomCount,
        components: nextComponents,
        services: nextServices,
        quantities: nextQuantities,
        roomType: option.id === "room" ? current.roomType : ""
      };
    });
  }

  const visibleServices = useMemo(() => {
    return serviceOptions.filter((service) => {
      if (!state.components.length) return isSimple;
      return service.components.some((component) => state.components.includes(component));
    });
  }, [isSimple, state.components]);

  const visibleQuantities = useMemo(() => {
    // Measurement fields come only from components the customer actually selected.
    // Deriving them from selected services pulled in every component a shared service
    // maps to, so a doors-only project was asked for wall and ceiling m².
    const selectedComponents = new Set(state.components);

    return components.filter((component) => selectedComponents.has(component.id));
  }, [components, state.components]);

  const selectedComponentTitles = useMemo(() => {
    return titlesFromIds(components, state.components);
  }, [components, state.components]);

  const selectedServiceTitles = useMemo(() => {
    return titlesFromIds(serviceOptions, state.services);
  }, [state.services]);

  const projectTitleText = useMemo(() => {
    const propTitle = propertyTypes.find((o) => o.id === state.propertyType)?.title || "Malerarbeiten";
    if (isSimple) {
      const scopeTitle = workScopeOptions.find((o) => o.id === state.workScope)?.title || "";
      return [propTitle, scopeTitle].filter(Boolean).join(" - ");
    }
    return [propTitle, selectedComponentTitles.slice(0, 2).join(", ")].filter(Boolean).join(" - ");
  }, [state.propertyType, state.workScope, isSimple, selectedComponentTitles]);

  const whatsappUrl = useMemo(() => {
    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hallo AMIGOS Maler, ich habe eine Online-Offerte berechnet (${projectTitleText}).`)}`;
  }, [projectTitleText]);

  const advancedPositionSummaries = useMemo(() => {
    if (isSimple) return [];
    return visibleQuantities.map((item) => ({
      id: item.id,
      title: item.title,
      label: item.label,
      value: state.quantities[item.quantityKey] || "",
      unit: item.unit,
      details: (componentDetailGroups[item.id] || [])
        .map((field) => {
          const value = state.componentDetails[field.id];
          return value ? `${field.label}: ${componentDetailTitle(field.id, value)}` : "";
        })
        .filter(Boolean)
    }));
  }, [isSimple, state.componentDetails, state.quantities, visibleQuantities]);

  const advancedRepairItems = useMemo(() => {
    if (isSimple) return [];
    const explicitRepairs = state.specialWork.map((id) => specialWorkOptions.find((option) => option.id === id)?.title || id);
    const detailRepairs = Object.entries(state.componentDetails)
      .filter(([key, value]) => key.toLowerCase().includes("issue") && value && value !== "none")
      .map(([key, value]) => componentDetailTitle(key, value));
    return [...new Set([...explicitRepairs, ...detailRepairs])];
  }, [isSimple, state.componentDetails, state.specialWork]);

  const advancedCalculatorSnapshot = useMemo(() => {
    if (isSimple) return null;
    return {
      propertyType: propertyTypes.find((option) => option.id === state.propertyType)?.title || state.propertyType || "",
      propertyTypeId: state.propertyType,
      roomType: state.roomType,
      availableComponents: components.map((option) => ({ id: option.id, title: option.title })),
      selectedPositions: advancedPositionSummaries,
      selectedComponents: selectedComponentTitles,
      selectedServices: selectedServiceTitles,
      condition: {
        status: conditionOptions.find((option) => option.id === state.condition)?.title || state.condition,
        repairItems: advancedRepairItems
      },
      photos: {
        count: photos.length + pendingPhotos.length,
        uploaded: photos.map((photo) => ({ id: photo.id, category: photo.category, fileName: photo.fileName })),
        pending: pendingPhotos.map((photo) => ({
          category: photo.category,
          fileName: photo.file?.name || "",
          size: photo.file?.size || 0,
          type: photo.file?.type || ""
        }))
      },
      remarks: {
        hasRemarks: Boolean(state.projectNotes.trim()),
        text: state.projectNotes.trim()
      },
      location: {
        address: state.customerInfo.address,
        postalCode: state.postalCode,
        city: state.locationCity
      }
    };
  }, [
    advancedPositionSummaries,
    advancedRepairItems,
    components,
    isSimple,
    pendingPhotos,
    photos,
    selectedComponentTitles,
    selectedServiceTitles,
    state.condition,
    state.customerInfo.address,
    state.locationCity,
    state.postalCode,
    state.projectNotes,
    state.propertyType,
    state.roomType
  ]);

  function detailedProjectNotes() {
    if (!advancedCalculatorSnapshot) return state.projectNotes;
    return [
      state.projectNotes,
      `Advanced calculator state: ${JSON.stringify(advancedCalculatorSnapshot)}`
    ].filter(Boolean).join(" | ");
  }

  const progress = useMemo(() => {
    if (isHomeQuickQuote) {
      const currentIndex = Math.min(step, homeQuickStepMeta.length - 1);
      return ((currentIndex + 1) / homeQuickStepMeta.length) * 100;
    }
    if (isSimple) {
      // 5 steps: 0,1,2,3 are the input steps; step >= 10 means post-calculation
      if (step === 0) return 20;
      if (step === 1) return 40;
      if (step === 2) return 60;
      if (step === 3) return 80;
      return 100; // step 4 contact, step 10+ post-calc
    }
    return ((step + 1) / detailedStepMeta.length) * 100;
  }, [isHomeQuickQuote, isSimple, step]);

  function updateComponentDetail(key, value) {
    setState((current) => ({
      ...current,
      componentDetails: { ...current.componentDetails, [key]: value }
    }));
  }

  function updateField(key, value) {
    setState((current) => ({ ...current, [key]: value }));
  }

  function updateCustomerInfo(key, value) {
    setState((current) => ({
      ...current,
      customerInfo: { ...current.customerInfo, [key]: value }
    }));
  }

  function selectSimpleOption(key, value) {
    setState((current) => ({ ...current, [key]: value }));
  }

  function toggleSpecialWork(itemId) {
    setState((current) => ({ ...current, specialWork: toggle(current.specialWork, itemId) }));
  }

  function attachPendingPhotos(fileInput, category) {
    const files = fileInput instanceof FileList || Array.isArray(fileInput)
      ? Array.from(fileInput)
      : [fileInput];

    setPendingPhotos((current) => [
      ...current,
      ...files.filter(Boolean).map((file) => ({ file, category }))
    ]);
  }

  function continueIssues() {
    const missing = (valid, message) => valid ? [] : [t(message)];
    if (isHomeQuickQuote) {
      if (step === 0) return missing(state.propertyType, "Choose a painting package.");
      if (step === 1) {
        return [
          ...missing(state.customerInfo.address.trim(), "Enter the property address."),
          ...missing(isValidSwissPostalCode(state.postalCode), "Enter a valid 4-digit Swiss postal code."),
          ...missing(state.locationCity.trim(), "Enter the city.")
        ];
      }
      if (step === 2) {
        const areas = state.measuredRoomAreas?.length ? state.measuredRoomAreas : [state.livingArea];
        return [
          ...missing(areas.every(area => validArea(Number(area))) && validArea(areas.reduce((total, area) => total + Number(area), 0)), "Enter a valid total floor area and complete each room area."),
          ...missing(validArea(Number(state.measuredCeilingHeight ?? "2.80")) && Number(state.measuredCeilingHeight ?? "2.80") <= 30, "Enter the ceiling height in metres.")
        ];
      }
      if (step === 3) return [
        ...missing(state.condition, "Select the property condition."),
        ...missing(pendingPhotos.some(({ file }) => ["image/jpeg", "image/png"].includes(file.type) && file.size > 0 && file.size <= 10 * 1024 * 1024),
          "Upload at least one JPG or PNG photo under 10 MB.")
      ];
      return [];
    }
    if (step === 0) return missing(state.propertyType, "Choose a property type.");
    if (isSimple) {
      if (step === 1) return missing(state.workScope, "Select the work you need.");
      if (step === 2) return missing(state.condition, "Select the property condition.");
      if (step === 3) return missing(isValidSwissPostalCode(state.postalCode), "Enter a valid 4-digit Swiss postal code.");
      return [];
    }
    if (step === 1) return missing(state.components.length, "Select at least one surface or component.");
    if (step === 2) {
      return [
        ...missing(state.services.length, "Select at least one service."),
        ...missing(visibleQuantities.every((item) => Number(state.quantities[item.quantityKey]) > 0), "Enter a quantity greater than zero for each selected item.")
      ];
    }
    if (step === 3) return missing(state.condition, "Select the property condition.");
    if (step === 4) return missing(isValidSwissPostalCode(state.postalCode), "Enter a valid 4-digit Swiss postal code.");
    return [];
  }

  function canContinue() {
    return continueIssues().length === 0;
  }

  function contactIssues() {
    const { firstName, lastName, phone } = state.customerInfo;
    const { errors: contactErrors } = validateEmailPayload({ firstName, lastName, email: state.email });
    const issues = Object.values(contactErrors);
    if (isHomeQuickQuote) {
      if (!phone.trim()) issues.push("Enter your phone number.");
      if (!quoteConsent) issues.push("Accept the privacy notice.");
    }
    return issues.map((issue) => t(issue));
  }


  async function calculateDetailed() {
    setBusy(true);
    setErrors({});
    setNotice("");

    try {
      const response = await fetch("/api/offer-calculator/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: state.mode,
          propertyType: state.propertyType,
          roomType: state.roomType,
          components: state.components,
          services: state.services,
          quantities: state.quantities,
          componentDetails: state.componentDetails,
          condition: state.condition,
          postalCode: state.postalCode,
          locationCity: state.locationCity,
          specialWork: state.specialWork,
          advancedState: advancedCalculatorSnapshot,
          projectNotes: detailedProjectNotes()
        })
      });
      const data = await response.json().catch(() => ({}));

      setBusy(false);

      if (!response.ok) {
        setErrors(data.errors || { general: data.error || "Could not calculate the quote. Please check the details and try again." });
        return;
      }

      setSessionId(data.sessionId);
      setEmailVerified(false);

      if (pendingPhotos.length > 0) {
        for (const pending of pendingPhotos) {
          await uploadPhotos(pending.file, pending.category, data.sessionId, { imagesOnly: true });
        }
        setPendingPhotos([]);
      }
      setStep(5);
    } catch {
      setBusy(false);
      setErrors({ general: "Could not calculate the quote. Please try again." });
    }
  }

  function next() {
    if (isHomeQuickQuote) {
      if (!canContinue()) return;
      if (step === 3) {
        setStep(4);
        return;
      }
      setStep((current) => Math.min(current + 1, homeQuickStepMeta.length - 1));
      return;
    }

    if (isSimple) {
      // Steps 0–3 are inputs; step 4 is the contact+send-code screen (triggered by submitContactAndSendCode)
      if (step === 3) {
        // Move to step 4 = contact + email form
        if (canContinue()) setStep(4);
        return;
      }
      if (canContinue()) setStep((current) => current + 1);
      return;
    }

    // Detailed inputs now run 0–4 (Location added as step 05, spec §7B); 4 is the last
    // input step, so continuing from there triggers the calculation.
    if (step === 4) {
      if (canContinue()) calculateDetailed();
      else setErrors({ general: "Please enter a valid 4-digit Swiss postal code." });
      return;
    }

    if (step === 5) {
      setStep(6);
      return;
    }

    if (canContinue()) setStep((current) => Math.min(current + 1, detailedStepMeta.length - 1));
  }

  // Shared handler for both Simple and Detailed: send customer contact and dispatch verification code
  async function submitContactAndSendCode() {
    const info = state.customerInfo;
    if (!info.firstName.trim() || !info.lastName.trim() || !state.email.trim()) {
      setErrors({ general: "Please enter your first name, last name, and e-mail address." });
      return;
    }
    if (isHomeQuickQuote && (!info.phone.trim() || !info.address.trim() || !quoteConsent || pendingPhotos.length === 0)) {
      setErrors({ general: t("Please provide your phone, property address and a photo, and accept the privacy notice.") });
      return;
    }

    setBusy(true);
    setErrors({});
    setNotice("");

    try {
      let activeSessionId = sessionId;

      if (isSimple) {
        const calcResponse = await fetch("/api/offer-calculator/quick-calculate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            propertyType: state.propertyType,
            roomType: state.roomType,
          roomCount: state.roomCount,
          roomSize: state.roomSize,
          livingArea: state.livingArea,
          floorAreaM2: Number(state.livingArea || state.floorArea),
          roomAreas: state.measuredRoomAreas?.map(Number),
          customerType: state.propertyType === "commercial" ? "business" : state.measuredCustomerType || "private",
          furniture: state.measuredFurniture || "empty",
          ceilingHeight: Number(state.measuredCeilingHeight ?? "2.80"),
          surface: state.measuredSurface || "standard",
          finish: state.measuredFinish || "white",
          extras: Object.fromEntries(Object.entries(state.measuredExtras || {}).map(([id, value]) => [id, Number(value)])),
          individualWallCount: state.individualWallCount,
          individualWallSize: state.individualWallSize,
          ceilingCount: state.ceilingCount,
          areaType: state.areaType,
          areaWork: state.areaWork,
          floorType: state.floorType,
          floorArea: state.floorArea,
          specialWork: state.specialWork,
          workScope: state.workScope,
            condition: state.condition,
            postalCode: state.postalCode,
            locationCity: state.locationCity,
            projectNotes: [
              state.customerInfo.address ? `Address: ${state.customerInfo.address}` : "",
              `Location: ${state.postalCode} ${state.locationCity}`.trim(),
              `Condition: ${state.condition}`,
              state.livingArea ? `Living area: ${state.livingArea}` : "",
              state.individualWallCount ? `Individual walls: ${state.individualWallCount}` : "",
              state.individualWallSize ? `Wall size: ${state.individualWallSize}` : "",
              state.ceilingCount ? `Ceilings: ${state.ceilingCount}` : "",
              state.areaType ? `Area: ${state.areaType}` : "",
              state.areaWork ? `Area work: ${state.areaWork}` : "",
              state.floorType ? `Floor type: ${state.floorType}` : "",
              state.floorArea ? `Floor area: ${state.floorArea}` : "",
              state.specialWork.length ? `Special work: ${state.specialWork.join(", ")}` : "",
              state.additionalWork ? `Additional work: ${state.additionalWork}` : "",
              state.projectNotes
            ].filter(Boolean).join(" | ")
          })
        });
        const calcData = await calcResponse.json();

        if (!calcResponse.ok) {
          setBusy(false);
          setErrors(calcData.errors || { general: calcData.error || "Calculation failed." });
          return;
        }

        activeSessionId = calcData.sessionId;
        setSessionId(activeSessionId);

        if (pendingPhotos.length > 0) {
          let uploaded = 0;
          for (const pending of pendingPhotos) {
            uploaded += await uploadPhotos(pending.file, pending.category, activeSessionId, { imagesOnly: isHomeQuickQuote }) || 0;
          }
          if (isHomeQuickQuote && !uploaded) {
            setBusy(false);
            return;
          }
          if (!isHomeQuickQuote) setPendingPhotos([]);
        }
      }

      const codeResponse = await fetch("/api/offer-calculator/send-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: activeSessionId,
          email: state.email,
          firstName: state.customerInfo.firstName,
          lastName: state.customerInfo.lastName,
          phone: state.customerInfo.phone,
          address: state.customerInfo.address,
          company: state.customerInfo.company,
          preferredDate: state.measuredPreferredDate,
          consent: quoteConsent
        })
      });
      const codeData = await codeResponse.json();

      setBusy(false);

      if (!codeResponse.ok) {
        setErrors(codeData.errors || { general: codeData.error || "Could not send verification code." });
        return;
      }

      setCodeSent(true);
      setStep(isHomeQuickQuote ? 5 : (isSimple ? 10 : 6)); // Move to code entry screen
      setNotice(codeData.developmentCode ? `Development code: ${codeData.developmentCode}` : "Verification code sent. Please check your e-mail.");
    } catch (err) {
      setBusy(false);
      setErrors({ general: "An error occurred. Please try again." });
    }
  }

  // Alias for backward compatibility if invoked anywhere
  const sendDetailedCode = submitContactAndSendCode;

  async function resendCode() {
    if (!sessionId && isSimple) {
      return submitContactAndSendCode();
    }

    setBusy(true);
    setErrors({});
    setNotice("");

    try {
      const response = await fetch("/api/offer-calculator/send-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          email: state.email,
          firstName: state.customerInfo.firstName,
          lastName: state.customerInfo.lastName,
          phone: state.customerInfo.phone,
          address: state.customerInfo.address,
          company: state.customerInfo.company,
          preferredDate: state.measuredPreferredDate,
          consent: quoteConsent
        })
      });
      const data = await response.json();

      setBusy(false);

      if (!response.ok) {
        setErrors(data.errors || { general: data.error || "Could not send verification code." });
        return;
      }

      setCodeSent(true);
      setNotice(data.developmentCode ? `Development code: ${data.developmentCode}` : "Verification code resent. Please check your e-mail.");
    } catch (err) {
      setBusy(false);
      setErrors({ general: "An error occurred. Please try again." });
    }
  }

  const sendCode = resendCode;

  async function verifyCode() {
    setBusy(true);
    setErrors({});
    setNotice("");

    try {
      const response = await fetch("/api/offer-calculator/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, code: state.code.join("") })
      });
      const data = await response.json();

      setBusy(false);

      if (!response.ok) {
        setErrors({ general: data.error || "Verification failed." });
        return;
      }

      setPriceRange(data.priceRange || "");
      setQuickBreakdown(data.breakdown || null);
      // Simple mode → step 11 (simple price); detailed mode keeps the final price
      // in the seventh (email) column after verification.
      if (isHomeQuickQuote) setStep(6);
      else if (isSimple) setStep(11);
      else {
        setEmailVerified(true);
        setStep(6);
      }
    } catch (err) {
      setBusy(false);
      setErrors({ general: "Verification failed. Please try again." });
    }
  }

  async function refreshMeasuredQuote() {
    if (!sessionId || busy) return;
    setBusy(true);
    setErrors({});
    try {
      const response = await fetch(`/api/offer-calculator/verify-code?sessionId=${encodeURIComponent(sessionId)}`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not refresh the estimate.");
      setQuickBreakdown(result.breakdown);
      setPriceRange(result.priceRange || "");
    } catch (error) {
      setErrors({ general: error.message });
    } finally {
      setBusy(false);
    }
  }

  async function uploadPhotos(fileInput, category, overrideSessionId = "", options = {}) {
    const targetSessionId = overrideSessionId || sessionId;
    if (!targetSessionId || !fileInput) return;
    const files = fileInput instanceof FileList || Array.isArray(fileInput)
      ? Array.from(fileInput)
      : [fileInput];

    if (files.length === 0) return;

    if (options.imagesOnly) {
      const maxSize = options.maxSizeBytes || 10 * 1024 * 1024;
      const invalidFile = files.find((file) => !["image/jpeg", "image/png"].includes(file.type) || file.size > maxSize);
      if (invalidFile) {
        setErrors({
          general: `${invalidFile.name} could not be uploaded. Advanced calculator photos must be JPG or PNG and max. 10MB.`
        });
        return;
      }
    }

    let uploaded = 0;
    for (const file of files) {
      const formData = new FormData();
      formData.set("sessionId", targetSessionId);
      formData.set("category", category);
      formData.set("photo", file);

      try {
        const response = await fetch("/api/offer-calculator/photos", {
          method: "POST",
          body: formData
        });
        const data = await response.json();

        if (response.ok) {
          uploaded++;
          setPhotos((current) => [...current, data.photo]);
        } else {
          setErrors({ general: data.error || `Upload failed for ${file.name}.` });
        }
      } catch {
        setErrors({ general: `Upload failed for ${file.name}. Please try again.` });
      }
    }
    return uploaded;
  }

  const uploadPhoto = uploadPhotos;

  async function submitRequest(requestedAction) {
    if (requestedAction === "CONSULTATION" && !showSiteVisitForm) {
      setShowSiteVisitForm(true);
      return;
    }

    const fieldErrors = {};
    const requiredFields = requestedAction === "CONSULTATION"
      ? ["firstName", "lastName", "phone", "address"]
      : ["firstName", "lastName"];

    for (const field of requiredFields) {
      if (!String(state.customerInfo[field] || "").trim()) fieldErrors[field] = "Required";
    }

    if (Object.keys(fieldErrors).length) {
      setErrors({
        ...fieldErrors,
        general: requestedAction === "CONSULTATION"
          ? "Please enter your street address for the site visit."
          : "Please check your contact details."
      });
      return;
    }

    setBusy(true);
    setErrors({});
    setNotice("");

    const response = await fetch("/api/offer-calculator/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId,
        customerInfo: {
          ...state.customerInfo,
          postalCode: state.customerInfo.postalCode || state.postalCode,
          city: state.customerInfo.city || state.locationCity,
          email: state.email,
          requestedAction
        },
        calculatorState: isSimple ? undefined : advancedCalculatorSnapshot
      })
    });
    const data = await response.json();

    setBusy(false);

    if (!response.ok) {
      setErrors(data.errors || { general: data.error || "Please complete the required details." });
      return;
    }

    setNotice(requestedAction === "CONSULTATION"
      ? t("Site visit request received. Our team will contact you to confirm the appointment.")
      : t("Offer request received. It is now in the AMIGOS CRM."));
  }

  function renderPropertyCard(option, selected, onClick, showPackageHover = false) {
    const packageDetails = showPackageHover ? quickPackageDetails(option) : [];

    if (showPackageHover) {
      return (
        <button
          key={option.id}
          type="button"
          className={cx(styles.propertyCard, styles.quickPackageCard, selected && styles.propertyCardSelected)}
          onClick={onClick}
        >
          {selected && <span className={styles.propertyCardBadge}>✓</span>}
          <div className={styles.quickPackageFlipInner}>
            <div className={cx(styles.quickPackageFace, styles.quickPackageFront)}>
              <div className={styles.propertyCardMedia}>
                {option.image ? (
                  <img src={option.image} alt={option.title} className={styles.propertyCardImage} loading="lazy" decoding="async" />
                ) : (
                  <div className={styles.propertyCardFallbackGraphic}>
                    <ComponentIcon iconKey={option.iconKey || "other"} />
                  </div>
                )}
              </div>
              <div className={styles.propertyCardInfo}>
                <strong className={styles.propertyCardTitle}>{option.title}</strong>
                <span className={styles.propertyCardSubtitle}>{option.subtitle || "\u00A0"}</span>
              </div>
            </div>
            <div className={cx(styles.quickPackageFace, styles.quickPackageBack)} aria-hidden="true">
              <strong>{option.packageBackTitle || `${option.title} package includes`}</strong>
              <div className={styles.quickPackagePricing}>
                <span className={styles.quickPackagePrice}>{packageDetails[0]}</span>
                <span className={styles.quickPackageSize}>{packageDetails[1]}</span>
                <p>{packageDetails[2]}</p>
              </div>
            </div>
          </div>
        </button>
      );
    }

    return (
      <button
        key={option.id}
        type="button"
        className={cx(styles.propertyCard, selected && styles.propertyCardSelected)}
        onClick={onClick}
      >
        {selected && <span className={styles.propertyCardBadge}>✓</span>}
        <div className={styles.propertyCardMedia}>
          {option.image ? (
            <img src={option.image} alt={option.title} className={styles.propertyCardImage} loading="lazy" decoding="async" />
          ) : (
            <div className={styles.propertyCardFallbackGraphic}>
              <ComponentIcon iconKey={option.iconKey || "other"} />
            </div>
          )}
        </div>
        <div className={styles.propertyCardInfo}>
          <strong className={styles.propertyCardTitle}>{option.title}</strong>
          <span className={styles.propertyCardSubtitle}>{option.subtitle || "\u00A0"}</span>
        </div>
      </button>
    );
  }

  function renderScopeCard(option, selected, onClick) {
    return (
      <button
        key={option.id}
        type="button"
        className={cx(styles.scopeCard, selected && styles.scopeCardSelected)}
        onClick={onClick}
      >
        {selected && <span className={styles.propertyCardBadge}>✓</span>}
        <div className={styles.scopeCardIcon}>
          <ComponentIcon iconKey={option.iconKey || "walls"} />
        </div>
        <strong className={styles.scopeCardTitle}>{option.title}</strong>
        <span className={styles.scopeCardDesc}>{option.desc}</span>
      </button>
    );
  }

  function renderConditionCard(option, selected, onClick) {
    return (
      <button
        key={option.id}
        type="button"
        className={cx(styles.conditionCard, selected && styles.conditionCardSelected)}
        onClick={onClick}
      >
        {selected && <span className={styles.propertyCardBadge}>✓</span>}
        <div className={styles.conditionCardIcon}>
          <ComponentIcon iconKey={option.iconKey || "condition_good"} />
        </div>
        <div className={styles.conditionCardContent}>
          <strong className={styles.conditionCardTitle}>{option.title}</strong>
          <span className={styles.conditionCardDesc}>{option.desc}</span>
        </div>
      </button>
    );
  }

  function renderSelectionCard(option, selected, onClick) {
    return (
      <button key={option.id} type="button" className={cx(styles.selectionCard, selected && styles.selectedCard)} onClick={onClick}>
        <span className={styles.cardIcon}>{option.iconKey ? <ComponentIcon iconKey={option.iconKey} /> : option.icon || "✦"}</span>
        <div className={styles.selectionCardText}>
          <strong className={styles.selectionCardTitle}>{option.title}</strong>
          {option.unit && <small className={styles.selectionCardUnit}>Unit: {option.unit}</small>}
        </div>
        {!selected && <i aria-hidden="true">›</i>}
      </button>
    );
  }

  function renderAdvancedSummaryRows(showEdit = false) {
    const conditionText = [
      advancedCalculatorSnapshot?.condition.status || "Not selected",
      advancedRepairItems.length ? `Repairs: ${advancedRepairItems.join(", ")}` : ""
    ].filter(Boolean).join(" · ");
    const renderEdit = (targetStep) => (
      showEdit && <button type="button" className={styles.editStepLink} onClick={() => setStep(targetStep)}>Edit</button>
    );

    return (
      <>
        <div className={styles.advancedSummaryItem}>
          <dt>Property</dt>
          <dd>
            <span>{advancedCalculatorSnapshot?.propertyType || "Not selected"}{state.roomType ? ` · ${state.roomType}` : ""}</span>
            {renderEdit(0)}
          </dd>
        </div>
        <div className={cx(styles.advancedSummaryItem, styles.advancedSummaryItemWide)}>
          <dt>Positions</dt>
          <dd>
            {advancedPositionSummaries.length ? (
              <ul className={styles.advancedSummaryPositions}>
                {advancedPositionSummaries.map((position) => (
                  <li key={position.id}>
                    <strong>{position.title}</strong>
                    <span>{position.value ? `${position.value} ${position.unit}` : `0 ${position.unit}`}</span>
                    {position.details.length > 0 && <small>{position.details.join(" · ")}</small>}
                  </li>
                ))}
              </ul>
            ) : (
              <span>Not selected</span>
            )}
            {renderEdit(2)}
          </dd>
        </div>
        <div className={styles.advancedSummaryItem}>
          <dt>Services</dt>
          <dd>
            <span>{selectedServiceTitles.length ? selectedServiceTitles.join(", ") : "Not selected"}</span>
            {renderEdit(2)}
          </dd>
        </div>
        <div className={styles.advancedSummaryItem}>
          <dt>Condition</dt>
          <dd>
            <span>{conditionText}</span>
            {renderEdit(3)}
          </dd>
        </div>
        <div className={styles.advancedSummaryItem}>
          <dt>Photos</dt>
          <dd>
            <span>{advancedCalculatorSnapshot?.photos.count || 0} file{advancedCalculatorSnapshot?.photos.count === 1 ? "" : "s"}</span>
          </dd>
        </div>
        <div className={styles.advancedSummaryItem}>
          <dt>Remarks</dt>
          <dd>
            <span>{advancedCalculatorSnapshot?.remarks.hasRemarks ? "Added" : "Not added"}</span>
            {renderEdit(3)}
          </dd>
        </div>
        <div className={styles.advancedSummaryItem}>
          <dt>Location</dt>
          <dd>
            <span>{state.postalCode ? `${state.postalCode} ${state.locationCity}`.trim() : "Not specified"}</span>
            {renderEdit(4)}
          </dd>
        </div>
      </>
    );
  }

  // --- EMBEDDED HOMEPAGE VERSION ---
  if (embedded) {
    if (isSelect) {
      return (
        <main ref={calculatorRootRef} className={cx(styles.page, styles.embedded, styles.selectionPage, "offerCalculatorEmbedded")}>
          <div className={styles.selectionHeroContainer}>
            {/* 1. Header */}
            <div className={styles.selectionHeader}>
              <h1 className={styles.selectionTitle}>Offer calculator &amp; request</h1>
              <h2 className={styles.selectionSubTitle}>Choose the right calculation for your project.</h2>
              <p className={styles.selectionLead}>
                Select the calculation model that best matches your project requirements.
              </p>
            </div>

            {/* 2. Two Calculator Cards */}
            <div className={styles.selectionTabsGrid}>
              {/* CARD 1: For Homeowners */}
              <div
                role="button"
                tabIndex={0}
                className={cx(styles.selectionTabCard, styles.tabFastEstimate)}
                onClick={() => {
                  setState((curr) => ({ ...curr, calculatorType: "SIMPLE" }));
                  setStep(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    setState((curr) => ({ ...curr, calculatorType: "SIMPLE" }));
                    setStep(0);
                  }
                }}
              >
                <span className={styles.selectionCardVisual} aria-hidden="true" />
                <div className={styles.tabBadgeRow}>
                  <span className={styles.tabTagFast}>
                    <span className={styles.tabTagIcon}>⚡</span> FOR HOMEOWNERS
                  </span>
                  <span className={styles.tabTagEstimateTime}>⏱ ~2 min estimate</span>
                </div>

                <h3 className={styles.tabHeadline}>
                  Get an estimate in a few simple steps
                </h3>

                <p className={styles.tabDescription}>
                  Fast, non-binding quote tailored for private homes and flats with no wall measurements needed.
                </p>

                <ul className={styles.tabFeatureList}>
                  <li className={styles.tabFeatureItem}>
                    <span className={styles.tabFeatureIcon}>✓</span>
                    <span>No wall or ceiling m² measuring needed</span>
                  </li>
                  <li className={styles.tabFeatureItem}>
                    <span className={styles.tabFeatureIcon}>✓</span>
                    <span>Room count &amp; condition based estimate</span>
                  </li>
                  <li className={styles.tabFeatureItem}>
                    <span className={styles.tabFeatureIcon}>✓</span>
                    <span>Apartment packages from 1.5 to 6.5 rooms</span>
                  </li>
                </ul>

                <div className={styles.tabButtonWrapper}>
                  <button id="home-quick-estimate-button" type="button" className={styles.tabActionBtn}>
                    <span>Start Quick Estimate</span>
                  </button>
                </div>
              </div>

              {/* CARD 2: For Professionals */}
              {allowDetailed && <div
                role="button"
                tabIndex={0}
                className={cx(styles.selectionTabCard, styles.tabDetailedSpecs)}
                onClick={() => {
                  if (detailedQuoteHref) {
                    router.push(detailedQuoteHref);
                  } else {
                    setState((curr) => ({ ...curr, calculatorType: "DETAILED" }));
                    setStep(0);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    if (detailedQuoteHref) {
                      router.push(detailedQuoteHref);
                    } else {
                      setState((curr) => ({ ...curr, calculatorType: "DETAILED" }));
                      setStep(0);
                    }
                  }
                }}
              >
                <span className={styles.selectionCardVisual} aria-hidden="true" />
                <div className={styles.tabBadgeRow}>
                  <span className={styles.tabTagDetailed}>
                    <span className={styles.tabTagIcon}>📐</span> FOR PROFESSIONALS
                  </span>
                  <span className={styles.tabTagEstimateTime}>📄 Itemized PDF</span>
                </div>

                <h3 className={styles.tabHeadline}>
                  Detailed quote for precise planning
                </h3>

                <p className={styles.tabDescription}>
                  Itemized cost estimation designed for property managers, architects, and precision planners.
                </p>

                <ul className={styles.tabFeatureList}>
                  <li className={styles.tabFeatureItem}>
                    <span className={styles.tabFeatureIcon}>✓</span>
                    <span>Exact m² calculations for all surfaces</span>
                  </li>
                  <li className={styles.tabFeatureItem}>
                    <span className={styles.tabFeatureIcon}>✓</span>
                    <span>Doors, windows, radiators &amp; woodwork</span>
                  </li>
                  <li className={styles.tabFeatureItem}>
                    <span className={styles.tabFeatureIcon}>✓</span>
                    <span>Downloadable official PDF quote</span>
                  </li>
                </ul>

                <div className={styles.tabButtonWrapper}>
                  <button id="home-detailed-quote-button" type="button" className={cx(styles.tabActionBtn, styles.tabActionBtnDetailed)}>
                    <span>Create Detailed Quote</span>
                  </button>
                </div>
              </div>}
            </div>

            {/* 3. Reassurance Strip Below Cards */}
            <div className={styles.selectionTrustRow}>
              <div className={styles.selectionTrustItem}>
                <span className={styles.selectionTrustIcon}>
                  <ComponentIcon iconKey="shield" />
                </span>
                <div>
                  <strong>100% Free &amp; Non-Binding</strong>
                  <p>Transparent estimation with zero purchase obligation.</p>
                </div>
              </div>
              <div className={styles.selectionTrustItem}>
                <span className={styles.selectionTrustIcon}>
                  <ComponentIcon iconKey="lock" />
                </span>
                <div>
                  <strong>Prices Are Protected</strong>
                  <p>Clear package pricing before the detailed project review.</p>
                </div>
              </div>
              <div className={styles.selectionTrustItem}>
                <span className={styles.selectionTrustIcon}>
                  <ComponentIcon iconKey="swiss_quality" />
                </span>
                <div>
                  <strong>Swiss Quality Standards</strong>
                  <p>Certified craftsmanship across Olten and surrounding cantons.</p>
                </div>
              </div>
            </div>
          </div>
        </main>
      );
    }

    return (
      <main ref={calculatorRootRef} className={cx(styles.page, styles.embedded, isHomeQuickQuote && styles.homeLayout, "offerCalculatorEmbedded")}>
        <aside className={styles.embeddedRail}>
          {isHomeQuickQuote ? (
            <div className={styles.sidebarModeCard}>
              <span className={styles.sidebarModeKicker}>{t("QUICK & NON-BINDING")}</span>
              <h3 className={styles.sidebarModeTitle}>{t("Your estimate, step by step.")}</h3>
              <p className={styles.sidebarModeDesc}>
                {t("Choose your package, location, size and condition. We will then show your estimated price range.")}
              </p>
              <ul className={styles.detailedCtaList}>
                <li>{t("No wall measurements required")}</li>
                <li>{t("Secure e-mail verification")}</li>
                <li>{t("Personal review by the Amigos team")}</li>
              </ul>
            </div>
          ) : (
            <>
              <div className={styles.heroCopy}>
                <span className={styles.brand}>AMIGOS MALER <span style={{ textTransform: "none" }}>GmbH</span></span>
                <strong>Kompetenz verbindet</strong>
                <h1>Offer calculator &amp; request</h1>
                <p>Calculate, see your price – and request your offer.</p>
                <ul>
                  <li>Calculate your estimated price in a few steps</li>
                  <li>See your result after verifying your e-mail</li>
                  <li>Request your personal offer or book a consultation</li>
                </ul>
              </div>

              {/* MODE SWITCH CTA */}
              {allowDetailed && <div className={styles.sidebarModeCard}>
                <span className={styles.sidebarModeKicker}>
                  {isSimple ? "FOR HOMEOWNERS" : "FOR PROFESSIONALS"}
                </span>
                <h3 className={styles.sidebarModeTitle}>
                    {isSimple ? "Fast estimate mode" : "Detailed quote mode"}
                </h3>
                <p className={styles.sidebarModeDesc}>
                  {isSimple
                    ? "Immediate estimate in 5 simple steps without m² wall measurements."
                    : "Exact measurements with doors, windows, radiators & repair surface specs."}
                </p>
                <button
                  type="button"
                  className={styles.sidebarModeSwitchBtn}
                  onClick={() => {
                    setState((curr) => ({
                      ...curr,
                      calculatorType: isSimple ? "DETAILED" : "SIMPLE"
                    }));
                    setStep(0);
                  }}
                >
                  <span>{isSimple ? "Switch to Detailed Quote" : "Switch to Fast Estimate"}</span>
                  <i>→</i>
                </button>
              </div>}
            </>
          )}

          {!isHomeQuickQuote && (
            <div className={styles.securityCard}>
              <span>🔒</span>
              <h2>Prices are protected</h2>
              <p>The exact price is only visible after e-mail verification.</p>
            </div>
          )}
        </aside>

        <div className={styles.embeddedWorkspace}>
          {isHomeQuickQuote && (
            <header className={styles.quickQuoteIntro}>
              <div className={styles.quickQuoteTopBar}>
                <span className={styles.sidebarModeKicker}>{locale === "de" ? "Ihr Malerpaket auf einen Blick" : "Your Painting Package at a Glance"}</span>
                <h2>{locale === "de" ? "Ihre Kostenschätzung in wenigen Schritten" : "Your estimated quote in just a few steps"}</h2>
              </div>
              <p>{locale === "de" ? "Einfach. Schnell. Unverbindlich. Nach Angabe Ihrer E-Mail-Adresse erhalten Sie Ihren Preis." : "Simple. Fast. No obligation. Receive your price after entering your e-mail address."}</p>
            </header>
          )}
          {/* PROGRESS BAR */}
          <nav
            ref={(node) => {
              progressNavRef.current = node;
              if (isHomeQuickQuote) homeQuickStepAnchorRef.current = node;
            }}
            className={cx(styles.progressNav, isSimple && styles.progressNavSimple, isHomeQuickQuote && styles.progressNavHomeQuick)}
            aria-label={locale === "de" ? "Fortschritt der Kalkulation" : "Calculator progress"}
            data-calculator-progress
            onPointerDown={handleProgressPointerDown}
            onPointerMove={handleProgressPointerMove}
            onPointerUp={handleProgressPointerUp}
            onPointerCancel={handleProgressPointerUp}
          >
            <span className={styles.progressFill} style={{ width: `${progress}%` }} />
            {currentStepMeta.map((item, index) => {
              let isCurrent, isDone;
              if (isHomeQuickQuote) {
                isCurrent = step === index;
                isDone = index < Math.min(step, homeQuickStepMeta.length - 1);
              } else if (isSimple) {
                isCurrent = step === index || (index === 4 && (step === 10 || step === 11));
                isDone = step > index && !(index === 4 && step >= 10);
              } else {
                isCurrent = index === step;
                isDone = index < step;
              }

              return (
                <button
                  key={item.key}
                  className={cx(styles.progressStep, isCurrent && styles.currentStep, isDone && styles.doneStep)}
                  type="button"
                  onClick={() => {
                    if (progressDragRef.current.moved) {
                      progressDragRef.current.moved = false;
                      return;
                    }
                    if (isHomeQuickQuote) {
                      if (index < step && index <= 4) setStep(index);
                    } else if (isSimple) {
                      if (step <= inputStepCount && index < step) setStep(index);
                    } else {
                      if (index < step) setStep(index);
                    }
                  }}
                >
                  <span className={styles.progressStepNumber}>{item.number}</span>
                  <i>{item.icon?.startsWith?.("step_") ? <ComponentIcon iconKey={item.icon} /> : item.icon}</i>
                  <b className={styles.progressStepTitle}>{item.title}</b>
                </button>
              );
            })}
          </nav>

          <div className={cx(styles.embeddedLayout, (isSimple || step < inputStepCount) && styles.embeddedLayoutExpanded)}>
            <div className={cx(styles.consultationShell, styles.embeddedLeft)}>
              {errors.general && <p className={styles.error}>{errors.general}</p>}
              {notice && <p className={styles.notice}>{notice}</p>}

              {/* STEP 0: Project Type */}
              {step === 0 && (
                isHomeQuickQuote ? (
                  <QuickCalculatorStep1
                    packages={homeQuickPackages}
                    locale={locale}
                    selectedId={state.propertyType}
                    onSelect={(option) => {
                      setPriceRange("");
                      setSessionId("");
                      setNotice("");
                      setErrors({});
                      setState((current) => ({
                        ...current,
                        propertyType: option.id,
                        roomCount: option.roomCount,
                        ...(current.propertyType !== option.id ? { livingArea: "", measuredRoomAreas: [] } : {})
                      }));
                      setStep(1);
                    }}
                  />
                ) : (
                <div className={styles.stepPanel}>
                  <span className={styles.stepKicker}>{isHomeQuickQuote ? "01 Choose Painting Package" : "01 Project Type"}</span>
                  <h2>{isHomeQuickQuote ? "Choose your Painting Package." : (isSimple ? "What type of property would you like us to paint?" : "What type of property is it?")}</h2>
                  <p>{isHomeQuickQuote ? "Select the apartment package that best matches your home." : "Please select your property type below."}</p>
                  <div className={styles.propertyGrid}>
                    {(isHomeQuickQuote ? homeQuickPropertyTypes : (isSimple ? quickPropertyTypes : propertyTypes)).map((option) =>
                      renderPropertyCard(option, state.propertyType === option.id, () => {
                        if (isSimple) {
                          if (isHomeQuickQuote) {
                            setPriceRange("");
                            setSessionId("");
                            setNotice("");
                            setErrors({});
                          }
                          setState((current) => ({
                            ...current,
                            propertyType: option.id,
                            roomCount: option.roomCount || current.roomCount,
                            components: option.id === "facade" ? ["facade"] : current.components.filter((item) => item !== "facade"),
                            services: option.id === "facade" ? current.services.filter((service) => serviceOptions.find((item) => item.id === service)?.components.includes("facade")) : current.services,
                            quantities: option.id === "facade" ? current.quantities : { ...current.quantities, facadeArea: "" }
                          }));
                        } else {
                          selectDetailedProperty(option);
                        }
                        if (isHomeQuickQuote) setStep(1);
                      }, isHomeQuickQuote)
                    )}
                  </div>
                  {!isSimple && state.propertyType === "room" && (
                    <div className={styles.roomChips}>
                      {roomTypes.map((room) => (
                        <button key={room} type="button" className={state.roomType === room ? styles.activeChip : ""} onClick={() => setState((current) => ({ ...current, roomType: room }))}>{room}</button>
                      ))}
                    </div>
                  )}
                </div>
                )
              )}

              {/* HOMEPAGE QUICK MODE — STEP 2: Location */}
              {isHomeQuickQuote && step === 1 && (
                <QuickCalculatorStep2
                  LocationFields={LocationFields}
                  locale={locale}
                  state={state}
                  onFieldChange={updateField}
                  onStreetChange={(value) => updateCustomerInfo("address", value)}
                />
              )}

              {/* HOMEPAGE QUICK MODE — STEP 3: Size */}
              {isHomeQuickQuote && step === 2 && (
                <QuickCalculatorStep3
                  state={state}
                  onChange={updateField}
                  locale={locale}
                />
              )}

              {/* SIMPLE MODE — STEP 1: Scope & Work */}
              {isSimple && !isHomeQuickQuote && step === 1 && (
                <div className={styles.stepPanel}>
                  <span className={styles.stepKicker}>02 Scope & Work</span>
                  <h2>What would you like us to paint?</h2>
                  <p>Select the work scope that best fits your project. No m² calculations needed.</p>

                  <div className={styles.scopeCardGrid}>
                    {workScopeOptions.map((option) =>
                      renderScopeCard(option, state.workScope === option.id, () => {
                        setState((curr) => ({ ...curr, workScope: option.id }));
                      })
                    )}
                  </div>

                  {["walls", "walls_ceilings"].includes(state.workScope) && (
                    <div style={{ marginTop: "16px" }}>
                      <div style={{ fontSize: "13px", fontWeight: "700", marginBottom: "8px", color: "var(--ink)" }}>
                        Approximate living / floor area
                      </div>
                      <div className={styles.roomChips}>
                        {livingAreaOptions.map((option) => (
                          <button
                            key={option.id}
                            type="button"
                            className={state.livingArea === option.id ? styles.activeChip : ""}
                            onClick={() => selectSimpleOption("livingArea", option.id)}
                          >
                            {option.title}
                          </button>
                        ))}
                      </div>
                      <p style={{ marginTop: "8px", color: "var(--ink-muted)", fontSize: "13px" }}>
                        Estimate applies to standard room heights up to 2.80 m. Higher rooms may require a surcharge after review.
                      </p>
                    </div>
                  )}

                  {state.workScope === "individual_walls" && (
                    <>
                      <div style={{ marginTop: "16px" }}>
                        <div style={{ fontSize: "13px", fontWeight: "700", marginBottom: "8px", color: "var(--ink)" }}>
                          Number of walls
                        </div>
                        <div className={styles.roomChips}>
                          {individualWallCountOptions.map((option) => (
                            <button key={option.id} type="button" className={state.individualWallCount === option.id ? styles.activeChip : ""} onClick={() => selectSimpleOption("individualWallCount", option.id)}>
                              {option.title}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div style={{ marginTop: "14px" }}>
                        <div style={{ fontSize: "13px", fontWeight: "700", marginBottom: "8px", color: "var(--ink)" }}>
                          Approximate wall size
                        </div>
                        <div className={styles.roomChips}>
                          {wallSizeOptions.map((option) => (
                            <button key={option.id} type="button" className={state.individualWallSize === option.id ? styles.activeChip : ""} onClick={() => selectSimpleOption("individualWallSize", option.id)}>
                              {option.title}
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  {state.workScope === "ceilings" && (
                    <div style={{ marginTop: "16px" }}>
                      <div style={{ fontSize: "13px", fontWeight: "700", marginBottom: "8px", color: "var(--ink)" }}>
                        Number of rooms / ceilings
                      </div>
                      <div className={styles.roomChips}>
                        {ceilingCountOptions.map((option) => (
                          <button key={option.id} type="button" className={state.ceilingCount === option.id ? styles.activeChip : ""} onClick={() => selectSimpleOption("ceilingCount", option.id)}>
                            {option.title}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {state.workScope === "individual_rooms" && (
                    <>
                      <div style={{ marginTop: "16px" }}>
                        <div style={{ fontSize: "13px", fontWeight: "700", marginBottom: "8px", color: "var(--ink)" }}>
                          Area / room
                        </div>
                        <div className={styles.roomChips}>
                          {areaTypeOptions.map((option) => (
                            <button key={option.id} type="button" className={state.areaType === option.id ? styles.activeChip : ""} onClick={() => selectSimpleOption("areaType", option.id)}>
                              {option.title}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div style={{ marginTop: "14px" }}>
                        <div style={{ fontSize: "13px", fontWeight: "700", marginBottom: "8px", color: "var(--ink)" }}>
                          What should be painted there?
                        </div>
                        <div className={styles.roomChips}>
                          {areaWorkOptions.map((option) => (
                            <button key={option.id} type="button" className={state.areaWork === option.id ? styles.activeChip : ""} onClick={() => selectSimpleOption("areaWork", option.id)}>
                              {option.title}
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  {state.workScope === "floor" && (
                    <>
                      <div style={{ marginTop: "16px" }}>
                        <div style={{ fontSize: "13px", fontWeight: "700", marginBottom: "8px", color: "var(--ink)" }}>
                          Floor type
                        </div>
                        <div className={styles.roomChips}>
                          {floorTypeOptions.map((option) => (
                            <button key={option.id} type="button" className={state.floorType === option.id ? styles.activeChip : ""} onClick={() => selectSimpleOption("floorType", option.id)}>
                              {option.title}
                            </button>
                          ))}
                        </div>
                      </div>
                      <label className={styles.quantityField} style={{ marginTop: "14px" }}>
                        <span>Approximate floor area</span>
                        <div>
                          <input type="number" min="0" inputMode="decimal" value={state.floorArea} placeholder="25" onChange={(event) => selectSimpleOption("floorArea", event.target.value)} />
                          <b>m²</b>
                        </div>
                      </label>
                    </>
                  )}

                  <div style={{ marginTop: "16px" }}>
                    <div style={{ fontSize: "13px", fontWeight: "700", marginBottom: "8px", color: "var(--ink)" }}>
                      Number of Rooms: <b style={{ color: "var(--yellow)" }}>{state.roomCount} {state.roomCount === 1 ? "Room" : "Rooms"}</b>
                    </div>
                    <div className={styles.roomChips}>
                      {[1, 2, 3, 4, 5, 6, 8, 10].map((num) => (
                        <button
                          key={num}
                          type="button"
                          className={state.roomCount === num ? styles.activeChip : ""}
                          onClick={() => setState((curr) => ({ ...curr, roomCount: num }))}
                        >
                          {num === 10 ? "10+" : num}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div style={{ marginTop: "14px" }}>
                    <div style={{ fontSize: "13px", fontWeight: "700", marginBottom: "8px", color: "var(--ink)" }}>
                      Average Room Size
                    </div>
                    <div className={styles.roomChips}>
                      {[
                        { id: "small", title: "Compact (~10–14 m²)" },
                        { id: "medium", title: "Standard (~15–22 m²)" },
                        { id: "large", title: "Spacious (~25–35+ m²)" }
                      ].map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          className={state.roomSize === preset.id ? styles.activeChip : ""}
                          onClick={() => setState((curr) => ({ ...curr, roomSize: preset.id }))}
                        >
                          {preset.title}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* SIMPLE MODE — STEP 2: Condition */}
              {isSimple && !isHomeQuickQuote && step === 2 && (
                <div className={styles.stepPanel}>
                  <span className={styles.stepKicker}>03 Condition</span>
                  <h2>What is the current condition?</h2>
                  <p>This helps us give you the most accurate estimate possible.</p>

                  <div className={styles.conditionCardGrid}>
                    {conditionOptions.map((option) =>
                      renderConditionCard(option, state.condition === option.id, () => {
                        setState((curr) => ({ ...curr, condition: option.id }));
                      })
                    )}
                  </div>

                  <div style={{ marginTop: "18px" }}>
                    <div style={{ fontSize: "13px", fontWeight: "700", marginBottom: "8px", color: "var(--ink)" }}>
                      Special work or damage
                    </div>
                    <p style={{ margin: "0 0 10px", color: "var(--ink-muted)", fontSize: "13px" }}>
                      Select anything that should be reviewed. These items can be priced manually or with later surcharge rules.
                    </p>
                    <div className={styles.roomChips}>
                      {specialWorkOptions.map((option) => (
                        <button
                          key={option.id}
                          type="button"
                          className={state.specialWork.includes(option.id) ? styles.activeChip : ""}
                          onClick={() => toggleSpecialWork(option.id)}
                        >
                          {option.title}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* HOMEPAGE QUICK MODE — STEP 4: Condition & Photos */}
              {isHomeQuickQuote && step === 3 && (
                <QuickCalculatorStep4
                  conditionOptions={locale === "de" ? homeQuickConditionOptions.map((option) => ({
                    ...option,
                    title: ({ good: "Guter Zustand", minor_repairs: "Kleinere Ausbesserungen", renovation: "Renovierung erforderlich" })[option.id],
                    desc: ({ good: "Keine grösseren Vorarbeiten nötig.", minor_repairs: "Kleine Spachtelarbeiten oder Haarrisse.", renovation: "Umfangreichere Vorarbeiten oder Sanierungen nötig." })[option.id]
                  })) : homeQuickConditionOptions}
                  selectedCondition={state.condition}
                  onConditionChange={(value) => updateField("condition", value)}
                  renderConditionCard={renderConditionCard}
                  specialWorkOptions={locale === "de" ? specialWorkOptions.map((option) => ({
                    ...option,
                    title: ({ mould: "Schimmel", nicotine: "Nikotinverfärbungen", water_damage: "Wasserschaden", cracks: "Risse und Spachtelarbeiten", wallpaper_removal: "Tapeten entfernen", substrate_preparation: "Spezielle Untergrundvorbereitung", other: "Sonstiges" })[option.id]
                  })) : specialWorkOptions}
                  selectedSpecialWork={state.specialWork}
                  onSpecialWorkToggle={toggleSpecialWork}
                  notes={state.projectNotes}
                  onNotesChange={(value) => updateField("projectNotes", value)}
                  onPhotosChange={(event) => {
                    attachPendingPhotos(event.target.files, "quick_photos");
                    event.target.value = "";
                  }}
                  pendingPhotoCount={pendingPhotos.length}
                  measuredState={state}
                  onMeasuredChange={updateField}
                  locale={locale}
                />
              )}

              {/* SIMPLE MODE — STEP 3: Location */}
              {isSimple && !isHomeQuickQuote && step === 3 && (
                <div className={styles.stepPanel}>
                  <span className={styles.stepKicker}>04 Location</span>
                  <h2>Where is the property located?</h2>
                  <p>Your location helps us calculate any travel costs accurately.</p>
                  <LocationFields postalCode={state.postalCode} city={state.locationCity} onChange={updateField} />
                </div>
              )}

              {/* DETAILED MODE — STEP 5: Location */}
              {!isSimple && step === 4 && (
                <div className={styles.stepPanel}>
                  <span className={styles.stepKicker}>05 Location</span>
                  <h2>Where is the property located?</h2>
                  <p>Your location helps us calculate any travel costs accurately.</p>
                  <LocationFields postalCode={state.postalCode} city={state.locationCity} onChange={updateField} />
                </div>
              )}

                  {/* SIMPLE MODE — STEP 4: Contact + Send Code */}
                  {isSimple && step === 4 && (
                    <div className={styles.stepPanel}>
                      <span className={styles.stepKicker}>{isHomeQuickQuote ? (locale === "de" ? "05 Ihre Angaben" : "05 Your Details") : "05 Your Quote"}</span>
                      <h2>{isHomeQuickQuote && locale === "de" ? "Ihre Kostenschätzung ist bereit." : "Your estimated quote is ready."}</h2>
                      <p>{isHomeQuickQuote && locale === "de" ? "Geben Sie Ihre Kontaktdaten ein, um Ihre persönliche AMIGOS Kostenschätzung zu erhalten." : "Enter your contact details to receive your personal AMIGOS estimated quotation."}</p>
                      <LockedPricePlaceholder />

                      {!isHomeQuickQuote && <label className={styles.notesField} style={{ marginTop: "16px" }}>
                        <span>Project description</span>
                        <textarea
                          value={state.projectNotes}
                          placeholder="Describe the rooms, surfaces, damage, timing or access. You can also mention anything that is not listed above."
                          onChange={(event) => setState((current) => ({ ...current, projectNotes: event.target.value }))}
                        />
                      </label>}

                      {!isHomeQuickQuote && <label className={styles.notesField} style={{ marginTop: "12px" }}>
                        <span>Other / Additional work</span>
                        <textarea
                          value={state.additionalWork}
                          placeholder="Example: one door, one radiator, a window frame or another small item should also be painted."
                          onChange={(event) => setState((current) => ({ ...current, additionalWork: event.target.value }))}
                        />
                      </label>}

                      {!isHomeQuickQuote && <div className={styles.uploadPanel} style={{ marginTop: "16px" }}>
                        <h3>Photos before e-mail verification</h3>
                        <p style={{ margin: "0 0 12px", color: "var(--ink-muted)", fontSize: "13px" }}>
                          Upload photos of surfaces, damage or areas you want us to review.
                        </p>
                        <div className={styles.photoGrid}>
                          {["Room overview", "Damage", "Other"].map((category) => (
                            <label key={category} className={styles.photoDrop}>
                              <span>{category}</span>
                              <small>JPG, PNG, WEBP, HEIC or PDF</small>
                              <input
                                type="file"
                                accept="image/*,.pdf,application/pdf"
                                multiple
                                onChange={(event) => {
                                  attachPendingPhotos(event.target.files, category);
                                  event.target.value = "";
                                }}
                              />
                            </label>
                          ))}
                        </div>
                        {pendingPhotos.length > 0 && (
                          <p className={styles.notice} style={{ marginTop: "10px" }}>
                            {pendingPhotos.length} photo{pendingPhotos.length === 1 ? "" : "s"} ready to attach after calculation.
                          </p>
                        )}
                      </div>}

                      <div className={styles.customerGrid} style={{ marginTop: "16px" }}>
                        {[
                          ["firstName", isHomeQuickQuote && locale === "de" ? "Vorname *" : "First Name *"],
                          ["lastName", isHomeQuickQuote && locale === "de" ? "Nachname *" : "Last Name *"],
                          ["phone", isHomeQuickQuote ? (locale === "de" ? "Telefon *" : "Phone *") : "Phone (optional)"]
                        ].map(([key, label]) => (
                          <label key={key}>
                            <span>{label}</span>
                            <input
                              value={state.customerInfo[key]}
                              onChange={(event) => updateCustomerInfo(key, event.target.value)}
                              aria-invalid={Boolean(errors[key])}
                            />
                            {errors[key] && <small>{errors[key]}</small>}
                          </label>
                        ))}
                        {isHomeQuickQuote && <>
                          <label><span>{locale === "de" ? "Firma (falls zutreffend)" : "Company (if applicable)"}</span><input value={state.customerInfo.company || ""} onChange={(event) => updateCustomerInfo("company", event.target.value)} /></label>
                          <label><span>{locale === "de" ? "Wunschtermin (optional)" : "Preferred date (optional)"}</span><input type="date" lang={locale} value={state.measuredPreferredDate || ""} onChange={(event) => updateField("measuredPreferredDate", event.target.value)} /></label>
                        </>}
                        <label style={{ gridColumn: "1 / -1" }}>
                          <span>{isHomeQuickQuote && locale === "de" ? "E-Mail-Adresse *" : "E-Mail Address *"}</span>
                          <input
                            type="email"
                            value={state.email}
                            placeholder="you@example.com"
                            onChange={(event) => setState((current) => ({ ...current, email: event.target.value }))}
                          />
                        </label>
                      </div>

                      {isHomeQuickQuote && (
                        <label>
                          <input type="checkbox" required checked={quoteConsent} onChange={(event) => setQuoteConsent(event.target.checked)} />
                          {" "}{t("I accept the")} <a href="/datenschutz" target="_blank" rel="noreferrer">{t("Privacy Policy")}</a>.
                        </label>
                      )}
                      {errors.general && <p className={styles.error}>{errors.general}</p>}
                      {notice && <p className={styles.notice}>{notice}</p>}

                      <div className={styles.navActions} style={{ marginTop: "16px" }}>
                        <button type="button" className={styles.secondaryAction} onClick={() => setStep(3)}>
                          {isHomeQuickQuote && locale === "de" ? "ZURÜCK" : "BACK"}
                        </button>
                        <ProgressAction
                          reasons={contactIssues()}
                          busy={busy}
                          onClick={submitContactAndSendCode}
                        >
                          {busy ? (isHomeQuickQuote && locale === "de" ? "WIRD GESENDET…" : "SENDING…") : (isHomeQuickQuote && locale === "de" ? "KOSTENSCHÄTZUNG ANFORDERN →" : "GET MY ESTIMATED QUOTE →")}
                        </ProgressAction>
                      </div>
                    </div>
                  )}

                  {/* SIMPLE MODE — STEP 10 / HOMEPAGE QUICK STEP 5: Code Verification */}
                  {isSimple && ((isHomeQuickQuote && step === 5) || (!isHomeQuickQuote && step === 10)) && (
                    <div className={styles.verifyPanel}>
                      <span className={styles.stepKicker}>{isHomeQuickQuote ? (locale === "de" ? "06 E-Mail bestätigen" : "06 OTP & Quote Reveal") : "05 Verify E-Mail"}</span>
                      <h2>{isHomeQuickQuote && locale === "de" ? "Prüfen Sie Ihre E-Mails" : "Check your e-mail"}</h2>
                      <p>{isHomeQuickQuote && locale === "de" ? "Geben Sie den vierstelligen Code ein, den wir an" : "Enter the four-digit code we sent to"} <strong>{state.email}</strong>{isHomeQuickQuote && locale === "de" ? " gesendet haben." : "."}</p>

                      {notice && <p className={styles.notice}>{notice}</p>}
                      {errors.general && <p className={styles.error}>{errors.general}</p>}

                      <div className={styles.codeInputs}>
                        {state.code.map((digit, index) => (
                          <input
                            key={index}
                            ref={(node) => { codeRefs.current[index] = node; }}
                            type="text"
                            inputMode="numeric"
                            maxLength={1}
                            value={digit}
                            onChange={(event) => {
                              const value = event.target.value.replace(/\D/g, "").slice(0, 1);
                              setState((current) => {
                                const code = [...current.code];
                                code[index] = value;
                                return { ...current, code };
                              });
                              if (value && codeRefs.current[index + 1]) codeRefs.current[index + 1].focus();
                            }}
                          />
                        ))}
                      </div>
                      <button className={styles.primaryAction} type="button" onClick={verifyCode} disabled={busy}>
                        {busy ? (isHomeQuickQuote && locale === "de" ? "WIRD GEPRÜFT…" : "VERIFYING…") : (isHomeQuickQuote && locale === "de" ? "E-MAIL BESTÄTIGEN" : "VERIFY E-MAIL")}
                      </button>
                      <button className={styles.textButton} type="button" onClick={resendCode} disabled={busy}>
                        {isHomeQuickQuote && locale === "de" ? "Keinen Code erhalten? Erneut senden" : "Didn't receive the code? Send again"}
                      </button>
                    </div>
                  )}

                  {/* SIMPLE MODE — STEP 11 / HOMEPAGE QUICK STEP 6: Price Result */}
                  {isSimple && ((isHomeQuickQuote && step === 6) || (!isHomeQuickQuote && step === 11)) && (
                    <div className={styles.pricePanel}>
                      <div className={styles.successMark}>✓</div>
                      <span className={styles.stepKicker}>{isHomeQuickQuote && locale === "de" ? "E-Mail erfolgreich bestätigt" : "E-mail successfully verified"}</span>
                      <h2>{isHomeQuickQuote && locale === "de" ? "Ihre persönliche Kostenschätzung" : "Your personal estimated quotation"}</h2>

                      <div className={styles.summaryPanel} style={{ marginTop: "16px" }}>
                        <h3>{isHomeQuickQuote && locale === "de" ? "Ihre Projektübersicht" : "Your project summary"}</h3>
                        <dl>
                          <div><dt>{isHomeQuickQuote && locale === "de" ? "Immobilie" : "Property"}</dt><dd>{(isHomeQuickQuote ? homeQuickPackages : quickPropertyTypes).find((o) => o.id === state.propertyType)?.title || (locale === "de" ? "Nicht ausgewählt" : "Not selected")}</dd></div>
                          {(state.livingArea || state.measuredRoomAreas?.length > 0) && <div><dt>{isHomeQuickQuote && locale === "de" ? "Wohnfläche" : "Living space"}</dt><dd>{state.measuredRoomAreas?.length ? state.measuredRoomAreas.reduce((sum, area) => sum + Number(area), 0).toFixed(2) : state.livingArea} m²</dd></div>}
                          <div><dt>{isHomeQuickQuote && locale === "de" ? "Leistungsumfang" : "Scope"}</dt><dd>{isHomeQuickQuote && locale === "de" ? ({ walls_ceilings: "Wände und Decken", walls: "Nur Wände", ceilings: "Nur Decken" }[state.workScope] || state.workScope) : (workScopeOptions.find((o) => o.id === state.workScope)?.title || state.workScope)}</dd></div>
                          <div><dt>{isHomeQuickQuote && locale === "de" ? "Zimmer" : "Rooms"}</dt><dd>{state.roomCount} {t("room(s)")} · {t(state.roomSize)} {t("size")}</dd></div>
                          <div><dt>{isHomeQuickQuote && locale === "de" ? "Zustand" : "Condition"}</dt><dd>{isHomeQuickQuote && locale === "de" ? ({ good: "Guter Zustand", minor_repairs: "Kleinere Ausbesserungen", renovation: "Renovierung erforderlich" }[state.condition] || state.condition) : (conditionOptions.find((o) => o.id === state.condition)?.title || state.condition)}</dd></div>
                          <div><dt>{isHomeQuickQuote && locale === "de" ? "Standort" : "Location"}</dt><dd>{state.postalCode} {state.locationCity}</dd></div>
                          {!quickBreakdown && <div><dt>{isHomeQuickQuote && locale === "de" ? "Anfahrtskosten" : "Travel costs"}</dt><dd>{isHomeQuickQuote && locale === "de" ? "Separat nach vereinbarten Kilometern" : "Calculated separately using agreed kilometres"}</dd></div>}
                        </dl>
                      </div>

                      {quickBreakdown ? <QuickQuoteBreakdown quote={quickBreakdown} german={locale === "de"} /> : <div style={{ margin: "20px 0 8px", textAlign: "center" }}>
                        <strong className={styles.priceRange}>{priceRange}</strong>
                        <p style={{ margin: "6px 0 0", fontSize: "0.9rem", color: "var(--color-muted, #888)" }}>{isHomeQuickQuote && locale === "de" ? "Richtpreis inkl. MWST" : "Estimated price incl. VAT"}</p>
                      </div>}
                      <p>{isHomeQuickQuote && locale === "de" ? "Diese Kostenschätzung ist unverbindlich und basiert auf Ihren Projektangaben. Der endgültige Preis kann nach Prüfung oder einer Besichtigung abweichen." : "This estimate is non-binding and based on your project details. The final price may vary after review or an on-site inspection."}</p>

                      {notice && <p className={styles.notice} style={{ marginTop: "12px" }}>{notice}</p>}
                      {errors.general && <p className={styles.error} style={{ marginTop: "12px" }}>{errors.general}</p>}

                      <div className={styles.finalActions} style={{ marginTop: "20px" }}>
                        {quickBreakdown && quickBreakdown.agreedKm == null && (
                          <button className={styles.secondaryAction} type="button" onClick={refreshMeasuredQuote} disabled={busy}>
                            {isHomeQuickQuote && locale === "de" ? "Aktualisierte Kostenschätzung prüfen" : "Check updated estimate"}
                          </button>
                        )}
                        <button className={styles.primaryAction} type="button" onClick={() => submitRequest("OFFER")} disabled={busy}>
                          {busy ? (isHomeQuickQuote && locale === "de" ? "WIRD GESENDET…" : "SUBMITTING…") : (isHomeQuickQuote && locale === "de" ? "OFFERTE ANFORDERN" : "REQUEST OFFER")}
                        </button>
                        {sessionId && (!quickBreakdown || quickBreakdown.status === "ESTIMATE") && (
                          <a
                            href={`/api/offer-calculator/pdf?sessionId=${sessionId}`}
                            download
                            className={styles.secondaryAction}
                            style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", textDecoration: "none", gap: "6px" }}
                          >
                            <span>📄</span>
                            <b>DOWNLOAD PDF QUOTE</b>
                          </a>
                        )}
                        <button
                          className={styles.secondaryAction}
                          type="button"
                          onClick={() => submitRequest("CONSULTATION")}
                          disabled={busy}
                        >
                          REQUEST SITE VISIT
                        </button>
                        {whatsappNumber && <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.secondaryAction}
                          style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", textDecoration: "none", gap: "6px" }}
                        >
                          <span>💬</span>
                          <span>CONTACT VIA WHATSAPP</span>
                        </a>}
                      </div>

                      {showSiteVisitForm && (
                        <div style={{ marginTop: "16px", padding: "16px", background: "rgba(255,255,255,0.05)", borderRadius: "8px", textAlign: "left" }}>
                          <h4 style={{ margin: "0 0 10px 0" }}>Property address for site visit</h4>
                          <label style={{ display: "block", marginBottom: "8px" }}><span style={{ fontSize: "0.85rem", display: "block", marginBottom: "4px" }}>Phone *</span><input type="tel" value={state.customerInfo.phone} onChange={(e) => updateCustomerInfo("phone", e.target.value)} aria-invalid={Boolean(errors.phone)} />{errors.phone && <small style={{ color: "#ff4d4f", display: "block" }}>{errors.phone}</small>}</label>
                          <label style={{ display: "block", marginBottom: "8px" }}>
                            <span style={{ fontSize: "0.85rem", display: "block", marginBottom: "4px" }}>Street / Property Address *</span>
                            <input
                              value={state.customerInfo.address}
                              placeholder="Bahnhofstrasse 12"
                              onChange={(e) => updateCustomerInfo("address", e.target.value)}
                              aria-invalid={Boolean(errors.address)}
                            />
                            {errors.address && <small style={{ color: "#ff4d4f", display: "block" }}>{errors.address}</small>}
                          </label>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "8px" }}>
                            <label>
                              <span style={{ fontSize: "0.85rem", display: "block", marginBottom: "4px" }}>Postal Code</span>
                              <input value={state.customerInfo.postalCode || state.postalCode} readOnly style={{ opacity: 0.8 }} />
                            </label>
                            <label>
                              <span style={{ fontSize: "0.85rem", display: "block", marginBottom: "4px" }}>City</span>
                              <input value={state.customerInfo.city || state.locationCity} readOnly style={{ opacity: 0.8 }} />
                            </label>
                          </div>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "12px", alignItems: "center", marginBottom: "12px" }}>
                            <label>
                              <span style={{ fontSize: "0.85rem", display: "block", marginBottom: "4px" }}>Company (optional)</span>
                              <input
                                value={state.customerInfo.company}
                                placeholder="Company AG"
                                onChange={(e) => updateCustomerInfo("company", e.target.value)}
                              />
                            </label>
                            <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer", marginTop: "18px" }}>
                              <input
                                type="checkbox"
                                checked={state.customerInfo.propertyManagement}
                                onChange={(e) => updateCustomerInfo("propertyManagement", e.target.checked)}
                              />
                              <span style={{ fontSize: "0.85rem" }}>Property Management</span>
                            </label>
                          </div>
                          <button
                            className={styles.primaryAction}
                            type="button"
                            onClick={() => submitRequest("CONSULTATION")}
                            disabled={busy}
                          >
                            {busy ? "SUBMITTING…" : "CONFIRM SITE VISIT REQUEST →"}
                          </button>
                        </div>
                      )}

                      <div className={styles.uploadPanel} style={{ marginTop: "24px" }}>
                        <h3>{t("Upload photos of your project (optional)")}</h3>
                        <div className={styles.photoGrid}>
                          {photoCategories.map((category) => (
                            <label key={category} className={styles.photoDrop}>
                              <span>{t(category)}</span>
                              <small>{t("Choose photos or a PDF document")}</small>
                              <input
                                type="file"
                                accept="image/*,.pdf,application/pdf"
                                multiple
                                onChange={(event) => {
                                  uploadPhotos(event.target.files, category, "", { imagesOnly: !isSimple, maxSizeBytes: 10 * 1024 * 1024 });
                                  event.target.value = "";
                                }}
                              />
                            </label>
                          ))}
                        </div>
                        {photos.length > 0 && (
                          <div className={styles.uploadedPhotosList}>
                            <p className={styles.notice}>{locale === "de" ? `${photos.length} ${photos.length === 1 ? "Foto" : "Fotos"} diesem Projekt hinzugefügt.` : `${photos.length} photo${photos.length === 1 ? "" : "s"} attached to this project.`}</p>
                            <div className={styles.uploadedPhotosTags}>
                              {photos.map((p, idx) => (
                                <span key={p.id || idx} className={styles.photoTag}>
                                  📷 {p.category}: {p.fileName}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}


                  {/* DETAILED MODE — STEP 1: Components */}
                  {!isSimple && step === 1 && (
                    <div className={styles.stepPanel}>
                      <span className={styles.stepKicker}>02 Components</span>
                      <h2>Which components should be worked on?</h2>
                      <p>Select all that apply.</p>
                      <div className={styles.cardGrid}>
                        {components.map((option) => renderSelectionCard(option, state.components.includes(option.id), () => {
                          toggleComponent(option.id);
                        }))}
                      </div>
                    </div>
                  )}

                  {/* DETAILED MODE — STEP 2: Work & Services */}
                  {!isSimple && step === 2 && (
                    <div className={styles.stepPanel}>
                      <span className={styles.stepKicker}>03 Work & Services</span>
                      <h2>What work should we do?</h2>
                      <p>Select multiple services. The catalogue is structured so it can grow with AMIGOS.</p>
                      <div className={styles.serviceGrid}>
                        {visibleServices.map((option) => renderSelectionCard(option, state.services.includes(option.id), () => {
                          setState((current) => ({ ...current, services: toggle(current.services, option.id) }));
                        }))}
                      </div>
                    </div>
                  )}

                  {/* DETAILED MODE — STEP 3: Quantities */}
                  {!isSimple && step === 3 && (
                    <div className={styles.stepPanel}>
                      <span className={styles.stepKicker}>04 Quantities</span>
                      <h2>Enter the quantities</h2>
                      <p>Please enter the areas, lengths and quantities.</p>
                      <DetailedMeasurementFields state={state} setState={setState} />
                      <div className={styles.quantityGrid}>
                        {visibleQuantities.map((item) => (
                          <label key={item.id} className={styles.quantityField}>
                            <span>{item.label}</span>
                            <div>
                              <input
                                type="number"
                                min="0"
                                inputMode="decimal"
                                value={state.quantities[item.quantityKey] || ""}
                                placeholder={item.unit === "m²" ? "120" : "5"}
                                onChange={(event) => setState((current) => ({
                                  ...current,
                                  quantities: { ...current.quantities, [item.quantityKey]: event.target.value }
                                }))}
                              />
                              <b>{item.unit}</b>
                            </div>
                          </label>
                        ))}
                      </div>
                      <ComponentDetailFields components={state.components} details={state.componentDetails} onChange={updateComponentDetail} />
                      <label className={styles.notesField}>
                        <span>Project information</span>
                        <textarea value={state.projectNotes} placeholder="Tell us anything important about access, condition, damage or timing." onChange={(event) => setState((current) => ({ ...current, projectNotes: event.target.value }))} />
                      </label>
                    </div>
                  )}

                  {/* SUMMARY PANEL (detailed mode, after the Location step triggers calculation) */}
                  {!isSimple && step >= 5 && (
                    <div className={cx(styles.stepPanel, styles.embeddedComplete)}>
                      <span className={styles.stepKicker}>Selections Complete</span>
                      <h2>Your project details are ready.</h2>
                      <p>Use the panel to verify your e-mail and receive your estimated project price.</p>
                      <div className={styles.summaryPanel}>
                        <h3>Your selected project</h3>
                        <dl className={styles.advancedSummaryGrid}>
                          {renderAdvancedSummaryRows(step === 5)}
                        </dl>
                      </div>
                    </div>
                  )}

                  {/* NAV ACTIONS (Back & Continue) */}
                  {step < inputStepCount && !(isHomeQuickQuote && step === 0) && (
                    <div className={styles.navActions}>
                      <div className={styles.navActionsLeft}>
                        {embedded && allowDetailed ? (
                          <button
                            id="calculator-back-selection-button"
                            type="button"
                            className={styles.secondaryAction}
                            onClick={() => setState((curr) => ({ ...curr, calculatorType: "SELECT" }))}
                          >
                          Back to Calculator Selection
                          </button>
                        ) : !embedded ? (
                          <a id="calculator-back-selection-link" className={styles.backToQuickNavBtn} href="/#quote">
                            Back to Calculator Selection
                          </a>
                        ) : null}
                        {step > 0 && (
                          <button id="calculator-back-step-button" type="button" className={styles.secondaryAction} onClick={() => setStep((current) => current - 1)}>
                            BACK
                          </button>
                        )}
                      </div>
                      <ProgressAction id="calculator-continue-button" reasons={continueIssues()} busy={busy} onClick={next}>
                        {isHomeQuickQuote
                          ? (step === 2 ? (busy ? "SENDING…" : "Next") : (step === 3 ? "GET YOUR PRICE" : "CONTINUE"))
                          : (isSimple ? "CONTINUE" : (step === 4 ? "CALCULATE" : "CONTINUE"))}
                      </ProgressAction>
                    </div>
                  )}

                  {!isSimple && step >= 5 && step < 7 && (
                    <div className={styles.navActions}>
                      <button type="button" className={styles.secondaryAction} onClick={() => setStep(4)}>
                        EDIT SELECTIONS
                      </button>
                    </div>
                  )}
                </div>

                {/* DETAILED MODE: CONTACT / VERIFY / PRICE PANEL (Step >= 5) */}
                {!isSimple && step >= 5 && (
                  <aside className={cx(styles.consultationShell, styles.embeddedRight, styles.detailSidePanel)}>
                    {step === 5 && (
                      <div className={styles.resultLocked}>
                        <span className={styles.stepKicker}>06 Summary</span>
                        <h2>Your estimated quote is ready.</h2>
                        <p>Enter your contact details to receive your personal AMIGOS estimated quotation.</p>
                        <LockedPricePlaceholder />

                        <div className={styles.customerGrid} style={{ marginTop: "14px" }}>
                          <label>
                            <span>First Name *</span>
                            <input
                              value={state.customerInfo.firstName}
                              onChange={(e) => updateCustomerInfo("firstName", e.target.value)}
                              aria-invalid={Boolean(errors.firstName)}
                            />
                            {errors.firstName && <small>{errors.firstName}</small>}
                          </label>
                          <label>
                            <span>Last Name *</span>
                            <input
                              value={state.customerInfo.lastName}
                              onChange={(e) => updateCustomerInfo("lastName", e.target.value)}
                              aria-invalid={Boolean(errors.lastName)}
                            />
                            {errors.lastName && <small>{errors.lastName}</small>}
                          </label>
                          <label>
                            <span>Phone (optional)</span>
                            <input
                              value={state.customerInfo.phone}
                              onChange={(e) => updateCustomerInfo("phone", e.target.value)}
                            />
                          </label>
                          <label style={{ gridColumn: "1 / -1" }}>
                            <span>E-Mail Address *</span>
                            <input
                              type="email"
                              value={state.email}
                              placeholder="you@example.com"
                              onChange={(e) => setState((curr) => ({ ...curr, email: e.target.value }))}
                              aria-invalid={Boolean(errors.email)}
                            />
                            {errors.email && <small>{errors.email}</small>}
                          </label>
                        </div>
                        {errors.general && <p className={styles.error} style={{ marginTop: "10px" }}>{errors.general}</p>}
                        {notice && <p className={styles.notice} style={{ marginTop: "10px" }}>{notice}</p>}
                        <button className={styles.primaryAction} style={{ marginTop: "14px" }} type="button" onClick={submitContactAndSendCode} disabled={busy}>
                          {busy ? "SENDING…" : "GET MY ESTIMATED QUOTE →"}
                        </button>
                      </div>
                    )}

                    {step === 6 && (
                      <div className={styles.verifyPanel}>
                        <span className={styles.stepKicker}>07 Verify E-Mail</span>
                        <h2>Check your e-mail</h2>
                        <p>Enter the four-digit code we sent to <strong>{state.email}</strong>.</p>

                        {notice && <p className={styles.notice}>{notice}</p>}
                        {errors.general && <p className={styles.error}>{errors.general}</p>}

                        <div className={styles.codeInputs}>
                          {state.code.map((digit, index) => (
                            <input
                              key={index}
                              ref={(node) => { codeRefs.current[index] = node; }}
                              type="text"
                              inputMode="numeric"
                              maxLength={1}
                              value={digit}
                              onChange={(event) => {
                                const value = event.target.value.replace(/\D/g, "").slice(0, 1);
                                setState((current) => {
                                  const code = [...current.code];
                                  code[index] = value;
                                  return { ...current, code };
                                });
                                if (value && codeRefs.current[index + 1]) codeRefs.current[index + 1].focus();
                              }}
                            />
                          ))}
                        </div>
                        <button className={styles.primaryAction} type="button" onClick={verifyCode} disabled={busy}>
                          {busy ? "VERIFYING…" : "VERIFY E-MAIL"}
                        </button>
                        <button className={styles.textButton} type="button" onClick={resendCode} disabled={busy}>
                          Didn&apos;t receive the code? Send again
                        </button>
                      </div>
                    )}

                    {step === 7 && (
                      <div className={styles.pricePanel}>
                        <div className={styles.successMark}>✓</div>
                        <span className={styles.stepKicker}>E-mail successfully verified</span>
                        <h2>Your personal estimated quotation</h2>

                        <div className={styles.summaryPanel} style={{ marginTop: "16px" }}>
                          <h3>Your selected project</h3>
                          <dl className={styles.advancedSummaryGrid}>
                          {renderAdvancedSummaryRows(false)}
                          </dl>
                        </div>

                        <div style={{ margin: "20px 0 8px", textAlign: "center" }}>
                          <strong className={styles.priceRange}>{priceRange}</strong>
                          <p style={{ margin: "6px 0 0", fontSize: "0.9rem", color: "var(--color-muted, #888)" }}>Estimated price incl. VAT</p>
                        </div>
                        <p>This estimate is non-binding and based on the information provided. The final price may vary after review and/or an on-site inspection.</p>

                        {notice && <p className={styles.notice} style={{ marginTop: "12px" }}>{notice}</p>}
                        {errors.general && <p className={styles.error} style={{ marginTop: "12px" }}>{errors.general}</p>}

                      <div className={styles.finalActions} style={{ marginTop: "20px" }}>
                        <button className={styles.primaryAction} type="button" onClick={() => submitRequest("OFFER")} disabled={busy}>
                          {busy ? "SUBMITTING…" : "REQUEST OFFER"}
                        </button>
                        {sessionId && (
                            <a
                              href={`/api/offer-calculator/pdf?sessionId=${sessionId}`}
                              download
                              className={styles.secondaryAction}
                              style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", textDecoration: "none", gap: "6px" }}
                            >
                              <span>📄</span>
                              <b>DOWNLOAD PDF QUOTE</b>
                            </a>
                          )}
                        <button
                          className={styles.secondaryAction}
                            type="button"
                            onClick={() => submitRequest("CONSULTATION")}
                            disabled={busy}
                          >
                            REQUEST SITE VISIT
                          </button>
                          {whatsappNumber && <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.secondaryAction}
                            style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", textDecoration: "none", gap: "6px" }}
                          >
                            <span>💬</span>
                            <span>CONTACT VIA WHATSAPP</span>
                          </a>}
                        </div>

                        {showSiteVisitForm && (
                          <div style={{ marginTop: "16px", padding: "16px", background: "rgba(255,255,255,0.05)", borderRadius: "8px", textAlign: "left" }}>
                          <h4 style={{ margin: "0 0 10px 0" }}>Property address for site visit</h4>
                          <label style={{ display: "block", marginBottom: "8px" }}><span style={{ fontSize: "0.85rem", display: "block", marginBottom: "4px" }}>Phone *</span><input type="tel" value={state.customerInfo.phone} onChange={(e) => updateCustomerInfo("phone", e.target.value)} aria-invalid={Boolean(errors.phone)} />{errors.phone && <small style={{ color: "#ff4d4f", display: "block" }}>{errors.phone}</small>}</label>
                            <label style={{ display: "block", marginBottom: "8px" }}>
                              <span style={{ fontSize: "0.85rem", display: "block", marginBottom: "4px" }}>Street / Property Address *</span>
                              <input
                                value={state.customerInfo.address}
                                placeholder="Bahnhofstrasse 12"
                                onChange={(e) => updateCustomerInfo("address", e.target.value)}
                                aria-invalid={Boolean(errors.address)}
                              />
                              {errors.address && <small style={{ color: "#ff4d4f", display: "block" }}>{errors.address}</small>}
                            </label>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "8px" }}>
                              <label>
                                <span style={{ fontSize: "0.85rem", display: "block", marginBottom: "4px" }}>Postal Code</span>
                                <input value={state.customerInfo.postalCode || state.postalCode} readOnly style={{ opacity: 0.8 }} />
                              </label>
                              <label>
                                <span style={{ fontSize: "0.85rem", display: "block", marginBottom: "4px" }}>City</span>
                                <input value={state.customerInfo.city || state.locationCity} readOnly style={{ opacity: 0.8 }} />
                              </label>
                            </div>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "12px", alignItems: "center", marginBottom: "12px" }}>
                              <label>
                                <span style={{ fontSize: "0.85rem", display: "block", marginBottom: "4px" }}>Company (optional)</span>
                                <input
                                  value={state.customerInfo.company}
                                  placeholder="Company AG"
                                  onChange={(e) => updateCustomerInfo("company", e.target.value)}
                                />
                              </label>
                              <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer", marginTop: "18px" }}>
                                <input
                                  type="checkbox"
                                  checked={state.customerInfo.propertyManagement}
                                  onChange={(e) => updateCustomerInfo("propertyManagement", e.target.checked)}
                                />
                                <span style={{ fontSize: "0.85rem" }}>Property Management</span>
                              </label>
                            </div>
                            <button
                              className={styles.primaryAction}
                              type="button"
                              onClick={() => submitRequest("CONSULTATION")}
                              disabled={busy}
                            >
                              {busy ? "SUBMITTING…" : "CONFIRM SITE VISIT REQUEST →"}
                            </button>
                          </div>
                        )}

                        <div className={styles.uploadPanel} style={{ marginTop: "24px" }}>
                          <h3>Upload photos of your project (optional)</h3>
                          <div className={styles.photoGrid}>
                            {photoCategories.map((category) => (
                              <label key={category} className={styles.photoDrop}>
                                <span>{category}</span>
                                <small>Choose photos or a PDF document</small>
                                <input
                                  type="file"
                                  accept="image/*,.pdf,application/pdf"
                                  multiple
                                  onChange={(event) => {
                                    uploadPhotos(event.target.files, category, "", { imagesOnly: !isSimple, maxSizeBytes: 10 * 1024 * 1024 });
                                    event.target.value = "";
                                  }}
                                />
                              </label>
                            ))}
                          </div>
                          {photos.length > 0 && (
                            <div className={styles.uploadedPhotosList}>
                              <p className={styles.notice}>{locale === "de" ? `${photos.length} ${photos.length === 1 ? "Foto" : "Fotos"} diesem Projekt hinzugefügt.` : `${photos.length} photo${photos.length === 1 ? "" : "s"} attached to this project.`}</p>
                              <div className={styles.uploadedPhotosTags}>
                                {photos.map((p, idx) => (
                                  <span key={p.id || idx} className={styles.photoTag}>
                                    📷 {p.category}: {p.fileName}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </aside>
                )}
              </div>
        </div>
      </main>
    );
  }

  // --- NON-EMBEDDED STANDALONE PAGE VERSION ---
  if (isSelect) {
    return (
      <main className={cx(styles.page, styles.selectionPage)}>
        <div className={styles.selectionHeroContainer}>
          {/* 1. Header */}
          <div className={styles.selectionHeader}>
            <span className={styles.selectionKicker}>AMIGOS MALER <span style={{ textTransform: "none" }}>GmbH</span> · KOMPETENZ VERBINDET</span>
            <h1 className={styles.selectionTitle}>Offer calculator &amp; request</h1>
            <h2 className={styles.selectionSubTitle}>Choose the right calculation for your project.</h2>
            <p className={styles.selectionLead}>
              Select the calculation model that best matches your project requirements.
            </p>
          </div>

          {/* 2. Two Calculator Cards */}
          <div className={styles.selectionTabsGrid}>
            {/* CARD 1: For Homeowners */}
            <div
              role="button"
              tabIndex={0}
              className={cx(styles.selectionTabCard, styles.tabFastEstimate)}
              onClick={() => {
                setState((curr) => ({ ...curr, calculatorType: "SIMPLE" }));
                setStep(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  setState((curr) => ({ ...curr, calculatorType: "SIMPLE" }));
                  setStep(0);
                }
              }}
            >
              <div className={styles.tabBadgeRow}>
                <span className={styles.tabTagFast}>FOR HOMEOWNERS</span>
              </div>

              <h3 className={styles.tabHeadline}>
                Get an estimate in a few simple steps
              </h3>

              <p className={styles.tabDescription}>
                Fast, non-binding quote tailored for private homes and flats with no wall measurements needed.
              </p>

              <ul className={styles.tabFeatureList}>
                <li className={styles.tabFeatureItem}>
                  <span className={styles.tabFeatureIcon}>✓</span>
                  <span>No wall or ceiling m² measuring needed</span>
                </li>
                <li className={styles.tabFeatureItem}>
                  <span className={styles.tabFeatureIcon}>✓</span>
                  <span>Room count &amp; condition based estimate</span>
                </li>
                <li className={styles.tabFeatureItem}>
                  <span className={styles.tabFeatureIcon}>✓</span>
                  <span>Instant price range delivered via e-mail</span>
                </li>
              </ul>

              <div className={styles.tabButtonWrapper}>
                <button id="home-quick-estimate-button" type="button" className={styles.tabActionBtn}>
                  <span>Start Quick Estimate</span>
                </button>
              </div>
            </div>

            {/* CARD 2: For Professionals */}
            <div
              role="button"
              tabIndex={0}
              className={cx(styles.selectionTabCard, styles.tabDetailedSpecs)}
              onClick={() => {
                setState((curr) => ({ ...curr, calculatorType: "DETAILED" }));
                setStep(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  setState((curr) => ({ ...curr, calculatorType: "DETAILED" }));
                  setStep(0);
                }
              }}
            >
              <div className={styles.tabBadgeRow}>
                <span className={styles.tabTagDetailed}>FOR PROFESSIONALS</span>
              </div>

              <h3 className={styles.tabHeadline}>
                Detailed quote for precise planning
              </h3>

              <p className={styles.tabDescription}>
                Itemized cost estimation designed for property managers, architects, and precision planners.
              </p>

              <ul className={styles.tabFeatureList}>
                <li className={styles.tabFeatureItem}>
                  <span className={styles.tabFeatureIcon}>✓</span>
                  <span>Exact m² calculations for all surfaces</span>
                </li>
                <li className={styles.tabFeatureItem}>
                  <span className={styles.tabFeatureIcon}>✓</span>
                  <span>Doors, windows, radiators &amp; woodwork</span>
                </li>
                <li className={styles.tabFeatureItem}>
                  <span className={styles.tabFeatureIcon}>✓</span>
                  <span>Downloadable official PDF quote</span>
                </li>
              </ul>

              <div className={styles.tabButtonWrapper}>
                <button id="home-detailed-quote-button" type="button" className={cx(styles.tabActionBtn, styles.tabActionBtnDetailed)}>
                  <span>Create Detailed Quote</span>
                </button>
              </div>
            </div>
          </div>

          {/* 3. Reassurance Strip Below Cards */}
          <div className={styles.selectionTrustRow}>
            <div className={styles.selectionTrustItem}>
              <span className={styles.selectionTrustIcon}>
                <ComponentIcon iconKey="shield" />
              </span>
              <div>
                <strong>100% Free &amp; Non-Binding</strong>
                <p>Transparent estimation with zero purchase obligation.</p>
              </div>
            </div>
            <div className={styles.selectionTrustItem}>
              <span className={styles.selectionTrustIcon}>
                <ComponentIcon iconKey="lock" />
              </span>
              <div>
                <strong>Prices Are Protected</strong>
                <p>Secure calculation provided after quick e-mail verification.</p>
              </div>
            </div>
            <div className={styles.selectionTrustItem}>
              <span className={styles.selectionTrustIcon}>
                <ComponentIcon iconKey="swiss_quality" />
              </span>
              <div>
                <strong>Swiss Quality Standards</strong>
                <p>Certified craftsmanship across Olten and surrounding cantons.</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <div className={styles.heroTopRow} aria-hidden="true" />
          <h1>Create a detailed quote.</h1>
          <p>Select your components and services, enter only the measurements they require, and see your result after e-mail verification.</p>
        </div>
        <div className={styles.heroAside}>
          <div className={styles.calculatorControls} aria-label="Calculator controls">
            <button
              className={cx(styles.soundToggle, isSoundOn && styles.soundToggleActive)}
              type="button"
              aria-label={isSoundOn ? "Turn sound off" : "Turn sound on"}
              aria-pressed={isSoundOn}
              onClick={() => setIsSoundOn((current) => !current)}
            >
              <span className={styles.soundToggleIcon} aria-hidden="true">
                {isSoundOn ? (
                  <svg className={styles.soundIcon} viewBox="0 0 24 24" fill="none">
                    <path d="M4 10v4h4l5 4V6L8 10H4Z" fill="currentColor" />
                    <path d="M16 9.5c.9 1.4.9 3.6 0 5M18.4 7.2c1.9 2.8 1.9 6.8 0 9.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                ) : (
                  <svg className={styles.soundIcon} viewBox="0 0 24 24" fill="none">
                    <path d="M4 10v4h4l5 4V6L8 10H4Z" fill="currentColor" />
                    <path d="m17 10 4 4m0-4-4 4" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
                  </svg>
                )}
              </span>
            </button>
            <button
              className={styles.themeToggle}
              type="button"
              aria-label={`Switch to ${isDark ? "day" : "night"} mode`}
              aria-pressed={isDark}
              onClick={toggleTheme}
            >
              <span className={styles.themeToggleIcon} aria-hidden="true">
                {isDark ? (
                  <svg className={styles.themeIcon} viewBox="0 0 24 24" fill="none">
                    <path
                      d="M20.2 14.2A7.6 7.6 0 0 1 9.8 3.8 8.5 8.5 0 1 0 20.2 14.2Z"
                      fill="currentColor"
                    />
                  </svg>
                ) : (
                  <svg className={styles.themeIcon} viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="4.2" fill="currentColor" />
                    <path
                      d="M12 2.8v2.4M12 18.8v2.4M21.2 12h-2.4M5.2 12H2.8M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7M18.5 18.5l-1.7-1.7M7.2 7.2 5.5 5.5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </span>
            </button>
          </div>
          <div className={styles.asideIntro}>
            <span className={styles.brand}>FOR PROFESSIONALS &amp; PRECISE PLANNING</span>
            <strong>Kompetenz verbindet</strong>
          </div>
          <aside className={styles.securityCard}>
            <h2>Prices are protected</h2>
            <p>The exact price is only visible after e-mail verification.</p>
          </aside>
        </div>
      </section>

      <nav className={cx(styles.progressNav, isSimple && styles.progressNavSimple)} aria-label="Calculator progress" data-calculator-progress>
        <span className={styles.progressFill} style={{ width: `${progress}%` }} />
        {currentStepMeta.map((item, index) => {
          let isCurrent, isDone;
          if (isSimple) {
            isCurrent = step === index || (index === 4 && (step === 10 || step === 11));
            isDone = step > index && !(index === 4 && step >= 10);
          } else {
            isCurrent = index === step;
            isDone = index < step;
          }

          return (
            <button
              key={item.key}
              className={cx(styles.progressStep, isCurrent && styles.currentStep, isDone && styles.doneStep)}
              type="button"
              onClick={() => {
                if (isSimple) {
                  if (step <= inputStepCount && index < step) setStep(index);
                } else {
                  if (index < step) setStep(index);
                }
              }}
            >
              <span className={styles.progressStepNumber}>{item.number}</span>
              <i>{item.icon?.startsWith?.("step_") ? <ComponentIcon iconKey={item.icon} /> : item.icon}</i>
              <b className={styles.progressStepTitle}>{item.title}</b>
            </button>
          );
        })}
      </nav>

      <section className={styles.consultationShell}>
        {errors.general && <p className={styles.error}>{errors.general}</p>}
        {notice && <p className={styles.notice}>{notice}</p>}

        {/* STEP 0: Project Type */}
        {step === 0 && (
          <div className={styles.stepPanel}>
            <span className={styles.stepKicker}>01 Project Type</span>
            <h2>What type of property is it?</h2>
            <p>Please select the type of property.</p>
            <div className={styles.propertyGrid}>
              {(isSimple ? quickPropertyTypes : propertyTypes).map((option) =>
                renderPropertyCard(option, state.propertyType === option.id, () => {
                  if (isSimple) {
                    setState((current) => ({
                      ...current,
                      propertyType: option.id,
                      roomCount: option.roomCount || current.roomCount,
                      components: option.id === "facade" ? ["facade"] : current.components.filter((item) => item !== "facade"),
                      services: option.id === "facade" ? current.services.filter((service) => serviceOptions.find((item) => item.id === service)?.components.includes("facade")) : current.services,
                      quantities: option.id === "facade" ? current.quantities : { ...current.quantities, facadeArea: "" }
                    }));
                  } else {
                    selectDetailedProperty(option);
                  }
                })
              )}
            </div>
            {!isSimple && state.propertyType === "room" && (
              <div className={styles.roomChips}>
                {roomTypes.map((room) => (
                  <button key={room} type="button" className={state.roomType === room ? styles.activeChip : ""} onClick={() => setState((current) => ({ ...current, roomType: room }))}>{room}</button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SIMPLE MODE STEP 1: Scope & Work */}
        {isSimple && step === 1 && (
          <div className={styles.stepPanel}>
            <span className={styles.stepKicker}>02 Scope & Work</span>
            <h2>What would you like painted?</h2>
            <p>Select the work scope that best fits your project. No m² calculations needed.</p>

            <div className={styles.scopeCardGrid}>
              {workScopeOptions.map((option) =>
                renderScopeCard(option, state.workScope === option.id, () =>
                  setState((curr) => ({ ...curr, workScope: option.id }))
                )
              )}
            </div>

            <div style={{ margin: "18px 0" }}>
              <div style={{ fontSize: "13px", fontWeight: "700", marginBottom: "8px", color: "var(--ink)" }}>
                Number of Rooms: <b style={{ color: "var(--yellow)" }}>{state.roomCount} {state.roomCount === 1 ? "Room" : "Rooms"}</b>
              </div>
              <div className={styles.roomChips}>
                {[1, 2, 3, 4, 5, 6, 8, 10].map((num) => (
                  <button
                    key={num}
                    type="button"
                    className={state.roomCount === num ? styles.activeChip : ""}
                    onClick={() => setState((curr) => ({ ...curr, roomCount: num }))}
                  >
                    {num === 10 ? "10+" : num}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ margin: "18px 0" }}>
              <div style={{ fontSize: "13px", fontWeight: "700", marginBottom: "8px", color: "var(--ink)" }}>
                Average Room Size
              </div>
              <div className={styles.roomChips}>
                {[
                  { id: "small", title: "Compact (~10–14 m²)" },
                  { id: "medium", title: "Standard (~15–22 m²)" },
                  { id: "large", title: "Spacious (~25–35+ m²)" }
                ].map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className={state.roomSize === preset.id ? styles.activeChip : ""}
                    onClick={() => setState((curr) => ({ ...curr, roomSize: preset.id }))}
                  >
                    {preset.title}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SIMPLE MODE STEP 2: Condition */}
        {isSimple && step === 2 && (
          <div className={styles.stepPanel}>
            <span className={styles.stepKicker}>03 Condition</span>
            <h2>What is the current condition?</h2>
            <p>This helps us give you the most accurate estimate possible.</p>

            <div className={styles.conditionCardGrid}>
              {conditionOptions.map((option) =>
                renderConditionCard(option, state.condition === option.id, () =>
                  setState((curr) => ({ ...curr, condition: option.id }))
                )
              )}
            </div>
          </div>
        )}

        {/* SIMPLE MODE STEP 3: Location */}
        {isSimple && step === 3 && (
          <div className={styles.stepPanel}>
            <span className={styles.stepKicker}>04 Location</span>
            <h2>Where is the property located?</h2>
            <p>Your location helps us calculate any travel costs accurately.</p>
            <LocationFields postalCode={state.postalCode} city={state.locationCity} onChange={updateField} />
          </div>
        )}

        {/* DETAILED MODE STEP 5: Location */}
        {!isSimple && step === 4 && (
          <div className={styles.stepPanel}>
            <span className={styles.stepKicker}>05 Location</span>
            <h2>Where is the property located?</h2>
            <p>Your location helps us calculate any travel costs accurately.</p>
            <LocationFields postalCode={state.postalCode} city={state.locationCity} onChange={updateField} />
          </div>
        )}

        {/* SIMPLE MODE STEP 4: Contact + Send Code */}
        {isSimple && step === 4 && (
          <div className={styles.stepPanel}>
            <span className={styles.stepKicker}>05 Your Quote</span>
            <h2>Your estimated quote is ready.</h2>
            <p>Enter your contact details to receive your personal AMIGOS estimated quotation.</p>
            <LockedPricePlaceholder />

            <div className={styles.customerGrid}>
              {[
                ["firstName", "First Name *"],
                ["lastName", "Last Name *"],
                ["phone", "Phone (optional)"]
              ].map(([key, label]) => (
                <label key={key}>
                  <span>{label}</span>
                  <input
                    value={state.customerInfo[key]}
                    onChange={(event) => updateCustomerInfo(key, event.target.value)}
                    aria-invalid={Boolean(errors[key])}
                  />
                  {errors[key] && <small>{errors[key]}</small>}
                </label>
              ))}
              <label style={{ gridColumn: "1 / -1" }}>
                <span>E-Mail Address *</span>
                <input
                  type="email"
                  value={state.email}
                  placeholder="you@example.com"
                  onChange={(event) => setState((current) => ({ ...current, email: event.target.value }))}
                />
              </label>
            </div>

            {errors.general && <p className={styles.error}>{errors.general}</p>}
            {notice && <p className={styles.notice}>{notice}</p>}

            <div className={styles.navActions}>
              <button type="button" className={styles.secondaryAction} onClick={() => setStep(3)}>
                BACK
              </button>
              <button
                type="button"
                className={styles.primaryAction}
                disabled={busy}
                onClick={submitContactAndSendCode}
              >
                {busy ? "SENDING…" : "GET MY ESTIMATED QUOTE →"}
              </button>
            </div>
          </div>
        )}

        {/* SIMPLE MODE STEP 10: Code Verification */}
        {isSimple && step === 10 && (
          <div className={styles.verifyPanel}>
            <span className={styles.stepKicker}>05 Verify E-Mail</span>
            <h2>Check your e-mail</h2>
            <p>Enter the four-digit code we sent to <strong>{state.email}</strong>.</p>

            {notice && <p className={styles.notice}>{notice}</p>}
            {errors.general && <p className={styles.error}>{errors.general}</p>}

            <div className={styles.codeInputs}>
              {state.code.map((digit, index) => (
                <input
                  key={index}
                  ref={(node) => { codeRefs.current[index] = node; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(event) => {
                    const value = event.target.value.replace(/\D/g, "").slice(0, 1);
                    setState((current) => {
                      const code = [...current.code];
                      code[index] = value;
                      return { ...current, code };
                    });
                    if (value && codeRefs.current[index + 1]) codeRefs.current[index + 1].focus();
                  }}
                />
              ))}
            </div>
            <button className={styles.primaryAction} type="button" onClick={verifyCode} disabled={busy}>
              {busy ? "VERIFYING…" : "VERIFY E-MAIL"}
            </button>
            <button className={styles.textButton} type="button" onClick={resendCode} disabled={busy}>
              Didn&apos;t receive the code? Send again
            </button>
          </div>
        )}

        {/* SIMPLE MODE STEP 11: Price Result */}
        {isSimple && step === 11 && (
          <div className={styles.pricePanel}>
            <div className={styles.successMark}>✓</div>
            <span className={styles.stepKicker}>E-mail successfully verified</span>
            <h2>Your personal estimated quotation</h2>

            <div className={styles.summaryPanel}>
              <h3>Your project summary</h3>
              <dl>
                <div><dt>Property</dt><dd>{(isSimple ? quickPropertyTypes : propertyTypes).find((o) => o.id === state.propertyType)?.title || "Not selected"}</dd></div>
                <div><dt>Scope</dt><dd>{workScopeOptions.find((o) => o.id === state.workScope)?.title || state.workScope}</dd></div>
                <div><dt>Rooms</dt><dd>{state.roomCount} room(s) · {state.roomSize} size</dd></div>
                <div><dt>Condition</dt><dd>{conditionOptions.find((o) => o.id === state.condition)?.title || state.condition}</dd></div>
                <div><dt>Location</dt><dd>{state.postalCode} {state.locationCity}</dd></div>
                <div><dt>Travel costs</dt><dd>Included</dd></div>
              </dl>
            </div>

            <div style={{ margin: "20px 0 8px", textAlign: "center" }}>
              <strong className={styles.priceRange}>{priceRange}</strong>
              <p style={{ margin: "6px 0 0", fontSize: "0.9rem", color: "var(--color-muted, #888)" }}>Estimated price incl. VAT</p>
            </div>
            <p>This estimate is non-binding and based on your project details. The final price may vary after review or an on-site inspection.</p>

            {notice && <p className={styles.notice} style={{ marginTop: "12px" }}>{notice}</p>}
            {errors.general && <p className={styles.error} style={{ marginTop: "12px" }}>{errors.general}</p>}

            <div className={styles.finalActions}>
              <button className={styles.primaryAction} type="button" onClick={() => submitRequest("OFFER")} disabled={busy}>
                {busy ? "SUBMITTING…" : "REQUEST OFFER"}
              </button>
              {sessionId && (
                <a
                  href={`/api/offer-calculator/pdf?sessionId=${sessionId}`}
                  download
                  className={styles.secondaryAction}
                  style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", textDecoration: "none", gap: "6px" }}
                >
                  <span>📄</span>
                  <b>DOWNLOAD PDF QUOTE</b>
                </a>
              )}
              <button
                className={styles.secondaryAction}
                type="button"
                onClick={() => submitRequest("CONSULTATION")}
                disabled={busy}
              >
                REQUEST SITE VISIT
              </button>
              {whatsappNumber && <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.secondaryAction}
                style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", textDecoration: "none", gap: "6px" }}
              >
                <span>💬</span>
                <span>CONTACT VIA WHATSAPP</span>
              </a>}
            </div>

            {showSiteVisitForm && (
              <div style={{ marginTop: "16px", padding: "16px", background: "rgba(255,255,255,0.05)", borderRadius: "8px", textAlign: "left" }}>
                <h4 style={{ margin: "0 0 10px 0" }}>Property address for site visit</h4>
                <label style={{ display: "block", marginBottom: "8px" }}><span style={{ fontSize: "0.85rem", display: "block", marginBottom: "4px" }}>Phone *</span><input type="tel" value={state.customerInfo.phone} onChange={(e) => updateCustomerInfo("phone", e.target.value)} aria-invalid={Boolean(errors.phone)} />{errors.phone && <small style={{ color: "#ff4d4f", display: "block" }}>{errors.phone}</small>}</label>
                <label style={{ display: "block", marginBottom: "8px" }}>
                  <span style={{ fontSize: "0.85rem", display: "block", marginBottom: "4px" }}>Street / Property Address *</span>
                  <input
                    value={state.customerInfo.address}
                    placeholder="Bahnhofstrasse 12"
                    onChange={(e) => updateCustomerInfo("address", e.target.value)}
                    aria-invalid={Boolean(errors.address)}
                  />
                  {errors.address && <small style={{ color: "#ff4d4f", display: "block" }}>{errors.address}</small>}
                </label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "8px" }}>
                  <label>
                    <span style={{ fontSize: "0.85rem", display: "block", marginBottom: "4px" }}>Postal Code</span>
                    <input value={state.customerInfo.postalCode || state.postalCode} readOnly style={{ opacity: 0.8 }} />
                  </label>
                  <label>
                    <span style={{ fontSize: "0.85rem", display: "block", marginBottom: "4px" }}>City</span>
                    <input value={state.customerInfo.city || state.locationCity} readOnly style={{ opacity: 0.8 }} />
                  </label>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "12px", alignItems: "center", marginBottom: "12px" }}>
                  <label>
                    <span style={{ fontSize: "0.85rem", display: "block", marginBottom: "4px" }}>Company (optional)</span>
                    <input
                      value={state.customerInfo.company}
                      placeholder="Company AG"
                      onChange={(e) => updateCustomerInfo("company", e.target.value)}
                    />
                  </label>
                  <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer", marginTop: "18px" }}>
                    <input
                      type="checkbox"
                      checked={state.customerInfo.propertyManagement}
                      onChange={(e) => updateCustomerInfo("propertyManagement", e.target.checked)}
                    />
                    <span style={{ fontSize: "0.85rem" }}>Property Management</span>
                  </label>
                </div>
                <button
                  className={styles.primaryAction}
                  type="button"
                  onClick={() => submitRequest("CONSULTATION")}
                  disabled={busy}
                >
                  {busy ? "SUBMITTING…" : "CONFIRM SITE VISIT REQUEST →"}
                </button>
              </div>
            )}

            <div className={styles.uploadPanel} style={{ marginTop: "24px" }}>
              <h3>Upload photos of your project (optional)</h3>
              <div className={styles.photoGrid}>
                {photoCategories.map((category) => (
                  <label key={category} className={styles.photoDrop}>
                    <span>{category}</span>
                    <small>Choose photos or a PDF document</small>
                    <input
                      type="file"
                      accept="image/*,.pdf,application/pdf"
                      multiple
                      onChange={(event) => {
                        uploadPhotos(event.target.files, category, "", { imagesOnly: !isSimple, maxSizeBytes: 10 * 1024 * 1024 });
                        event.target.value = "";
                      }}
                    />
                  </label>
                ))}
              </div>
              {photos.length > 0 && (
                <div className={styles.uploadedPhotosList}>
                  <p className={styles.notice}>{locale === "de" ? `${photos.length} ${photos.length === 1 ? "Foto" : "Fotos"} diesem Projekt hinzugefügt.` : `${photos.length} photo${photos.length === 1 ? "" : "s"} attached to this project.`}</p>
                  <div className={styles.uploadedPhotosTags}>
                    {photos.map((p, idx) => (
                      <span key={p.id || idx} className={styles.photoTag}>
                        📷 {p.category}: {p.fileName}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* DETAILED MODE STEP 1 */}
        {!isSimple && step === 1 && (
          <div className={styles.stepPanel}>
            <span className={styles.stepKicker}>02 Components</span>
            <h2>Which components should be worked on?</h2>
            <p>Select all that apply.</p>
            <div className={styles.cardGrid}>
              {components.map((option) => renderSelectionCard(option, state.components.includes(option.id), () => {
                toggleComponent(option.id);
              }))}
            </div>
          </div>
        )}

        {/* DETAILED MODE STEP 2: Components, services and measurements */}
        {!isSimple && step === 2 && (
          <div className={styles.stepPanel}>
            <span className={styles.stepKicker}>03 Measurements</span>
            <h2>What work should we do?</h2>
            <p>Select multiple services. The catalogue is structured so it can grow with AMIGOS.</p>
            <div className={styles.serviceGrid}>
              {visibleServices.map((option) => renderSelectionCard(option, state.services.includes(option.id), () => {
                setState((current) => ({ ...current, services: toggle(current.services, option.id) }));
              }))}
            </div>
            <h2 style={{ marginTop: "24px" }}>Enter the quantities</h2>
            <p>Please enter the areas, lengths and quantities for the selected components.</p>
            <DetailedMeasurementFields state={state} setState={setState} />
            <div className={styles.quantityGrid}>
              {visibleQuantities.map((item) => (
                <label key={item.id} className={styles.quantityField}>
                  <span>{item.label}</span>
                  <div>
                    <input
                      type="number"
                      min="0"
                      inputMode="decimal"
                      value={state.quantities[item.quantityKey] || ""}
                      placeholder={item.unit === "m²" ? "120" : "5"}
                      onChange={(event) => setState((current) => ({
                        ...current,
                        quantities: { ...current.quantities, [item.quantityKey]: event.target.value }
                      }))}
                    />
                    <b>{item.unit}</b>
                  </div>
                </label>
              ))}
            </div>
            <ComponentDetailFields components={state.components} details={state.componentDetails} onChange={updateComponentDetail} />
          </div>
        )}

        {/* DETAILED MODE STEP 3: Condition */}
        {!isSimple && step === 3 && (
          <div className={styles.stepPanel}>
            <span className={styles.stepKicker}>04 Condition</span>
            <h2>What condition is the property in?</h2>
            <p>Tell us what preparation or repair work should be considered.</p>
            <div className={styles.conditionCardGrid}>
              {conditionOptions.map((option) => renderConditionCard(option, state.condition === option.id, () => {
                setState((current) => ({ ...current, condition: option.id }));
              }))}
            </div>
            <div style={{ marginTop: "18px" }}>
              <div style={{ fontSize: "13px", fontWeight: "700", marginBottom: "8px", color: "var(--ink)" }}>Repairs or special damage</div>
              <div className={styles.roomChips}>
                {specialWorkOptions.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    role="checkbox"
                    aria-checked={state.specialWork.includes(option.id)}
                    className={state.specialWork.includes(option.id) ? styles.activeChip : ""}
                    onClick={() => toggleSpecialWork(option.id)}
                  >
                    {option.title}
                  </button>
                ))}
              </div>
            </div>
            <label className={styles.notesField}>
              <span>Project information</span>
              <textarea value={state.projectNotes} placeholder="Tell us anything important about access, condition, damage or timing." onChange={(event) => setState((current) => ({ ...current, projectNotes: event.target.value }))} />
            </label>
          </div>
        )}

        {/* DETAILED MODE STEP 4: Photos, remarks and location */}
        {!isSimple && step === 4 && (
          <div className={styles.stepPanel}>
            <span className={styles.stepKicker}>05 Photos &amp; Other</span>
            <h2>Where is the property and what should we know?</h2>
            <p>Add the location, photos and any final remarks before reviewing the summary.</p>
            <LocationFields postalCode={state.postalCode} city={state.locationCity} onChange={updateField} />
            <div className={styles.uploadPanel} style={{ marginTop: "24px" }}>
              <h3>Upload photos of your project (optional)</h3>
              <div className={styles.photoGrid}>
                <label className={styles.photoDrop}>
                  <span>Project photos</span>
                  <small>JPG or PNG, max. 10 MB each</small>
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    multiple
                    onChange={(event) => {
                      attachPendingPhotos(event.target.files, "project_photos");
                      event.target.value = "";
                    }}
                  />
                </label>
              </div>
              {(photos.length + pendingPhotos.length) > 0 && (
                <p className={styles.notice}>{locale === "de" ? `${photos.length + pendingPhotos.length} ${photos.length + pendingPhotos.length === 1 ? "Foto" : "Fotos"} diesem Projekt hinzugefügt.` : `${photos.length + pendingPhotos.length} photo${photos.length + pendingPhotos.length === 1 ? "" : "s"} attached to this project.`}</p>
              )}
            </div>
            <label className={styles.notesField}>
              <span>Other remarks</span>
              <textarea value={state.projectNotes} placeholder="Anything else we should know?" onChange={(event) => setState((current) => ({ ...current, projectNotes: event.target.value }))} />
            </label>
          </div>
        )}

        {/* DETAILED MODE index 5 — "06 Summary": selections recap only */}
        {!isSimple && step === 5 && (
          <div className={styles.resultLocked}>
            <div className={styles.summaryPanel} style={{ marginBottom: "20px" }}>
              <h3>Project summary</h3>
              <dl className={styles.advancedSummaryGrid}>
                          {renderAdvancedSummaryRows(true)}
              </dl>
            </div>
            <LockedPricePlaceholder />
            <div className={styles.navActions} style={{ marginTop: "18px" }}>
              <div className={styles.navActionsLeft}>
                <a id="calculator-summary-back-selection-link" className={styles.backToQuickNavBtn} href="/#quote">
                  Back to Calculator Selection
                </a>
                <button type="button" className={styles.secondaryAction} onClick={() => setStep(4)}>
                  EDIT SELECTIONS
                </button>
              </div>
              <button id="calculator-summary-continue-button" className={styles.primaryAction} type="button" onClick={() => setStep(6)}>
                CONTINUE
              </button>
            </div>
          </div>
        )}

        {/* DETAILED MODE index 6 — "07 Verify E-Mail" */}
        {!isSimple && step === 6 && !emailVerified && (
          <div className={styles.verifyPanel}>
            <span className={styles.stepKicker}>07 Verify E-Mail</span>
            {!codeSent ? (
              <>
                <h2>Where should we send your quote?</h2>
                <p>Enter your contact details to receive your personal AMIGOS estimated quotation.</p>
                <div className={styles.customerGrid}>
                  <label><span>First Name *</span><input value={state.customerInfo.firstName} onChange={(e) => updateCustomerInfo("firstName", e.target.value)} aria-invalid={Boolean(errors.firstName)} /></label>
                  <label><span>Last Name *</span><input value={state.customerInfo.lastName} onChange={(e) => updateCustomerInfo("lastName", e.target.value)} aria-invalid={Boolean(errors.lastName)} /></label>
                  <label><span>Phone (optional)</span><input value={state.customerInfo.phone} onChange={(e) => updateCustomerInfo("phone", e.target.value)} /></label>
                  <label style={{ gridColumn: "1 / -1" }}><span>E-Mail Address *</span><input type="email" value={state.email} placeholder="you@example.com" onChange={(e) => setState((curr) => ({ ...curr, email: e.target.value }))} aria-invalid={Boolean(errors.email)} /></label>
                </div>
                {errors.general && <p className={styles.error}>{errors.general}</p>}
                <div className={styles.navActions} style={{ marginTop: "18px" }}>
                  <div className={styles.navActionsLeft}>
                    <button type="button" className={styles.secondaryAction} onClick={() => setStep(5)}>BACK</button>
                    <a className={styles.backToQuickNavBtn} href="/#quote">
                      Back to Calculator Selection
                    </a>
                  </div>
                  <button className={styles.primaryAction} type="button" onClick={submitContactAndSendCode} disabled={busy}>{busy ? "SENDING…" : "SEND VERIFICATION CODE"}</button>
                </div>
              </>
            ) : (
              <>
                <h2>Check your e-mail</h2>
                <p>Enter the four-digit code we sent to <strong>{state.email}</strong>.</p>

            {notice && <p className={styles.notice}>{notice}</p>}
            {errors.general && <p className={styles.error}>{errors.general}</p>}

            <div className={styles.codeInputs}>
              {state.code.map((digit, index) => (
                <input
                  key={index}
                  ref={(node) => { codeRefs.current[index] = node; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(event) => {
                    const value = event.target.value.replace(/\D/g, "").slice(0, 1);
                    setState((current) => {
                      const code = [...current.code];
                      code[index] = value;
                      return { ...current, code };
                    });
                    if (value && codeRefs.current[index + 1]) codeRefs.current[index + 1].focus();
                  }}
                />
              ))}
            </div>
                <div className={styles.navActions} style={{ marginTop: "18px" }}>
                  <div className={styles.navActionsLeft}>
                    <button type="button" className={styles.secondaryAction} onClick={() => setCodeSent(false)}>BACK</button>
                    <a className={styles.backToQuickNavBtn} href="/#quote">
                      Back to Calculator Selection
                    </a>
                  </div>
                  <button className={styles.primaryAction} type="button" onClick={verifyCode} disabled={busy}>{busy ? "VERIFYING…" : "VERIFY E-MAIL"}</button>
                </div>
                <button className={styles.textButton} type="button" onClick={resendCode} disabled={busy}>Didn&apos;t receive the code? Send again</button>
              </>
            )}
          </div>
        )}

        {/* DETAILED MODE index 7 — "08 Your Estimated Quotation" */}
        {!isSimple && step === 6 && emailVerified && (
          <div className={styles.pricePanel}>
            <div className={styles.successMark}>✓</div>
            <span className={styles.stepKicker}>E-mail successfully verified</span>
            <h2>Your personal estimated quotation</h2>

            <div className={styles.summaryPanel}>
              <h3>Your selected project</h3>
              <dl className={styles.advancedSummaryGrid}>
                          {renderAdvancedSummaryRows(false)}
              </dl>
            </div>

            <div style={{ margin: "20px 0 8px", textAlign: "center" }}>
              <strong className={styles.priceRange}>{priceRange}</strong>
              <p style={{ margin: "6px 0 0", fontSize: "0.9rem", color: "var(--color-muted, #888)" }}>Estimated price incl. VAT</p>
            </div>
            <p>This estimate is non-binding and based on the information provided. The final price may vary after review and/or an on-site inspection.</p>

            {notice && <p className={styles.notice} style={{ marginTop: "12px" }}>{notice}</p>}
            {errors.general && <p className={styles.error} style={{ marginTop: "12px" }}>{errors.general}</p>}

            <div className={styles.finalActions}>
              <button className={styles.primaryAction} type="button" onClick={() => submitRequest("OFFER")} disabled={busy}>
                {busy ? "SUBMITTING…" : "REQUEST OFFER"}
              </button>
              {sessionId && (
                <a
                  href={`/api/offer-calculator/pdf?sessionId=${sessionId}`}
                  download
                  className={styles.secondaryAction}
                  style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", textDecoration: "none", gap: "6px" }}
                >
                  <span>📄</span>
                  <b>DOWNLOAD PDF QUOTE</b>
                </a>
              )}
              <button
                className={styles.secondaryAction}
                type="button"
                onClick={() => submitRequest("CONSULTATION")}
                disabled={busy}
              >
                REQUEST SITE VISIT
              </button>
              {whatsappNumber && <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.secondaryAction}
                style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", textDecoration: "none", gap: "6px" }}
              >
                <span>💬</span>
                <span>CONTACT VIA WHATSAPP</span>
              </a>}
            </div>

            {showSiteVisitForm && (
              <div style={{ marginTop: "16px", padding: "16px", background: "rgba(255,255,255,0.05)", borderRadius: "8px", textAlign: "left" }}>
                <h4 style={{ margin: "0 0 10px 0" }}>Property address for site visit</h4>
                <label style={{ display: "block", marginBottom: "8px" }}><span style={{ fontSize: "0.85rem", display: "block", marginBottom: "4px" }}>Phone *</span><input type="tel" value={state.customerInfo.phone} onChange={(e) => updateCustomerInfo("phone", e.target.value)} aria-invalid={Boolean(errors.phone)} />{errors.phone && <small style={{ color: "#ff4d4f", display: "block" }}>{errors.phone}</small>}</label>
                <label style={{ display: "block", marginBottom: "8px" }}>
                  <span style={{ fontSize: "0.85rem", display: "block", marginBottom: "4px" }}>Street / Property Address *</span>
                  <input
                    value={state.customerInfo.address}
                    placeholder="Bahnhofstrasse 12"
                    onChange={(e) => updateCustomerInfo("address", e.target.value)}
                    aria-invalid={Boolean(errors.address)}
                  />
                  {errors.address && <small style={{ color: "#ff4d4f", display: "block" }}>{errors.address}</small>}
                </label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "8px" }}>
                  <label>
                    <span style={{ fontSize: "0.85rem", display: "block", marginBottom: "4px" }}>Postal Code</span>
                    <input value={state.customerInfo.postalCode || state.postalCode} readOnly style={{ opacity: 0.8 }} />
                  </label>
                  <label>
                    <span style={{ fontSize: "0.85rem", display: "block", marginBottom: "4px" }}>City</span>
                    <input value={state.customerInfo.city || state.locationCity} readOnly style={{ opacity: 0.8 }} />
                  </label>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "12px", alignItems: "center", marginBottom: "12px" }}>
                  <label>
                    <span style={{ fontSize: "0.85rem", display: "block", marginBottom: "4px" }}>Company (optional)</span>
                    <input
                      value={state.customerInfo.company}
                      placeholder="Company AG"
                      onChange={(e) => updateCustomerInfo("company", e.target.value)}
                    />
                  </label>
                  <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer", marginTop: "18px" }}>
                    <input
                      type="checkbox"
                      checked={state.customerInfo.propertyManagement}
                      onChange={(e) => updateCustomerInfo("propertyManagement", e.target.checked)}
                    />
                    <span style={{ fontSize: "0.85rem" }}>Property Management</span>
                  </label>
                </div>
                <button
                  className={styles.primaryAction}
                  type="button"
                  onClick={() => submitRequest("CONSULTATION")}
                  disabled={busy}
                >
                  {busy ? "SUBMITTING…" : "CONFIRM SITE VISIT REQUEST →"}
                </button>
              </div>
            )}

            <div className={styles.uploadPanel} style={{ marginTop: "24px" }}>
              <h3>Upload photos of your project (optional)</h3>
              <div className={styles.photoGrid}>
                {photoCategories.map((category) => (
                  <label key={category} className={styles.photoDrop}>
                    <span>{category}</span>
                    <small>Choose photos or a PDF document</small>
                    <input
                      type="file"
                      accept="image/*,.pdf,application/pdf"
                      multiple
                      onChange={(event) => {
                        uploadPhotos(event.target.files, category, "", { imagesOnly: !isSimple, maxSizeBytes: 10 * 1024 * 1024 });
                        event.target.value = "";
                      }}
                    />
                  </label>
                ))}
              </div>
              {photos.length > 0 && (
                <div className={styles.uploadedPhotosList}>
                  <p className={styles.notice}>{locale === "de" ? `${photos.length} ${photos.length === 1 ? "Foto" : "Fotos"} diesem Projekt hinzugefügt.` : `${photos.length} photo${photos.length === 1 ? "" : "s"} attached to this project.`}</p>
                  <div className={styles.uploadedPhotosTags}>
                    {photos.map((p, idx) => (
                      <span key={p.id || idx} className={styles.photoTag}>
                        📷 {p.category}: {p.fileName}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* NON-EMBEDDED NAV ACTIONS */}
        {step < inputStepCount && (
          <div className={styles.navActions}>
            <div className={styles.navActionsLeft}>
              <a id="calculator-final-back-selection-link" className={styles.backToQuickNavBtn} href="/#quote">
                Back to Calculator Selection
              </a>
              {step > 0 && (
                <button id="calculator-final-back-step-button" type="button" className={styles.secondaryAction} onClick={() => setStep((current) => current - 1)}>
                  BACK
                </button>
              )}
            </div>
            <ProgressAction id="calculator-final-continue-button" reasons={continueIssues()} busy={busy} onClick={next}>
              {isSimple ? "CONTINUE" : (step === 4 ? "CALCULATE" : "CONTINUE")}
            </ProgressAction>
          </div>
        )}
      </section>
    </main>
  );
}
