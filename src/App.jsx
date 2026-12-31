import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Margins, { useToys } from "./Margins.jsx";
import SandTable from "./SandTable.jsx";
import { Moving, PidPlot, VexPhotos } from "./Visuals.jsx";
import { profile, software, robotics, personal, experience, highlights, more, skills, vexSeasons, vexAwards } from "./data.js";

const BASE = import.meta.env.BASE_URL;
const TABS = { software, robotics, personal };

const GitHubIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
    <path d="M12 .5A11.5 11.5 0 0 0 .5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.34-1.3-1.7-1.3-1.7-1.06-.72.08-.71.08-.71 1.17.08 1.78 1.2 1.78 1.2 1.04 1.79 2.74 1.27 3.4.97.11-.76.41-1.27.74-1.56-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.25 5.68.42.37.8 1.1.8 2.22v3.29c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5z" />
  </svg>
);
const LinkedInIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.22.79 24 1.77 24h20.45c.98 0 1.78-.78 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
  </svg>
);
const Arrow = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="7" y1="17" x2="17" y2="7" />
    <polyline points="8 7 17 7 17 16" />
  </svg>
);
const Right = () => (
  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="13 6 19 12 13 18" />
  </svg>
);

const Chevron = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

function Rich({ text }) {
  return text.split(/(\*\*[^*]+\*\*)/).map((part, i) =>
    part.startsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : part
  );
}

function parse() {
  const [page, a, b] = window.location.hash.replace(/^#\/?/, "").split("/");
  if (page === "projects") {
    // The tab used to be called "vibe", so old links still work
    const tab = a === "vibe" ? "personal" : a in TABS ? a : "software";
    const project = b ? TABS[tab].find((p) => p.slug === b) : null;
    return { page, tab, slug: project ? project.slug : null, target: null };
  }
  if (page === "experience") return { page, target: a || null };
  return { page: "home", target: null };
}

function useRoute() {
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const on = () => setRoute(parse());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  useEffect(() => {
    if (!route.target) {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    const go = () => {
      const el = document.getElementById(route.target);
      if (!el) return;
      el.classList.add("is-in");
      el.scrollIntoView({ block: "start" });
    };
    const a = setTimeout(go, 60);
    const b = setTimeout(go, 520);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [route.page, route.tab, route.slug, route.target]);
  return route;
}

function pageTitle(route) {
  if (route.slug) return TABS[route.tab].find((p) => p.slug === route.slug).name;
  if (route.page === "projects") return TAB_INFO[route.tab].full;
  if (route.page === "experience") return "Experience";
  return null;
}

function useReveal() {
  useEffect(() => {
    const seen = new WeakSet();
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            seen.add(e.target);
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.1 }
    );
    const scan = () =>
      document.querySelectorAll("[data-reveal]:not(.is-in)").forEach((el) => {
        if (seen.has(el)) el.classList.add("is-in");
        else io.observe(el);
      });
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.getElementById("root"), {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);
}

function Nav({ page }) {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 30);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const link = (key, href, label) => (
    <a href={href} className={page === key ? "is-current" : ""} aria-current={page === key ? "page" : undefined}>
      {label}
    </a>
  );
  return (
    <nav className={`nav${solid ? " is-solid" : ""}`} aria-label="Main">
      <a href="#/" className="nav__mark">
        Aryaen<span> Sharma</span>
      </a>
      <div className="nav__links">
        {link("projects", "#/projects/software", "Projects")}
        {link("experience", "#/experience", "Experience")}
        <a className="nav__cta" href={`mailto:${profile.email}`}>
          Email me
        </a>
      </div>
    </nav>
  );
}

function Hero() {
  return (
    <header className="hero">
      <div className="hero__text">
        <div>
          <h1>Aryaen Sharma</h1>
          <div className="hero__uni">
            <img src={`${BASE}media/uwaterloo.webp`} alt="" width="116" height="132" />
            <div>
              <p className="hero__school">{profile.school}</p>
              <p className="hero__year">{profile.status}</p>
              <p className="hero__open">{profile.open}</p>
            </div>
          </div>
          <p className="hero__intro">{profile.intro}</p>
        </div>
        <div className="hero__cta">
          {profile.resumes.map((r) => (
            <a key={r.file} className={`btn btn--fill`} href={`${BASE}${r.file}`} target="_blank" rel="noreferrer">
              {r.label}
            </a>
          ))}
          <a className="hero__link" href={profile.github} target="_blank" rel="noreferrer">
            <GitHubIcon /> GitHub
          </a>
          <a className="hero__link" href={profile.linkedin} target="_blank" rel="noreferrer">
            <LinkedInIcon /> LinkedIn
          </a>
        </div>
      </div>
      <SandTable>
        <span>
          Draw in it. Based on <a href="#/projects/robotics/sand-table">one I built with a partner</a>.
        </span>
      </SandTable>
    </header>
  );
}

function PieceLinks({ href, name }) {
  const [, , tab, slug] = href.split("/");
  const { live, code } = TABS[tab].find((p) => p.slug === slug).links;
  return (
    <p className="piece__links">
      <a href={href} aria-label={`Read more about ${name}`}>
        Read more
      </a>
      {live && (
        <a href={live} target="_blank" rel="noreferrer">
          Live demo
        </a>
      )}
      {code && (
        <a href={code} target="_blank" rel="noreferrer" aria-label={`Source code for ${name}`}>
          Source code
        </a>
      )}
    </p>
  );
}

function Home() {
  return (
    <>
      <Hero />
      <section className="row">
        <header className="row__head">
          <h2>Experience</h2>
          <a href="#/experience">Full details</a>
        </header>
        <ul className="roles">
          {experience.filter((e) => e.short).map((e) => (
            <li key={e.id}>
              <a href={`#/experience/${e.id}`}>
                <b>{e.company}</b>
                <span className="roles__what">
                  {e.role}
                  <small>{e.short}</small>
                </span>
                <span className="roles__when">{e.period}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
      <section className="row">
        <header className="row__head">
          <h2>Projects</h2>
          <a href="#/projects/software">All projects</a>
        </header>
        <div className="work">
        {highlights.map((h) => (
          <article key={h.title} className="piece">
            {h.plot ? <PidPlot H={262} /> : h.video ? <Clip m={h} name={h.title} /> : <img src={`${BASE}${h.image}`} alt={h.alt} loading="lazy" />}
            <div className="piece__body">
              <h3>
                <a href={h.href}>{h.title}</a>
              </h3>
              <p>{h.text}</p>
              <PieceLinks href={h.href} name={h.title} />
            </div>
          </article>
        ))}
        </div>
      </section>
      <section className="row more-work">
        <h3>More projects</h3>
        <ul>
          {more.map((m) => (
            <li key={m.href}>
              <a href={m.href}>
                <b>{m.title}</b>
                <span>{m.text}</span>
                <span className="roles__when">{m.year}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function Media({ m, name, onOpen }) {
  if (!m) return null;
  if (m.type === "shots")
    return (
      <div className="media media--shots">
        <figure className="window">
          <img src={`${BASE}${m.main}`} alt={`${name} dashboard`} loading="lazy" />
        </figure>
        <button
          type="button"
          className="shot__play"
          onClick={() => onOpen({ src: m.video, video: true, caption: `${name} demo` })}
        >
          <span aria-hidden="true">▶</span> Watch the demo
        </button>
      </div>
    );
  if (m.type === "image")
    return (
      <div className="media media--window">
        <figure className="window">
          <img src={`${BASE}${m.src}`} alt={m.alt} loading="lazy" style={m.contain ? { objectFit: "contain", background: "#111318" } : undefined} />
        </figure>
      </div>
    );
  if (m.type === "pid")
    return (
      <div className="media media--plot">
        <PidPlot />
      </div>
    );
  if (m.type === "vex")
    return (
      <div className="media media--vex">
        <VexPhotos />
      </div>
    );
  if (m.type === "sand")
    return (
      <div className="media media--sand">
        <div className="vex__stage">
          <figure className="vex__shot vex__shot--lead">
            <img src={`${BASE}media/sand-real.jpg`} alt="Finished geometric rosette in the real sand art table" loading="lazy" />
            <figcaption>G-code pattern</figcaption>
          </figure>
          <div className="vex__side">
            <figure className="vex__shot">
              <Moving src="media/sand-draw.webp" alt="Time-lapse of the sand table drawing" />
              <figcaption>Time-lapse</figcaption>
            </figure>
            <figure className="vex__shot">
              <img src={`${BASE}media/sand-name.jpg`} alt="Continuous-stroke name written in sand" loading="lazy" style={{ objectPosition: "50% 72%" }} />
              <figcaption>Lettering</figcaption>
            </figure>
          </div>
        </div>
      </div>
    );
  return null;
}

function ProjectCard({ p, tab, onOpen }) {
  const href = `#/projects/${tab}/${p.slug}`;
  return (
    <article className={`card card--${p.size || "std"}`} id={p.slug} data-reveal>
      <a className="card__hit" href={href} aria-label={`${p.name}: read more`} />
      <Media m={p.media} name={p.name} onOpen={onOpen} />
      <div className="card__body">
        <div className="card__meta">
          <span>{p.kind}</span>
          <span>{p.year}</span>
        </div>
        <h2>{p.name}</h2>
        <p className="card__blurb">{p.blurb}</p>
        {p.points && (
          <ul className="card__points">
            {p.points.map((pt) => (
              <li key={pt}>{pt}</li>
            ))}
          </ul>
        )}
        <div className="card__foot">
          <ul className="chips">
            {p.stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <div className="card__links">
            <span className="link link--more" aria-hidden="true">
              Read more <Right />
            </span>
            {p.links.live && (
              <a href={p.links.live} target="_blank" rel="noreferrer" className="link link--hot">
                Live demo <Arrow />
              </a>
            )}
            {p.links.dorahacks && (
              <a href={p.links.dorahacks} target="_blank" rel="noreferrer" className="link">
                DoraHacks <Arrow />
              </a>
            )}
            {p.links.code && (
              <a href={p.links.code} target="_blank" rel="noreferrer" className="link" aria-label={`Source code for ${p.name}`}>
                Source code <Arrow />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

function PageHead({ title, sub, children }) {
  return (
    <header className="page-head">
      <h1>{title}</h1>
      {sub && <p className="page-head__sub">{sub}</p>}
      {children}
    </header>
  );
}

const TAB_INFO = {
  software: { label: "Software", full: "Software projects", sub: "Full-stack apps and computer vision. Team projects are marked." },
  robotics: { label: "Robotics", full: "Robotics projects", sub: "Control systems, embedded hardware, and five seasons of competition robots." },
  personal: { label: "Personal apps", full: "Personal apps", sub: "Apps I planned, tested and use myself. AI wrote most of the code." },
};

function ProjectsPage({ tab }) {
  const tabs = Object.keys(TABS);
  const other = tabs[(tabs.indexOf(tab) + 1) % tabs.length];
  const [open, box] = useLightbox();
  return (
    <>
      <PageHead title="Projects" sub={TAB_INFO[tab].sub}>
        <nav className="tabs" aria-label="Project area">
          {tabs.map((k) => (
            <a
              key={k}
              aria-current={k === tab ? "page" : undefined}
              className={k === tab ? "is-on" : ""}
              href={`#/projects/${k}`}
            >
              {TAB_INFO[k].label}
              <span>{TABS[k].length}</span>
            </a>
          ))}
        </nav>
      </PageHead>
      <div className="grid" key={tab}>
        {TABS[tab].map((p) => (
          <ProjectCard key={p.slug} p={p} tab={tab} onOpen={open} />
        ))}
      </div>
      <a className="next" href={`#/projects/${other}`} data-reveal>
        <span>Next</span>
        <strong>
          {TAB_INFO[other].full} <Right />
        </strong>
      </a>
      {box}
    </>
  );
}

function useLightbox() {
  const [shot, setShot] = useState(null);
  const ref = useRef(null);
  const close = () => ref.current.close();
  useEffect(() => {
    if (!shot) return;
    const from = document.activeElement;
    if (!ref.current.open) ref.current.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      from?.focus();
    };
  }, [shot]);
  const box = shot && createPortal(
    <dialog ref={ref} className="lightbox" aria-label={shot.caption} onClick={close} onClose={() => setShot(null)}>
      <figure onClick={(e) => e.stopPropagation()}>
        {shot.video ? (
          <video src={`${BASE}${shot.src}`} controls autoPlay playsInline />
        ) : (
          <img src={`${BASE}${shot.fullSrc || shot.src}`} alt={shot.caption} className={shot.clip && !shot.fullSrc ? "is-small" : undefined} />
        )}
        <figcaption>{shot.caption}</figcaption>
      </figure>
      <button className="lightbox__close" onClick={close} aria-label="Close">
        ✕
      </button>
    </dialog>,
    document.body
  );
  return [setShot, box];
}

// Silent demo that loops at the top of a project page. Stays paused for people who turned motion off.
function Clip({ m, name }) {
  const ref = useRef(null);
  const held = useRef(false);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const v = ref.current;
    v.muted = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Only play what is on screen, and never restart a video the visitor paused
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) v.pause();
      else if (!held.current) v.play().catch(() => {});
    });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  const toggle = () => {
    held.current = !ref.current.paused;
    held.current ? ref.current.pause() : ref.current.play();
  };
  return (
    <div className="clip">
      <video
        ref={ref}
        src={`${BASE}${m.video}`}
        poster={`${BASE}${m.video.replace(".mp4", ".webp")}`}
        aria-label={`${name} demo`}
        muted
        loop
        playsInline
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button type="button" onClick={toggle} aria-label={playing ? "Pause demo" : "Play demo"}>
        {playing ? "❚❚" : "▶"}
      </button>
    </div>
  );
}

function Shot({ s, onOpen, className = "" }) {
  return (
    <figure className={`shotfig ${s.whole ? "shotfig--whole" : ""} ${className}`}>
      <button className="shotfig__btn" onClick={() => onOpen(s)} aria-label={`Enlarge: ${s.caption}`}>
        {s.clip ? (
          <Moving src={s.src} alt={s.caption} />
        ) : (
          <img src={`${BASE}${s.src}`} alt={s.caption} loading="lazy" style={{ objectPosition: s.pos }} />
        )}
      </button>
      <figcaption>{s.caption}</figcaption>
    </figure>
  );
}

function Gallery({ items, onOpen, tall }) {
  if (!items?.length) return null;
  return (
    <div className={`gallery gallery--${Math.min(items.length, 3)}${tall ? " gallery--tall" : ""}`} data-reveal>
      {items.map((s, i) => (
        <Shot key={s.src} s={s} onOpen={onOpen} className={i === 0 && items.length > 2 ? "is-lead" : ""} />
      ))}
    </div>
  );
}

function Section({ s, onOpen }) {
  return (
    <section className="dsec" data-reveal>
      <div>
        <h2>{s.heading}</h2>
        {s.plot && <PidPlot />}
      </div>
      <div className="dsec__body">
        {s.body?.map((para) => (
          <p key={para}>{para}</p>
        ))}
        {s.points && (
          <ul className="dlist">
            {s.points.map((pt) => (
              <li key={pt}>
                <Rich text={pt} />
              </li>
            ))}
          </ul>
        )}
        {s.image && <Shot s={s.image} onOpen={onOpen} className="shotfig--wide" />}
      </div>
    </section>
  );
}

function SeasonBody({ s, onOpen }) {
  return (
    <div className={s.photos?.length === 2 ? "season__side" : undefined}>
      {s.photos && <Gallery items={s.photos} onOpen={onOpen} tall={s.tall} />}
      <div className={`season__cols${s.robot ? "" : " season__cols--one"}`}>
        {s.robot && (
          <div>
            <h3>The robot</h3>
            <ul className="dlist">
              {s.robot.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        )}
        {s.challenges && (
          <div>
            <h3>What went wrong</h3>
            <ul className="dlist">
              {s.challenges.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        )}
        <div className="season__results">
          <h3>Results</h3>
          <ul className="dlist">
            {s.results.map((r) => (
              <li key={r}>
                <Rich text={r} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

// Newest season first
const seasons = [...vexSeasons].reverse();

function Seasons({ onOpen }) {
  const [active, setActive] = useState(seasons[0].id);
  const bar = useRef(null);
  useEffect(() => {
    // The current season is the last one that has passed the middle of the screen
    const on = () => {
      const past = seasons.filter((s) => document.getElementById(s.id).getBoundingClientRect().top < window.innerHeight / 2);
      setActive((past.at(-1) || seasons[0]).id);
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  // On a phone the bar scrolls sideways, so keep the current season in view
  useEffect(() => {
    const on = bar.current.querySelector(".is-on");
    bar.current.scrollLeft = on.offsetLeft - bar.current.offsetLeft - 20;
  }, [active]);
  const jump = (id) => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = document.getElementById(id);
    const more = el?.querySelector("details");
    if (more) more.open = true;
    el?.classList.add("is-in");
    el?.querySelector("h2").focus({ preventScroll: true });
    el?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
  };
  return (
    <>
      <div className="awards" data-reveal>
        <h2>Awards</h2>
        <ul>
          {vexAwards.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      </div>
      <nav className="seasonbar" aria-label="Seasons" ref={bar}>
        {seasons.map((s) => (
          <button type="button" key={s.id} className={active === s.id ? "is-on" : ""} aria-current={active === s.id ? "true" : undefined} onClick={() => jump(s.id)}>
            <span>{s.years}</span>
            {s.game}
          </button>
        ))}
      </nav>
      <ol className="seasons">
        {seasons.map((s, i) => (
          <li className="season" id={s.id} key={s.id} data-reveal>
            <header className="season__head">
              <span className="season__num" aria-hidden="true">{String(seasons.length - i).padStart(2, "0")}</span>
              <div>
                <p className="season__meta">
                  {s.years} · Team {s.team} · {s.level}
                  {s.highlight && <em>{s.highlight}</em>}
                </p>
                <h2 tabIndex={-1}>{s.game}</h2>
                {s.role && <p className="season__role">{s.role}</p>}
              </div>
            </header>
            <p className="season__summary">{s.summary}</p>
            {i < 2 ? (
              <SeasonBody s={s} onOpen={onOpen} />
            ) : (
              <details>
                <summary>Photos and results</summary>
                <SeasonBody s={s} onOpen={onOpen} />
              </details>
            )}
          </li>
        ))}
      </ol>
    </>
  );
}

function ProjectDetail({ tab, slug }) {
  const list = TABS[tab];
  const i = list.findIndex((p) => p.slug === slug);
  const p = list[i];
  const d = p.detail || {};
  const next = list[(i + 1) % list.length];
  const [open, box] = useLightbox();
  const links = [
    p.links.live && { href: p.links.live, label: "Live demo", hot: true },
    p.links.code && { href: p.links.code, label: "Source code" },
    p.links.devpost && { href: p.links.devpost, label: "Devpost" },
    p.links.dorahacks && { href: p.links.dorahacks, label: "DoraHacks" },
    p.links.demo && { href: p.links.demo, label: "Demo video" },
  ].filter(Boolean);
  return (
    <article className={`detail${p.media?.portrait ? " detail--portrait" : ""}`}>
      <a className="back" href={`#/projects/${tab}`}>
        <span aria-hidden="true">←</span> {TAB_INFO[tab].full}
      </a>
      <header className="detail__head">
        <p className="detail__meta">
          <span>{p.kind}</span>
          <span>{p.year}</span>
        </p>
        <h1>{p.name}</h1>
        <p className="detail__intro">{d.intro || p.blurb}</p>
        {links.length > 0 && (
          <div className="detail__links">
            {links.map((l) => (
                <a key={l.label} href={l.href} target="_blank" rel="noreferrer" className={`link${l.hot ? " link--hot" : ""}`}>
                  {l.label} <Arrow />
                </a>
            ))}
          </div>
        )}
      </header>
      {p.media?.video && <Clip key={p.slug} m={p.media} name={p.name} />}
        <dl className="detail__facts">
          {d.role && (
            <div>
              <dt>Role</dt>
              <dd>{d.role}</dd>
            </div>
          )}
          <div>
            <dt>Built with</dt>
            <dd>
              <ul className="chips">
                {p.stack.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>

      {p.slug === "sand-table" && (
        <>
          <div className="detail__pair" data-reveal>
            <Shot s={d.gallery[0]} onOpen={open} />
            <figure className="shotfig">
              <SandTable>
                <span>The simulation on this site. Draw in it.</span>
              </SandTable>
            </figure>
          </div>
          {d.gallery.length > 1 && <Gallery items={d.gallery.slice(1)} onOpen={open} />}
        </>
      )}
      {p.slug !== "sand-table" && <Gallery items={d.gallery} onOpen={open} />}

      {d.sections?.map((s) => (
        <Section key={s.heading} s={s} onOpen={open} />
      ))}
      {d.seasons && <Seasons onOpen={open} />}

      {next && next.slug !== p.slug && (
        <a className="next" href={`#/projects/${tab}/${next.slug}`} data-reveal>
          <span>Next project</span>
          <strong>
            {next.name} <Right />
          </strong>
        </a>
      )}
      {box}
    </article>
  );
}

function Job({ e, open, onToggle }) {
  const hasMore = Boolean(e.points?.length);
  const panel = `job-${e.id}`;
  const name = `${e.company}, ${e.period}`;
  const head = (
    <>
      <div className="job__side">
        <span className="job__period">{e.period}</span>
        <span className="job__place">{e.place}</span>
      </div>
      <div className="job__head">
        <h2>
          {hasMore ? (
            <button type="button" aria-expanded={open} aria-controls={panel} aria-label={name} onClick={onToggle}>
              {e.company}
            </button>
          ) : (
            e.company
          )}
          {e.note && <em>{e.note}</em>}
        </h2>
        <span className="job__role">{e.role}</span>
        <p className="job__summary">{e.summary}</p>
      </div>
    </>
  );
  return (
    <li className={`job${e.upcoming ? " job--next" : ""}${open ? " is-open" : ""}`} id={e.id} data-reveal>
      <div className={`job__toggle${hasMore ? "" : " job__toggle--static"}`}>
        {head}
        {hasMore && (
          <span className="job__chev">
            <Chevron />
          </span>
        )}
      </div>
      {hasMore && (
        <div className="job__panel" id={panel} role="region" aria-label={`${name}, details`}>
          <div className="job__inner">
            <ul>
              {e.points.map((pt) => (
                <li key={pt}>
                  <Rich text={pt} />
                </li>
              ))}
            </ul>
            {e.stack && (
              <ul className="chips">
                {e.stack.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </li>
  );
}

function ExperiencePage({ target }) {
  const [open, setOpen] = useState(() => new Set(target ? [target] : []));
  useEffect(() => {
    if (target) setOpen((s) => new Set(s).add(target));
  }, [target]);
  const toggle = (id) =>
    setOpen((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  const allOpen = experience.every((e) => !e.points || open.has(e.id));
  return (
    <>
      <PageHead title="Experience" sub="Three co-op terms done, and a fourth starting in January 2027.">
        <button
          type="button"
          className="link page-head__toggle"
          onClick={() => setOpen(allOpen ? new Set() : new Set(experience.map((e) => e.id)))}
        >
          {allOpen ? "Collapse all" : "Expand all"}
        </button>
      </PageHead>
      <ol className="timeline">
        {experience.map((e) => (
          <Job key={e.id} e={e} open={open.has(e.id)} onToggle={() => toggle(e.id)} />
        ))}
      </ol>

      <section className="block">
        <div className="section-head" data-reveal>
          <h2>Tools I use</h2>
        </div>
        <div className="skills" data-reveal>
          {skills.map((s) => (
            <div className="skills__col" key={s.group}>
              <h3>{s.group}</h3>
              <ul>
                {s.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function Contact({ toys, setToys }) {
  const rows = [
    { label: "Email", value: profile.email, href: `mailto:${profile.email}` },
    { label: "GitHub", value: "GitHub", href: profile.github, icon: <GitHubIcon />, ext: true },
    { label: "LinkedIn", value: "LinkedIn", href: profile.linkedin, icon: <LinkedInIcon />, ext: true },
    ...profile.resumes.map((r) => ({ label: r.label, value: r.label, href: `${BASE}${r.file}`, ext: true })),
  ];
  return (
    <footer className="contact" id="contact" data-reveal>
      <p className="contact__lead">
        Email is the fastest way to reach me.
      </p>
      <nav className="contact__links" aria-label="Contact">
        {rows.map((r) => (
          <a
            key={r.label}
            href={r.href}
            target={r.ext ? "_blank" : undefined}
            rel={r.ext ? "noreferrer" : undefined}
          >
            {r.icon}
            {r.value}
          </a>
        ))}
      </nav>
      <p className="contact__meta">
        © {new Date().getFullYear()} Aryaen Sharma · Waterloo, ON
        <button type="button" className="toys-switch" onClick={() => setToys(!toys)}>
          Turn side animations {toys ? "off" : "on"}
        </button>
      </p>
    </footer>
  );
}

export default function App() {
  const route = useRoute();
  const [toys, setToys] = useToys();
  useReveal();
  const main = useRef(null);
  const first = useRef(true);
  const title = pageTitle(route);
  // Move keyboard focus to the new page, but not on the first load
  useEffect(() => {
    if (first.current) first.current = false;
    else main.current.focus({ preventScroll: true });
  }, [route.page, route.tab, route.slug]);
  useEffect(() => {
    document.title = title ? `${title} · Aryaen Sharma` : "Aryaen Sharma · Software & Robotics";
  }, [title]);
  return (
    <>
      <button type="button" className="skip" onClick={() => main.current.focus()}>
        Skip to content
      </button>
      {toys && <Margins onOff={() => setToys(false)} />}
      <Nav page={route.page} />
      <main ref={main} tabIndex={-1} key={route.page + (route.slug || "")} className={`main main--${route.page}${route.slug ? " main--detail" : ""}`}>
        {route.page === "home" && <Home />}
        {route.page === "projects" && !route.slug && <ProjectsPage tab={route.tab} />}
        {route.page === "projects" && route.slug && <ProjectDetail tab={route.tab} slug={route.slug} />}
        {route.page === "experience" && <ExperiencePage target={route.target} />}
        <Contact toys={toys} setToys={setToys} />
      </main>
    </>
  );
}
