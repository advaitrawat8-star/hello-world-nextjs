"use client";

import { useEffect, useRef, useState } from "react";

export default function Home() {
  return (
    <main className="site">
      <Grain />
      <Nav />
      <Hero />
      <Ache />
      <Steps />
      <Memory />
      <Keep />
      <Voices />
      <Pricing />
      <Closing />
      <Footer />
    </main>
  );
}

/* Subtle paper grain + warm light, fixed behind everything */
function Grain() {
  return (
    <div className="atmos" aria-hidden>
      <span className="warmth" />
      <span className="grain" />
    </div>
  );
}

/* A hook that fades a section in as it enters the viewport */
function useReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return { ref, shown };
}

function Nav() {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <nav className={`nav ${solid ? "is-solid" : ""}`}>
      <a className="wordmark" href="#top">
        Keepsake
      </a>
      <div className="nav-links">
        <a href="#how">How it works</a>
        <a href="#memory">A memory</a>
        <a href="#pricing">Pricing</a>
      </div>
      <a className="nav-cta" href="#start">
        Begin a story
      </a>
    </nav>
  );
}

function Hero() {
  const { ref, shown } = useReveal<HTMLElement>();
  return (
    <header id="top" className={`hero ${shown ? "in" : ""}`} ref={ref}>
      <div className="hero-copy">
        <p className="eyebrow">
          <span className="eyebrow-line" /> A keepsake for the people you love
        </p>
        <h1 className="hero-title">
          Their stories deserve
          <br />
          to <em>outlive</em> them.
        </h1>
        <p className="hero-lede">
          Keepsake sits with your mother, your grandfather, the ones who carry
          the family&apos;s memory — and gently draws out a lifetime of stories.
          Kept forever, in their own voice.
        </p>
        <div className="hero-actions">
          <a className="btn btn-primary" href="#start">
            Begin a story
          </a>
          <a className="btn btn-ghost" href="#how">
            See how it feels
          </a>
        </div>
        <p className="hero-foot">
          No app for them to learn. They simply talk — like they always have.
        </p>
      </div>

      <div className="hero-figure" aria-hidden>
        <div className="book">
          <div className="book-spine" />
          <div className="book-cover">
            <span className="book-ornament">❦</span>
            <span className="book-title">The Life &amp; Times of Salvatore</span>
            <span className="book-rule" />
            <span className="book-sub">as told to his family</span>
            <span className="book-years">1939 — present</span>
            <span className="book-foot">A Keepsake edition</span>
          </div>
        </div>
      </div>
    </header>
  );
}

function Ache() {
  const { ref, shown } = useReveal<HTMLDivElement>();
  return (
    <section className="ache">
      <div className={`ache-inner reveal ${shown ? "in" : ""}`} ref={ref}>
        <p className="ache-line">
          Somewhere, right now, a grandparent is telling a story for the last
          time — and no one is writing it down.
        </p>
        <p className="ache-sub">
          We remember their face. We forget the sound of how they said it, the
          small details, the names. Within a generation, most of it is gone.
        </p>
      </div>
    </section>
  );
}

const STEPS = [
  {
    n: "01",
    title: "We call, the way a curious grandchild would",
    body: "A warm, unhurried conversation by phone — no apps, no setup. Keepsake asks the questions you'd never think to, and the ones you'd never dare.",
  },
  {
    n: "02",
    title: "They simply talk",
    body: "Twenty quiet minutes a week. It listens, remembers what was said last time, and follows the thread — gently, never rushing, never prying.",
  },
  {
    n: "03",
    title: "You keep it, always",
    body: "Every story is transcribed, organised into chapters, and bound into a keepsake you can hold — with their real voice saved beside every word.",
  },
];

function Steps() {
  return (
    <section className="steps" id="how">
      <SectionLabel text="How it works" />
      <div className="steps-grid">
        {STEPS.map((s, i) => (
          <Step key={s.n} step={s} index={i} />
        ))}
      </div>
    </section>
  );
}

function Step({
  step,
  index,
}: {
  step: (typeof STEPS)[number];
  index: number;
}) {
  const { ref, shown } = useReveal<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={`step reveal ${shown ? "in" : ""}`}
      style={{ transitionDelay: `${index * 90}ms` }}
    >
      <span className="step-n">{step.n}</span>
      <h3 className="step-title">{step.title}</h3>
      <p className="step-body">{step.body}</p>
    </div>
  );
}

/* Interactive centerpiece: a real-feeling memory that plays back */
const TRANSCRIPT = [
  "The bakery opened at four, so your great-grandmother was up at three.",
  "I used to sit on the flour sacks in the dark and watch her hands.",
  "She never measured a thing. She'd say, “the dough tells you when it's ready.”",
  "I can still smell it. Sunday mornings, the whole street smelled of it.",
];

function Memory() {
  const { ref, shown } = useReveal<HTMLElement>();
  const [playing, setPlaying] = useState(false);
  const [revealed, setRevealed] = useState(0);

  useEffect(() => {
    if (!playing) return;
    if (revealed >= TRANSCRIPT.length) {
      const done = window.setTimeout(() => setPlaying(false), 600);
      return () => window.clearTimeout(done);
    }
    const t = window.setTimeout(
      () => setRevealed((r) => r + 1),
      revealed === 0 ? 500 : 1700
    );
    return () => window.clearTimeout(t);
  }, [playing, revealed]);

  function toggle() {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (revealed >= TRANSCRIPT.length) setRevealed(0);
    setPlaying(true);
  }

  return (
    <section id="memory" className={`memory ${shown ? "in" : ""}`} ref={ref}>
      <SectionLabel text="A memory, kept" />
      <figure className="memory-card">
        <div className="memory-head">
          <div className="memory-portrait" aria-hidden>
            <span>S</span>
          </div>
          <div className="memory-meta">
            <p className="memory-name">Salvatore, 84</p>
            <p className="memory-chapter">Chapter Two · The Bakery on Via Roma</p>
          </div>
          <button
            className={`play ${playing ? "is-playing" : ""}`}
            onClick={toggle}
            aria-label={playing ? "Pause" : "Play in his voice"}
          >
            <span className="play-wave" aria-hidden>
              {Array.from({ length: 5 }, (_, i) => (
                <i key={i} style={{ animationDelay: `${i * 0.12}s` }} />
              ))}
            </span>
            {playing ? "Playing…" : "Play in his voice"}
          </button>
        </div>

        <blockquote className="memory-body">
          {TRANSCRIPT.map((line, i) => (
            <p
              key={i}
              className={`memory-line ${i < revealed ? "in" : ""}`}
            >
              {line}
            </p>
          ))}
          {revealed === 0 && !playing && (
            <p className="memory-hint">Press play to hear this one.</p>
          )}
        </blockquote>

        <figcaption className="memory-foot">
          Transcribed and bound automatically — exactly as he told it.
        </figcaption>
      </figure>
    </section>
  );
}

const KEEPS = [
  {
    title: "A printed book",
    body: "Cloth-bound, chaptered, and beautiful — their life in their words, on a shelf where it belongs.",
  },
  {
    title: "Their voice, saved",
    body: "Every story preserved as audio, so you never forget the way they actually sounded.",
  },
  {
    title: "A living archive",
    body: "Searchable and shareable with the whole family. Ask it anything; it answers in their stories.",
  },
];

function Keep() {
  return (
    <section className="keep">
      <SectionLabel text="What you keep" />
      <div className="keep-grid">
        {KEEPS.map((k, i) => (
          <KeepCard key={k.title} item={k} index={i} />
        ))}
      </div>
    </section>
  );
}

function KeepCard({
  item,
  index,
}: {
  item: (typeof KEEPS)[number];
  index: number;
}) {
  const { ref, shown } = useReveal<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={`keep-card reveal ${shown ? "in" : ""}`}
      style={{ transitionDelay: `${index * 90}ms` }}
    >
      <h3 className="keep-title">{item.title}</h3>
      <p className="keep-body">{item.body}</p>
    </div>
  );
}

function Voices() {
  const { ref, shown } = useReveal<HTMLElement>();
  return (
    <section className={`voices reveal ${shown ? "in" : ""}`} ref={ref}>
      <blockquote className="voices-quote">
        <p>
          &ldquo;My dad passed in March. I have eleven hours of him telling me
          about his life, laughing, getting the dates wrong. I&apos;d trade
          almost anything for it.&rdquo;
        </p>
        <footer>— Priya, who started two months too soon to be too late</footer>
      </blockquote>
    </section>
  );
}

const PLANS = [
  {
    name: "The Archive",
    blurb: "Begin keeping the stories, in their own voice.",
    monthly: 15,
    features: [
      "A warm 20-minute call each week",
      "Transcribed & gathered into chapters",
      "Every story saved as audio, in their voice",
      "A private digital archive for the family",
    ],
    cta: "Start the Archive",
    featured: false,
  },
  {
    name: "The Keepsake",
    blurb: "The stories, bound into something you can hold.",
    monthly: 35,
    features: [
      "Everything in The Archive",
      "A cloth-bound printed book, reprinted yearly",
      "Up to 3 relatives add their own questions",
      "“Ask anything” searchable archive",
    ],
    cta: "Choose The Keepsake",
    featured: true,
  },
  {
    name: "The Legacy",
    blurb: "An heirloom built to pass down for generations.",
    monthly: 79,
    features: [
      "Everything in The Keepsake",
      "A leather-bound heirloom edition",
      "Multiple storytellers, woven together",
      "A dedicated memory curator",
      "Priority scheduling, whenever they're ready",
    ],
    cta: "Choose The Legacy",
    featured: false,
  },
];

function Pricing() {
  const { ref, shown } = useReveal<HTMLElement>();
  const [yearly, setYearly] = useState(false);

  return (
    <section id="pricing" className={`pricing ${shown ? "in" : ""}`} ref={ref}>
      <SectionLabel text="Pricing" />
      <div className="pricing-head">
        <h2 className="pricing-title">
          A small price for something
          <br />
          you can never buy back.
        </h2>
        <div className="bill-toggle" role="group" aria-label="Billing period">
          <button
            className={!yearly ? "is-on" : ""}
            onClick={() => setYearly(false)}
          >
            Monthly
          </button>
          <button
            className={yearly ? "is-on" : ""}
            onClick={() => setYearly(true)}
          >
            Yearly
            <span className="bill-save">2 months free</span>
          </button>
        </div>
      </div>

      <div className="plan-grid">
        {PLANS.map((p, i) => {
          const price = yearly ? p.monthly * 10 : p.monthly;
          return (
            <article
              key={p.name}
              className={`plan ${p.featured ? "is-featured" : ""}`}
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              {p.featured && <span className="plan-flag">Most loved</span>}
              <h3 className="plan-name">{p.name}</h3>
              <p className="plan-blurb">{p.blurb}</p>
              <div className="plan-price">
                <span className="plan-amount" key={`${p.name}-${yearly}`}>
                  ${price}
                </span>
                <span className="plan-per">/{yearly ? "year" : "month"}</span>
              </div>
              <ul className="plan-features">
                {p.features.map((f) => (
                  <li key={f}>
                    <span className="tick" aria-hidden>
                      ✦
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
              <a
                href="#start"
                className={`btn ${p.featured ? "btn-primary" : "btn-ghost"} plan-cta`}
              >
                {p.cta}
              </a>
            </article>
          );
        })}
      </div>
      <p className="pricing-note">
        Every plan is a gift you set up once. Cancel anytime — the stories
        you&apos;ve already kept are yours forever.
      </p>
    </section>
  );
}

function Closing() {
  const { ref, shown } = useReveal<HTMLElement>();
  return (
    <section className={`closing reveal ${shown ? "in" : ""}`} id="start" ref={ref}>
      <h2 className="closing-title">
        Start before
        <br />
        the stories fade.
      </h2>
      <p className="closing-sub">
        The hardest part is beginning. We&apos;ll make the first call this week.
      </p>
      <form className="closing-form" onSubmit={(e) => e.preventDefault()}>
        <input
          className="closing-input"
          type="email"
          placeholder="Your email"
          aria-label="Your email"
          required
        />
        <button className="btn btn-primary" type="submit">
          Begin a story
        </button>
      </form>
      <p className="closing-fine">
        A gift for them. A keepsake for you. Cancel anytime.
      </p>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <span className="footer-mark">Keepsake</span>
      <span className="footer-line">Made for the people we can&apos;t lose.</span>
    </footer>
  );
}

function SectionLabel({ text }: { text: string }) {
  const { ref, shown } = useReveal<HTMLParagraphElement>();
  return (
    <p ref={ref} className={`section-label reveal ${shown ? "in" : ""}`}>
      {text}
    </p>
  );
}
