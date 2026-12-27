/* eslint-disable react/no-unescaped-entities */
import { reviews } from "@/lib/publicLinks";
import ServicePackageDetail from "@/components/ServicePackageDetail";
export default function InteriorPaintingContent() {
  return (
    <>
{/* =========================================
            SVC HERO
    ========================================= */}

    <section className="svc-hero" data-hero>

        <div className="svc-hero-bg">
            <img src="/assets/interior-painting-banner.webp" alt="Painter applying a fresh coat to an interior wall" />
        </div>

        <div className="svc-hero-overlay"></div>

        <div className="svc-hero-lines">
            <span></span><span></span><span></span>
        </div>

        <div className="svc-wrapper">

            <div className="svc-hero-content">

                <span className="svc-hero-eyebrow">SERVICE — INTERIOR PAINTING</span>

                <h1>Walls Prepared Right. <br />Finishes That Last.</h1>

                <p>
                    Interior walls, ceilings, doors and frames — painted with careful
                    preparation and premium materials, so the finish still looks right
                    years after the last coat dried.
                </p>

                <div className="svc-hero-buttons">
                    <a href="/online-booking?package=painting&intent=enquiry#onlineBookingForm" className="svc-btn-primary">Request an Offer</a>
                    <a href="#process" className="svc-btn-secondary">See Our Process</a>
                </div>

                <div className="svc-hero-quick-stats">
                    <div className="svc-quick-stat">
                        <h4 className="svc-counter" data-target="120">0</h4>
                        <span>Interiors Painted</span>
                    </div>
                    <div className="svc-quick-stat">
                        <h4 className="svc-counter" data-target="20">0</h4>
                        <span>Years Experience</span>
                    </div>
                    <div className="svc-quick-stat">
                        <h4 className="svc-counter" data-target="48">0</h4>
                        <span>Hr Avg. Response</span>
                    </div>
                </div>

            </div>

        </div>

        <div className="svc-hero-bg-text">PAINT</div>

        <div className="svc-scroll-indicator">
            <span></span>
            <p>SCROLL</p>
        </div>

    </section>

    <ServicePackageDetail packageId="express-refresh" />

    {/* =========================================
            MATERIAL MARQUEE
    ========================================= */}

    <section className="svc-marquee-wrap">
        <div className="svc-marquee">
            <div className="svc-marquee-track">
                <span>LOW-VOC PAINTS</span><span>•</span>
                <span>WASHABLE FINISHES</span><span>•</span>
                <span>CAREFUL SURFACE PREP</span><span>•</span>
                <span>COLOUR MATCHING</span><span>•</span>
                <span>CLEAN SITE WORK</span><span>•</span>
                <span>LOW-VOC PAINTS</span><span>•</span>
                <span>WASHABLE FINISHES</span><span>•</span>
                <span>CAREFUL SURFACE PREP</span><span>•</span>
                <span>COLOUR MATCHING</span><span>•</span>
                <span>CLEAN SITE WORK</span><span>•</span>
            </div>
        </div>
    </section>

    {/* =========================================
            INTRO
    ========================================= */}

    <section className="svc-intro svc-reveal">
        <div className="svc-wrapper svc-intro-grid">

            <div className="svc-intro-media">
                <img src="/assets/external/interior-painting/photo-1482731215275-a1f151646268-w1200-q80.webp"
                    alt="Painter on a ladder working on an interior wall" />
            </div>

            <div className="svc-intro-content">
                <span className="svc-eyebrow-tag">WHAT WE DO</span>
                <h2>Interior Painting, Done Properly.</h2>
                <p>
                    Amigos Maler handles interior walls, ceilings, doors and frames from
                    first inspection to final coat — with the surface preparation most
                    companies skip, and the materials that make the difference show.
                </p>

                <div className="svc-intro-points">
                    <div className="svc-intro-point"><span>01</span>Careful surface preparation</div>
                    <div className="svc-intro-point"><span>02</span>Premium, washable materials</div>
                    <div className="svc-intro-point"><span>03</span>Clean, fully protected workspace</div>
                </div>
            </div>

        </div>
    </section>

    {/* ================= BEFORE AFTER ================= */}
    <section className="before-after-section">
        <div className="services-qc-wrap">
            <div className="section-heading reveal">

                <span>
                    SEE THE DIFFERENCE
                </span>


                <h2>
                    Good preparation changes everything.
                </h2>


                <p>
                    Paint alone does not create a premium surface.
                    The difference comes from preparation,
                    materials and professional execution.
                </p>


            </div>

            <div className="before-after-slider" id="baSlider">

                <div className="ba-before-pane" id="baBeforePane">
                    <img src="/assets/Services-Before-Room.webp" alt="Before renovation" />
                    <span className="ba-tag ba-tag-before" id="baTagBefore">BEFORE</span>
                </div>

                <div className="ba-after-pane" id="baAfterPane">
                    <img src="/assets/Services-After-Room.webp" alt="After renovation" />
                    <span className="ba-tag ba-tag-after" id="baTagAfter">AFTER</span>
                </div>

                <div className="slider-divider" id="baDivider">
                    <span className="divider-handle">↔</span>
                </div>

            </div>
        </div>
    </section>

    {/* =========================================
            PAINTING SERVICES — BENTO
    ========================================= */}

    <section className="svc-section svc-section-alt svc-reveal">
        <div className="svc-wrapper" id="why-amigos-IP">

            <div className="svc-section-heading">
                <span>WHAT'S INCLUDED</span>
                <h2>Every Interior Surface Covered.</h2>
                <p>Walls, ceilings and woodwork, all handled by the same crew for a consistent finish throughout.</p>
            </div>

            <div className="svc-feature-rows">

                <article className="svc-feature-row">
                    <div className="svc-feature-media">
                        <img src="/assets/external/interior-painting/photo-1565183997392-2f6f122e5912-w1200-q80.webp"
                            alt="Freshly painted living room walls and ceiling" />
                    </div>
                    <div className="svc-feature-text">
                        <span className="svc-feature-num">01</span>
                        <h3>Interior Walls &amp; Ceilings</h3>
                        <p>Washable, low-odour finishes suited to daily living, applied evenly across every wall and
                            ceiling.</p>
                    </div>
                </article>

                <article className="svc-feature-row svc-feature-row-reverse">
                    <div className="svc-feature-media">
                        <img src="/assets/Doors.webp" alt="Freshly painted white door and trim detail" />
                    </div>
                    <div className="svc-feature-text">
                        <span className="svc-feature-num">02</span>
                        <h3>Doors &amp; Frames</h3>
                        <p>Detail work that's easy to overlook and impossible to miss when it's done well.</p>
                    </div>
                </article>

                <article className="svc-feature-row">
                    <div className="svc-feature-media">
                        <img src="/assets/external/interior-painting/photo-1560185007-cde436f6a4d0-w1200-q80.webp"
                            alt="Refreshed dining room after repaint" />
                    </div>
                    <div className="svc-feature-text">
                        <span className="svc-feature-num">03</span>
                        <h3>Repainting &amp; Refresh</h3>
                        <p>Bring tired rooms back to life without a full renovation.</p>
                    </div>
                </article>

                <article className="svc-feature-row svc-feature-row-reverse">
                    <div className="svc-feature-media">
                        <img src="/assets/Renovation.webp" alt="Framed wall art on a decorative accent wall" />
                    </div>
                    <div className="svc-feature-text">
                        <span className="svc-feature-num">04</span>
                        <h3>Decorative Finishes</h3>
                        <p>Accent walls and textured finishes, applied with the same precision as a full repaint.</p>
                    </div>
                </article>

                <article className="svc-feature-row">
                    <div className="svc-feature-media">
                        <img src="/assets/Professonal-Coating.webp"
                            alt="Rows of colourful paint rollers ready for interior work" />
                    </div>
                    <div className="svc-feature-text">
                        <span className="svc-feature-num">05</span>
                        <h3>Professional Coatings</h3>
                        <p>Durable, washable topcoats matched to the room — from bathrooms to living spaces.</p>
                    </div>
                </article>

            </div>

        </div>
    </section>

    {/* =========================================
            PREPARATION
    ========================================= */}

    <section className="svc-section svc-section-alt svc-reveal">
        <div className="svc-wrapper" id="why-amigos-IP">

            <div className="svc-section-heading" id="why-amigos-IP">
                <span>BEFORE THE FIRST COAT</span>
                <h2>Preparation Decides The Result.</h2>
                <p>Most paint failures trace back to skipped prep — not the paint itself. We treat every surface the
                    same way, every time.</p>
            </div>

            <div className="svc-benefits-grid">

                <div className="svc-card svc-benefit-card">
                    <h3>01</h3>
                    <p>Covering &amp; protection of floors, fixtures and furniture</p>
                </div>

                <div className="svc-card svc-benefit-card">
                    <h3>02</h3>
                    <p>Cleaning and degreasing every surface before touching a brush</p>
                </div>

                <div className="svc-card svc-benefit-card">
                    <h3>03</h3>
                    <p>Sanding for a smooth, even base coat adhesion</p>
                </div>

                <div className="svc-card svc-benefit-card">
                    <h3>04</h3>
                    <p>Filling and repairing cracks, holes and imperfections</p>
                </div>

            </div>

        </div>
    </section>

    {/* =========================================
            COLORS & MATERIALS — INTERACTIVE
    ========================================= */}

    <section className="svc-section svc-reveal">
        <div className="svc-wrapper" id="why-amigos-IP">
            <div className="svc-section-heading">
                <span>COLOURS &amp; MATERIALS</span>
                <h2>Pick A Tone. See It Live.</h2>
                <p>Hover or tap a swatch to preview it — helpful for narrowing down a shortlist before your
                    consultation.</p>
            </div>
        </div>

        <div className="svc-color-stage" id="svcColorStage" data-texture="matte">

            <span className="svc-color-stage-label" id="svcColorLabel">Warm White</span>

            <div className="svc-color-groups">

                <div className="svc-color-group">
                    <span className="svc-color-group-title">Colour</span>
                    <div className="svc-color-swatches">
                        <button className="svc-swatch active" style={{ "--sw": "#F5F3EE" }} data-bg="#F5F3EE" data-name="Warm White"
                            type="button"></button>
                        <button className="svc-swatch" style={{ "--sw": "#D8C7AE" }} data-bg="#D8C7AE" data-name="Sand Beige"
                            type="button"></button>
                        <button className="svc-swatch" style={{ "--sw": "#CFCFD0" }} data-bg="#CFCFD0" data-name="Soft Grey"
                            type="button"></button>
                        <button className="svc-swatch" style={{ "--sw": "#7F8E74" }} data-bg="#7F8E74" data-name="Amigos Olive"
                            type="button"></button>
                        <button className="svc-swatch" style={{ "--sw": "#3E5067" }} data-bg="#3E5067" data-name="Deep Navy"
                            type="button"></button>
                        <button className="svc-swatch" style={{ "--sw": "#404040" }} data-bg="#404040" data-name="Graphite"
                            type="button"></button>
                    </div>
                </div>

                <div className="svc-color-group">
                    <span className="svc-color-group-title">Finish</span>
                    <div className="svc-texture-swatches">
                        <button className="svc-texture-swatch active" data-texture="matte" type="button">Matte</button>
                        <button className="svc-texture-swatch" data-texture="satin" type="button">Satin</button>
                        <button className="svc-texture-swatch" data-texture="textured" type="button">Textured</button>
                    </div>
                </div>

            </div>

        </div>
    </section>

    {/* =========================================
            PROCESS
    ========================================= */}

    <section className="svc-section svc-section-alt svc-reveal" id="process">
        <div className="svc-wrapper" id="why-amigos-IP">

            <div className="svc-section-heading">
                <span>HOW IT WORKS</span>
                <h2>From First Call To Final Coat.</h2>
                <p>A straightforward process — no surprises on price, timeline, or what's included.</p>
            </div>

            <div className="svc-timeline" id="svcTimeline">

                <div className="svc-timeline-line">
                    <div className="svc-timeline-line-fill" id="svcTimelineFill"></div>
                </div>

                <div className="svc-timeline-step">
                    <div className="svc-timeline-dot">01</div>
                    <div className="svc-card svc-timeline-card">
                        <h3>Consultation</h3>
                        <p>We listen to what you want the space to feel like, and scope the work in detail.</p>
                    </div>
                </div>

                <div className="svc-timeline-step">
                    <div className="svc-timeline-dot">02</div>
                    <div className="svc-card svc-timeline-card">
                        <h3>Inspection</h3>
                        <p>Surfaces, existing paint and any repairs needed are assessed on-site.</p>
                    </div>
                </div>

                <div className="svc-timeline-step">
                    <div className="svc-timeline-dot">03</div>
                    <div className="svc-card svc-timeline-card">
                        <h3>Quote</h3>
                        <p>A clear, itemised offer — materials, timeline and cost, no hidden extras.</p>
                    </div>
                </div>

                <div className="svc-timeline-step">
                    <div className="svc-timeline-dot">04</div>
                    <div className="svc-card svc-timeline-card">
                        <h3>Preparation</h3>
                        <p>Covering, cleaning, sanding and filling — done properly before any paint goes on.</p>
                    </div>
                </div>

                <div className="svc-timeline-step">
                    <div className="svc-timeline-dot">05</div>
                    <div className="svc-card svc-timeline-card">
                        <h3>Painting</h3>
                        <p>Coats applied to spec, with premium materials matched to each room.</p>
                    </div>
                </div>

                <div className="svc-timeline-step">
                    <div className="svc-timeline-dot">06</div>
                    <div className="svc-card svc-timeline-card">
                        <h3>Final Check</h3>
                        <p>We walk the finished space with you before calling the job done.</p>
                    </div>
                </div>

            </div>

        </div>
    </section>

    {/* =========================================
            WHY AMIGOS
    ========================================= */}

    <section className="svc-section svc-reveal">
        <div className="svc-wrapper" id="why-amigos-IP">

            <div className="svc-section-heading">
                <span>WHY AMIGOS</span>
                <h2>Built On Preparation, Not Shortcuts.</h2>
            </div>

            <div className="svc-benefits-grid">

                <div className="svc-card svc-benefit-card">
                    <h3>Careful</h3>
                    <p>Prep Every Single Time — No Skipped Steps</p>
                </div>

                <div className="svc-card svc-benefit-card">
                    <h3>Premium</h3>
                    <p>Materials Chosen For The Room, Not The Cheapest Option</p>
                </div>

                <div className="svc-card svc-benefit-card">
                    <h3>Clean</h3>
                    <p>Execution With Full Protection Of Your Space</p>
                </div>

                <div className="svc-card svc-benefit-card">
                    <h3>Clear</h3>
                    <p>Communication From Quote To Final Walkthrough</p>
                </div>

            </div>

        </div>
    </section>

    {/* =========================================
            PROJECT VISUAL — PARALLAX
    ========================================= */}

    <section className="svc-project-visual svc-reveal">
        <div className="svc-project-visual-media">
            <img src="/assets/external/interior-painting/photo-1565183997392-2f6f122e5912-w2000-q80.webp"
                alt="Finished, freshly painted interior living space" id="svcProjectImg" />
        </div>
        <div className="svc-project-visual-overlay"></div>
        <div className="svc-project-visual-content">
            <span>SELECTED WORK</span>
            <h2>Every Room Feels Different When The Prep Is Right.</h2>
        </div>
    </section>

    {/* =========================================
            TESTIMONIALS
    ========================================= */}

    <section className="testimonials">
        <div className="testimonial-orb"></div>
        <div className="testimonial-center">
            <span className="testimonial-kicker">TESTIMONIALS</span>
            <h2>Trust That Lasts.</h2>
            <div className="rating">
                ★★★★★
                <span>4.9 / 5 On Google</span>
            </div>
        </div>

        <div className="carousel-wrap">
            <button className="carousel-arrow prev" id="carouselPrev" aria-label="Previous testimonial">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>

            <div className="carousel-stage" id="carouselStage">
                <div className="carousel-track" id="carouselTrack">
                    {/* Cards are injected here by JS from TESTIMONIALS_DATA */}
                </div>
            </div>

            <button className="carousel-arrow next" id="carouselNext" aria-label="Next testimonial">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>
        </div>

        <div className="carousel-dots" id="carouselDots"></div>
        <a href={reviews || "/#customer-reviews"} className="review-btn">Read All Reviews</a>
    </section>

    {/* =========================================
            WERTERHALT CONNECTION
    ========================================= */}

    <section className="svc-werterhalt svc-reveal">
        <div className="svc-wrapper svc-werterhalt-inner">
            <div>
                <span className="svc-werterhalt-eyebrow">PROPERTY VALUE PRESERVATION</span>
                <h2>Painting Isn't Cosmetic — It's Upkeep.</h2>
                <p>
                    A well-maintained interior protects surfaces, extends the life of
                    fixtures, and keeps a property looking cared for. Interior painting
                    is one part of a bigger picture — see how it fits into ongoing
                    property value preservation.
                </p>
            </div>
            <a href="/property-value-preservation" className="svc-btn-primary svc-werterhalt-btn">Discover Value
                Preservation</a>
        </div>
    </section>

    {/* =========================================
            CTA
    ========================================= */}

    <section className="svc-cta">
        <div className="svc-cta-wrapper">
            <h2>Ready For A New Coat?</h2>
            <p>Get a free, no-obligation quote — most estimates are turned around within 48 hours.</p>
            <a href="/online-booking?package=painting&intent=enquiry#onlineBookingForm" className="svc-btn-primary">Request Your Free Quote</a>
        </div>
    </section>
    </>
  );
}
