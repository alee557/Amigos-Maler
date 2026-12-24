/* eslint-disable react/no-unescaped-entities */
import HomeSolutionsCarousel from "./HomeSolutionsCarousel";
import Image from "next/image";

// "Homepage Bar" is intentionally hidden for now. Set this to true to restore it unchanged.
const showHomepageBar = false;

function HomepageBar() {
  return (
    <section className="audience-wrap">
      <div className="audience-bar">
        <div className="audience-left">
          <h3>Built for every kind of owner</h3>
          <p>Whichever role you're in, we tailor property care<br className="audience-break" /> to how you actually use the space.</p>
        </div>
        <ul className="audience-right">
          <li className="item">For Homeowners</li>
          <li className="item">For Property Managers</li>
          <li className="item">For Condominium Associations</li>
        </ul>
      </div>
    </section>
  );
}

export default function HomeBeforeOffer() {
  return (
    <>
{/*0*/}
    <div className="loader">
        <div className="loader-door loader-door-left"></div>
        <div className="loader-door loader-door-right"></div>
        <div className="loader-counter">
            <span id="loaderCount">0</span><span className="loader-percent">%</span>
        </div>
    </div>

    {/*305*/}
    <section id="homeHero" className="hero" data-hero data-home-hero>
        <div className="hero-media">
            <img
                src="/assets/room.webp"
                alt="Room"
                id="heroRoomBg"
                style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    zIndex: 0
                }}
            />
            <video id="heroVideo" muted playsInline preload="metadata">
                <source src="/hero_scrub2.webm" type="video/webm" />
                <source src="/hero_scrub2.mp4" type="video/mp4" />
            </video>

            <canvas id="paintCanvas"></canvas>
            <div className="paint-icons">
                <div className="paint-focus"></div>

                <div className="paint-screen-banner">
                    <h2 id="homeHeroColorMessage">Discover the <span id="homeHeroColorAccent" className="hero-color-accent">power of color.</span></h2>
                    <p>Choose a color and experience the room anew.</p>
                </div>

                {/*909*/}
                <div className="paint-point left" data-wall="left-wall">
                    <button className="paint-trigger" type="button" aria-label="Select left wall" aria-pressed="false">
                        <span className="paint-icon"><Image src="/assets/paint-brush.webp" alt="" width={21} height={21} style={{ width: "auto", height: "auto" }} /></span>
                    </button>
                </div>

                {/*1748*/}
                <div className="paint-point front" data-wall="front-wall">
                    <button className="paint-trigger" type="button" aria-label="Select front wall" aria-pressed="true">
                        <span className="paint-icon"><Image src="/assets/paint-brush.webp" alt="" width={21} height={21} style={{ width: "auto", height: "auto" }} /></span>
                    </button>
                </div>

                {/*2590*/}
                <div className="paint-point right" data-wall="right-wall">
                    <button className="paint-trigger" type="button" aria-label="Select right wall" aria-pressed="false">
                        <span className="paint-icon"><Image src="/assets/paint-brush.webp" alt="" width={21} height={21} style={{ width: "auto", height: "auto" }} /></span>
                    </button>
                </div>

                {/*3432*/}
                <div className="paint-point ceiling" data-wall="ceiling">
                    <button className="paint-trigger" type="button" aria-label="Select ceiling" aria-pressed="false">
                        <span className="paint-icon"><Image src="/assets/paint-brush.webp" alt="" width={21} height={21} style={{ width: "auto", height: "auto" }} /></span>
                    </button>
                </div>
            </div>
        </div>

        <div className="hero-overlay">
            {/*5144*/}
            <h1 className="intro-title">
                <span className="intro-title-brand">
                    <span className="intro-title-main">
                        <span className="intro-title-amigos">AMIGOS</span>
                        <span className="intro-title-maler">MALER</span>
                    </span>
                    <span className="intro-title-gmbh">GmbH</span>
                </span>
                <span className="intro-title-sub">
                    Professional painting, renovations and real estate solutions.
                </span>
                <span className="responsive-hero-copy">
                    <span className="responsive-hero-brand">
                        <span className="responsive-hero-amigos">AMIGOS</span>
                        <span className="responsive-hero-maler-line">
                            <span className="responsive-hero-maler">MALER</span>
                            <small>GmbH</small>
                        </span>
                    </span>
                    <span className="responsive-hero-heading">Professional painting, renovations and real estate solutions.</span>
                </span>
            </h1>
            <a id="homeIntroScrollHint" href="#homeHeroWelcome" className="hero-scroll-cue" aria-label="Scroll down and step inside.">
                <span className="hero-scroll-arrow" aria-hidden="true">
                    <svg viewBox="0 0 32 32" role="presentation">
                        <path d="M7 12.5 16 21l9-8.5" />
                    </svg>
                </span>
                <span>Scroll down and step inside.</span>
            </a>
            <div className="hero-content">
                <div className="content-glow"></div>
                <h2 id="homeHeroWelcome">Welcome to <span className="hero-title-accent">Amigos Home</span></h2>
                <p>Your home. Our passion.</p>
                <div id="homeHeroButtons" className="hero-buttons">
                    <a className="btn-primary" href="#chatbotWidget" data-open-live-chat>Free consultation</a>
                    <a className="btn-secondary" href="/services">Discover services</a>
                </div>
            </div>
        </div>
    </section>

    {/* Homepage Bar — preserved for easy restoration when requested. */}
    {showHomepageBar && <HomepageBar />}

    {/*7002*/}
    <HomeSolutionsCarousel />

    {/*9571*/}
    <section className="services-nav-section" id="servicesNavSection">
        <div className="services-bg" aria-hidden="true">
            <div className="services-bg-grid"></div>
            <div className="services-glow services-glow-1"></div>
            <div className="services-glow services-glow-2"></div>
            <div className="services-glow services-glow-3"></div>
            <div className="services-bg-noise"></div>
            <div className="services-bg-vignette"></div>
        </div>
        <div className="services-nav-wrapper">
            <div className="services-nav-heading reveal">
                <span className="section-tag">WHAT WE DO</span>
                <h2>Our <span>Services.</span></h2>
            </div>
            <div className="services-expand-grid" id="servicesExpandGrid">
                {/*10385*/}
            </div>
            <div className="services-nav-cta reveal">
                <a href="/services" className="services-view-all-btn">View All Services</a>
            </div>
        </div>
    </section>


    </>
  );
}
