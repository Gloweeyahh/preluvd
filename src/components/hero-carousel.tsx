"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const slides = [
  {
    eyebrow: "PRE-LOVED MARKETPLACE",
    title: <>Fashion finds<br />that feel new</>,
    description: "Buy and sell quality pre-loved fashion, beauty, gadgets and more.",
    action: "Shop Now",
    href: "/search",
    image: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=1200&q=90",
    imageAlt: "Black fashion model in a polished editorial portrait",
    theme: "fashion",
  },
  {
    eyebrow: "GIVE GOOD THINGS A SECOND LIFE",
    title: <>Your next sale<br />starts here</>,
    description: "Make room for something new. List the pieces you no longer reach for.",
    action: "Start Selling",
    href: "/sell",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=1100&q=90",
    imageAlt: "Carefully styled everyday bag",
    theme: "sell",
  },
  {
    eyebrow: "PRE-LOVED. STYLE-FORWARD.",
    title: <>Find, buy &amp; sell<br />pre-loved items</>,
    description: "Great pieces deserve another chapter. Yours could be waiting here.",
    action: "Explore Marketplace",
    href: "/categories",
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=1100&q=90",
    imageAlt: "Burgundy handbag styled as a fashion accessory",
    theme: "market",
  },
];

export default function HeroCarousel() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setActive((current) => (current + 1) % slides.length), 5200);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="pl-carousel" aria-label="Preluvd featured collections">
      <div className="pl-carousel-track" style={{ transform: `translateX(-${active * 100}%)` }}>
        {slides.map((slide, index) => (
          <article className={`pl-carousel-slide pl-slide-${slide.theme}`} key={slide.theme} aria-hidden={active !== index}>
            <div className="pl-carousel-copy">
              <span className="pl-pill">{slide.eyebrow}</span>
              <h1>{slide.title}</h1>
              <p>{slide.description}</p>
              <Link href={slide.href} className="pl-cta">{slide.action}<span>→</span></Link>
            </div>
            <div className="pl-carousel-image">
              <img src={slide.image} alt={slide.imageAlt} />
            </div>
          </article>
        ))}
      </div>
      <div className="pl-carousel-dots" role="tablist" aria-label="Choose featured slide">
        {slides.map((slide, index) => (
          <button key={slide.theme} type="button" role="tab" aria-label={`Show slide ${index + 1}`} aria-selected={active === index} className={active === index ? "is-active" : ""} onClick={() => setActive(index)} />
        ))}
      </div>
    </section>
  );
}
