import { MEASURED_EXTRAS } from "@/lib/offerCalculator/measuredQuote";
import styles from "./OfferCalculator.module.css";

function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}

export function QuickCalculatorStep1({ packages, selectedId, onSelect }) {
  return (
    <div className={styles.stepPanel}>
      <span className={styles.stepKicker}>01 Choose Painting Package</span>
      <h2>Choose your property category.</h2>
      <p>Use the room category as a guide. Your estimate uses the actual floor area.</p>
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
                    <p>Estimate based on the actual floor area and project details.</p>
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

export function QuickCalculatorStep2({ LocationFields, state, onFieldChange, onStreetChange }) {
  return (
    <div className={styles.stepPanel}>
      <span className={styles.stepKicker}>02 Location</span>
      <h2>Where is the property located?</h2>
      <p>Enter the address for the apartment you would like us to paint.</p>
      <LocationFields
        street={state.customerInfo.address}
        postalCode={state.postalCode}
        city={state.locationCity}
        onChange={onFieldChange}
        onStreetChange={onStreetChange}
      />
    </div>
  );
}

export function QuickCalculatorStep3({ state, onChange }) {
  const roomAreas = state.measuredRoomAreas || [];
  return (
    <div className={styles.stepPanel}>
      <span className={styles.stepKicker}>03 Net living area</span>
      <h2>How large is the living space?</h2>
      <div className={styles.customerGrid}>
        <label>
          <span>Customer type</span>
          <select className={styles.detailSelect} value={state.measuredCustomerType || "private"} onChange={(event) => onChange("measuredCustomerType", event.target.value)}>
            <option value="private">Private</option><option value="business">Business</option>
          </select>
        </label>
        <label>
          <span>Work scope</span>
          <select className={styles.detailSelect} value={state.workScope} onChange={(event) => onChange("workScope", event.target.value)}>
            <option value="walls_ceilings">Walls and ceilings</option><option value="walls">Walls only</option><option value="ceilings">Ceilings only</option>
          </select>
        </label>
        <label>
          <span>Ceiling height (m)</span>
          <input type="number" min="0.01" max="30" step="0.01" inputMode="decimal" value={state.measuredCeilingHeight ?? "2.80"} onChange={(event) => onChange("measuredCeilingHeight", event.target.value)} />
        </label>
        {!roomAreas.length && <label>
          <span>Total net living area (m²)</span>
          <input type="number" min="0.01" max="10000" step="0.01" inputMode="decimal" value={state.livingArea} onChange={(event) => onChange("livingArea", event.target.value)} />
        </label>}
        {roomAreas.map((area, index) => (
          <label key={index}>
            <span>Room {index + 1} (m²)</span>
            <input type="number" min="0.01" max="10000" step="0.01" value={area} onChange={(event) => onChange("measuredRoomAreas", roomAreas.map((value, i) => i === index ? event.target.value : value))} />
          </label>
        ))}
      </div>
      {roomAreas.length > 0 && <p>Total: {roomAreas.reduce((sum, area) => sum + (Number(area) || 0), 0).toFixed(2)} m²</p>}
      <div className={styles.navActions}>
        <button type="button" className={styles.secondaryAction} disabled={roomAreas.length >= 50} onClick={() => onChange("measuredRoomAreas", [...roomAreas, ""])}>+ Add room area</button>
        {roomAreas.length > 0 && <button type="button" className={styles.textButton} onClick={() => onChange("measuredRoomAreas", roomAreas.slice(0, -1))}>Remove last room</button>}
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
  onMeasuredChange
}) {
  return (
    <div className={styles.stepPanel}>
      <span className={styles.stepKicker}>04 Condition &amp; Photos</span>
      <h2>What condition is the apartment in?</h2>
      <p>Tell us what needs to be prepared before painting.</p>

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
          <span>Furniture</span>
          <select className={styles.detailSelect} value={measuredState.measuredFurniture || "empty"} onChange={(event) => onMeasuredChange("measuredFurniture", event.target.value)}>
            <option value="empty">Empty or fully cleared</option><option value="prepared">Prepared and furnished</option><option value="heavy">Heavily furnished</option>
          </select>
        </label>
        <label>
          <span>Surface</span>
          <select className={styles.detailSelect} value={measuredState.measuredSurface || "standard"} onChange={(event) => onMeasuredChange("measuredSurface", event.target.value)}>
            <option value="standard">Standard</option><option value="complex">Complex surface or extensive damage</option>
          </select>
        </label>
        <label>
          <span>Finish</span>
          <select className={styles.detailSelect} value={measuredState.measuredFinish || "white"} onChange={(event) => onMeasuredChange("measuredFinish", event.target.value)}>
            <option value="white">Standard white</option><option value="custom">Special colour or coating</option>
          </select>
        </label>
      </div>
      <details>
        <summary>Additional work and quantities</summary>
        <p>Count each door or window in one variant. For doors, choose separate frames or the option including the frame.</p>
        <div className={styles.customerGrid}>
          {MEASURED_EXTRAS.map(item => (
            <label key={item.id}>
              <span>{item.label} ({item.unit}){item.rate === null ? " · Individual quote" : ""}</span>
              <input type="number" min="0" max="10000" step={item.unit === "pcs" ? "1" : "0.01"}
                value={measuredState.measuredExtras?.[item.id] ?? ""}
                placeholder="0"
                onChange={(event) => onMeasuredChange("measuredExtras", { ...measuredState.measuredExtras, [item.id]: event.target.value })}
              />
            </label>
          ))}
        </div>
      </details>

      <div className={styles.quickFinalGrid}>
        <label className={styles.notesField} style={{ marginTop: "16px" }}>
          <span>Notes or other information</span>
          <textarea
            value={notes}
            placeholder="Tell us anything else about the apartment or project."
            onChange={(event) => onNotesChange(event.target.value)}
          />
        </label>

        <div className={styles.uploadPanel}>
          <h3>Photos</h3>
          <label className={cx(styles.photoDrop, styles.quickPhotoDrop)}>
            <span>Upload at least one photo (JPG, PNG, max. 10 MB)</span>
            <span className={styles.quickPhotoButton}>
              Choose photos
              <input type="file" accept="image/jpeg,image/png" multiple onChange={onPhotosChange} />
            </span>
          </label>
          {pendingPhotoCount > 0 && (
            <p className={styles.notice} role="status" style={{ marginTop: "10px" }}>
              {pendingPhotoCount} photo{pendingPhotoCount === 1 ? "" : "s"} ready to attach.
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
