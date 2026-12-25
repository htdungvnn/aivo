import coachPhoto from "../assets/landing/coach-workout.webp";
import salmonPhoto from "../assets/landing/salmon-bowl.webp";
import chickenPhoto from "../assets/landing/chicken-bowl.webp";
import { LandingIcon } from "./LandingIcon";

function PoseOverlay() {
  return (
    <svg
      className="lp-pose absolute inset-0 w-full h-full text-brand pointer-events-none"
      fill="none"
      viewBox="0 0 200 350"
      aria-hidden="true"
    >
      <path
        d="M100 85 80 120 75 175 80 235M100 85 120 120 125 175 120 235M80 120h40M75 175h50"
        stroke="currentColor"
        strokeWidth="2"
        strokeDasharray="3 3"
      />
      {[
        [100, 85],
        [80, 120],
        [120, 120],
        [75, 175],
        [125, 175],
        [80, 235],
        [120, 235],
      ].map(([x, y]) => (
        <circle
          key={`${x}-${y}`}
          cx={x}
          cy={y}
          r={x === 100 ? 5 : 4}
          fill="currentColor"
        />
      ))}
    </svg>
  );
}

export function CoachPhone({ hero = false }: { hero?: boolean }) {
  return (
    <div
      className={`lp-phone [border:1px_solid_rgba(255,255,255,.15)] rounded-2xl p-3 [box-shadow:0_25px_60px_-15px_rgba(0,0,0,.75)] ${hero ? "lp-phone-hero bg-surface-low w-72 z-[2] max-[1100px]:w-62.5 max-[900px]:w-70 max-[480px]:w-62" : "lp-phone-showcase w-[min(100%,320px)] bg-surface-card p-3.5 max-[480px]:w-[min(100%,300px)]"}`}
      role="img"
      aria-label="Illustrative AI workout coach preview showing a squat, eight of twelve repetitions, and posture guidance"
    >
      <div
        className={`lp-phone-screen relative [aspect-ratio:9_/_16] overflow-hidden bg-surface rounded-[9px] p-4 flex flex-col justify-between ${hero ? "lp-phone-screen-illustrated [background:linear-gradient(150deg,#777b7e,#42464a_50%,#24282c)] [&::before]:[content:''] [&::before]:absolute [&::before]:inset-0 [&::before]:[background:radial-gradient(ellipse_at_45%_25%,rgba(255,255,255,.1),transparent_60%)]" : ""}`}
      >
        {!hero && (
          <img
            className="lp-coach-photo absolute inset-0 w-full h-full object-cover opacity-[.65]"
            src={coachPhoto}
            width="512"
            height="279"
            loading="lazy"
            decoding="async"
            alt="A person performing a bodyweight squat in a home workout space"
          />
        )}
        <PoseOverlay />
        <div className="lp-phone-top flex items-center justify-between gap-2 z-[1]">
          {hero ? (
            <>
              <span className="lp-preview-pill inline-flex items-center gap-1.75 p-[5px_10px] [background:rgba(12,14,17,.8)] [border:1px_solid_rgba(255,255,255,.1)] rounded-full text-[11px] text-white font-semibold [&_i]:bg-brand [&_i]:w-1.75 [&_i]:h-1.75 [&_i]:rounded-full">
                AI Coach
              </span>
              <span className="lp-live-pill inline-flex items-center gap-1.75 p-[5px_10px] [background:rgba(12,14,17,.8)] [border:1px_solid_rgba(255,255,255,.1)] rounded-full text-[11px] text-white font-semibold bg-brand">
                Preview
              </span>
            </>
          ) : (
            <>
              <span className="lp-preview-pill inline-flex items-center gap-1.75 p-[5px_10px] [background:rgba(12,14,17,.8)] [border:1px_solid_rgba(255,255,255,.1)] rounded-full text-[11px] text-white font-semibold [&_i]:bg-brand [&_i]:w-1.75 [&_i]:h-1.75 [&_i]:rounded-full">
                <i />
                04:18
              </span>
              <span className="lp-preview-controls flex gap-2 [&_>_.lp-icon]:box-content [&_>_.lp-icon]:w-3.75 [&_>_.lp-icon]:h-3.75 [&_>_.lp-icon]:p-2 [&_>_.lp-icon]:[background:rgba(12,14,17,.8)] [&_>_.lp-icon]:rounded-full">
                <LandingIcon name="volume" />
                <LandingIcon name="pause" />
              </span>
            </>
          )}
        </div>
        <div className="lp-rep-card z-[1] relative [background:rgba(12,14,17,.92)] [border:1px_solid_rgba(255,255,255,.1)] p-3.25 rounded-[10px] [&_>_p]:flex [&_>_p]:gap-1.5 [&_>_p]:items-center [&_>_p]:mt-2.5 [&_>_p]:pt-2 [&_>_p]:[border-top:1px_solid_rgba(255,255,255,.1)] [&_>_p]:text-peach [&_>_p]:text-[11px] [&_>_p_.lp-icon]:w-4 [&_>_p_.lp-icon]:h-4">
          <div className="lp-rep-row flex justify-between items-center gap-3 [&_>_span]:flex [&_>_span]:flex-col [&_>_span:last-child]:text-right [&_strong]:font-display [&_strong]:text-xl [&_strong]:text-white">
            <span>
              <small className="text-xs leading-normal text-muted">
                {hero ? "Squat" : "Exercise"}
              </small>
              {!hero && <strong>Squat</strong>}
            </span>
            <span>
              {!hero && (
                <small className="text-xs leading-normal text-muted">
                  Reps
                </small>
              )}
              <strong className="lp-orange [color:#ff8530]!">08 / 12</strong>
            </span>
          </div>
          <p>
            <LandingIcon name="check" />
            Keep your back neutral
          </p>
        </div>
      </div>
    </div>
  );
}

export function HeroPreviews() {
  return (
    <div
      className="lp-hero-previews min-h-137.5 relative flex items-center justify-center isolate max-[1100px]:min-h-125 max-[900px]:w-[min(100%,560px)] max-[900px]:m-auto max-[900px]:min-h-137.5 max-[480px]:min-h-125"
      aria-label="Illustrative product previews"
    >
      <div className="lp-mini-phone absolute w-53.75 p-3 bg-surface-low rounded-[14px] [border:1px_solid_rgba(255,255,255,.1)] [box-shadow:0_20px_40px_-15px_rgba(0,0,0,.7)] max-[1100px]:w-45 max-[900px]:w-51.25 max-[480px]:hidden lp-health-phone left-[-5px] top-13.75 [transform:rotate(-6deg)] max-[900px]:left-0">
        <div className="lp-mini-inner p-3 bg-surface-card rounded-lg grid gap-3 [&_>_img]:w-full [&_>_img]:h-23.75 [&_>_img]:object-cover [&_>_img]:rounded-[7px]">
          <div className="lp-mini-header text-[10px] flex items-center justify-between gap-1.25 [color:#aeb2bc] [&_.lp-icon]:text-brand [&_.lp-icon]:w-4.5 [&_.lp-icon]:h-4.5">
            <span>Health Dashboard</span>
            <LandingIcon name="chart" />
          </div>
          <div className="lp-mini-panel bg-surface-low [border:1px_solid_rgba(255,255,255,.05)] rounded-lg p-2.5 flex flex-col gap-1.25 min-w-0 [&_small]:text-[10px] [&_strong]:text-[13px] [&_strong]:text-white [&_.lp-large-value]:font-display [&_.lp-large-value]:text-[28px]">
            <small className="text-xs leading-normal text-muted">
              Daily Activity
            </small>
            <strong className="lp-large-value">84%</strong>
            <div className="lp-progress h-2 w-full [background:#282a2d] rounded-full overflow-hidden [&_>_span]:block [&_>_span]:h-full [&_>_span]:bg-brand [&_>_span]:rounded-[inherit]">
              <span style={{ width: "84%" }} />
            </div>
          </div>
          <div className="lp-mini-grid grid grid-cols-2 gap-1.75">
            <div className="lp-mini-panel bg-surface-low [border:1px_solid_rgba(255,255,255,.05)] rounded-lg p-2.5 flex flex-col gap-1.25 min-w-0 [&_small]:text-[10px] [&_strong]:text-[13px] [&_strong]:text-white [&_.lp-large-value]:font-display [&_.lp-large-value]:text-[28px]">
              <small className="text-xs leading-normal text-muted">
                Active
              </small>
              <strong>42m</strong>
            </div>
            <div className="lp-mini-panel bg-surface-low [border:1px_solid_rgba(255,255,255,.05)] rounded-lg p-2.5 flex flex-col gap-1.25 min-w-0 [&_small]:text-[10px] [&_strong]:text-[13px] [&_strong]:text-white [&_.lp-large-value]:font-display [&_.lp-large-value]:text-[28px]">
              <small className="text-xs leading-normal text-muted">Goal</small>
              <strong className="lp-orange [color:#ff8530]!">On Track</strong>
            </div>
          </div>
        </div>
      </div>
      <CoachPhone hero />
      <div className="lp-mini-phone absolute w-53.75 p-3 bg-surface-low rounded-[14px] [border:1px_solid_rgba(255,255,255,.1)] [box-shadow:0_20px_40px_-15px_rgba(0,0,0,.7)] max-[1100px]:w-45 max-[900px]:w-51.25 max-[480px]:hidden lp-nutrition-phone right-[-5px] bottom-11.25 [transform:rotate(6deg)] max-[900px]:right-0">
        <div className="lp-mini-inner p-3 bg-surface-card rounded-lg grid gap-3 [&_>_img]:w-full [&_>_img]:h-23.75 [&_>_img]:object-cover [&_>_img]:rounded-[7px]">
          <div className="lp-mini-header text-[10px] flex items-center justify-between gap-1.25 [color:#aeb2bc] [&_.lp-icon]:text-brand [&_.lp-icon]:w-4.5 [&_.lp-icon]:h-4.5">
            <span>AI Nutrition</span>
            <LandingIcon name="plate" />
          </div>
          <img
            src={salmonPhoto}
            width="512"
            height="279"
            alt="Illustrative salmon, quinoa and avocado bowl"
            decoding="async"
          />
          <div className="lp-mini-panel bg-surface-low [border:1px_solid_rgba(255,255,255,.05)] rounded-lg p-2.5 flex flex-col gap-1.25 min-w-0 [&_small]:text-[10px] [&_strong]:text-[13px] [&_strong]:text-white [&_.lp-large-value]:font-display [&_.lp-large-value]:text-[28px]">
            <div className="lp-between flex justify-between items-center gap-3 [&_>_.lp-progress]:flex-1">
              <small className="text-xs leading-normal text-muted">
                Est. Calories
              </small>
              <strong>~550 kcal</strong>
            </div>
            <div className="lp-mini-macros flex justify-between gap-1.25 [color:#aeb2bc] text-[9px]">
              <span>P: 35g</span>
              <span>C: 65g</span>
              <span>F: 15g</span>
            </div>
          </div>
        </div>
      </div>
      <span className="lp-preview-caption absolute bottom-0 left-0 right-0 text-center [color:#aeb2bc] text-[11px]">
        Illustrative product previews
      </span>
    </div>
  );
}

export function NutritionPreview() {
  return (
    <figure className="lp-nutrition-card w-[min(100%,400px)] m-[0_auto] p-4 max-[480px]:p-3.5 lp-card bg-surface-card [border:1px_solid_rgba(255,255,255,.1)] rounded-xl [box-shadow:0_20px_40px_-15px_rgba(0,0,0,.45)] min-w-0">
      <div className="lp-meal-image relative overflow-hidden rounded-lg [&_img]:w-full [&_img]:h-58.75 [&_img]:object-cover [&_.lp-preview-pill]:absolute [&_.lp-preview-pill]:left-3 [&_.lp-preview-pill]:top-3 max-[480px]:[&_img]:h-50">
        <img
          src={chickenPhoto}
          width="512"
          height="279"
          alt="Grilled chicken, sweet potato, broccoli and rice on a plate"
          loading="lazy"
          decoding="async"
        />
        <span className="lp-preview-pill inline-flex items-center gap-1.75 p-[5px_10px] [background:rgba(12,14,17,.8)] [border:1px_solid_rgba(255,255,255,.1)] rounded-full text-[11px] text-white font-semibold [&_i]:bg-brand [&_i]:w-1.75 [&_i]:h-1.75 [&_i]:rounded-full">
          AI Meal Analysis · Preview
        </span>
      </div>
      <figcaption>
        <div className="lp-meal-heading mt-4 flex gap-3 items-start justify-between [&_h3]:text-[17px] [&_small]:text-[10px] max-[480px]:flex-col">
          <div>
            <h3 className="font-display text-xl leading-[1.4] font-semibold text-white">
              Grilled Chicken Bowl
            </h3>
            <small className="text-xs leading-normal text-muted">
              Illustrative estimates · Review before saving
            </small>
          </div>
          <span className="lp-calories inline-flex p-[5px_10px] whitespace-nowrap text-[11px] [background:rgba(255,107,0,.14)] [color:#ff9d58] rounded-full">
            ~550 kcal
          </span>
        </div>
        <div className="lp-macro-grid grid grid-cols-3 gap-2.5 mt-6 [&_>_div]:p-[12px_8px] [&_>_div]:bg-surface [&_>_div]:[border:1px_solid_rgba(255,255,255,.05)] [&_>_div]:rounded-lg [&_>_div]:text-center [&_strong]:block [&_strong]:font-display [&_strong]:text-white [&_strong]:text-xl">
          {[
            ["Protein", "~35g"],
            ["Carbs", "~65g"],
            ["Fat", "~15g"],
          ].map(([label, value]) => (
            <div key={label}>
              <small className="text-xs leading-normal text-muted">
                {label}
              </small>
              <strong>{value}</strong>
            </div>
          ))}
        </div>
      </figcaption>
    </figure>
  );
}

export function HealthPreview() {
  return (
    <div
      className="lp-health-grid grid [grid-template-columns:7fr_5fr] gap-6 max-[900px]:grid-cols-1"
      aria-label="Illustrative health dashboard, not personal account data"
    >
      <div className="lp-card bg-surface-card [border:1px_solid_rgba(255,255,255,.1)] rounded-xl [box-shadow:0_20px_40px_-15px_rgba(0,0,0,.45)] min-w-0 lp-trend-card p-6 max-[480px]:p-4.5">
        <div className="lp-trend-heading [&_h3]:text-lg [&_h3]:mt-1">
          <div>
            <small className="text-xs leading-normal text-muted">
              30-Day Overview · Preview
            </small>
            <h3 className="font-display text-xl leading-[1.4] font-semibold text-white">
              Body Health Trends (30 Days)
            </h3>
          </div>
        </div>
        <div className="lp-chart-legend flex flex-wrap gap-[8px_14px] text-[10px] m-[16px_0_8px] [&_span]:inline-flex [&_span]:gap-1.25 [&_span]:items-center [&_b]:font-medium [&_i]:w-1.5 [&_i]:h-1.5 [&_i]:rounded-full max-[480px]:gap-[7px_12px]">
          <span>
            <i style={{ background: "#ff6b00" }} />
            Weight <b>68.4 kg (−1.2)</b>
          </span>
          <span>
            <i style={{ background: "#10b981" }} />
            Muscle <b>42.8% (+1.4%)</b>
          </span>
          <span>
            <i style={{ background: "#38bdf8" }} />
            Body Fat <b>16.2% (−0.8%)</b>
          </span>
        </div>
        <svg
          className="lp-trend-chart w-full h-auto min-h-45 overflow-visible [&_path:not([fill])]:[fill:none] [&_path:not([fill])]:[stroke-width:2.5] [&_path:not([fill])]:[stroke-linecap:round] [&_text]:[fill:#9ca3af] [&_text]:text-[10px] [&_text]:font-sans"
          viewBox="0 0 600 180"
          role="img"
          aria-label="Sample four-week trend chart for weight, muscle and body fat; illustrative data only"
        >
          <defs>
            <linearGradient id="lp-weight-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff6b00" stopOpacity=".2" />
              <stop offset="100%" stopColor="#ff6b00" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[25, 65, 105, 145].map((y) => (
            <line
              key={y}
              x1="40"
              y1={y}
              x2="580"
              y2={y}
              stroke="rgba(255,255,255,.08)"
              strokeDasharray="4 4"
            />
          ))}
          {[
            ["High", 29],
            ["Mid", 69],
            ["Low", 109],
          ].map(([label, y]) => (
            <text key={label} x="32" y={y} textAnchor="end">
              {label}
            </text>
          ))}
          {[55, 225, 395, 565].map((x, index) => (
            <text key={x} x={x} y="170" textAnchor="middle">
              Week {index + 1}
            </text>
          ))}
          <path
            d="M55 42C125 44 165 56 225 62S335 76 395 85 505 98 565 104L565 145H55Z"
            fill="url(#lp-weight-fill)"
          />
          <path
            d="M55 42C125 44 165 56 225 62S335 76 395 85 505 98 565 104"
            stroke="#ff6b00"
          />
          <path
            d="M55 112C125 108 165 98 225 92S335 74 395 66 505 48 565 42"
            stroke="#10b981"
          />
          <path
            d="M55 78C125 82 165 86 225 95S335 108 395 115 505 124 565 128"
            stroke="#38bdf8"
          />
          {(
            [
              [104, "#ff6b00"],
              [42, "#10b981"],
              [128, "#38bdf8"],
            ] as const
          ).map(([y, color]) => (
            <circle key={color} cx="565" cy={y} r="4" fill={color} />
          ))}
        </svg>
      </div>
      <div className="lp-health-stats grid gap-6 max-[900px]:grid-cols-2 max-[700px]:grid-cols-1">
        <div className="lp-card bg-surface-card [border:1px_solid_rgba(255,255,255,.1)] rounded-xl [box-shadow:0_20px_40px_-15px_rgba(0,0,0,.45)] min-w-0 lp-goal-card p-6 grid gap-3 text-[13px] [&_>_p]:text-[13px] [&_>_p]:text-muted">
          <div className="lp-between flex justify-between items-center gap-3 [&_>_.lp-progress]:flex-1">
            <span>Fitness Goal Progress</span>
            <b className="lp-orange [color:#ff8530]!">82%</b>
          </div>
          <div className="lp-progress h-2 w-full [background:#282a2d] rounded-full overflow-hidden [&_>_span]:block [&_>_span]:h-full [&_>_span]:bg-brand [&_>_span]:rounded-[inherit]">
            <span style={{ width: "82%" }} />
          </div>
          <p>4 of 5 weekly workouts completed</p>
        </div>
        <div className="lp-stat-grid grid grid-cols-2 gap-6 [&_>_div]:p-5 [&_strong]:block [&_strong]:font-display [&_strong]:text-[28px] [&_strong]:text-white [&_strong]:m-[4px_0] [&_span]:text-peach [&_span]:text-[13px] max-[900px]:gap-4 max-[480px]:gap-3.5 max-[480px]:[&_>_div]:p-4 max-[480px]:[&_strong]:text-[26px]">
          <div className="lp-card bg-surface-card [border:1px_solid_rgba(255,255,255,.1)] rounded-xl [box-shadow:0_20px_40px_-15px_rgba(0,0,0,.45)] min-w-0">
            <small className="text-xs leading-normal text-muted">
              Daily Activity
            </small>
            <strong>8,420</strong>
            <span>Steps today</span>
          </div>
          <div className="lp-card bg-surface-card [border:1px_solid_rgba(255,255,255,.1)] rounded-xl [box-shadow:0_20px_40px_-15px_rgba(0,0,0,.45)] min-w-0">
            <small className="text-xs leading-normal text-muted">
              Nutrition
            </small>
            <strong>1,950</strong>
            <span>kcal logged</span>
          </div>
        </div>
      </div>
    </div>
  );
}
