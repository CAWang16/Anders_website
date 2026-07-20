import { Component, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { LifeStoryScene } from "../components/three/LifeStoryScene.jsx";
import { useReducedMotion } from "../hooks/useReducedMotion.js";
import { useFunkStageAudio } from "../hooks/useFunkStageAudio.js";
import { useStoryScroll } from "../hooks/useStoryScroll.js";
import "./story.css";

const CHAPTERS = [
  { id: "college", number: "01", start: 0, end: 0.405, title: "College", place: "Engineering → Stage" },
  { id: "minnesota", number: "02", start: 0.405, end: 0.58, title: "Minnesota", place: "Study → Graduation" },
  { id: "work", number: "03", start: 0.58, end: 0.825, title: "Work", place: "Taipei · AXV → TAITRA → BTSE" },
  { id: "grad", number: "04", start: 0.825, end: 0.93, title: "Grad School", place: "Chicago · Illinois Tech × Hyperflex" },
  { id: "room", number: "05", start: 0.93, end: 1.01, title: "Personal Space", place: "Projects · Skills · Interests" },
];

const MOMENTS = [
  { at: 0, kicker: "COLLEGE · COMPUTER SCIENCE + DANCE", title: "Learning to code.\nLiving to dance.", body: "As a Computer Science and Information Engineering student, Anders built his computer skills every day while continuing to pursue his love of dance. His three college years were shaped by the joy he found both in learning and on stage." },
  { at: 0.19, kicker: "COLLEGE · CURTAIN CALL", title: "Out from the curtain.\nStraight to center stage.", body: "He clears the curtain, reaches the front-center mark, and bows. The camera follows the speed of that bow down into the flight to Minnesota." },
  { at: 0.405, kicker: "MINNESOTA · FIRST TIME ABROAD", title: "A dual degree.\nA much bigger world.", body: "Minnesota was Anders' first experience studying abroad and the Metropolitan State University half of his dual degree with Tamkang University. The camera moves from campus, through the glass, into study, and onward to graduation." },
  { at: 0.58, kicker: "TAIPEI · WORK", title: "Back in Taipei.\nThree chapters of work.", body: "The skyline moves from dusk toward night as AXV, TAITRA, and BTSE become three connected stretches of one road." },
  { at: 0.825, kicker: "CHICAGO · GRAD SCHOOL + WORK", title: "Learn and build.\nAt the same time.", body: "Chicago rises through the snow as graduate study at the Illinois Institute of Technology (IIT) runs in parallel with data and analytics work at Hyperflex." },
  { at: 0.93, kicker: "PERSONAL SPACE · EXPLORE", title: "The work behind\nthe work.", body: "Step through the window into a room of projects, professional experience, technical skills, movement, and craft. Select a glowing object to explore a different side of Anders." },
];

const ROOM_HOTSPOTS = {
  projects: {
    number: "01 · BUILD",
    title: "Projects & Skills",
    description: "Selected data products, modeling work, and the technical toolkit used to take them from exploration to a reproducible result.",
    sections: [
      {
        eyebrow: "FEATURED PROJECT",
        title: "Amazon Review Quality Ranking",
        meta: "Owner · Nov — Dec 2025",
        result: "10× stronger than the Ridge baseline",
        items: [
          "Built a Random Forest ranking engine (R² = 0.49) to predict review helpfulness at submission time.",
          "Designed a cold-start approach using lexical richness, timing, and a Wilson Lower Bound target instead of popularity history.",
          "Delivered a modular Python pipeline with cleaning, duplicate detection, simulation, and model serialization.",
        ],
      },
      {
        eyebrow: "DATA PIPELINE",
        title: "Retail Analysis & Forecasting",
        meta: "Contributor · Nov — Dec 2025",
        result: "1M+ transactions analyzed",
        items: [
          "Engineered RFM, calendar, weekend, and rolling-demand features from UCI Online Retail II data.",
          "Compared Decision Tree, Random Forest, and Gradient Boosting models for next-day UK order-volume spikes.",
        ],
      },
      {
        eyebrow: "TECHNICAL TOOLKIT",
        title: "Skills",
        tags: ["Python", "SQL", "R", "Java", "scikit-learn", "PyTorch", "Pandas", "AWS", "Redshift", "Airflow", "Docker", "Kubernetes", "Tableau", "Power BI", "Git", "Linux"],
      },
    ],
  },
  experience: {
    number: "02 · EXPERIENCE",
    title: "Work Experience",
    description: "Four roles connecting analytics, machine learning, data engineering, and applied AI to measurable business outcomes.",
    sections: [
      {
        eyebrow: "FEB 2026 — PRESENT · CHICAGO",
        title: "Hyperflex",
        meta: "Data Analyst Intern",
        result: "20%+ webinar attendance lift across three events",
        items: [
          "Connected acquisition sources and funnel behavior to identify short-form video as a high-reach channel.",
          "Built a RAG chatbot with OpenAI File Search, vector retrieval, and relevant slide-card recommendations across three PDF knowledge sources.",
        ],
      },
      {
        eyebrow: "FEB — JUL 2025 · TAIPEI",
        title: "BTSE Exchange",
        meta: "Data Analyst",
        result: "Millions of users scored · ~$25K protected",
        items: [
          "Built a Python fraud-scoring and anomaly-monitoring workflow using identity, behavior, and incentive signals.",
          "Automated daily vendor comparisons; 70% of vendor flags also appeared in the internal risk list.",
        ],
      },
      {
        eyebrow: "SEP 2024 — FEB 2025 · TAIPEI",
        title: "TAITRA",
        meta: "Data Engineer · Analytics & ETL",
        result: "Relevant recommendations for 27 of 30 pilot companies",
        items: [
          "Built a KNN exhibition-recommendation pilot from company, industry, event, and participation data.",
          "Tested scaling against 70K+ companies and ~1,000 frequent users while documenting data-quality constraints.",
        ],
      },
      {
        eyebrow: "AUG 2023 — AUG 2024 · REMOTE",
        title: "AXV LLC",
        meta: "Data Engineer",
        result: "40% faster issue resolution",
        items: [
          "Containerized observability stacks with Docker and Kubernetes and built Splunk dashboards and alerts.",
          "Led Splunk Observability Cloud training for 40 Cathay Bank employees.",
        ],
      },
    ],
  },
  interests: {
    number: "03 · MOVE + CRAFT",
    title: "Interests",
    description: "The activities that keep Anders curious, disciplined, expressive, and connected to people beyond his technical work.",
    sections: [
      {
        eyebrow: "MOVEMENT",
        title: "Dance & Locking",
        items: ["Performance, musicality, and the shared energy of a team on stage."],
      },
      {
        eyebrow: "SPORT",
        title: "Tennis · Strength Training · Basketball",
        items: ["Consistency, competition, and progress built one repetition at a time."],
      },
      {
        eyebrow: "HANDS-ON CRAFT",
        title: "Barbering",
        result: "Precision, trust, and personal style",
        items: ["Clipper control and fades", "Scissor work and shape", "Detailing and finishing"],
      },
    ],
  },
};

const WORK_JOBS = [
  {
    company: "AXV",
    role: "Data Engineer",
    dates: "Aug 2023 — Aug 2024 · Remote",
    details: [
      "Implemented containerized observability stacks with Docker and Kubernetes, plus Splunk forwarders and real-time alerting dashboards.",
      "Reduced issue-resolution time by 40%, saving clients hours per incident.",
      "Led Splunk Observability Cloud training for 40 Cathay Bank employees and supported effective adoption.",
    ],
  },
  {
    company: "TAITRA",
    role: "Data Engineer · Analytics & ETL",
    dates: "Sep 2024 — Feb 2025 · Taipei",
    details: [
      "Built a KNN exhibition-recommendation pilot with company, industry, event, and participation data.",
      "Produced relevant matches for 27 of 30 pilot companies.",
      "Tested expansion against 70K+ company records and about 1,000 frequent platform users, identifying data-quality and feature-curation constraints.",
      "Prepared company, event, industry, country, and participation data through layered ETL workflows.",
    ],
  },
  {
    company: "BTSE",
    role: "Data Analyst",
    dates: "Feb 2025 — Jul 2025 · Taipei",
    details: [
      "Built a Python fraud-scoring system evaluating millions of users.",
      "Applied an 80-point risk threshold and automated daily vendor comparisons; 70% of vendor flags appeared in the internal list.",
      "Supported payout reviews and prevented about $25K in low-value incentives.",
      "Built anomaly-triggered monitoring with scheduled daily refreshes for pre-payout investigations.",
    ],
  },
];

const GRAD_EXPERIENCES = [
  {
    number: "01 · LEARN",
    title: "Illinois Institute of Technology",
    role: "IIT · M.S. Data Science · Expected 2027",
    dates: "Chicago, Illinois",
    details: [
      "Graduate study spanning Python, SQL, R, Java, machine learning, NLP, experimentation, and statistical modeling.",
      "Built an Amazon review-quality ranking system with Random Forest, a Wilson Lower Bound target, and a reproducible production pipeline.",
      "Engineered RFM and time-series demand features from more than one million retail transactions for a forecasting workflow.",
    ],
  },
  {
    number: "02 · BUILD",
    title: "Hyperflex",
    role: "Data Analyst Intern",
    dates: "Feb 2026 — Present · Chicago",
    details: [
      "Analyzed webinar behavior by acquisition source and funnel stage; short-form video helped lift attendance by more than 20% across three events.",
      "Evaluated Elastic adoption and recent Elastic-related hiring signals to improve prospect prioritization in Clay and Attio.",
      "Built and tested a RAG chatbot with OpenAI File Search and vector retrieval across three indexed PDF knowledge sources.",
      "Added relevant slide-card retrieval to chatbot answers in preparation for public deployment on the company website.",
    ],
  },
];

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error("The life story scene could not be rendered.", error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function StaticFallback() {
  return (
    <div className="story-fallback" role="img" aria-label="Anders' life story from college to Minnesota, Taipei, and Chicago">
      <span>ENGINEERING</span><span>LOCKING</span><span>MINNESOTA</span><span>TAIPEI</span><span>CHICAGO</span>
    </div>
  );
}

export default function StoryPage() {
  const storyRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const progress = useStoryScroll(storyRef, reducedMotion);
  const funkAudio = useFunkStageAudio(progress);
  const [selectedRoomHotspot, setSelectedRoomHotspot] = useState(null);
  const webgl = useMemo(supportsWebGL, []);
  const chapter = CHAPTERS.find((item) => progress >= item.start && progress < item.end) ?? CHAPTERS.at(-1);
  const activeMoment = MOMENTS.reduce((selected, moment) => (progress >= moment.at ? moment : selected), MOMENTS[0]);
  const roomDetail = selectedRoomHotspot ? ROOM_HOTSPOTS[selectedRoomHotspot] : null;

  useEffect(() => {
    if (chapter.id !== "room" && selectedRoomHotspot) setSelectedRoomHotspot(null);
  }, [chapter.id, selectedRoomHotspot]);

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setSelectedRoomHotspot(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  const goTo = (start) => {
    const node = storyRef.current;
    if (!node) return;
    const top = node.offsetTop + start * Math.max(1, node.offsetHeight - window.innerHeight);
    window.scrollTo({ top, behavior: reducedMotion ? "auto" : "smooth" });
  };

  return (
    <main
      ref={storyRef}
      className="story-scroll"
      data-chapter={chapter.id}
      data-room={progress >= 0.968 ? "settled" : "transition"}
      data-transition={(progress > 0.215 && progress < 0.405) || (progress > 0.355 && progress < 0.455) || (progress > 0.465 && progress < 0.535) || (progress > 0.535 && progress < 0.595) || (progress > 0.755 && progress < 0.835) ? "flight" : "none"}
      data-motion={reducedMotion ? "reduced" : "full"}
    >
      <div className="story-sticky">
        <div className="story-scene">
          {webgl ? (
            <SceneErrorBoundary fallback={<StaticFallback />}>
              <LifeStoryScene progress={progress} reducedMotion={reducedMotion} onRoomHotspotSelect={setSelectedRoomHotspot} />
            </SceneErrorBoundary>
          ) : <StaticFallback />}
        </div>

        <div className="story-vignette" aria-hidden="true" />

        <header className="story-header">
          <Link className="story-brand" to="/" aria-label="Return to Anders' home page">
            <span aria-hidden="true">AW</span>
            <span>ANDERS WANG</span>
          </Link>
          <div className="story-header__chapter" aria-live="polite">
            <span>CHAPTER {chapter.number}</span>
            <strong>{chapter.title} · {chapter.place}</strong>
          </div>
          <Link className="story-header__back" to="/">HOME <span aria-hidden="true">↗</span></Link>
        </header>

        <nav className="story-chapters" aria-label="Story chapters">
          {CHAPTERS.map((item) => (
            <button key={item.id} type="button" className={item.id === chapter.id ? "is-active" : ""} onClick={() => goTo(item.start)} aria-current={item.id === chapter.id ? "step" : undefined}>
              <span>{item.number}</span><strong>{item.title}</strong>
            </button>
          ))}
        </nav>

        {funkAudio.supported && chapter.id === "college" && (
          <button
            type="button"
            className={`story-audio${funkAudio.enabled ? " is-enabled" : ""}${funkAudio.playing ? " is-playing" : ""}`}
            onClick={funkAudio.toggle}
            aria-pressed={funkAudio.enabled}
            aria-label={funkAudio.enabled ? "Disable the stage-only music" : "Enable the stage-only music"}
          >
            <i aria-hidden="true"><span /><span /><span /></i>
            <span>
              <strong>{funkAudio.playing ? "ORIGINAL FUNK PLAYING" : funkAudio.enabled ? "MUSIC ARMED" : "MUSIC OFF"}</strong>
              <small>100 BPM · 4 BARS · STAGE ONLY</small>
            </span>
          </button>
        )}

        <section key={activeMoment.at} className="story-copy" aria-live="polite">
          <p>{activeMoment.kicker}</p>
          <h1>{activeMoment.title.split("\n").map((line) => <span key={line}>{line}</span>)}</h1>
          <div className="story-copy__body">{activeMoment.body}</div>
        </section>

        <section className="work-timeline" aria-label="Anders' professional experience in Taipei">
          <div className="work-timeline__line"><span style={{ transform: `scaleX(${Math.max(0, Math.min(1, (progress - 0.58) / 0.175))})` }} /></div>
          {WORK_JOBS.map((job, index) => (
            <button key={job.company} type="button" className="work-timeline__job" style={{ "--job-index": index }}>
              <i /><span>0{index + 1}</span><strong>{job.company}</strong><small>{job.role}</small>
              <div className="work-timeline__details">
                <b>{job.role}</b>
                <em>{job.dates}</em>
                <ul>{job.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
                <span>Hover or focus to explore</span>
              </div>
            </button>
          ))}
        </section>

        <section className="grad-cards" aria-label="Illinois Tech and Hyperflex experience">
          {GRAD_EXPERIENCES.map((experience) => (
            <button key={experience.title} type="button" className="grad-cards__item">
              <span>{experience.number}</span><strong>{experience.title}</strong><p>{experience.role}</p>
              <div className="grad-cards__details">
                <b>{experience.role}</b>
                <em>{experience.dates}</em>
                <ul>{experience.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
                <span>Hover or focus to explore</span>
              </div>
            </button>
          ))}
        </section>

        {chapter.id === "room" && (
          <nav className="room-explorer" aria-label="Explore Anders' personal space">
            <span>SELECT A GLOWING OBJECT</span>
            <div>
              {Object.entries(ROOM_HOTSPOTS).map(([id, hotspot]) => (
                <button key={id} type="button" className={selectedRoomHotspot === id ? "is-active" : ""} onClick={() => setSelectedRoomHotspot(id)}>
                  {hotspot.title}
                </button>
              ))}
            </div>
          </nav>
        )}

        {chapter.id === "room" && roomDetail && (
          <aside className="room-detail" role="dialog" aria-modal="false" aria-labelledby="room-detail-title">
            <button type="button" className="room-detail__close" onClick={() => setSelectedRoomHotspot(null)} aria-label="Close personal space detail">×</button>
            <span>{roomDetail.number}</span>
            <h2 id="room-detail-title">{roomDetail.title}</h2>
            <p>{roomDetail.description}</p>
            <div className="room-detail__sections">
              {roomDetail.sections.map((section) => (
                <section key={`${section.eyebrow}-${section.title}`} className="room-detail__section">
                  <span>{section.eyebrow}</span>
                  <h3>{section.title}</h3>
                  {section.meta && <p className="room-detail__meta">{section.meta}</p>}
                  {section.result && <strong className="room-detail__result">{section.result}</strong>}
                  {section.items && <ul>{section.items.map((item) => <li key={item}>{item}</li>)}</ul>}
                  {section.tags && <div className="room-detail__tags">{section.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>}
                </section>
              ))}
            </div>
          </aside>
        )}

        <div className="story-progress" aria-hidden="true">
          <span style={{ transform: `scaleX(${progress})` }} />
        </div>

        <div className="story-scroll-cue" aria-hidden="true">
          <span>SCROLL TO DIRECT</span><i><b style={{ transform: `scaleY(${progress})` }} /></i><em>{String(Math.round(progress * 100)).padStart(2, "0")}%</em>
        </div>

        {reducedMotion && <p className="story-motion-note">Reduced motion is active; the camera snaps between chapter frames.</p>}
        {!webgl && <p className="story-motion-note">WebGL is unavailable; a static story is shown instead.</p>}
      </div>

      <div className="story-semantics" aria-hidden="false">
        {CHAPTERS.map((item) => <section key={item.id} aria-label={`${item.title}: ${item.place}`} />)}
      </div>
    </main>
  );
}
