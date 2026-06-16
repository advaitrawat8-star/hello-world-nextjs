"use client";

import { useEffect, useRef, useState } from "react";
import { ideas } from "./_data/ideas";
import { WIDGETS } from "./_components/widgets";

export default function Home() {
  return (
    <main className="page">
      <Aurora />
      <Hero />
      <Deck />
      <Footer />
    </main>
  );
}

/* Animated ambient background blobs */
function Aurora() {
  return (
    <div className="aurora" aria-hidden>
      <span className="blob b1" />
      <span className="blob b2" />
      <span className="blob b3" />
      <span className="grain" />
    </div>
  );
}

function Hero() {
  return (
    <header className="hero">
      <div className="hero-inner reveal is-in">
        <span className="kicker">
          <span className="kicker-dot" /> Six problems · zero competition
        </span>
        <h1 className="hero-title">
          The future is full of
          <span className="grad-text"> unsolved problems.</span>
        </h1>
        <p className="hero-sub">
          A pocket deck of real-world problems nobody is building for — each one
          quietly waiting for AI. Swipe through. Play with them.
        </p>
        <a className="hero-scroll" href="#deck">
          <span>Explore the deck</span>
          <span className="chevron" />
        </a>
      </div>
    </header>
  );
}

function Deck() {
  const [saved, setSaved] = useState<string[]>([]);

  function toggleSave(id: string) {
    setSaved((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  }

  return (
    <section className="deck" id="deck">
      <ProgressRail count={ideas.length} savedCount={saved.length} />
      {ideas.map((idea, i) => (
        <IdeaCard
          key={idea.id}
          idea={idea}
          index={i}
          saved={saved.includes(idea.id)}
          onSave={() => toggleSave(idea.id)}
        />
      ))}
    </section>
  );
}

function ProgressRail({
  count,
  savedCount,
}: {
  count: number;
  savedCount: number;
}) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    function onScroll() {
      const cards = document.querySelectorAll<HTMLElement>(".idea-card");
      const mid = window.innerHeight / 2;
      let best = 0;
      let bestDist = Infinity;
      cards.forEach((c, i) => {
        const r = c.getBoundingClientRect();
        const dist = Math.abs(r.top + r.height / 2 - mid);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      });
      setActive(best);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="rail" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className={`rail-dot ${i === active ? "is-active" : ""}`} />
      ))}
      {savedCount > 0 && <span className="rail-saved">♥ {savedCount}</span>}
    </div>
  );
}

function IdeaCard({
  idea,
  index,
  saved,
  onSave,
}: {
  idea: (typeof ideas)[number];
  index: number;
  saved: boolean;
  onSave: () => void;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);
  const Widget = WIDGETS[idea.widget];

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <article
      ref={ref}
      className={`idea-card reveal ${inView ? "is-in" : ""}`}
      style={
        {
          ["--a1" as string]: idea.accent[0],
          ["--a2" as string]: idea.accent[1],
        } as React.CSSProperties
      }
    >
      <div className="card-glow" aria-hidden />
      <div className="card-body">
        <div className="card-head">
          <span className="card-glyph">{idea.glyph}</span>
          <div className="card-titles">
            <span className="card-num">
              {String(index + 1).padStart(2, "0")} / {String(ideas.length).padStart(2, "0")}
            </span>
            <h2 className="card-name">{idea.name}</h2>
            <p className="card-tag">{idea.tagline}</p>
          </div>
          <button
            className={`save-btn ${saved ? "is-saved" : ""}`}
            onClick={onSave}
            aria-pressed={saved}
            aria-label={saved ? "Remove from saved" : "Save idea"}
          >
            {saved ? "♥" : "♡"}
          </button>
        </div>

        <dl className="card-grid">
          <div className="cell">
            <dt>The problem</dt>
            <dd>{idea.problem}</dd>
          </div>
          <div className="cell">
            <dt>Why nobody solves it</dt>
            <dd>{idea.whyUnsolved}</dd>
          </div>
          <div className="cell">
            <dt>Where AI comes in</dt>
            <dd>{idea.aiAngle}</dd>
          </div>
        </dl>

        <div className="card-stat">
          <strong>{idea.stat.value}</strong>
          <span>{idea.stat.label}</span>
        </div>

        <div className="card-demo">
          <span className="demo-label">Try it →</span>
          <Widget />
        </div>
      </div>
    </article>
  );
}

function Footer() {
  return (
    <footer className="foot">
      <p className="foot-line">
        Pick one. The best startups begin where everyone else looked away.
      </p>
      <span className="foot-meta">Built as an interactive idea deck · 2026</span>
    </footer>
  );
}
