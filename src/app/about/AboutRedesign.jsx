'use client';

import styles from './AboutRedesign.module.css';
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/components/LanguageProvider';

const storyCards = [
  { year: '2016', title: 'The Founding of Amigos Maler', image: '/assets/about-redesign/founding-team.webp', text: 'In 2016, Patricio Arias and his best friend Marco Castillo Guzman founded Amigos Maler GmbH together. Built on friendship, mutual trust, and a shared passion for the painting trade, they established an independent company.' },
  { year: '2021', title: 'A Special Connection', image: '/assets/about-redesign/pius-caminada-succession.webp', text: 'In 2021, experienced master painter and entrepreneur Pius Caminada placed his trust in Patricio Arias, giving him the opportunity to take over his former workshop and continue serving some of his long-standing customers. With his personal support, valuable customer relationships were maintained and traditional craftsmanship preserved.' },
  { year: 'Today', title: 'Preserving Tradition. Shaping the Future.', image: '/assets/about-redesign/story-reference-today.webp', text: 'Today, Patricio Arias leads Amigos Maler GmbH as the sole shareholder, owner and managing director. As a qualified Swiss painter (EFZ), he combines traditional craftsmanship with modern techniques, personal consultation and a clear vision for the future.' },
];

const values = [
  ['◇', 'Professional Expertise', 'Years of experience and precise craftsmanship with attention to detail.'],
  ['♧', 'Personal Consultation', 'We listen, understand your needs and develop individual solutions.'],
  ['⌁', 'Quality & Service', 'Careful execution, premium materials and reliable support.'],
  ['⌂', 'Property Value Preservation', 'We think beyond the next coat of paint and help protect your property.'],
];

const steps = [
  ['01', 'Consultation', 'We discuss your wishes and analyse the situation on-site.', '/assets/services/pexels-kseniachernaya-5691513.webp'],
  ['02', 'Planning', 'You receive a transparent quotation and a clear plan for your project.', '/assets/services/pexels-mikhail-nilov-8296991.webp'],
  ['03', 'Execution', 'Our professionals work carefully, cleanly and reliably.', '/assets/services/Renovation.webp'],
  ['04', 'Final Result', 'We hand over your project on schedule and make sure you enjoy the results.', '/assets/projects/project-14.webp'],
];

const partnerLogos = [
  ['Schaeppi', '/assets/about-partners/schaeppi.svg'],
  ['Maler Gipser', '/assets/about-partners/maler-gipser.webp'],
  ['Fellmann Coiffeur', '/assets/about-partners/fellmann-coiffeur.webp'],
  ['Akineta', '/assets/about-partners/akineta.webp'],
  ['SBB CFF FFS', '/assets/about-partners/sbb-cff-ffs.webp'],
  ['Regimo Aarau', '/assets/about-partners/regimo-aarau.webp'],
  ['Baur Trinh & Partner', '/assets/about-partners/btp-immobilien.webp'],
  ['MCI Group', '/assets/about-partners/mci-group.webp'],
  ['Scaffs Geruestbau', '/assets/about-partners/scaffs.webp', true],
  ['GTT', '/assets/about-partners/gtt.webp', true],
];

const customerReviews = [
  ['Natasha Fischer', 'Switzerland', "We are absolutely thrilled with Patricio's work. Both interior and exterior walls were painted perfectly. The work was clean, precise, and completed with great attention to detail."],
  ['Bettina Marinelli', 'Switzerland', 'Our ground floor, entrance, living room, kitchen, stairwell and doors were beautifully painted. Expert advice, careful execution, and excellent quality.'],
  ['Melanie Bryan', 'Aarau', 'Amigos Maler provided expert advice and professional service. They were dedicated, helpful, and delivered outstanding results.'],
  ['Sabiduri 1010', 'Switzerland', "I needed help painting my office wall and couldn't have wished for a better person. Professional, reliable, and excellent work."],
  ['Rineta Slishani', 'Switzerland', 'Highly recommended! The work was completed reliably, on schedule, and with excellent quality.'],
  ['Corinne Sittmann', 'Switzerland', 'Very friendly and competent advice. The work was completed quickly and to a high standard. I would definitely hire Amigos again.'],
  ['Erich Leimgruber', 'Switzerland', 'The workers are very competent, clean, and precise. The price-performance ratio is excellent.'],
  ['Benjamin Allemann', 'Switzerland', 'You guys are great, friendly, and very helpful. We would book you again anytime.'],
];

const heroCopy = {
  de: {
    kicker: 'ÜBER UNS',
    headline: 'Jeder Unternehmer hat ',
    accent: 'seine Geschichte.',
    description: 'Unsere Geschichte wird von Menschen, Leidenschaft und dem Vertrauen unserer Kunden geprägt.',
    photoAlt: 'Amigos Maler Firmengebäude und Servicefahrzeug',
    action: 'Unsere Geschichte entdecken',
  },
  en: {
    kicker: 'ABOUT US',
    headline: 'Every entrepreneur has ',
    accent: 'a story.',
    description: 'Our story is shaped by people, passion and the trust of our customers.',
    photoAlt: 'Amigos Maler company building and service van',
    action: 'Discover our story',
  },
  es: {
    kicker: 'SOBRE NOSOTROS',
    headline: 'Cada emprendedor tiene ',
    accent: 'su historia.',
    description: 'Nuestra historia está formada por personas, pasión y la confianza de nuestros clientes.',
    photoAlt: 'Edificio y vehículo de servicio de Amigos Maler',
    action: 'Descubre nuestra historia',
  },
};

function Arrow() { return <span className={styles.arrow} aria-hidden="true">→</span>; }

function FounderSection() {
  return (
    <section className="founder-section" id="founder">
      <div className="section-shell founder-grid">
        <div className="founder-visual-wrap reveal-image" id="founderCardWrap"><div className="founder-ambient-glow" id="founderAmbientGlow" aria-hidden="true"></div><div className="founder-card-3d" id="founderCard3d"><figure className="founder-image"><img src="/assets/about-redesign/patricio-arias-portrait.webp" alt="Patricio Arias, Founder and Managing Director of Amigos Maler GmbH" loading="lazy" decoding="async" /><div className="founder-image-glare" id="founderGlare" aria-hidden="true"></div></figure><div className="founder-badge-floating"><div className="badge-icon-wrap"><svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="#FFB800" stroke="#FF7A1A" strokeWidth="1.2" /></svg></div><div className="badge-text"><strong>Swiss Craftsmanship</strong><span>Olten &amp; Greater Switzerland</span></div></div></div></div>
        <div className="founder-editorial-copy"><div className="reveal-block"><div className="founder-eyebrow"><span className="eyebrow-text">FOUNDER &amp; MANAGING DIRECTOR</span></div><h2 className="founder-name">Patricio Arias</h2><p className="founder-mantra">Craftsmanship. Responsibility. Vision.</p></div><div className="founder-pullquote reveal-block"><span className="quote-mark" aria-hidden="true">“</span><p className="quote-text">We don&apos;t simply paint walls. We create spaces, protect substance, and preserve lasting value.</p></div><div className="founder-narrative reveal-block"><p>To me, authentic craftsmanship means far more than a technically clean finish. It is a personal responsibility toward the building, the architecture, and the trust placed in our hands.</p><p>With Amigos Maler, our ambition is not merely completing projects. We build long-term relationships, delivering meticulous execution and sustainable protection that property owners can count on for generations.</p></div><div className="founder-hallmarks reveal-block"><div className="hallmark-item"><span className="hallmark-num">01</span><div className="hallmark-body"><strong>Personal Accountability</strong><span>Direct client consultation and project oversight from start to finish.</span></div></div><div className="hallmark-item"><span className="hallmark-num">02</span><div className="hallmark-body"><strong>Substance Protection</strong><span>Premium materials and sustainable methods that preserve building value.</span></div></div></div><div className="founder-action-row reveal-block"><div className="founder-signoff"><span className="founder-sig-name">Patricio Arias</span><span className="founder-sig-title">Managing Director · Amigos Maler GmbH</span></div><a href="/online-booking?package=consultation#onlineBookingForm" className={`${styles.gradientButton} founder-cta-btn`}><span className={`${styles.founderArrow} founder-arrow`} aria-hidden="true"><svg className={styles.founderArrowIcon} viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" /></svg></span><span>Discuss Your Project</span></a></div></div>
      </div>
    </section>
  );
}

export default function AboutRedesign() {
  const [expandedStory, setExpandedStory] = useState(null);
  const reviewViewportRef = useRef(null);
  const reviewDragRef = useRef(null);
  const { locale } = useLanguage();
  const hero = heroCopy[locale] || heroCopy.de;

  useEffect(() => {
    const viewport = reviewViewportRef.current;
    if (!viewport) return undefined;

    let frame;
    let previousTime = 0;
    const autoScroll = (time) => {
      if (!reviewDragRef.current && previousTime && viewport.scrollWidth > viewport.clientWidth) {
        viewport.scrollLeft += (time - previousTime) * 0.035;
        if (viewport.scrollLeft >= viewport.scrollWidth / 2) viewport.scrollLeft = 0;
      }
      previousTime = time;
      frame = requestAnimationFrame(autoScroll);
    };

    frame = requestAnimationFrame(autoScroll);
    return () => cancelAnimationFrame(frame);
  }, []);

  function startReviewDrag(event) {
    const viewport = reviewViewportRef.current;
    if (!viewport || (event.pointerType === 'mouse' && event.button !== 0)) return;
    reviewDragRef.current = { startX: event.clientX, startScrollLeft: viewport.scrollLeft };
    viewport.setPointerCapture(event.pointerId);
  }

  function moveReviewDrag(event) {
    const viewport = reviewViewportRef.current;
    const drag = reviewDragRef.current;
    if (!viewport || !drag) return;
    viewport.scrollLeft = drag.startScrollLeft - (event.clientX - drag.startX);
  }

  function stopReviewDrag(event) {
    const viewport = reviewViewportRef.current;
    if (viewport?.hasPointerCapture(event.pointerId)) viewport.releasePointerCapture(event.pointerId);
    reviewDragRef.current = null;
  }

  return <main id="aboutPage" className={styles.aboutPage}>
    <section className={styles.hero} data-hero data-i18n-skip>
      <div className={styles.heroInner}>
        <p className={styles.kicker}>{hero.kicker}</p>
        <h1>{hero.headline}<span className={styles.heroAccent}>{hero.accent}</span></h1>
        <figure className={styles.heroPhoto}>
          <img src="/assets/about-redesign/amigos-building-and-van.webp" alt={hero.photoAlt} fetchPriority="high" />
        </figure>
        <p className={styles.heroText}>{hero.description}</p>
        <a id="aboutHeroStoryCta" className={styles.gradientButton} href="#story">{hero.action}</a>
      </div>
    </section>
    <section className={styles.story} id="story">
      <div className={styles.sectionIntro}><p className={styles.kicker}>OUR STORY</p><h2>Founded on Friendship. <span>Grown Through Trust.</span></h2><p>Amigos Maler GmbH is more than a painting company. It is the story of people who believe in craftsmanship, take responsibility, and passionately create beautiful spaces and better living environments.</p></div>
      <div className={styles.storyGrid}>
        {storyCards.map((card, i) => {
          const isExpanded = expandedStory === card.year;
          const preview = `${card.text.split('. ')[0]}.`;
          return (
            <article className={styles.storyCard} key={card.year}>
              {card.year === '2021' ? (
                <div className={styles.successionPhoto}>
                  <img src={card.image} alt="Patricio Arias and Pius Caminada" />
                </div>
              ) : <img src={card.image} alt="" />}
              <div className={styles.storyCardBody}>
                <span className={styles.year}>{card.year}</span>
                <div className={styles.storyCopy}>
                  <h3>{card.title}</h3>
                  <p>{isExpanded ? card.text : preview}</p>
                  <button className={styles.readMore} type="button" onClick={() => setExpandedStory(isExpanded ? null : card.year)}>{isExpanded ? 'Show less' : 'Read more'}</button>
                </div>
              </div>
              {i < storyCards.length - 1 && <Arrow />}
            </article>
          );
        })}
      </div>
    </section>
    <FounderSection />
    <section className={styles.values}><div className={styles.sectionIntro}><p className={styles.kicker}>WHAT SETS US APART</p><h2>Our Values. <span>Your Advantage.</span></h2></div><div className={styles.valueGrid}>{values.map(([icon, title, text]) => <article className={styles.valueCard} key={title}><div className={styles.valueIcon}>{icon}</div><h3>{title}</h3><p>{text}</p></article>)}</div></section>
    <section className={styles.process}><div className={styles.sectionIntro}><p className={styles.kicker}>HOW WE WORK</p><h2>From Consultation to Completion.</h2></div><div className={styles.processGrid}>{steps.map(([num, title, text, image], i) => <article className={styles.processCard} key={title}><div className={styles.stepImage}><img src={image} alt="" /><span>{num}</span></div><h3>{title}</h3><p>{text}</p>{i < steps.length - 1 && <Arrow />}</article>)}</div></section>
    <section className={styles.partners}><div className={styles.sectionIntro}><p className={styles.kicker}>STRONGER TOGETHER</p><h2>Our Partners and References.</h2></div><p className={styles.partnerText}>We are proud of our network of trusted partners, suppliers and customers who support us every day. Together, we turn visions into reality.</p><div className={styles.logoGrid} aria-label="Partner logos"><div className={styles.logoTrack}>{[...partnerLogos, ...partnerLogos].map(([name, src, darkLogo], index) => <div key={`${name}-${index}`} className={`${styles.logoItem} ${darkLogo ? styles.darkLogoCard : ''}`} aria-hidden={index >= partnerLogos.length}><img src={src} alt={index >= partnerLogos.length ? '' : name} /></div>)}</div></div></section>
    <section className={styles.testimonials}><div className={styles.sectionIntro}><p className={styles.kicker}>WHAT OUR CLIENTS SAY</p><h2>Your Satisfaction Is Our Success.</h2></div><div className={styles.reviewGrid}><div className={styles.googleReview}><svg className={styles.googleLogo} viewBox="0 0 48 48" role="img" aria-label="Google"><path fill="#4285F4" d="M43.6 20H42v-.1H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.7-.4-4Z"/><path fill="#34A853" d="M6.3 14.7 12.9 19C14.7 15.4 18.9 13 24 13c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7Z"/><path fill="#FBBC05" d="M24 44c5.1 0 9.5-1.7 12.7-4.6l-6.2-5.1c-1.7 1.1-3.9 1.7-6.5 1.7-5.1 0-9.4-3.4-11-8l-6.5 5C9.7 39.7 16.3 44 24 44Z"/><path fill="#EA4335" d="M13 28c-.4-1.2-.7-2.6-.7-4s.2-2.8.7-4l-6.7-5.3C5 17.2 4 20.5 4 24s1 6.8 2.3 9.3L13 28Z"/></svg><b>5.0 <span>★★★★★</span></b><p>Over 35 Google reviews</p></div><div className={styles.reviewViewport} ref={reviewViewportRef} onPointerDown={startReviewDrag} onPointerMove={moveReviewDrag} onPointerUp={stopReviewDrag} onPointerCancel={stopReviewDrag}><div className={styles.quoteGrid}>{[...customerReviews, ...customerReviews].map(([name, location, text], index) => <blockquote key={`${name}-${index}`}><span>“</span><p>{text}</p><cite>{name} · {location}</cite><small>★★★★★</small></blockquote>)}</div></div></div></section>
    <section className={styles.cta}><div><p className={styles.kicker}>GET IN TOUCH</p><h2>We look forward to bringing<br />your next project to life.</h2><div className={styles.ctaActions}><a className={styles.gradientButton} href="/contact">Contact Us</a><a className={styles.gradientButton} href="/contact">Request a Free Quote</a></div></div></section>
  </main>;
}
