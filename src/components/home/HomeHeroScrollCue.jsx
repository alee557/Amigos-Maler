"use client";

import { useLanguage } from "@/components/LanguageProvider";

export default function HomeHeroScrollCue() {
  const { t } = useLanguage();
  const label = t("Scroll down and step inside.");

  return (
    <a id="homeIntroScrollHint" href="#homeHeroWelcome" className="hero-scroll-cue" aria-label={label} data-i18n-skip>
      <span className="hero-scroll-arrow" aria-hidden="true">
        <svg viewBox="0 0 32 32" role="presentation">
          <path d="M7 12.5 16 21l9-8.5" />
        </svg>
      </span>
      <span>{label}</span>
    </a>
  );
}
