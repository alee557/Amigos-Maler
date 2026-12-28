"use client";

import { useState, useMemo } from "react";
import { calculateMeasuredQuote, MEASURED_EXTRAS, MEASURED_RATE_FIELDS, validAgreedKilometres, validateMeasuredQuote } from "@/lib/offerCalculator/measuredQuote";
import { useAdminLanguage } from "@/components/admin/AdminLanguageProvider";
import { QuickQuoteBreakdown } from "@/components/offer-calculator/QuickCalculatorSteps";
import styles from "./PricingEditor.module.css";

// Human-friendly schema definitions for Quick and Advanced pricing variables.
// Handles automatic conversion between internal representation (e.g. cents) and visual display (CHF).

const QUICK_FACTORS = [
  { key: "walls_modifier", label: "Nur Wände", unit: "Faktor" },
  { key: "ceilings_modifier", label: "Nur Decken", unit: "Faktor" },
  { key: "walls_and_ceilings_modifier", label: "Wände und Decken", unit: "Faktor" },
  { key: "good_condition_modifier", label: "Normaler Untergrund", unit: "Faktor" },
  { key: "minor_repairs_modifier", label: "Kleine Ausbesserungen", unit: "Faktor" },
  { key: "renovation_modifier", label: "Erhöhter Vorbereitungsaufwand", unit: "Faktor" }
];

// Advanced Calculator Component Rates
const ADVANCED_COMPONENTS = [
  {
    id: "walls",
    title: "Wände",
    rateKey: "quantity_weight_walls",
    rateUnit: "CHF/m²",
    rateDivisor: 100, // stored as cents (1850 = CHF 18.50)
    minQtyKey: "quantity_min_walls",
    minQtyUnit: "m²",
    minChargeKey: "component_min_walls",
    minChargeUnit: "CHF",
    minChargeDivisor: 100 // stored as cents (42000 = CHF 420.00)
  },
  {
    id: "ceilings",
    title: "Decken",
    rateKey: "quantity_weight_ceilings",
    rateUnit: "CHF/m²",
    rateDivisor: 100,
    minQtyKey: "quantity_min_ceilings",
    minQtyUnit: "m²",
    minChargeKey: "component_min_ceilings",
    minChargeUnit: "CHF",
    minChargeDivisor: 100
  },
  {
    id: "doors",
    title: "Türen",
    rateKey: "quantity_weight_doors",
    rateUnit: "CHF/pc",
    rateDivisor: 100,
    minQtyKey: "quantity_min_doors",
    minQtyUnit: "pcs",
    minChargeKey: "component_min_doors",
    minChargeUnit: "CHF",
    minChargeDivisor: 100
  },
  {
    id: "windows",
    title: "Fenster",
    rateKey: "quantity_weight_windows",
    rateUnit: "CHF/pc",
    rateDivisor: 100,
    minQtyKey: "quantity_min_windows",
    minQtyUnit: "pcs",
    minChargeKey: "component_min_windows",
    minChargeUnit: "CHF",
    minChargeDivisor: 100
  },
  {
    id: "radiators",
    title: "Heizkörper",
    rateKey: "quantity_weight_radiators",
    rateUnit: "CHF/pc",
    rateDivisor: 100,
    minQtyKey: "quantity_min_radiators",
    minQtyUnit: "pcs",
    minChargeKey: "component_min_radiators",
    minChargeUnit: "CHF",
    minChargeDivisor: 100
  },
  {
    id: "baseboards",
    title: "Sockelleisten",
    rateKey: "quantity_weight_baseboards",
    rateUnit: "CHF/lm",
    rateDivisor: 100,
    minQtyKey: "quantity_min_baseboards",
    minQtyUnit: "lm",
    minChargeKey: "component_min_baseboards",
    minChargeUnit: "CHF",
    minChargeDivisor: 100
  },
  {
    id: "facade",
    title: "Fassade / Aussenbereich",
    rateKey: "quantity_weight_facade",
    rateUnit: "CHF/m²",
    rateDivisor: 100,
    minQtyKey: "quantity_min_facade",
    minQtyUnit: "m²",
    minChargeKey: "component_min_facade",
    minChargeUnit: "CHF",
    minChargeDivisor: 100
  },
  {
    id: "railings",
    title: "Balkon- und Treppengeländer",
    rateKey: "quantity_weight_railings",
    rateUnit: "CHF/m",
    rateDivisor: 100,
    minQtyKey: "quantity_min_railings",
    minQtyUnit: "m",
    minChargeKey: "component_min_railings",
    minChargeUnit: "CHF",
    minChargeDivisor: 100
  },
  {
    id: "stairs",
    title: "Treppen",
    rateKey: "quantity_weight_stairs",
    rateUnit: "CHF/step",
    rateDivisor: 100,
    minQtyKey: "quantity_min_stairs",
    minQtyUnit: "steps",
    minChargeKey: "component_min_stairs",
    minChargeUnit: "CHF",
    minChargeDivisor: 100
  },
  {
    id: "garage_doors",
    title: "Garagentore",
    rateKey: "quantity_weight_garage_doors",
    rateUnit: "CHF/pc",
    rateDivisor: 100,
    minQtyKey: "quantity_min_garage_doors",
    minQtyUnit: "doors",
    minChargeKey: "component_min_garage_doors",
    minChargeUnit: "CHF",
    minChargeDivisor: 100
  },
  {
    id: "shutters",
    title: "Fensterläden",
    rateKey: "quantity_weight_shutters",
    rateUnit: "CHF/pair",
    rateDivisor: 100,
    minQtyKey: "quantity_min_shutters",
    minQtyUnit: "pairs",
    minChargeKey: "component_min_shutters",
    minChargeUnit: "CHF",
    minChargeDivisor: 100
  },
  {
    id: "plaster_render",
    title: "Gipser- und Verputzarbeiten",
    rateKey: "quantity_weight_plaster_render",
    rateUnit: "CHF/m²",
    rateDivisor: 100,
    minQtyKey: "quantity_min_plaster_render",
    minQtyUnit: "m²",
    minChargeKey: "component_min_plaster_render",
    minChargeUnit: "CHF",
    minChargeDivisor: 100
  },
  {
    id: "pressure_cleaning",
    title: "Hochdruckreinigung",
    rateKey: "quantity_weight_pressure_cleaning",
    rateUnit: "CHF/m²",
    rateDivisor: 100,
    minQtyKey: "quantity_min_pressure_cleaning",
    minQtyUnit: "m²",
    minChargeKey: "component_min_pressure_cleaning",
    minChargeUnit: "CHF",
    minChargeDivisor: 100
  },
  {
    id: "spray_painting",
    title: "Spritzlackierung",
    rateKey: "quantity_weight_spray_painting",
    rateUnit: "CHF/unit",
    rateDivisor: 100,
    minQtyKey: "quantity_min_spray_painting",
    minQtyUnit: "units",
    minChargeKey: "component_min_spray_painting",
    minChargeUnit: "CHF",
    minChargeDivisor: 100
  },
  {
    id: "other",
    title: "Weitere Arbeiten",
    rateKey: "quantity_weight_other",
    rateUnit: "CHF/unit",
    rateDivisor: 100,
    minQtyKey: "quantity_min_other",
    minQtyUnit: "units",
    minChargeKey: "component_min_other",
    minChargeUnit: "CHF",
    minChargeDivisor: 100
  }
];

const ADVANCED_PROPERTY_MULTIPLIERS = [
  { key: "property_multiplier_apartment", label: "Wohnung", unit: "x", defaultVal: 1.0 },
  { key: "property_multiplier_house", label: "Einfamilienhaus", unit: "x", defaultVal: 1.08 },
  { key: "property_multiplier_commercial", label: "Gewerbeobjekt", unit: "x", defaultVal: 1.16 },
  { key: "property_multiplier_facade", label: "Fassade / Aussenbereich", unit: "x", defaultVal: 1.20 },
  { key: "property_multiplier_room", label: "Einzelzimmer", unit: "x", defaultVal: 0.92 },
  { key: "property_multiplier_other", label: "Sonderobjekt", unit: "x", defaultVal: 1.05 }
];

const ADVANCED_THRESHOLDS = [
  { key: "detailed_minimum_cents", label: "Mindestauftragswert", description: "Tiefster Auftragswert", unit: "CHF", divisor: 100, defaultVal: 650 },
  { key: "small_project_surcharge", label: "Kleinauftragszuschlag", description: "Faktor unterhalb der Schwelle", unit: "x", defaultVal: 1.12 },
  { key: "small_project_threshold_cents", label: "Kleinauftragsschwelle", description: "Schwelle für den Kleinauftragszuschlag", unit: "CHF", divisor: 100, defaultVal: 1800 },
  { key: "large_project_discount", label: "Grossauftragsrabatt", description: "Rabattfaktor oberhalb der Schwelle", unit: "x", defaultVal: 0.94 },
  { key: "large_project_threshold_cents", label: "Grossauftragsschwelle", description: "Schwelle für den Mengenrabatt", unit: "CHF", divisor: 100, defaultVal: 6500 },
  { key: "price_rounding_chf", label: "Rundungsschritt", description: "Rundung der Detailkalkulation in CHF", unit: "CHF", defaultVal: 10 }
];

const TRAVEL_ZONES = [
  { plz: "4600 – 4614", region: "Olten und Umgebung", km: 3 },
  { plz: "4615 – 4658", region: "Bezirk Olten", km: 12 },
  { plz: "4800 – 4856", region: "Region Zofingen / Oftringen", km: 12 },
  { plz: "5000 – 5099", region: "Region Aarau", km: 15 },
  { plz: "4500 – 4599", region: "Region Solothurn", km: 25 },
  { plz: "4000 – 4499", region: "Region Basel", km: 40 },
  { plz: "6000 – 6099", region: "Region Luzern", km: 55 },
  { plz: "8000 – 8999", region: "Region Zürich", km: 60 },
  { plz: "3000 – 3999", region: "Region Bern", km: 65 },
  { plz: "Übrige Schweiz", region: "Schweizweite Vergleichszone", km: 80 }
];

export default function PricingEditor({ initialSettings = {}, initialHistory = [], canEdit = false }) {
  const { t } = useAdminLanguage();
  const [activeTab, setActiveTab] = useState("quick"); // "quick" | "advanced" | "travel" | "simulator"
  const [settings, setSettings] = useState(initialSettings);
  const [modified, setModified] = useState({});
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const [history, setHistory] = useState(initialHistory);
  const [sim, setSim] = useState({ area: "60", scope: "walls_ceilings", condition: "good", furniture: "empty", kilometres: "25", extras: { door_two_frame: "2" } });

  // Read value helper: returns the modified value or current stored value
  const getValue = (key, divisor = 1) => {
    let raw;
    if (modified[key] !== undefined) {
      raw = modified[key];
    } else if (settings[key] !== undefined) {
      raw = settings[key];
    } else {
      raw = 0;
    }
    if (divisor !== 1) {
      return (Number(raw) / divisor).toFixed(2).replace(/\.00$/, "");
    }
    return String(raw);
  };

  const isChanged = (key) => modified[key] !== undefined;

  const handleValueChange = (key, visualValue, multiplier = 1) => {
    const num = Number(visualValue);
    if (!canEdit || !Number.isFinite(num)) return;
    const internalValue = visualValue === "" ? "" : multiplier === 1 ? num : Math.round(num * multiplier);
    setModified((prev) => ({ ...prev, [key]: internalValue }));
  };

  const hasChanges = Object.keys(modified).length > 0;

  // Save changes
  const handleSave = async () => {
    if (!canEdit || !hasChanges) return;
    if (Object.values(modified).some(value => value === "")) {
      setMessage({ type: "error", text: "Bitte alle bearbeiteten Preise und Faktoren ausfüllen." });
      return;
    }
    setSaving(true);
    setMessage(null);

    const updates = Object.entries(modified).map(([key, value]) => ({ key, value }));

    try {
      const res = await fetch("/api/admin/pricing-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates })
      });

      const data = await res.json();
      if (res.ok && data.ok) {
        setSettings(data.settings);
        setHistory(data.history || []);
        setModified({});
        setMessage({ type: "success", text: `${updates.length} Preiseinstellungen gespeichert.` });
      } else {
        setMessage({ type: "error", text: data.error || "Preise konnten nicht gespeichert werden." });
      }
    } catch {
      setMessage({ type: "error", text: "Netzwerkfehler beim Speichern." });
    } finally {
      setSaving(false);
    }
  };

  // Reset to averages
  const handleResetDefaults = async () => {
    if (!canEdit || !confirm(t("Alle Kalkulatorpreise auf die Vorgabewerte zurücksetzen? Auch freigegebene Preisänderungen werden überschrieben."))) {
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/pricing-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset_defaults", confirmed: true })
      });

      const data = await res.json();
      if (res.ok && data.ok) {
        setSettings(data.settings);
        setHistory(data.history || []);
        setModified({});
        setMessage({ type: "success", text: "Vorgabewerte wiederhergestellt." });
      } else {
        setMessage({ type: "error", text: data.error || "Preise konnten nicht zurückgesetzt werden." });
      }
    } catch {
      setMessage({ type: "error", text: "Netzwerkfehler beim Zurücksetzen." });
    } finally {
      setSaving(false);
    }
  };

  const simResult = useMemo(() => {
    const { input } = validateMeasuredQuote({
      propertyType: "3_5_apartment", workScope: sim.scope, condition: sim.condition, furniture: sim.furniture,
      customerType: "private", ceilingHeight: 2.8, postalCode: "4500", floorAreaM2: Number(sim.area),
      extras: Object.fromEntries(Object.entries(sim.extras).map(([id, value]) => [id, Number(value)]))
    });
    const km = sim.kilometres === "" ? null : Number(sim.kilometres);
    const draft = Object.fromEntries(Object.entries(modified).filter(([, value]) => value !== ""));
    return input && (km === null || validAgreedKilometres(km)) ? calculateMeasuredQuote(input, { ...settings, ...draft }, km) : null;
  }, [sim, modified, settings]);

  return (
    <div className={styles.wrapper}>
      {/* Top Banner & Control Actions */}
      <div className={styles.headerBar}>
        <div>
          <div className={styles.badgeRow}>
            <span className={styles.liveBadge}>Preiseinstellungen</span>
            <span className={styles.regionBadge}>Währung: CHF</span>
          </div>
          <h2 className={styles.title}>Kalkulator-Preisverwaltung</h2>
          <p className={styles.subtitle}>
            Ansätze, Zuschläge und Einheitspreise verwalten. Quick-Richtpreise vor Veröffentlichung durch Amigos freigeben lassen.
          </p>
        </div>

        <div className={styles.actionGroup}>
          <button
            type="button"
            className={styles.resetBtn}
            onClick={handleResetDefaults}
            disabled={!canEdit || saving}
            title="Vorgabewerte wiederherstellen"
          >
            Vorgabewerte wiederherstellen
          </button>

          <button
            type="button"
            className={`${styles.saveBtn} ${hasChanges ? styles.saveBtnActive : ""}`}
            onClick={handleSave}
            disabled={!canEdit || !hasChanges || saving}
          >
            {saving ? "Speichern…" : `${t("Save changes")}${hasChanges ? ` (${Object.keys(modified).length})` : ""}`}
          </button>
        </div>
      </div>

      {message && (
        <div className={message.type === "success" ? styles.alertSuccess : styles.alertError}>
          {message.type === "success" ? "✓ " : "⚠ "}
          {message.text}
        </div>
      )}

      {/* Main Tabs Navigation */}
      <div className={styles.tabsNav} role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "quick"}
          className={`${styles.tabBtn} ${activeTab === "quick" ? styles.tabBtnActive : ""}`}
          onClick={() => setActiveTab("quick")}
        >
          <span className={styles.tabIcon}>⚡</span>
          <span>Quick-Angebotsrechner</span>
          <span className={styles.tabPill}>CHF/m²</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "advanced"}
          className={`${styles.tabBtn} ${activeTab === "advanced" ? styles.tabBtnActive : ""}`}
          onClick={() => setActiveTab("advanced")}
        >
          <span className={styles.tabIcon}>🔬</span>
          <span>Detailrechner</span>
          <span className={styles.tabPill}>15 Bauteile</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "travel"}
          className={`${styles.tabBtn} ${activeTab === "travel" ? styles.tabBtnActive : ""}`}
          onClick={() => setActiveTab("travel")}
        >
          <span className={styles.tabIcon}>🚗</span>
          <span>Fahrt & Zonen</span>
          <span className={styles.tabPill}>PLZ</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "simulator"}
          className={`${styles.tabBtn} ${activeTab === "simulator" ? styles.tabBtnActive : ""}`}
          onClick={() => setActiveTab("simulator")}
        >
          <span className={styles.tabIcon}>🧪</span>
          <span>Live-Preissimulator</span>
          <span className={styles.tabPill}>Entwurf</span>
        </button>
      </div>

      {activeTab === "quick" && (
        <div className={styles.tabContent}>
          <div className={styles.sectionCard}>
            <h3 className={styles.sectionTitle}>Entwurf · Nettowohnfläche und Zusatzpositionen</h3>
            <p className={styles.sectionDesc}>Zimmerkategorien dienen der Orientierung. Die Renovationsfahrt wird separat nach Kilometern berechnet.</p>
            {!canEdit && <p>Sie können die Tarife ansehen. Preisänderungen erfordern eine gesonderte Berechtigung.</p>}
            <div className={styles.cardGrid}>
              {[...MEASURED_RATE_FIELDS, ...QUICK_FACTORS].map(item => (
                <label key={item.key} className={styles.priceCard}>
                  <strong className={styles.priceCardLabel}>{item.label}</strong>
                  <span className={styles.inputWrap}>
                    <span className={styles.inputPrefix}>{item.unit}</span>
                    <input type="number" min="0" step="0.01" value={getValue(item.key)}
                      disabled={!canEdit} onChange={(event) => handleValueChange(item.key, event.target.value)}
                      className={styles.numberInput} />
                  </span>
                </label>
              ))}
            </div>
            <p className={styles.sectionDesc}>Offene Positionen wie Einbauschränke oder dekorative Strukturen werden individuell geprüft.</p>
          </div>
          <div className={styles.sectionCard}>
            <h3 className={styles.sectionTitle}>Preisänderungsverlauf</h3>
            {history.length ? history.map(entry => (
              <details key={entry.id}>
                <summary>{new Date(entry.changedAt).toLocaleString("de-CH", { timeZone: "Europe/Zurich" })} · {entry.administrator} · {entry.action === "reset_defaults" ? "Vorgabewerte" : "Preisänderung"}</summary>
                <ul>{entry.changes.map(change => <li key={change.key}>{[...MEASURED_RATE_FIELDS, ...QUICK_FACTORS].find(item => item.key === change.key)?.label || change.key}: {change.before} → {change.after}</li>)}</ul>
              </details>
            )) : <p>Keine protokollierten Änderungen.</p>}
          </div>
        </div>
      )}

      {/* TAB 2: ADVANCED CALCULATOR */}
      {activeTab === "advanced" && (
        <div className={styles.tabContent}>
          {/* Section 1: Component Rates Table */}
          <div className={styles.sectionCard}>
            <div className={styles.sectionHeader}>
              <div>
                <h3 className={styles.sectionTitle}>1. Component Unit Rates & Minimum Charges</h3>
                <p className={styles.sectionDesc}>
                  Configures the unit pricing (m², pcs, lm) and minimum charge per component. Displayed in CHF.
                </p>
              </div>
            </div>

            <div className={styles.tableWrapper}>
              <table className={styles.dataTable}>
                <thead>
                  <tr>
                    <th style={{ width: "22%" }}>Component</th>
                    <th style={{ width: "26%" }}>Unit Rate (CHF)</th>
                    <th style={{ width: "26%" }}>Min. Quantity Required</th>
                    <th style={{ width: "26%" }}>Minimum Charge (CHF)</th>
                  </tr>
                </thead>
                <tbody>
                  {ADVANCED_COMPONENTS.map((comp) => {
                    const rateVal = getValue(comp.rateKey, comp.rateDivisor);
                    const rateDirty = isChanged(comp.rateKey);
                    const minQtyVal = getValue(comp.minQtyKey);
                    const minQtyDirty = isChanged(comp.minQtyKey);
                    const minChargeVal = getValue(comp.minChargeKey, comp.minChargeDivisor);
                    const minChargeDirty = isChanged(comp.minChargeKey);

                    return (
                      <tr key={comp.id} className={rateDirty || minQtyDirty || minChargeDirty ? styles.tableRowDirty : ""}>
                        <td>
                          <strong>{comp.title}</strong>
                        </td>
                        <td>
                          <div className={styles.tableInputWrap}>
                            <input
                              type="number"
                              step="0.50"
                              min="0"
                              value={rateVal}
                              onChange={(e) => handleValueChange(comp.rateKey, e.target.value, comp.rateDivisor)}
                              className={`${styles.tableInput} ${rateDirty ? styles.inputDirty : ""}`}
                            />
                            <span className={styles.tableUnit}>{comp.rateUnit}</span>
                          </div>
                        </td>
                        <td>
                          <div className={styles.tableInputWrap}>
                            <input
                              type="number"
                              step="1"
                              min="1"
                              value={minQtyVal}
                              onChange={(e) => handleValueChange(comp.minQtyKey, e.target.value)}
                              className={`${styles.tableInput} ${minQtyDirty ? styles.inputDirty : ""}`}
                            />
                            <span className={styles.tableUnit}>{comp.minQtyUnit}</span>
                          </div>
                        </td>
                        <td>
                          <div className={styles.tableInputWrap}>
                            <input
                              type="number"
                              step="10"
                              min="0"
                              value={minChargeVal}
                              onChange={(e) => handleValueChange(comp.minChargeKey, e.target.value, comp.minChargeDivisor)}
                              className={`${styles.tableInput} ${minChargeDirty ? styles.inputDirty : ""}`}
                            />
                            <span className={styles.tableUnit}>CHF</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 2: Property Multipliers */}
          <div className={styles.twoColumnGrid}>
            <div className={styles.sectionCard}>
              <div className={styles.sectionHeader}>
                <div>
                  <h3 className={styles.sectionTitle}>2. Objektfaktoren</h3>
                  <p className={styles.sectionDesc}>Faktoren für Aufwand und Vorbereitung nach Objektart.</p>
                </div>
              </div>

              <div className={styles.compactList}>
                {ADVANCED_PROPERTY_MULTIPLIERS.map((item) => {
                  const val = getValue(item.key);
                  const dirty = isChanged(item.key);
                  return (
                    <div key={item.key} className={`${styles.rowItem} ${dirty ? styles.rowItemDirty : ""}`}>
                      <div className={styles.rowInfo}>
                        <strong>{item.label}</strong>
                      </div>
                      <div className={styles.rowInputWrap}>
                        <input
                          type="number"
                          step="0.02"
                          min="0.5"
                          max="2.5"
                          value={val}
                          onChange={(e) => handleValueChange(item.key, e.target.value)}
                          className={`${styles.compactInput} ${dirty ? styles.inputDirty : ""}`}
                        />
                        <span className={styles.pctBadge}>{val}x</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Section 3: Project Thresholds */}
            <div className={styles.sectionCard}>
              <div className={styles.sectionHeader}>
                <div>
                  <h3 className={styles.sectionTitle}>3. Schwellenwerte und Zuschläge</h3>
                  <p className={styles.sectionDesc}>Mindestauftragswert, Mengenrabatt und Rundung.</p>
                </div>
              </div>

              <div className={styles.compactList}>
                {ADVANCED_THRESHOLDS.map((item) => {
                  const val = getValue(item.key, item.divisor || 1);
                  const dirty = isChanged(item.key);
                  return (
                    <div key={item.key} className={`${styles.rowItem} ${dirty ? styles.rowItemDirty : ""}`}>
                      <div className={styles.rowInfo}>
                        <strong>{item.label}</strong>
                        <span>{item.description}</span>
                      </div>
                      <div className={styles.rowInputWrap}>
                        <input
                          type="number"
                          step={item.unit === "CHF" ? "10" : "0.02"}
                          min="0"
                          value={val}
                          onChange={(e) => handleValueChange(item.key, e.target.value, item.divisor || 1)}
                          className={`${styles.compactInput} ${dirty ? styles.inputDirty : ""}`}
                        />
                        <span className={styles.pctBadge}>{item.unit}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: TRAVEL & REGIONS */}
      {activeTab === "travel" && (
        <div className={styles.tabContent}>
          <div className={styles.sectionCard}>
            <div className={styles.sectionHeader}>
              <div>
                <h3 className={styles.sectionTitle}>Fahrtzonen · Detailrechner</h3>
                <p className={styles.sectionDesc}>
                  Calculations determine travel costs by matching customer postal codes with estimated distance from Olten dispatch center.
                </p>
              </div>
            </div>

            <div className={styles.tableWrapper}>
              <table className={styles.dataTable}>
                <thead>
                  <tr>
                    <th style={{ width: "20%" }}>Postleitzahlen</th>
                    <th style={{ width: "40%" }}>Zielregion</th>
                    <th style={{ width: "20%" }}>Geschätzte Distanz (km)</th>
                    <th style={{ width: "20%" }}>Fahrtkosten</th>
                  </tr>
                </thead>
                <tbody>
                  {TRAVEL_ZONES.map((zone, idx) => {
                    const baseFee = Number(getValue("base_travel_flat_fee"));
                    const rateKm = Number(getValue("travel_cost_per_km"));
                    const estFee = Math.round(baseFee + (zone.km * rateKm));

                    return (
                      <tr key={idx}>
                        <td>
                          <code className={styles.plzCode}>{zone.plz}</code>
                        </td>
                        <td>
                          <strong>{zone.region}</strong>
                        </td>
                        <td>{zone.km} km</td>
                        <td>
                          <span className={styles.estCostBadge}>CHF {estFee}.-</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === "simulator" && (
        <div className={styles.tabContent}>
          <div className={styles.simulatorCard}>
            <h3 className={styles.sectionTitle}>Live-Preissimulator</h3>
            <p className={styles.sectionDesc}>Test mit der gleichen Berechnungslogik wie der Quick-Angebotsrechner, einschliesslich ungespeicherter Tarifänderungen.</p>
            <div className={styles.simGrid}>
              <div className={styles.simForm}>
                <label className={styles.simField}>Nettowohnfläche (m²)
                  <input type="number" min="0.01" step="0.01" value={sim.area} onChange={event => setSim({ ...sim, area: event.target.value })} />
                </label>
                <label className={styles.simField}>Vereinbarte Kilometer
                  <input type="number" min="0" max="10000" step="0.01" value={sim.kilometres} onChange={event => setSim({ ...sim, kilometres: event.target.value })} />
                </label>
                <label className={styles.simField}>Leistungsumfang
                  <select value={sim.scope} onChange={event => setSim({ ...sim, scope: event.target.value })}>
                    <option value="walls_ceilings">Wände und Decken</option><option value="walls">Nur Wände</option><option value="ceilings">Nur Decken</option>
                  </select>
                </label>
                <label className={styles.simField}>Zustand
                  <select value={sim.condition} onChange={event => setSim({ ...sim, condition: event.target.value })}>
                    <option value="good">Normal</option><option value="minor_repairs">Kleine Ausbesserungen</option><option value="renovation">Erhöhter Vorbereitungsaufwand</option>
                  </select>
                </label>
                <label className={styles.simField}>Möblierung
                  <select value={sim.furniture} onChange={event => setSim({ ...sim, furniture: event.target.value })}>
                    <option value="empty">Freigeräumt</option><option value="prepared">Vorbereitet möbliert</option><option value="heavy">Stark möbliert</option>
                  </select>
                </label>
                <details>
                  <summary>Zusatzpositionen</summary>
                  {MEASURED_EXTRAS.map(item => <label key={item.id} className={styles.simField}>{item.label} ({item.unit})
                    <input type="number" min="0" step={item.unit === "pcs" ? "1" : "0.01"} value={sim.extras[item.id] ?? ""}
                      onChange={event => setSim({ ...sim, extras: { ...sim.extras, [item.id]: event.target.value } })} />
                  </label>)}
                </details>
              </div>
              {simResult ? <QuickQuoteBreakdown quote={simResult} german /> : <p>Bitte Fläche, Kilometer und Mengen prüfen.</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
