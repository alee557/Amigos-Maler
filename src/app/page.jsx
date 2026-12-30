import { publicOrigin } from "@/lib/publicSite";
import AssetPageShell from "@/components/AssetPageShell";
import HomeBeforeOffer from "@/components/home/HomeBeforeOffer";
import HomeBeforeProjects from "@/components/home/HomeBeforeProjects";
import HomeProjectsAndAfter from "@/components/home/HomeProjectsAndAfter";
import OfferCalculatorHomeCta from "@/components/offer-calculator/OfferCalculatorHomeCta";

// Keep the homepage legacy stylesheet in sync with the responsive hero controls.
export const metadata = {
  title: "Amigos Maler GmbH | Malerarbeiten und Renovationen in Olten",
  description: "Malerarbeiten, Renovationen, Schadenservice und Werterhalt in Olten und Umgebung. Entdecken Sie die Leistungen von Amigos Maler GmbH.",
  alternates: publicOrigin ? {canonical:publicOrigin + "/"} : undefined
};

const forcedHomeHeroButtonCss = `
@keyframes homeHeroButtonBorderFlow {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

#homeHeroButtons.hero-buttons,
html body #homeHeroButtons.hero-buttons,
html body .hero-content .hero-buttons {
  display: flex !important;
  flex-direction: row !important;
  flex-wrap: nowrap !important;
  align-items: center !important;
  justify-content: center !important;
  width: auto !important;
  max-width: 100% !important;
  margin-left: auto !important;
  margin-right: auto !important;
  text-align: center !important;
  gap: 18px !important;
}

#homeHeroWelcome,
html body #homeHeroWelcome,
html body .hero-content h2#homeHeroWelcome {
  font-size: clamp(34px, 7vw, 64px) !important;
  font-weight: 800 !important;
  line-height: 1.15 !important;
  text-align: center !important;
  letter-spacing: -0.01em !important;
  margin-bottom: clamp(12px, 2vw, 20px) !important;
}

html body .hero-content p {
  font-size: clamp(16px, 2.5vw, 22px) !important;
  line-height: 1.5 !important;
  text-align: center !important;
}

#homeHeroButtons.hero-buttons > a.btn-primary,
#homeHeroButtons.hero-buttons > a.btn-secondary,
html body #homeHeroButtons.hero-buttons > a.btn-primary,
html body #homeHeroButtons.hero-buttons > a.btn-secondary,
html[data-theme="amigos-dark"] body #homeHeroButtons.hero-buttons > a.btn-primary,
html[data-theme="amigos-dark"] body #homeHeroButtons.hero-buttons > a.btn-secondary {
  position: relative !important;
  isolation: isolate !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: auto !important;
  max-width: none !important;
  margin: 0 !important;
  min-width: 210px !important;
  min-height: 54px !important;
  padding: 16px 30px !important;
  overflow: hidden !important;
  border: 0 !important;
  border-radius: 999px !important;
  background: rgba(255, 255, 255, .03) !important;
  background-color: rgba(255, 255, 255, .03) !important;
  background-image: none !important;
  color: #ffffff !important;
  -webkit-text-fill-color: #ffffff !important;
  font-size: 15px !important;
  font-weight: 700 !important;
  line-height: 1 !important;
  letter-spacing: 0 !important;
  text-transform: none !important;
  box-shadow: none !important;
  backdrop-filter: blur(18px) saturate(1.18) !important;
  -webkit-backdrop-filter: blur(18px) saturate(1.18) !important;
}

@media (max-width: 768px) {
  #homeHeroButtons.hero-buttons,
  html body #homeHeroButtons.hero-buttons,
  html body .hero-content .hero-buttons {
    flex-direction: column !important;
    width: 100% !important;
    gap: 14px !important;
  }

  #homeHeroButtons.hero-buttons > a.btn-primary,
  #homeHeroButtons.hero-buttons > a.btn-secondary,
  html body #homeHeroButtons.hero-buttons > a.btn-primary,
  html body #homeHeroButtons.hero-buttons > a.btn-secondary,
  html[data-theme="amigos-dark"] body #homeHeroButtons.hero-buttons > a.btn-primary,
  html[data-theme="amigos-dark"] body #homeHeroButtons.hero-buttons > a.btn-secondary {
    width: min(360px, calc(100% - 32px)) !important;
    max-width: 360px !important;
    align-self: center !important;
    margin-left: auto !important;
    margin-right: auto !important;
  }
}

#homeHeroButtons.hero-buttons > a.btn-primary::before,
#homeHeroButtons.hero-buttons > a.btn-secondary::before,
html body #homeHeroButtons.hero-buttons > a.btn-primary::before,
html body #homeHeroButtons.hero-buttons > a.btn-secondary::before,
html[data-theme="amigos-dark"] body #homeHeroButtons.hero-buttons > a.btn-primary::before,
html[data-theme="amigos-dark"] body #homeHeroButtons.hero-buttons > a.btn-secondary::before {
  content: "" !important;
  position: absolute !important;
  inset: 0 !important;
  z-index: 0 !important;
  padding: 1.5px !important;
  border-radius: inherit !important;
  background: linear-gradient(105deg, #f6be10 0%, #f39125 28%, #e62453 56%, #f6be10 100%) !important;
  background-size: 260% 260% !important;
  animation: homeHeroButtonBorderFlow 4.5s ease-in-out infinite !important;
  pointer-events: none !important;
  -webkit-mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0) !important;
  -webkit-mask-composite: xor !important;
  mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0) !important;
  mask-composite: exclude !important;
}

#homeHeroButtons.hero-buttons > a.btn-primary::after,
#homeHeroButtons.hero-buttons > a.btn-secondary::after,
html body #homeHeroButtons.hero-buttons > a.btn-primary::after,
html body #homeHeroButtons.hero-buttons > a.btn-secondary::after,
html[data-theme="amigos-dark"] body #homeHeroButtons.hero-buttons > a.btn-primary::after,
html[data-theme="amigos-dark"] body #homeHeroButtons.hero-buttons > a.btn-secondary::after {
  content: none !important;
  display: none !important;
}

#homeHeroButtons.hero-buttons > a.btn-primary:hover,
#homeHeroButtons.hero-buttons > a.btn-secondary:hover,
html body #homeHeroButtons.hero-buttons > a.btn-primary:hover,
html body #homeHeroButtons.hero-buttons > a.btn-secondary:hover,
html[data-theme="amigos-dark"] body #homeHeroButtons.hero-buttons > a.btn-primary:hover,
html[data-theme="amigos-dark"] body #homeHeroButtons.hero-buttons > a.btn-secondary:hover {
  transform: translateY(-3px) !important;
  background: linear-gradient(105deg, #f6be10 0%, #f39125 44%, #e62453 100%) !important;
  background-color: transparent !important;
  background-image: linear-gradient(105deg, #f6be10 0%, #f39125 44%, #e62453 100%) !important;
  box-shadow: none !important;
}
`;

const homeHeroOverlayResetCss = `
html:not([data-theme="amigos-dark"]) body[data-page="home"] #homeHero .hero-overlay {
  background: transparent !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  filter: none !important;
}

html:not([data-theme="amigos-dark"]) section[data-home-hero] .intro-title-main,
html:not([data-theme="amigos-dark"]) section[data-home-hero] .intro-title-gmbh,
html:not([data-theme="amigos-dark"]) section[data-home-hero] .intro-title-sub,
html:not([data-theme="amigos-dark"]) section[data-home-hero] .hero-content h1,
html:not([data-theme="amigos-dark"]) section[data-home-hero] .hero-content p {
  color: #ffffff !important;
  -webkit-text-fill-color: #ffffff !important;
}

/* Hero copy is always white (it sits on the sky/photo), in every theme and regardless of
   legacy per-theme rules, except MALER which uses the brand gradient */
html body section[data-home-hero] .hero-overlay .intro-title,
html body section[data-home-hero] .hero-overlay .intro-title *:not(.intro-title-maler):not(.responsive-hero-maler),
html body section[data-home-hero] .hero-overlay .intro-title-main,
html body section[data-home-hero] .hero-overlay .intro-title-amigos,
html body section[data-home-hero] .hero-overlay .intro-title-gmbh,
html body section[data-home-hero] .hero-overlay .intro-title-sub,
html body section[data-home-hero] .hero-overlay h1,
html body section[data-home-hero] .hero-overlay h1 *:not(.intro-title-maler):not(.responsive-hero-maler),
html body section[data-home-hero] .hero-overlay p {
  color: #ffffff !important;
  -webkit-text-fill-color: #ffffff !important;
  text-shadow: 0 2px 18px rgba(0, 0, 0, .35) !important;
}

html body section[data-home-hero] .hero-overlay .intro-title-amigos,
html body section[data-home-hero] .hero-overlay .intro-title-maler,
html body[data-page="home"] section[data-home-hero] .intro-title-amigos,
html body[data-page="home"] section[data-home-hero] .intro-title-maler {
  display: inline-block !important;
  font: inherit !important;
  font-size: inherit !important;
  font-weight: inherit !important;
  line-height: inherit !important;
  letter-spacing: inherit !important;
  text-align: inherit !important;
  vertical-align: baseline !important;
}

html body section[data-home-hero] .hero-overlay .intro-title-amigos,
html body[data-page="home"] section[data-home-hero] .intro-title-amigos {
  margin-right: 0.22em !important;
  color: #ffffff !important;
  -webkit-text-fill-color: #ffffff !important;
  text-shadow: 0 2px 18px rgba(0, 0, 0, .35) !important;
}

html body section[data-home-hero] .hero-overlay .intro-title-maler,
html body section[data-home-hero] .hero-overlay .responsive-hero-maler,
html body[data-page="home"] section[data-home-hero] .intro-title-maler,
html body[data-page="home"] section[data-home-hero] .responsive-hero-maler,
html body section[data-home-hero] h1.intro-title .intro-title-maler,
html body section[data-home-hero] h1.intro-title .responsive-hero-maler {
  background: linear-gradient(100deg, #f6be10 0%, #f36b35 48%, #ef168e 100%) !important;
  background-clip: text !important;
  -webkit-background-clip: text !important;
  color: transparent !important;
  -webkit-text-fill-color: transparent !important;
  text-shadow: none !important;
  filter: drop-shadow(0 2px 14px rgba(0, 0, 0, 0.28)) !important;
}

html body section[data-home-hero] .hero-overlay h2#homeHeroColorMessage span#homeHeroColorAccent {
  background: linear-gradient(100deg, #f6be10 0%, #f36b35 48%, #ef168e 100%) !important;
  background-clip: text !important;
  -webkit-background-clip: text !important;
  color: transparent !important;
  -webkit-text-fill-color: transparent !important;
  font-weight: 800 !important;
  text-shadow: none !important;
}
`;

const brandHeroCss = `
html body[data-page="home"] section[data-home-hero] .intro-title {
  mix-blend-mode: normal !important;
}

@keyframes homeHeroScrollCue {
  0%, 100% { transform: translateY(0); opacity: .72; }
  50% { transform: translateY(8px); opacity: 1; }
}

html body[data-page="home"] #homeHero #homeIntroScrollHint {
  position: absolute !important;
  left: 50% !important;
  top: auto !important;
  bottom: clamp(28px, 5vh, 58px) !important;
  display: inline-flex !important;
  flex-direction: column !important;
  align-items: center !important;
  gap: 8px !important;
  width: min(440px, calc(100% - 32px)) !important;
  margin: 0 !important;
  transform: translateX(-50%) !important;
  z-index: 32 !important;
  color: #fff !important;
  -webkit-text-fill-color: #fff !important;
  font-size: clamp(13px, 1.15vw, 17px) !important;
  font-weight: 600 !important;
  line-height: 1.3 !important;
  text-align: center !important;
  text-decoration: none !important;
  text-shadow: 0 2px 18px rgba(0, 0, 0, .55) !important;
  pointer-events: auto !important;
}

html body[data-page="home"] #homeHero #homeIntroScrollHint.is-disabled {
  visibility: hidden !important;
  pointer-events: none !important;
}

/* Once the finish picker is visible, the opening scroll cue must not retain
   an invisible hit area above its wallpaper, colour or texture controls. */
html body[data-page="home"] #homeHero:has(.paint-icons.show) #homeIntroScrollHint {
  visibility: hidden !important;
  pointer-events: none !important;
}

html body[data-page="home"] #homeHero .hero-scroll-arrow {
  display: grid !important;
  place-items: center !important;
  width: 42px !important;
  height: 34px !important;
  animation: homeHeroScrollCue 1.8s ease-in-out infinite !important;
}

html body[data-page="home"] #homeHero .hero-scroll-arrow svg {
  width: 34px !important;
  height: 34px !important;
  overflow: visible !important;
}

html body[data-page="home"] #homeHero .hero-scroll-arrow path {
  fill: none !important;
  stroke: currentColor !important;
  stroke-width: 2.4 !important;
  stroke-linecap: round !important;
  stroke-linejoin: round !important;
}


@media (min-width: 769px) {
  [data-home-hero] .responsive-hero-copy { display: none !important; }
  html body[data-page="home"] section[data-home-hero] .intro-title {
    width: min(96vw, 1840px) !important;
  }
  [data-home-hero] .intro-title-brand { display: inline-flex !important; }
  [data-home-hero] .intro-title-main {
    font-size: clamp(48px, 8.5vw, 140px) !important;
    line-height: .95 !important;
    white-space: nowrap !important;
  }
  [data-home-hero] .intro-title-gmbh {
    font-size: clamp(16px, 1.8vw, 30px) !important;
    font-weight: 800 !important;
  }
  [data-home-hero] .intro-title-sub {
    display: block !important;
    width: min(980px, 92vw) !important;
    margin: 24px auto 0 !important;
    font-size: clamp(15px, 1.35vw, 20px) !important;
    line-height: 1.55 !important;
  }
}

@media (max-width: 768px) {
  [data-home-hero] .intro-title-brand,
  [data-home-hero] .intro-title-sub { display: none !important; }
  [data-home-hero] .responsive-hero-copy,
  [data-home-hero] .responsive-hero-brand { display: grid !important; justify-items: center; line-height: 1; }
  html body section[data-home-hero] h1.intro-title .responsive-hero-amigos { color: #ffffff !important; -webkit-text-fill-color: #ffffff !important; text-shadow: 0 2px 18px rgba(0, 0, 0, .35) !important; background: none !important; }
  [data-home-hero] .responsive-hero-copy { width: 100%; }
  [data-home-hero] .responsive-hero-brand {
    display: flex !important;
    flex-wrap: nowrap !important;
    align-items: center !important;
    justify-content: center !important;
    width: 100%;
    gap: .25em;
    font-weight: 800;
    white-space: nowrap;
  }
  [data-home-hero] .responsive-hero-amigos,
  [data-home-hero] .responsive-hero-maler {
    font-size: clamp(28px, 10.2vw, 44px) !important;
    line-height: 1 !important;
    letter-spacing: -.055em !important;
  }
  [data-home-hero] .responsive-hero-maler-line {
    display: inline-flex !important;
    align-items: center !important;
    gap: .06em !important;
    white-space: nowrap !important;
  }
  [data-home-hero] .responsive-hero-maler-line small {
    display: inline-block !important;
    writing-mode: vertical-rl !important;
    transform: rotate(180deg) !important;
    font-size: clamp(9px, 2.5vw, 12px) !important;
    font-weight: 800 !important;
    letter-spacing: .02em !important;
    line-height: 1 !important;
    margin: 0 !important;
  }
  [data-home-hero] .responsive-hero-heading {
    display: block !important;
    width: min(100%, 370px) !important;
    margin: clamp(25px, 4svh, 36px) auto 0 !important;
    font-size: clamp(13px, 3.8vw, 17px) !important;
    font-weight: 500 !important;
    line-height: 1.35 !important;
    text-wrap: balance;
  }
  [data-home-hero] .responsive-hero-services {
    font-size: clamp(.85rem,3.6vw,1.25rem) !important;
    line-height: 1.4;
    margin-bottom: clamp(28px, 6vw, 42px) !important;
  }
  html body[data-page="home"] #homeHero .hero-overlay {
    display: flex !important;
    flex-direction: column !important;
    align-items: center !important;
    justify-content: flex-start !important;
    padding-top: clamp(132px, 18svh, 190px) !important;
    pointer-events: none !important;
  }
  html body[data-page="home"] section[data-home-hero] .intro-title {
    position: relative !important;
    top: auto !important;
    left: auto !important;
    transform: none !important;
    width: min(920px, calc(100% - 32px)) !important;
    margin: 0 auto !important;
    pointer-events: auto !important;
  }
  html body[data-page="home"] #homeHero #homeIntroScrollHint {
    position: absolute !important;
    left: 50% !important;
    bottom: max(130px, calc(env(safe-area-inset-bottom) + 112px)) !important;
    transform: translateX(-50%) !important;
    font-size: 14px !important;
    width: calc(100% - 48px) !important;
  }
}

@media (prefers-reduced-motion: reduce) {
  html body[data-page="home"] #homeHero .hero-scroll-arrow {
    animation: none !important;
  }
}
`;

export default function Page() {
  return (
    <AssetPageShell
      css={["/style.css?v=home-hero-20261222f"]}
      scripts={["/script.js?v=home-hero-20261222f"]}
      shell
    >
      <HomeBeforeOffer />
      <OfferCalculatorHomeCta />
      <HomeBeforeProjects />
      <HomeProjectsAndAfter />
      <style dangerouslySetInnerHTML={{ __html: forcedHomeHeroButtonCss }} data-home-hero-button-force />
      <style dangerouslySetInnerHTML={{ __html: homeHeroOverlayResetCss + brandHeroCss }} data-home-hero-overlay-reset />
    </AssetPageShell>
  );
}
