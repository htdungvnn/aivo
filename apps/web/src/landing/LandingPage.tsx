import { useEffect, useRef, useState } from "react";
import logo from "../assets/aivo-logo.svg";
import { LandingIcon } from "./LandingIcon";
import {
  CoachPhone,
  HealthPreview,
  HeroPreviews,
  NutritionPreview,
} from "./ProductPreviews";
import {
  coachBenefits,
  features,
  navigation,
  plannerItems,
  questions,
  steps,
} from "./content";

function LandingHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!menuOpen) return;
    function close(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    }
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [menuOpen]);
  return (
    <header className="lp-header sticky top-0 z-[50] [background:rgba(17,19,23,.88)] [backdrop-filter:blur(16px)] [border-bottom:1px_solid_rgba(255,255,255,.1)]">
      <div className="lp-container w-[min(100%,1280px)] mx-auto px-6 max-[480px]:px-5 lp-header-inner min-h-19.5 flex items-center justify-between gap-5 max-[1100px]:gap-3 max-[480px]:min-h-17.5">
        <a
          className="lp-brand inline-flex items-center shrink-0 [&_img]:w-31.5 [&_img]:h-9 [&_img]:object-contain max-[480px]:[&_img]:w-26.25 max-[480px]:[&_img]:h-7.5"
          href="/"
          aria-label="AIVO home"
        >
          <img src={logo} alt="AIVO" width="140" height="40" />
        </a>
        <nav
          className="lp-desktop-nav flex gap-7 items-center [&_a]:text-muted! [&_a]:text-sm [&_a]:font-semibold [&_a]:[transition:color_.2s] [&_a:hover]:text-brand! max-[1100px]:gap-4 max-[900px]:hidden"
          aria-label="Primary navigation"
        >
          {navigation.map(([label, id]) => (
            <a key={id} href={`#${id}`}>
              {label}
            </a>
          ))}
        </nav>
        <div className="lp-nav-actions flex items-center gap-6 max-[1100px]:gap-3 max-[480px]:gap-1">
          <a
            className="lp-sign-in text-muted! text-sm font-semibold [transition:color_.2s] [&:hover]:text-brand! max-[900px]:hidden"
            href="/login"
          >
            Sign In
          </a>
          <a
            className="lp-button inline-flex gap-2.5 items-center justify-center rounded-full [border:1px_solid_transparent] text-white! text-sm font-semibold [transition:background_.2s,_transform_.2s] [&:hover]:[transform:translateY(-2px)] lp-button-primary bg-brand [box-shadow:0_12px_30px_-8px_rgba(255,107,0,.4)] [&:hover]:[background:#e55f00] lp-nav-cta min-h-10.5 p-[10px_22px] max-[480px]:p-[9px_14px] max-[480px]:min-h-10 max-[480px]:text-xs"
            href="/login"
          >
            Get Started
          </a>
          <button
            ref={menuButton}
            className="lp-menu-button hidden border-0 bg-transparent text-white p-2.5 max-[900px]:inline-flex max-[480px]:p-2"
            id="landing-menu-toggle"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="landing-mobile-nav"
            onClick={() => setMenuOpen((value) => !value)}
          >
            <LandingIcon name={menuOpen ? "close" : "menu"} />
          </button>
        </div>
      </div>
      <nav
        id="landing-mobile-nav"
        className="lp-mobile-nav [&[hidden]]:hidden bg-surface-card p-[16px_24px] [border-top:1px_solid_rgba(255,255,255,.1)] [&_a]:block [&_a]:p-3 [&_a]:text-foreground [&_a]:text-sm min-[901px]:hidden"
        aria-label="Mobile navigation"
        hidden={!menuOpen}
      >
        {navigation.map(([label, id]) => (
          <a key={id} href={`#${id}`} onClick={() => setMenuOpen(false)}>
            {label}
          </a>
        ))}
        <a href="/login">Sign In</a>
      </nav>
    </header>
  );
}

function Features() {
  return (
    <section
      className="lp-section p-[100px_0] max-[900px]:p-[80px_0] max-[480px]:p-[64px_0] lp-section-low bg-surface-low"
      id="features"
    >
      <div className="lp-container w-[min(100%,1280px)] mx-auto px-6 max-[480px]:px-5">
        <div className="lp-section-heading max-w-180 m-[0_auto_56px] text-center flex flex-col gap-4 [&_p]:text-muted [&_p]:text-lg [&_p]:leading-7 max-[700px]:mb-10 max-[480px]:[&_p]:text-base max-[480px]:[&_p]:leading-[25px]">
          <h2 className="font-display text-[clamp(28px,3.2vw,40px)] leading-[1.2] font-bold tracking-[-.015em] text-white">
            Everything You Need to Reach Your Goals
          </h2>
          <p>
            One intelligent companion for training, nutrition, and personal
            progress.
          </p>
        </div>
        <div className="lp-four-grid grid grid-cols-4 gap-6 max-[1100px]:gap-4 max-[900px]:grid-cols-2 max-[900px]:gap-6 max-[480px]:grid-cols-1 max-[480px]:gap-4 lp-feature-grid">
          {features.map((feature, index) => (
            <article
              className="lp-card bg-surface-card [border:1px_solid_rgba(255,255,255,.1)] rounded-xl [box-shadow:0_20px_40px_-15px_rgba(0,0,0,.45)] min-w-0 lp-feature-card p-6 flex flex-col justify-between gap-6 [transition:transform_.2s] [&:hover]:[transform:translateY(-4px)] [&_h3]:mt-4 [&_p]:text-muted [&_p]:mt-3 [&_p]:text-sm [&_p]:leading-[21px] max-[1100px]:p-5 max-[480px]:gap-5 max-[480px]:p-6 max-[480px]:[&_h3]:mt-4"
              key={feature.title}
            >
              <div>
                <span className="lp-icon-tile inline-flex w-12 h-12 rounded-xl items-center justify-center text-brand [background:rgba(255,107,0,.12)] shrink-0">
                  <LandingIcon name={feature.icon} />
                </span>
                <h3 className="font-display text-xl leading-[1.4] font-semibold text-white">
                  {feature.title}
                </h3>
                <p>{feature.description}</p>
              </div>
              <div className="lp-feature-mini rounded-lg [border:1px_solid_rgba(255,255,255,.05)] bg-surface p-3 grid gap-2.25 text-[11px]">
                {index === 0 ? (
                  <>
                    <div className="lp-between flex justify-between items-center gap-3 [&_>_.lp-progress]:flex-1">
                      <span>Mon · Strength</span>
                      <span className="lp-peach text-peach">Done</span>
                    </div>
                    <div className="lp-between flex justify-between items-center gap-3 [&_>_.lp-progress]:flex-1">
                      <span>Wed · Mobility</span>
                      <span className="lp-orange [color:#ff8530]!">Today</span>
                    </div>
                  </>
                ) : index === 1 ? (
                  <div className="lp-between flex justify-between items-center gap-3 [&_>_.lp-progress]:flex-1">
                    <span>Rep Counter</span>
                    <b className="lp-calories inline-flex p-[5px_10px] whitespace-nowrap text-[11px] [background:rgba(255,107,0,.14)] [color:#ff9d58] rounded-full">
                      08 / 12
                    </b>
                  </div>
                ) : index === 2 ? (
                  <div className="lp-between flex justify-between items-center gap-3 [&_>_.lp-progress]:flex-1">
                    <span>Meal Scan</span>
                    <b className="lp-peach text-peach">~550 kcal</b>
                  </div>
                ) : (
                  <div className="lp-between flex justify-between items-center gap-3 [&_>_.lp-progress]:flex-1">
                    <div className="lp-progress h-2 w-full [background:#282a2d] rounded-full overflow-hidden [&_>_span]:block [&_>_span]:h-full [&_>_span]:bg-brand [&_>_span]:rounded-[inherit]">
                      <span style={{ width: "75%" }} />
                    </div>
                    <span>75%</span>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
        <p className="lp-section-note block text-muted text-center text-[11px] mt-6!">
          Product previews · Features are in development. Sample values are not
          personal account data.
        </p>
      </div>
    </section>
  );
}

function DailyPlanner() {
  const [detail, setDetail] = useState(
    "Select View or Summary to explore an illustrative daily plan. No activity is saved here.",
  );
  return (
    <section
      className="lp-section p-[100px_0] max-[900px]:p-[80px_0] max-[480px]:p-[64px_0]"
      id="daily-planner"
    >
      <div className="lp-container w-[min(100%,1280px)] mx-auto px-6 max-[480px]:px-5 lp-two-column grid grid-cols-2 gap-20 items-center max-[1100px]:gap-12 max-[900px]:gap-9 max-[700px]:grid-cols-1 max-[700px]:gap-12 lp-planner-layout [grid-template-columns:5fr_7fr] max-[700px]:grid-cols-1 max-[700px]:gap-12">
        <div className="lp-section-copy [&_>_p]:text-muted [&_>_p]:text-lg [&_>_p]:leading-7 flex flex-col gap-6 max-[700px]:order-[1] max-[480px]:[&_>_p]:text-base max-[480px]:[&_>_p]:leading-[25px]">
          <h2 className="font-display text-[clamp(28px,3.2vw,40px)] leading-[1.2] font-bold tracking-[-.015em] text-white">
            A Plan That Fits Your Life.
          </h2>
          <p>
            Stay organized with personalized daily workouts, meals, and
            activities.
          </p>
          <span className="lp-label [color:#ff9d58] text-[11px] tracking-[.08em]">
            ILLUSTRATIVE DAILY PLAN
          </span>
        </div>
        <div className="lp-card bg-surface-card [border:1px_solid_rgba(255,255,255,.1)] rounded-xl [box-shadow:0_20px_40px_-15px_rgba(0,0,0,.45)] min-w-0 lp-planner-card p-6 grid gap-3.5 max-[1100px]:p-4.5 max-[480px]:p-3.5 max-[480px]:gap-2.5">
          {plannerItems.map((item) => (
            <div
              className={`lp-planner-row flex items-center justify-between gap-3 p-4 [border:1px_solid_rgba(255,255,255,.05)] rounded-xl bg-surface max-[1100px]:p-3 ${item.status === "Pending" ? "lp-planner-pending [background:#1e2023] [border-color:rgba(255,255,255,.1)]" : ""}`}
              key={item.id}
            >
              <div className="lp-planner-item flex gap-3.5 items-center [&_.lp-icon-tile]:w-10 [&_.lp-icon-tile]:h-10 [&_.lp-icon-tile]:rounded-lg [&_strong]:block [&_small]:block [&_strong]:text-sm [&_strong]:text-white [&_small]:text-[11px] max-[480px]:gap-2.25 max-[480px]:[&_.lp-icon-tile]:w-8.5 max-[480px]:[&_.lp-icon-tile]:h-8.5 max-[480px]:[&_strong]:text-xs">
                <span className="lp-icon-tile inline-flex w-12 h-12 rounded-xl items-center justify-center text-brand [background:rgba(255,107,0,.12)] shrink-0">
                  <LandingIcon name={item.icon} />
                </span>
                <div>
                  <small className="text-xs leading-normal text-muted">
                    {item.time}
                  </small>
                  <strong>{item.title}</strong>
                </div>
              </div>
              <div className="lp-planner-actions flex items-center gap-3 max-[480px]:gap-1.25">
                <span
                  className={`lp-planner-status rounded-full [background:#282a2d] text-muted p-[4px_9px] text-[10px] max-[1100px]:hidden ${item.status === "Completed" ? "lp-planner-completed text-peach [background:rgba(255,107,0,.12)]" : ""}`}
                >
                  {item.status}
                </span>
                {item.detail ? (
                  <button
                    className="lp-small-button inline-flex justify-center p-[7px_12px] [border:1px_solid_rgba(255,255,255,.1)] rounded-full bg-surface-card text-white text-[11px] leading-[16px] whitespace-nowrap max-[480px]:p-[6px_10px] max-[480px]:text-[10px]"
                    data-preview-action={item.id}
                    onClick={() => setDetail(item.detail)}
                    aria-controls="planner-preview-detail"
                  >
                    {item.action}
                  </button>
                ) : (
                  <a
                    href="/login"
                    className="lp-small-button inline-flex justify-center p-[7px_12px] [border:1px_solid_rgba(255,255,255,.1)] rounded-full bg-surface-card text-white text-[11px] leading-[16px] whitespace-nowrap max-[480px]:p-[6px_10px] max-[480px]:text-[10px] lp-small-primary bg-brand [border-color:transparent]"
                  >
                    {item.action}
                  </a>
                )}
              </div>
            </div>
          ))}
          <p
            id="planner-preview-detail"
            className="lp-planner-detail text-muted text-[11px] leading-[18px] min-h-9"
            role="status"
          >
            {detail}
          </p>
        </div>
      </div>
    </section>
  );
}

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section
      className="lp-section p-[100px_0] max-[900px]:p-[80px_0] max-[480px]:p-[64px_0] lp-section-low bg-surface-low"
      id="faq"
    >
      <div className="lp-faq-container w-[min(100%,800px)] p-[0_24px] m-auto">
        <div className="lp-section-heading max-w-180 m-[0_auto_56px] text-center flex flex-col gap-4 [&_p]:text-muted [&_p]:text-lg [&_p]:leading-7 max-[700px]:mb-10 max-[480px]:[&_p]:text-base max-[480px]:[&_p]:leading-[25px]">
          <h2 className="font-display text-[clamp(28px,3.2vw,40px)] leading-[1.2] font-bold tracking-[-.015em] text-white">
            Frequently Asked Questions
          </h2>
        </div>
        <div className="lp-faq-list grid gap-4">
          {questions.map(([question, answer], index) => (
            <article
              className="lp-faq-item [border:1px_solid_rgba(255,255,255,.1)] bg-surface-card rounded-xl overflow-hidden [&_h3]:m-0 [&_h3_button]:flex [&_h3_button]:items-center [&_h3_button]:justify-between [&_h3_button]:w-full [&_h3_button]:gap-5 [&_h3_button]:bg-transparent [&_h3_button]:border-0 [&_h3_button]:p-5 [&_h3_button]:text-sm [&_h3_button]:font-semibold [&_h3_button]:text-left [&_h3_button]:text-white [&_h3_button]:leading-[21px] [&_.lp-icon]:w-5 [&_.lp-icon]:h-5 [&_.lp-icon]:text-muted [&_.lp-icon]:[transition:transform_.2s] [&_[aria-expanded=true]_.lp-icon]:[transform:rotate(180deg)] [&_[aria-expanded=true]_.lp-icon]:text-brand"
              key={question}
            >
              <h3 className="font-display text-xl leading-[1.4] font-semibold text-white">
                <button
                  id={`landing-faq-question-${index}`}
                  aria-expanded={open === index}
                  aria-controls={`landing-faq-answer-${index}`}
                  onClick={() =>
                    setOpen((value) => (value === index ? null : index))
                  }
                >
                  <span>
                    {index + 1}. {question}
                  </span>
                  <LandingIcon name="chevron" />
                </button>
              </h3>
              <div
                className="lp-faq-answer p-[0_20px_20px] text-muted text-sm leading-[22px] [&[hidden]]:hidden"
                id={`landing-faq-answer-${index}`}
                role="region"
                aria-labelledby={`landing-faq-question-${index}`}
                hidden={open !== index}
              >
                {answer}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function LandingFooter() {
  const [policy, setPolicy] = useState<
    "Privacy Policy" | "Terms of Service" | null
  >(null);
  const [year] = useState(() => new Date().getFullYear());
  return (
    <footer className="lp-footer [border-top:1px_solid_rgba(255,255,255,.1)] bg-surface-low pt-12">
      <div className="lp-container w-[min(100%,1280px)] mx-auto px-6 max-[480px]:px-5">
        <div className="lp-footer-grid grid [grid-template-columns:2fr_1fr_1fr_1fr] gap-12 pb-10 [&_>_div]:flex [&_>_div]:flex-col [&_>_div]:items-start [&_>_div]:gap-2.5 [&_h3]:font-sans [&_h3]:text-sm [&_h3]:mb-1 [&_p]:text-[13px] [&_p]:text-muted [&_>_div_>_a:not(.lp-brand)]:text-[13px] [&_>_div_>_a:not(.lp-brand)]:text-muted [&_p]:max-w-65 [&_a:hover]:text-brand! max-[900px]:gap-7 max-[700px]:grid-cols-2 max-[700px]:gap-8 max-[700px]:[&_>_div:first-child]:[grid-column:1_/_-1]">
          <div>
            <a
              href="/"
              className="lp-brand inline-flex items-center shrink-0 [&_img]:w-31.5 [&_img]:h-9 [&_img]:object-contain max-[480px]:[&_img]:w-26.25 max-[480px]:[&_img]:h-7.5"
              aria-label="AIVO home"
            >
              <img src={logo} alt="AIVO" width="140" height="40" />
            </a>
            <p>Your AI-powered fitness and nutrition companion.</p>
          </div>
          <div>
            <h3 className="font-display text-xl leading-[1.4] font-semibold text-white">
              Product
            </h3>
            <a href="#features">Features</a>
            <a href="#ai-coach">AI Coach</a>
            <a href="#nutrition">Nutrition</a>
            <a href="#how-it-works">How It Works</a>
          </div>
          <div>
            <h3 className="font-display text-xl leading-[1.4] font-semibold text-white">
              Resources
            </h3>
            <a href="#faq">FAQ</a>
            <a href="#faq">Support</a>
            <a href="/api/docs">API Documentation</a>
          </div>
          <div>
            <h3 className="font-display text-xl leading-[1.4] font-semibold text-white">
              Legal
            </h3>
            <button
              className="lp-footer-action text-[13px] text-muted [&:hover]:text-brand! bg-transparent border-0 p-0 text-left"
              onClick={() => setPolicy("Privacy Policy")}
            >
              Privacy Policy
            </button>
            <button
              className="lp-footer-action text-[13px] text-muted [&:hover]:text-brand! bg-transparent border-0 p-0 text-left"
              onClick={() => setPolicy("Terms of Service")}
            >
              Terms of Service
            </button>
          </div>
        </div>
        {policy && (
          <div
            className="lp-policy-note m-[0_0_24px] flex justify-between items-center gap-4 p-4 [border:1px_solid_rgba(255,255,255,.1)] rounded-[10px] text-muted text-[13px] [&_button]:border-0 [&_button]:bg-transparent [&_button]:text-white"
            role="status"
          >
            <p>
              <strong>{policy}</strong> has not been published yet. It will be
              available before public release.
            </p>
            <button
              onClick={() => setPolicy(null)}
              aria-label="Dismiss policy notice"
            >
              <LandingIcon name="close" />
            </button>
          </div>
        )}
        <div className="lp-footer-bottom [border-top:1px_solid_rgba(255,255,255,.1)] p-[24px_0] flex flex-wrap justify-between gap-4 text-muted text-xs max-[480px]:flex-col">
          <span>© {year} AIVO. All rights reserved.</span>
          <span>Designed for your journey. Built around you.</span>
        </div>
      </div>
    </footer>
  );
}

export default function LandingPage() {
  return (
    <div className="landing-page scheme-dark bg-surface text-foreground font-sans text-base leading-normal tracking-normal overflow-x-clip [&_section[id]]:scroll-mt-24 [&_strong]:font-semibold">
      <a
        className="lp-skip-link fixed left-4 top-[-80px] z-[100] bg-brand text-surface! p-[12px_20px] rounded-lg [&:focus]:top-4"
        href="#landing-main"
      >
        Skip to content
      </a>
      <LandingHeader />
      <main id="landing-main">
        <section className="landing-hero relative p-[96px_0_112px] overflow-hidden [background:radial-gradient(ellipse_at_82%_10%,rgba(255,107,0,.12),transparent_48%),radial-gradient(ellipse_at_5%_70%,rgba(255,107,0,.055),transparent_43%),linear-gradient(180deg,#17191d,#111317)] min-[1450px]:pt-28 min-[1450px]:pb-32 max-[480px]:p-[56px_0_64px]">
          <div className="lp-container w-[min(100%,1280px)] mx-auto px-6 max-[480px]:px-5 lp-hero-grid grid grid-cols-2 items-center gap-12 max-[1100px]:gap-8 max-[900px]:grid-cols-1 max-[900px]:gap-12">
            <div className="lp-hero-copy flex flex-col gap-6 z-[2] [&_>_p]:text-muted [&_>_p]:text-lg [&_>_p]:leading-7 [&_>_p]:max-w-140 max-[900px]:text-center max-[900px]:items-center max-[900px]:[&_h1]:max-w-180 max-[480px]:gap-5.5 max-[480px]:[&_>_p]:text-[17px] max-[480px]:[&_>_p]:leading-[27px]">
              <span className="lp-eyebrow self-start inline-flex items-center gap-2 p-[6px_14px] rounded-full [color:#ff8b38] [background:rgba(255,107,0,.12)] [border:1px_solid_rgba(255,107,0,.3)] text-xs font-semibold [&_.lp-icon]:w-4 [&_.lp-icon]:h-4 max-[900px]:self-center">
                <LandingIcon name="sparkles" />
                AI-Powered Fitness & Nutrition
              </span>
              <h1 className="font-display text-[clamp(36px,4.15vw,56px)] leading-[1.14] font-bold tracking-[-.02em] text-white max-[480px]:text-4xl">
                Your Personal AI Fitness Coach. Built Around You.
              </h1>
              <p>
                Train smarter, eat better, and understand your progress with
                personalized AI coaching.
              </p>
              <div className="lp-button-row flex items-center gap-4 flex-wrap max-[480px]:w-full max-[480px]:flex-col max-[480px]:gap-3 max-[480px]:[&_>_a]:w-full">
                <a
                  className="lp-button inline-flex gap-2.5 items-center justify-center min-h-12.5 p-[13px_28px] rounded-full [border:1px_solid_transparent] text-white! text-sm font-semibold [transition:background_.2s,_transform_.2s] [&:hover]:[transform:translateY(-2px)] lp-button-primary bg-brand [box-shadow:0_12px_30px_-8px_rgba(255,107,0,.4)] [&:hover]:[background:#e55f00]"
                  href="/login"
                >
                  Get Started <LandingIcon name="arrow" />
                </a>
                <a
                  className="lp-button inline-flex gap-2.5 items-center justify-center min-h-12.5 p-[13px_28px] rounded-full [border:1px_solid_transparent] text-white! text-sm font-semibold [transition:background_.2s,_transform_.2s] [&:hover]:[transform:translateY(-2px)] lp-button-secondary bg-surface-card [border-color:rgba(255,255,255,.1)] [&:hover]:[background:#282a2d]"
                  href="#features"
                >
                  Explore Features
                </a>
              </div>
              <span className="lp-early-note [color:#a6aab2] text-xs">
                A look at what we’re building. Your journey starts with an
                account.
              </span>
            </div>
            <HeroPreviews />
          </div>
        </section>
        <Features />
        <section
          className="lp-section p-[100px_0] max-[900px]:p-[80px_0] max-[480px]:p-[64px_0]"
          id="how-it-works"
        >
          <div className="lp-container w-[min(100%,1280px)] mx-auto px-6 max-[480px]:px-5">
            <div className="lp-section-heading max-w-180 m-[0_auto_56px] text-center flex flex-col gap-4 [&_p]:text-muted [&_p]:text-lg [&_p]:leading-7 max-[700px]:mb-10 max-[480px]:[&_p]:text-base max-[480px]:[&_p]:leading-[25px]">
              <h2 className="font-display text-[clamp(28px,3.2vw,40px)] leading-[1.2] font-bold tracking-[-.015em] text-white">
                Your Fitness Journey, Simplified
              </h2>
            </div>
            <div className="lp-four-grid grid grid-cols-4 gap-6 max-[1100px]:gap-4 max-[900px]:grid-cols-2 max-[900px]:gap-6 max-[480px]:grid-cols-1 max-[480px]:gap-4 lp-steps-grid">
              {steps.map(([title, description], index) => (
                <article
                  className={
                    "lp-card bg-surface-card [border:1px_solid_rgba(255,255,255,.1)] rounded-xl [box-shadow:0_20px_40px_-15px_rgba(0,0,0,.45)] min-w-0 lp-step-card [&_p]:text-muted [&_p]:mt-3 [&_p]:text-sm [&_p]:leading-[21px] p-6 relative [&:not(:last-child)::after]:[content:'\u2192'] [&:not(:last-child)::after]:text-brand [&:not(:last-child)::after]:absolute [&:not(:last-child)::after]:right-[-21px] [&:not(:last-child)::after]:top-[50%] [&:not(:last-child)::after]:text-xl [&:not(:last-child)::after]:z-[1] max-[1100px]:p-5 max-[900px]:[&::after]:hidden"
                  }
                  key={title}
                >
                  <span className="lp-step-number inline-flex items-center justify-center w-9 h-9 bg-brand text-white rounded-full text-sm font-semibold mb-4">
                    {index + 1}
                  </span>
                  <h3 className="font-display text-xl leading-[1.4] font-semibold text-white">
                    {title}
                  </h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section
          className="lp-section p-[100px_0] max-[900px]:p-[80px_0] max-[480px]:p-[64px_0] lp-section-low bg-surface-low"
          id="ai-coach"
        >
          <div className="lp-container w-[min(100%,1280px)] mx-auto px-6 max-[480px]:px-5 lp-two-column grid grid-cols-2 gap-20 items-center max-[1100px]:gap-12 max-[900px]:gap-9 max-[700px]:grid-cols-1 max-[700px]:gap-12">
            <div className="lp-coach-showcase flex flex-col items-center max-[700px]:order-[2]">
              <CoachPhone />
              <span className="lp-section-note block text-muted text-center text-[11px] mt-6!">
                Illustrative coaching preview · Camera not active
              </span>
            </div>
            <div className="lp-section-copy [&_>_p]:text-muted [&_>_p]:text-lg [&_>_p]:leading-7 flex flex-col gap-6 max-[700px]:order-[1] max-[480px]:[&_>_p]:text-base max-[480px]:[&_>_p]:leading-[25px]">
              <h2 className="font-display text-[clamp(28px,3.2vw,40px)] leading-[1.2] font-bold tracking-[-.015em] text-white">
                Your AI Coach. Right in Your Pocket.
              </h2>
              <p>
                Turn your phone into an intelligent workout companion with
                camera-based movement tracking.
              </p>
              <ul className="lp-benefit-list list-none m-0 p-0 grid gap-5 [&_li]:flex [&_li]:items-start [&_li]:gap-3 [&_.lp-icon]:text-brand [&_.lp-icon]:w-5.25 [&_.lp-icon]:h-5.25 [&_.lp-icon]:mt-0.5 [&_strong]:block [&_strong]:text-white [&_strong]:text-sm [&_li_span]:text-muted [&_li_span]:text-[13px]">
                {coachBenefits.map(([title, description]) => (
                  <li key={title}>
                    <LandingIcon name="check" />
                    <div>
                      <strong>{title}</strong>
                      <span>{description}</span>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="lp-privacy-callout flex items-center gap-3 bg-surface-card [border:1px_solid_rgba(255,255,255,.1)] p-4 rounded-xl text-muted text-[13px] [&_.lp-icon]:text-brand">
                <LandingIcon name="shield" />
                <span>
                  Camera-based movement analysis is designed to work on-device.
                </span>
              </div>
            </div>
          </div>
        </section>
        <section
          className="lp-section p-[100px_0] max-[900px]:p-[80px_0] max-[480px]:p-[64px_0]"
          id="nutrition"
        >
          <div className="lp-container w-[min(100%,1280px)] mx-auto px-6 max-[480px]:px-5 lp-two-column grid grid-cols-2 gap-20 items-center max-[1100px]:gap-12 max-[900px]:gap-9 max-[700px]:grid-cols-1 max-[700px]:gap-12">
            <div className="lp-section-copy [&_>_p]:text-muted [&_>_p]:text-lg [&_>_p]:leading-7 flex flex-col gap-6 max-[700px]:order-[1] max-[480px]:[&_>_p]:text-base max-[480px]:[&_>_p]:leading-[25px]">
              <h2 className="font-display text-[clamp(28px,3.2vw,40px)] leading-[1.2] font-bold tracking-[-.015em] text-white">
                Know What’s on Your Plate.
              </h2>
              <p>
                Capture your meal, review AI-estimated nutrition information,
                and stay aligned with your goals.
              </p>
              <ul className="lp-nutrition-benefits list-none m-0 p-0 grid gap-5 [&_.lp-icon]:text-brand [&_.lp-icon]:w-5.25 [&_.lp-icon]:h-5.25 [&_.lp-icon]:mt-0.5 gap-3 [&_li]:flex [&_li]:gap-3 [&_li]:items-start [&_li]:text-[15px]">
                {[
                  "Photo-based meal logging",
                  "Calorie estimates & macronutrient tracking",
                  "Personalized meal plans & daily nutrition overview",
                ].map((text) => (
                  <li key={text}>
                    <LandingIcon name="check" />
                    {text}
                  </li>
                ))}
              </ul>
              <div
                className={
                  "lp-meal-flow [&_>_small]:block [&_>_small]:mb-3 [&_ol]:m-0 [&_ol]:p-0 [&_ol]:list-none [&_ol]:flex [&_ol]:flex-wrap [&_ol]:items-center [&_ol]:gap-[8px_20px] [&_li]:bg-surface-card [&_li]:[border:1px_solid_rgba(255,255,255,.1)] [&_li]:rounded-full [&_li]:p-[6px_12px] [&_li]:text-[10px] [&_li]:relative [&_li:not(:last-child)::after]:[content:'\u2192'] [&_li:not(:last-child)::after]:absolute [&_li:not(:last-child)::after]:right-[-16px] [&_li:not(:last-child)::after]:text-muted [&_li:nth-child(2)]:[color:#ff9d58] [&_li:nth-child(2)]:[background:rgba(255,107,0,.12)] [&_li:nth-child(2)]:[border-color:rgba(255,107,0,.3)] [&_li:last-child]:text-white [&_li:last-child]:bg-brand"
                }
              >
                <small className="text-xs leading-normal text-muted">
                  How Meal Logging Works
                </small>
                <ol>
                  {[
                    "Food photo",
                    "AI analysis",
                    "Estimated nutrition",
                    "User confirmation",
                    "Meal log",
                  ].map((label) => (
                    <li key={label}>{label}</li>
                  ))}
                </ol>
              </div>
            </div>
            <NutritionPreview />
          </div>
        </section>
        <section
          className="lp-section p-[100px_0] max-[900px]:p-[80px_0] max-[480px]:p-[64px_0] lp-section-low bg-surface-low"
          id="progress"
        >
          <div className="lp-container w-[min(100%,1280px)] mx-auto px-6 max-[480px]:px-5">
            <div className="lp-section-heading max-w-180 m-[0_auto_56px] text-center flex flex-col gap-4 [&_p]:text-muted [&_p]:text-lg [&_p]:leading-7 max-[700px]:mb-10 max-[480px]:[&_p]:text-base max-[480px]:[&_p]:leading-[25px]">
              <h2 className="font-display text-[clamp(28px,3.2vw,40px)] leading-[1.2] font-bold tracking-[-.015em] text-white">
                See the Bigger Picture of Your Health.
              </h2>
              <p>
                Bring your fitness goals, daily activities, and health trends
                together in one clear view.
              </p>
            </div>
            <HealthPreview />
            <p className="lp-section-note block text-muted text-center text-[11px] mt-6!">
              Illustrative data only. Results vary; these figures are not
              predictions or health advice.
            </p>
          </div>
        </section>
        <DailyPlanner />
        <section
          className="lp-section p-[100px_0] max-[900px]:p-[80px_0] max-[480px]:p-[64px_0] lp-section-low bg-surface-low"
          id="privacy"
        >
          <div className="lp-container w-[min(100%,1280px)] mx-auto px-6 max-[480px]:px-5">
            <div className="lp-section-heading max-w-180 m-[0_auto_56px] text-center flex flex-col gap-4 [&_p]:text-muted [&_p]:text-lg [&_p]:leading-7 max-[700px]:mb-10 max-[480px]:[&_p]:text-base max-[480px]:[&_p]:leading-[25px]">
              <h2 className="font-display text-[clamp(28px,3.2vw,40px)] leading-[1.2] font-bold tracking-[-.015em] text-white">
                Your Health Journey Is Personal.
              </h2>
              <p>
                AIVO is designed to give you control over your fitness and
                nutrition information.
              </p>
            </div>
            <div className="lp-three-grid grid grid-cols-3 gap-6 max-[900px]:gap-4 max-[700px]:grid-cols-1">
              {[
                [
                  "person",
                  "User Control",
                  "Designed to let you review and manage your personal fitness and nutrition information.",
                ],
                [
                  "camera",
                  "Camera Privacy",
                  "Camera-based coaching is designed around on-device pose analysis. This page never uses your camera.",
                ],
                [
                  "shield",
                  "Transparent AI",
                  "Nutrition estimates are designed to be reviewed and corrected before saving to your log.",
                ],
              ].map(([icon, title, description]) => (
                <article
                  className="lp-card bg-surface-card [border:1px_solid_rgba(255,255,255,.1)] rounded-xl [box-shadow:0_20px_40px_-15px_rgba(0,0,0,.45)] min-w-0 lp-trust-card [&_p]:text-muted [&_p]:mt-3 [&_p]:text-sm [&_p]:leading-[21px] p-6 [&_h3]:mt-4 max-[900px]:p-5"
                  key={title}
                >
                  <span className="lp-icon-tile inline-flex w-12 h-12 rounded-xl items-center justify-center text-brand [background:rgba(255,107,0,.12)] shrink-0">
                    <LandingIcon
                      name={icon as "person" | "camera" | "shield"}
                    />
                  </span>
                  <h3 className="font-display text-xl leading-[1.4] font-semibold text-white">
                    {title}
                  </h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section
          className="lp-section p-[100px_0] max-[900px]:p-[80px_0] max-[480px]:p-[64px_0]"
          id="cta"
        >
          <div className="lp-container w-[min(100%,1280px)] mx-auto px-6 max-[480px]:px-5">
            <div className="lp-final-cta [background:linear-gradient(135deg,#ff6b00,#cc5500)] rounded-[14px] p-[64px_32px] text-center [box-shadow:0_25px_60px_-15px_rgba(0,0,0,.65)] [&_p]:max-w-140 [&_p]:m-[24px_auto] [&_p]:[color:rgba(255,255,255,.95)] [&_p]:text-lg [&_.lp-button-row]:justify-center max-[480px]:p-[40px_24px] max-[480px]:[&_p]:text-base">
              <h2 className="font-display text-[clamp(28px,3.2vw,40px)] leading-[1.2] font-bold tracking-[-.015em] text-white">
                Ready to Build a Healthier Routine?
              </h2>
              <p>
                Start your journey with personalized fitness and nutrition
                guidance.
              </p>
              <div className="lp-button-row flex items-center gap-4 flex-wrap max-[480px]:w-full max-[480px]:flex-col max-[480px]:gap-3 max-[480px]:[&_>_a]:w-full">
                <a
                  href="/login"
                  className="lp-button inline-flex gap-2.5 items-center justify-center min-h-12.5 p-[13px_28px] rounded-full [border:1px_solid_transparent] text-white! text-sm font-semibold [transition:background_.2s,_transform_.2s] [&:hover]:[transform:translateY(-2px)] lp-button-dark bg-surface"
                >
                  Get Started with AIVO
                </a>
                <a
                  href="#how-it-works"
                  className="lp-button inline-flex gap-2.5 items-center justify-center min-h-12.5 p-[13px_28px] rounded-full [border:1px_solid_transparent] text-white! text-sm font-semibold [transition:background_.2s,_transform_.2s] [&:hover]:[transform:translateY(-2px)] lp-button-outline [border-color:rgba(255,255,255,.5)] [&:hover]:[background:rgba(255,255,255,.1)]"
                >
                  Explore How It Works
                </a>
              </div>
            </div>
          </div>
        </section>
        <Faq />
      </main>
      <LandingFooter />
    </div>
  );
}
