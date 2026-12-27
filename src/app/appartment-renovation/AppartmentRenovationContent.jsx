/* eslint-disable react/no-unescaped-entities */
import ServicePackageDetail from "@/components/ServicePackageDetail";

export default function AppartmentRenovationContent() {
  return (
    <>
<section className="ren-hero" data-hero>
        <div className="ren-hero-bg"></div>
        <div className="ren-hero-overlay"></div>
        <div className="ren-hero-content">
            <div className="ren-eyebrow reveal">APARTMENT RENOVATION</div>
            <h1 className="reveal">Ready For<br />The Next Chapter.</h1>
            <p className="reveal">Amigos manages apartment renovations from planning to completion. With painting,
                plastering and coordinated renovation work, we create refreshed spaces prepared for their next purpose.
            </p>
            <div className="ren-buttons reveal">
                <a id="renFreeQuoteButton" href="/online-booking?package=apartment-renovation&intent=enquiry#onlineBookingForm" className="gold-btn">Request A Quote</a>
                <a id="renDiscussProjectButton" href="/online-booking?package=apartment-renovation&intent=enquiry#onlineBookingForm" className="outline-btn">Discuss Your Project</a>
            </div>
        </div>
        <div className="ren-floating-shape"></div>
    </section>

    <ServicePackageDetail packageId="express-renovation" />

    <section className="ren-intro">
        <div className="ren-intro-wrapper">
            <div className="ren-intro-text reveal">
                <div className="section-label">MORE THAN PAINT</div>
                <h2>A Complete Renovation Process From One Source.</h2>
                <p>An apartment renovation involves more than a new coat of paint. Amigos coordinates connected tasks
                    including surface repairs, plastering, painting and renovation work to create a complete
                    transformation.</p>
                <div className="intro-points" id="renIntroPoints">
                    <div>
                        <span>01</span>
                        <p>Refreshing rooms</p>
                    </div>
                    <div>
                        <span>02</span>
                        <p>Repairing surfaces</p>
                    </div>
                    <div>
                        <span>03</span>
                        <p>Coordinated renovation</p>
                    </div>
                </div>
            </div>
            <div className="ren-intro-visual reveal">
                <div className="visual-layer layer-one"></div>
                <div className="visual-layer layer-two"></div>
                <img src="/assets/external/appartment-renovation/photo-1600585154340-be6161a56a0c.webp"
                    alt="Modern renovated apartment interior" />
                <div className="visual-tag">
                    <span>Amigos</span>
                    <p>Complete Apartment Solutions</p>
                </div>
            </div>
        </div>
    </section>

    <section className="ren-situations-section">
        <div className="section-heading reveal">
            <div className="section-label">RENOVATION FOR EVERY SITUATION</div>
            <h2>Spaces Prepared For Every New Beginning.</h2>
        </div>
        <div className="situation-grid">
            <div className="ren-card reveal">
                <div className="card-image">
                    <img src="/assets/external/appartment-renovation/photo-1600607687939-ce8a6c25118c.webp"
                        alt="Renovated empty apartment" />
                </div>
                <div className="card-content">
                    <span>01</span>
                    <h3>Tenant Change</h3>
                    <p>Quick preparation of apartments for the next tenant with clean, professional renovation work.</p>
                </div>
            </div>
            <div className="ren-card reveal">
                <div className="card-image">
                    <img src="/assets/external/appartment-renovation/photo-1600566753086-00f18fb6b3ea.webp"
                        alt="Residential apartment interior" />
                </div>
                <div className="card-content">
                    <span>02</span>
                    <h3>Personal Use</h3>
                    <p>Adapt and refresh your home according to your personal needs and lifestyle.</p>
                </div>
            </div>
            <div className="ren-card reveal">
                <div className="card-image">
                    <img src="/assets/external/appartment-renovation/photo-1600210492486-724fe5c67fb0.webp"
                        alt="Prepared apartment for sale" />
                </div>
                <div className="card-content">
                    <span>03</span>
                    <h3>Property Sale</h3>
                    <p>Prepare your apartment for presentation with a clean and attractive appearance.</p>
                </div>
            </div>
        </div>
    </section>

    <section className="renovation-scope">
        <div className="scope-header reveal">
            <div className="section-label">WHAT CAN BE RENOVATED</div>
            <h2>Every Detail Shapes The Final Space.</h2>
            <p>From surfaces and colours to complete room improvements, Amigos coordinates the renovation elements that
                transform apartments.</p>
        </div>
        <div className="scope-grid" id="renovationScopeGrid">
            <div className="scope-item reveal">
                <img src="/assets/appartment-renovation/Wall-celing.webp" alt="Wall renovation" />
                <div className="scope-overlay">
                    <span>01</span>
                    <h3>Walls & Ceilings</h3>
                    <p>Professional preparation, repairs and finishing for refreshed rooms.</p>
                </div>
            </div>
            <div className="scope-item reveal">
                <img src="/assets/appartment-renovation/Surafaced.webp" alt="Interior surface renovation" />
                <div className="scope-overlay">
                    <span>02</span>
                    <h3>Surfaces</h3>
                    <p>Repairing imperfections and creating clean, high-quality surfaces.</p>
                </div>
            </div>
            <div className="scope-item reveal">
                <img src="/assets/appartment-renovation/Doors-Frames.webp" alt="Door renovation" />
                <div className="scope-overlay">
                    <span>03</span>
                    <h3>Doors & Frames</h3>
                    <p>Refreshing doors and frames to match the renovated space.</p>
                </div>
            </div>
            <div className="scope-item reveal">
                <img src="/assets/external/appartment-renovation/photo-1600607687920-4e2a09cf159d.webp" alt="Room renovation" />
                <div className="scope-overlay">
                    <span>04</span>
                    <h3>Rooms</h3>
                    <p>Complete room transformations adapted to new requirements.</p>
                </div>
            </div>
            <div className="scope-item reveal">
                <img src="/assets/external/appartment-renovation/photo-1616486338812-3dadae4b4ace.webp" alt="Interior colour design" />
                <div className="scope-overlay">
                    <span>05</span>
                    <h3>Colour Design</h3>
                    <p>Creating harmonious colours and finishes throughout the apartment.</p>
                </div>
            </div>
            <div className="scope-item reveal">
                <img src="/assets/external/appartment-renovation/photo-1600566753190-17f0baa2a6c3.webp" alt="Renovation work" />
                <div className="scope-overlay">
                    <span>06</span>
                    <h3>Additional Renovation</h3>
                    <p>Further improvements coordinated according to project needs.</p>
                </div>
            </div>
        </div>
    </section>

    <section className="before-after-section">
        <div className="ba-header reveal">
            <div className="section-label">TRANSFORMATION</div>
            <h2>See The Difference.</h2>
            <p>Experience how professional renovation can completely change the appearance and usability of an
                apartment.</p>
        </div>
        <div className="ba-wrapper reveal">
            <div className="ba-image before-image">
                <img src="/assets/appartment-renovation/before-room.webp" alt="Before renovation apartment" />
                <div className="ba-label before-label">BEFORE</div>
            </div>
            <div className="ba-image after-image">
                <img src="/assets/appartment-renovation/After-room.webp" alt="After renovation apartment" />
                <div className="ba-label after-label">AFTER</div>
            </div>
            <div className="ba-divider">
                <div className="ba-handle">
                    <span>↔</span>
                </div>
            </div>
            <input type="range" min="0" max="100" defaultValue="50" className="ba-range" />
        </div>
    </section>

    <section className="ren-process">
        <div className="process-heading reveal">
            <div className="section-label">OUR PROCESS</div>
            <h2>From First Conversation<br />To Finished Apartment.</h2>
            <p>A structured process ensures every renovation project is planned clearly and completed professionally.
            </p>
        </div>
        <div className="process-line">
            <div className="process-progress"></div>
        </div>
        <div className="process-items">
            <div className="process-step reveal">
                <div className="step-number">01</div>
                <div className="step-content">
                    <h3>Consultation</h3>
                    <p>Discuss the apartment, goals and desired renovation outcome.</p>
                </div>
            </div>
            <div className="process-step reveal">
                <div className="step-number">02</div>
                <div className="step-content">
                    <h3>Inspection & Analysis</h3>
                    <p>Assess rooms, surfaces and the required renovation work.</p>
                </div>
            </div>
            <div className="process-step reveal">
                <div className="step-number">03</div>
                <div className="step-content">
                    <h3>Planning & Quote</h3>
                    <p>Create a transparent plan and define the complete scope of work.</p>
                </div>
            </div>
            <div className="process-step reveal">
                <div className="step-number">04</div>
                <div className="step-content">
                    <h3>Preparation</h3>
                    <p>Protect, organize and prepare the apartment for renovation.</p>
                </div>
            </div>
            <div className="process-step reveal">
                <div className="step-number">05</div>
                <div className="step-content">
                    <h3>Renovation</h3>
                    <p>Execute painting, plastering and renovation tasks professionally.</p>
                </div>
            </div>
            <div className="process-step reveal">
                <div className="step-number">06</div>
                <div className="step-content">
                    <h3>Inspection & Handover</h3>
                    <p>Review the completed work and deliver the apartment cleanly.</p>
                </div>
            </div>
        </div>
    </section>

    <section className="partner-flow-section">
        <div className="flow-header reveal">
            <div className="section-label">ONE CONTACT PERSON</div>
            <h2>One Partner.<br />Many Connected Services.</h2>
            <p>Amigos coordinates renovation projects from planning to completion. When additional services are
                required, we organize the right partners so everything works together smoothly.</p>
        </div>
        <div className="flow-wrapper">
            <div className="flow-line"></div>
            <div className="flow-item reveal">
                <div className="flow-icon">01</div>
                <h3>Consultation</h3>
                <p>Understanding your apartment and renovation requirements.</p>
            </div>
            <div className="flow-item reveal">
                <div className="flow-icon">02</div>
                <h3>Planning</h3>
                <p>Creating a clear renovation strategy and project structure.</p>
            </div>
            <div className="flow-item reveal">
                <div className="flow-icon">03</div>
                <h3>Amigos Work</h3>
                <p>Professional painting, plastering and renovation execution.</p>
            </div>
            <div className="flow-item reveal">
                <div className="flow-icon">04</div>
                <h3>Partner Services</h3>
                <p>Additional specialists coordinated when required.</p>
            </div>
            <div className="flow-item reveal">
                <div className="flow-icon">05</div>
                <h3>Handover</h3>
                <p>A completed apartment ready for its next chapter.</p>
            </div>
        </div>
    </section>

    <section className="property-value-section" id="renovationPropertyValue">
        <div className="property-image reveal">
            <img src="/assets/external/appartment-renovation/photo-1600607687939-ce8a6c25118c.webp" alt="Renovated apartment interior" />
        </div>
        <div className="property-content reveal">
            <div className="section-label">PROPERTY PRESERVATION</div>
            <h2>Renovated Spaces.<br />Long-Term Value.</h2>
            <p>A professionally renovated apartment improves appearance, usability and overall condition. Regular
                maintenance and thoughtful improvements help preserve the value of your property.</p>
            <a id="renPropertyPreservationButton" href="/property-value-preservation" className="gold-btn">Discover Property Preservation</a>
            <div className="value-points">
                <div>
                    <span>01</span>
                    <p>Better Appearance</p>
                </div>
                <div>
                    <span>02</span>
                    <p>Improved Functionality</p>
                </div>
                <div>
                    <span>03</span>
                    <p>Long-Term Maintenance</p>
                </div>
            </div>
        </div>
    </section>

    <section className="why-amigos-section">
        <div className="why-header reveal">
            <div className="section-label">WHY AMIGOS</div>
            <h2>A Reliable Partner For Every Renovation.</h2>
        </div>
        <div className="why-grid">
            <div className="why-card reveal">
                <span>01</span>
                <h3>Coordination</h3>
                <p>One organized process from planning to completion.</p>
            </div>
            <div className="why-card reveal">
                <span>02</span>
                <h3>Quality</h3>
                <p>Professional execution with attention to every detail.</p>
            </div>
            <div className="why-card reveal">
                <span>03</span>
                <h3>Transparency</h3>
                <p>Clear planning, communication and reliable offers.</p>
            </div>
            <div className="why-card reveal">
                <span>04</span>
                <h3>Personal Support</h3>
                <p>Direct contact throughout your renovation project.</p>
            </div>
        </div>
    </section>

    <section className="ren-final-cta">
        <div className="cta-background"></div>
        <div className="cta-content reveal">
            <div className="section-label" id="renFinalCtaLabel">START YOUR PROJECT</div>
            <h2>Ready For The Next Chapter?</h2>
            <p>Whether it is a tenant change, personal use or preparing a property for sale, Amigos creates a clear
                renovation process from beginning to end.</p>
            <div className="cta-buttons">
            <a id="renFinalQuoteButton" href="/online-booking?package=apartment-renovation&intent=enquiry#onlineBookingForm" className="gold-btn">Request A Free Quote</a>
            <a id="renFinalDiscussButton" href="/online-booking?package=apartment-renovation&intent=enquiry#onlineBookingForm" className="outline-btn">Discuss Your Project</a>
            </div>
        </div>
    </section>
    </>
  );
}
