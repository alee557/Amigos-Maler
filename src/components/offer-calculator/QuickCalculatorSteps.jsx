import { MEASURED_EXTRAS, MEASURED_EXTRA_ENGLISH_LABELS } from "@/lib/offerCalculator/measuredQuote";
import styles from "./OfferCalculator.module.css";

function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}

export function QuickCalculatorStep1({ packages, selectedId, onSelect, locale }) {
  const isGerman = locale === "de";
  return (
    <div className={styles.stepPanel}>
      <span className={styles.stepKicker}>01 {isGerman ? "Malerpaket wählen" : "Choose Painting Package"}</span>
      <h2>{isGerman ? "Wählen Sie Ihr Malerpaket" : "Choose your property category."}</h2>
      <p>{isGerman ? "Wählen Sie die passende Zimmerkategorie. Ihre Kostenschätzung basiert auf der tatsächlichen Wohnfläche." : "Use the room category as a guide. Your estimate uses the actual floor area."}</p>
      <div className={styles.propertyGrid}>
        {packages.map((option) => {
          const selected = selectedId === option.id;
          return (
            <button
              key={option.id}
              type="button"
              className={cx(styles.propertyCard, styles.quickPackageCard, selected && styles.propertyCardSelected)}
              onClick={() => onSelect(option)}
            >
              {selected && <span className={styles.propertyCardBadge}>✓</span>}
              <div className={styles.quickPackageFlipInner}>
                <div className={cx(styles.quickPackageFace, styles.quickPackageFront)}>
                  <div className={styles.propertyCardMedia}>
                    <img src={option.image} alt={option.title} className={styles.propertyCardImage} />
                  </div>
                  <div className={styles.propertyCardInfo}>
                    <strong className={styles.propertyCardTitle}>{option.title}</strong>
                    <span className={styles.propertyCardSubtitle}>{option.subtitle}</span>
                  </div>
                </div>
                <div className={cx(styles.quickPackageFace, styles.quickPackageBack)} aria-hidden="true">
                  <strong>{option.packageBackTitle}</strong>
                  <div className={styles.quickPackagePricing}>
                    <p>{isGerman ? "Die Kostenschätzung basiert auf der tatsächlichen Wohnfläche und Ihren Projektangaben." : "Estimate based on the actual floor area and project details."}</p>
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function QuickCalculatorStep2({ LocationFields, state, onFieldChange, onStreetChange, locale }) {
  const isGerman = locale === "de";
  return (
    <div className={styles.stepPanel}>
      <span className={styles.stepKicker}>02 {isGerman ? "Standort" : "Location"}</span>
      <h2>{isGerman ? "Wo befindet sich die Immobilie?" : "Where is the property located?"}</h2>
      <p>{isGerman ? "Geben Sie die Adresse der Wohnung ein, die Sie streichen lassen möchten." : "Enter the address for the apartment you would like us to paint."}</p>
      <LocationFields
        locale={locale}
        street={state.customerInfo.address}
        postalCode={state.postalCode}
        city={state.locationCity}
        onChange={onFieldChange}
        onStreetChange={onStreetChange}
      />
    </div>
  );
}

export function QuickCalculatorStep3({ state, onChange, locale }) {
  const roomAreas = state.measuredRoomAreas || [];
  const isGerman = locale === "de";
  return (
    <div className={styles.stepPanel}>
      <span className={styles.stepKicker}>03 {isGerman ? "Nettowohnfläche" : "Net living area"}</span>
      <h2>{isGerman ? "Wie gross ist die Wohnfläche?" : "How large is the living space?"}</h2>
      <p>{isGerman ? "Geben Sie die gesamte Nettowohnfläche ein oder erfassen Sie die Fläche jedes Raums einzeln." : "Enter the total net living area, or add each room area separately."}</p>
      <div className={styles.customerGrid}>
        <label>
          <span>{isGerman ? "Kundentyp" : "Customer type"}</span>
          <select className={styles.detailSelect} value={state.measuredCustomerType || "private"} onChange={(event) => onChange("measuredCustomerType", event.target.value)}>
            <option value="private">{isGerman ? "Privat" : "Private"}</option><option value="business">{isGerman ? "Geschäftlich" : "Business"}</option>
          </select>
        </label>
        <label>
          <span>{isGerman ? "Leistungsumfang" : "Work scope"}</span>
          <select className={styles.detailSelect} value={state.workScope} onChange={(event) => onChange("workScope", event.target.value)}>
            <option value="walls_ceilings">{isGerman ? "Wände und Decken" : "Walls and ceilings"}</option><option value="walls">{isGerman ? "Nur Wände" : "Walls only"}</option><option value="ceilings">{isGerman ? "Nur Decken" : "Ceilings only"}</option>
          </select>
        </label>
        <label>
          <span>{isGerman ? "Raumhöhe (m)" : "Ceiling height (m)"}</span>
          <input type="number" min="0.01" max="30" step="0.01" inputMode="decimal" value={state.measuredCeilingHeight ?? "2.80"} onChange={(event) => onChange("measuredCeilingHeight", event.target.value)} />
        </label>
        {!roomAreas.length && <label>
          <span>{isGerman ? "Gesamte Nettowohnfläche (m²)" : "Total net living area (m²)"}</span>
          <input type="number" min="0.01" max="10000" step="0.01" inputMode="decimal" value={state.livingArea} onChange={(event) => onChange("livingArea", event.target.value)} />
        </label>}
        {roomAreas.map((area, index) => (
          <label key={index}>
            <span>{isGerman ? "Raum" : "Room"} {index + 1} (m²)</span>
            <input type="number" min="0.01" max="10000" step="0.01" value={area} onChange={(event) => onChange("measuredRoomAreas", roomAreas.map((value, i) => i === index ? event.target.value : value))} />
          </label>
        ))}
      </div>
      {roomAreas.length > 0 && <p>{isGerman ? "Gesamtfläche" : "Total"}: {roomAreas.reduce((sum, area) => sum + (Number(area) || 0), 0).toFixed(2)} m²</p>}
      <div className={styles.navActions}>
        <button type="button" className={styles.secondaryAction} disabled={roomAreas.length >= 50} onClick={() => onChange("measuredRoomAreas", [...roomAreas, ""])}>+ {isGerman ? "Raumfläche hinzufügen" : "Add room area"}</button>
        {roomAreas.length > 0 && <button type="button" className={styles.textButton} onClick={() => onChange("measuredRoomAreas", roomAreas.slice(0, -1))}>{isGerman ? "Letzten Raum entfernen" : "Remove last room"}</button>}
        {roomAreas.length > 0 && <button type="button" className={styles.textButton} onClick={() => onChange("measuredRoomAreas", [])}>{isGerman ? "Stattdessen Gesamtfläche eingeben" : "Use total area instead"}</button>}
      </div>
    </div>
  );
}

export function QuickCalculatorStep4({
  conditionOptions,
  selectedCondition,
  onConditionChange,
  renderConditionCard,
  specialWorkOptions,
  selectedSpecialWork,
  onSpecialWorkToggle,
  notes,
  onNotesChange,
  onPhotosChange,
  pendingPhotoCount,
  measuredState,
  onMeasuredChange,
  locale
}) {
  const isGerman = locale === "de";
  const selectedExtras = MEASURED_EXTRAS.filter((item) => Number(measuredState.measuredExtras?.[item.id]) > 0).length;
  return (
    <div className={styles.stepPanel}>
      <span className={styles.stepKicker}>04 {isGerman ? "Zustand und Fotos" : "Condition & Photos"}</span>
      <h2>{isGerman ? "In welchem Zustand ist die Wohnung?" : "What condition is the apartment in?"}</h2>
      <p>{isGerman ? "Beschreiben Sie, welche Vorarbeiten vor dem Streichen nötig sind." : "Tell us what needs to be prepared before painting."}</p>

      <div className={styles.conditionCardGrid} style={{ marginTop: "18px" }}>
        {conditionOptions.map((option) => (
          renderConditionCard(option, selectedCondition === option.id, () => onConditionChange(option.id))
        ))}
      </div>

      <div className={cx(styles.roomChips, styles.quickSpecialWorkList)}>
        {specialWorkOptions.filter(option => option.id !== "wallpaper_removal").map((option) => (
          <label key={option.id}>
            <input
              type="checkbox"
              checked={selectedSpecialWork.includes(option.id)}
              onChange={() => onSpecialWorkToggle(option.id)}
            />
            <span className={styles.quickSpecialWorkCheck} aria-hidden="true" />
            <span>{option.title}</span>
          </label>
        ))}
      </div>

      <div className={styles.customerGrid}>
        <label>
          <span>{isGerman ? "Möblierung" : "Furniture"}</span>
          <select className={styles.detailSelect} value={measuredState.measuredFurniture || "empty"} onChange={(event) => onMeasuredChange("measuredFurniture", event.target.value)}>
            <option value="empty">{isGerman ? "Leer oder vollständig geräumt" : "Empty or fully cleared"}</option><option value="prepared">{isGerman ? "Vorbereitet und möbliert" : "Prepared and furnished"}</option><option value="heavy">{isGerman ? "Stark möbliert" : "Heavily furnished"}</option>
          </select>
        </label>
        <label>
          <span>{isGerman ? "Oberfläche" : "Surface"}</span>
          <select className={styles.detailSelect} value={measuredState.measuredSurface || "standard"} onChange={(event) => onMeasuredChange("measuredSurface", event.target.value)}>
            <option value="standard">Standard</option><option value="complex">{isGerman ? "Schwierige Oberfläche oder grössere Schäden" : "Complex surface or extensive damage"}</option>
          </select>
        </label>
        <label>
          <span>{isGerman ? "Anstrich" : "Finish"}</span>
          <select className={styles.detailSelect} value={measuredState.measuredFinish || "white"} onChange={(event) => onMeasuredChange("measuredFinish", event.target.value)}>
            <option value="white">{isGerman ? "Standardweiss" : "Standard white"}</option><option value="custom">{isGerman ? "Sonderfarbe oder Spezialbeschichtung" : "Special colour or coating"}</option>
          </select>
        </label>
      </div>
      <details className={styles.quickExtras}>
        <summary className={styles.quickExtrasToggle}>
          <span className={styles.quickExtrasIcon} aria-hidden="true">+</span>
          <span className={styles.quickExtrasHeading}>
            <strong>{isGerman ? "Zusätzliche Arbeiten" : "Additional work"}</strong>
            <small>{isGerman ? "Türen, Fenster, Heizkörper und weitere Leistungen" : "Doors, windows, radiators and more"}</small>
          </span>
          {selectedExtras > 0 && <span className={styles.quickExtrasCount}>{selectedExtras} {isGerman ? "ausgewählt" : "selected"}</span>}
          <span className={styles.quickExtrasChevron} aria-hidden="true">⌄</span>
        </summary>
        <div className={styles.quickExtrasBody}>
        <p>{isGerman ? "Jede Tür oder jedes Fenster nur in einer Variante zählen. Wählen Sie Türrahmen separat oder die Option inklusive Rahmen." : "Count each door or window in one variant. For doors, choose separate frames or the option including the frame."}</p>
        <div className={cx(styles.customerGrid, styles.quickExtrasGrid)}>
          {MEASURED_EXTRAS.map(item => (
            <label key={item.id}>
              <span>{isGerman ? item.label : MEASURED_EXTRA_ENGLISH_LABELS[item.id]} ({isGerman ? (item.unit === "pcs" ? "Stk." : item.unit === "lm" ? "lfm" : item.unit) : item.unit}){item.rate === null ? (isGerman ? " · Individuelle Offerte" : " · Individual quote") : ""}</span>
              <input type="number" min="0" max="10000" step={item.unit === "pcs" ? "1" : "0.01"}
                value={measuredState.measuredExtras?.[item.id] ?? ""}
                placeholder="0"
                onChange={(event) => onMeasuredChange("measuredExtras", { ...measuredState.measuredExtras, [item.id]: event.target.value })}
              />
            </label>
          ))}
        </div>
        </div>
      </details>

      <div className={styles.quickFinalGrid}>
        <label className={styles.notesField} style={{ marginTop: "16px" }}>
          <span>{isGerman ? "Anmerkungen oder weitere Informationen" : "Notes or other information"}</span>
          <textarea
            value={notes}
            placeholder={isGerman ? "Teilen Sie uns weitere Einzelheiten zur Wohnung oder zum Projekt mit." : "Tell us anything else about the apartment or project."}
            onChange={(event) => onNotesChange(event.target.value)}
          />
        </label>

        <div className={styles.uploadPanel}>
          <h3>{isGerman ? "Fotos" : "Photos"}</h3>
          <label className={cx(styles.photoDrop, styles.quickPhotoDrop)}>
            <span>{isGerman ? "Laden Sie mindestens ein Foto hoch (JPG, PNG, max. 10 MB)" : "Upload at least one photo (JPG, PNG, max. 10 MB)"}</span>
            <span className={styles.quickPhotoButton}>
              {isGerman ? "Fotos auswählen" : "Choose photos"}
              <input type="file" accept="image/jpeg,image/png" multiple onChange={onPhotosChange} />
            </span>
          </label>
          {pendingPhotoCount > 0 && (
            <p className={styles.notice} role="status" style={{ marginTop: "10px" }}>
              {pendingPhotoCount} {isGerman ? (pendingPhotoCount === 1 ? "Foto bereit zum Anhängen." : "Fotos bereit zum Anhängen.") : `photo${pendingPhotoCount === 1 ? "" : "s"} ready to attach.`}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function QuickQuoteBreakdown({ quote, german = false }) {
  const money = (cents) => new Intl.NumberFormat("de-CH", { style: "currency", currency: "CHF" }).format(cents / 100);
  const awaitingTravel = quote.status === "AWAITING_TRAVEL";
  const totals = awaitingTravel ? quote.beforeTravel : quote;
  if (quote.status === "MANUAL_REVIEW") {
    return <div className={styles.summaryPanel}><h3>{german ? "Individuelle Prüfung erforderlich" : "Individual assessment required"}</h3>
      <ul>{quote.reasons.map((reason, index) => <li key={index}>{reason}</li>)}</ul>
    </div>;
  }
  return (
    <div className={styles.summaryPanel}>
      <h3>{german ? "Unverbindliche Kalkulation" : "Non-binding estimate"}</h3>
      {awaitingTravel && <p>{german
        ? "Die Anfahrt ist im Richtpreis nicht enthalten. Sie wird separat nach den vereinbarten Kilometern berechnet."
        : "This estimate excludes travel. Travel is calculated separately using the agreed kilometres."}</p>}
      <dl>
        {quote.lines.map(line => <div key={line.id}>
          {line.id === "travel" && awaitingTravel ? <>
            <dt>{german ? "Anfahrt noch zu vereinbaren" : "Travel distance to be agreed"}</dt>
            <dd>{money(line.unitRateChf * 100)}/km {german ? "exkl. MWST" : "excl. VAT"}</dd>
          </> : <>
            <dt>{line.label} · {line.quantity} {line.unit}</dt><dd>{money(line.netCents)}</dd>
          </>}
        </div>)}
        <div><dt>{german ? "Total netto" : "Total excl. VAT"}</dt><dd>{money(totals.netCents)}</dd></div>
        <div><dt>{german ? "MWST" : "VAT"} {(quote.vatRate * 100).toFixed(1)}%</dt><dd>{money(totals.vatCents)}</dd></div>
        <div>
          <dt><strong>{awaitingTravel
            ? (german ? "Richtpreis ohne Anfahrt, inkl. MWST" : "Estimate excluding travel, incl. VAT")
            : (german ? "Total inkl. MWST" : "Total incl. VAT")}</strong></dt>
          <dd><strong>{money(totals.grossCents)}</strong></dd>
        </div>
      </dl>
    </div>
  );
}
