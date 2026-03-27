import { useState } from "react";

/* ─── Types (mirrored from RFQTabContent) ─── */
type ComponentType = "Scope" | "Configuration" | "Geography" | "Pricing" | "Quota Builder" | "Notes";
type Methodology   = "CATI" | "CAPI" | "CAWI" | null;
type Feasibility   = "feasible" | "not-feasible" | "needs-discussion" | null;

interface RFQComp  { id: string; type: ComponentType }
interface Scenario { id: string; name: string; methodology: Methodology; components: RFQComp[] }
interface RFQVersion { id: string; name: string; status: string; updatedBy: string; updatedAt: string }

interface CompReview {
  feasibility: Feasibility;
  suggestedValue: string;
  note: string;
}

/* ─── Static display values per component for demo ─── */
const COMP_DISPLAY: Record<string, Record<ComponentType, string>> = {
  s1: {
    "Scope":         "IT Decision Makers at Enterprise companies (500+ employees) in Japan. Roles: IT Director, CTO, VP of Engineering. Must have budget authority or influence over software purchases.",
    "Configuration": "n = 600 completes · LOI: 15 min max · B2B online panel · Desktop + Mobile",
    "Geography":     "Japan — Tokyo 40%, Osaka 30%, Nagoya 20%, Others 10%",
    "Pricing":       "$48 CPI · 600 completes · $28,800 total (no tax)",
    "Quota Builder": "See attached quota grid — 22 rows across Geography, Gender, Age, HH Income",
    "Notes":         "—",
  },
  s2: {
    "Scope":         "Finance Module users at mid-market companies (100–499 employees). Dept: Finance/Accounting 60%, Operations/IT 40%. Active usage of ERP software required.",
    "Configuration": "n = 200 completes · LOI: 20 min · B2B telephone · English only",
    "Geography":     "North America — United States 70%, Canada 30%",
    "Pricing":       "$68 CPI · 200 completes · $13,600 total",
    "Quota Builder": "—",
    "Notes":         "—",
  },
};

const compIcons: Record<ComponentType, string> = {
  "Scope": "🎯", "Configuration": "⚙️", "Geography": "🌍",
  "Pricing": "💰", "Quota Builder": "📊", "Notes": "📝",
};
const compLabel: Record<ComponentType, string> = {
  "Scope": "SCOPE", "Configuration": "CONFIGURATION",
  "Geography": "GEOGRAPHY & SAMPLE", "Pricing": "PRICING",
  "Quota Builder": "QUOTA BUILDER", "Notes": "NOTES",
};

const methodologyColors: Record<string, { bg: string; text: string }> = {
  CATI: { bg: "#dbeafe", text: "#1d4ed8" },
  CAWI: { bg: "#ede9fe", text: "#5b21b6" },
  CAPI: { bg: "#dcfce7", text: "#166534" },
};

const feasibilityOptions: { key: Feasibility; label: string; bg: string; text: string; border: string; dot: string }[] = [
  { key: "feasible",           label: "Feasible",           bg: "#dcfce7", text: "#166534", border: "#22c55e", dot: "#22c55e" },
  { key: "not-feasible",       label: "Not Feasible",       bg: "#fee2e2", text: "#991b1b", border: "#ef4444", dot: "#ef4444" },
  { key: "needs-discussion",   label: "Needs Discussion",   bg: "#fef3c7", text: "#92400e", border: "#f59e0b", dot: "#f59e0b" },
];

const inputCls = "w-full px-3 py-2 border border-[#dcdfe6] rounded-lg text-sm [font-family:'Inter',Helvetica] text-[#111] focus:outline-none focus:border-[#6100ff] bg-white placeholder-[#bfc4cc]";
const textareaCls = `${inputCls} resize-y min-h-[64px]`;

/* ─── Feasibility pill selector ─── */
const FeasibilitySelector = ({
  value, onChange,
}: { value: Feasibility; onChange: (f: Feasibility) => void }) => (
  <div className="flex gap-1.5 flex-wrap">
    {feasibilityOptions.map(opt => {
      const active = value === opt.key;
      return (
        <button
          key={opt.key}
          onClick={() => onChange(active ? null : opt.key)}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium [font-family:'Inter',Helvetica] border transition-all"
          style={{
            backgroundColor: active ? opt.bg : "#f6f8fa",
            color:           active ? opt.text : "#6b7280",
            borderColor:     active ? opt.border : "#dcdfe6",
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: active ? opt.dot : "#d1d5db" }} />
          {opt.label}
        </button>
      );
    })}
  </div>
);

/* ─── Single component review card ─── */
const CompReviewCard = ({
  compType, scenarioId, review, onChange,
}: {
  compType: ComponentType;
  scenarioId: string;
  review: CompReview;
  onChange: (r: Partial<CompReview>) => void;
}) => {
  const [expanded, setExpanded] = useState(true);
  const displayValue = COMP_DISPLAY[scenarioId]?.[compType] ?? "—";
  const needsExtra = review.feasibility === "not-feasible" || review.feasibility === "needs-discussion";

  return (
    <div className="border border-[#e5e7eb] rounded-xl overflow-hidden">
      {/* Header */}
      <button
        onClick={() => setExpanded(x => !x)}
        className="w-full flex items-center justify-between px-4 py-3 bg-[#f8f9fb] hover:bg-[#f0f2f6] transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className="text-sm">{compIcons[compType]}</span>
          <span className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-xs tracking-wide">
            {compLabel[compType]}
          </span>
          {review.feasibility && (() => {
            const opt = feasibilityOptions.find(o => o.key === review.feasibility)!;
            return (
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium [font-family:'Inter',Helvetica]"
                style={{ backgroundColor: opt.bg, color: opt.text }}>
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: opt.dot }} />
                {opt.label}
              </span>
            );
          })()}
        </div>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none"
          className={`transition-transform ${expanded ? "rotate-180" : ""}`}>
          <path d="M3 5l4 4 4-4" stroke="#9ca3af" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      {expanded && (
        <div className="px-4 py-4 space-y-4 bg-white">
          {/* Current submitted value */}
          <div>
            <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider mb-1.5">
              Submitted Value
            </p>
            <div className="px-3 py-2.5 bg-[#f6f8fa] border border-[#e5e7eb] rounded-lg">
              <p className="[font-family:'Inter',Helvetica] text-sm text-[#374151] leading-relaxed">
                {displayValue}
              </p>
            </div>
          </div>

          {/* Feasibility */}
          <div>
            <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider mb-1.5">
              Feasibility
            </p>
            <FeasibilitySelector value={review.feasibility} onChange={f => onChange({ feasibility: f })} />
          </div>

          {/* Suggested value — always shown (optional) */}
          <div>
            <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider mb-1.5">
              Suggested Value <span className="normal-case font-normal text-[#bfc4cc]">(optional)</span>
            </p>
            <input
              className={inputCls}
              placeholder="Propose a revised value..."
              value={review.suggestedValue}
              onChange={e => onChange({ suggestedValue: e.target.value })}
            />
          </div>

          {/* Note — shown with a bit more emphasis when not feasible / needs discussion */}
          {(needsExtra || review.note) && (
            <div>
              <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider mb-1.5">
                {needsExtra ? "Reason / Note *" : "Note"}
              </p>
              <textarea
                className={textareaCls}
                placeholder={needsExtra ? "Explain why this is not feasible or what needs to be discussed..." : "Add a note..."}
                value={review.note}
                onChange={e => onChange({ note: e.target.value })}
              />
            </div>
          )}
          {!needsExtra && !review.note && (
            <button
              className="text-[11px] [font-family:'Inter',Helvetica] text-[#6100ff] hover:underline"
              onClick={() => onChange({ note: " " })}
            >
              + Add note
            </button>
          )}
        </div>
      )}
    </div>
  );
};

/* ─── Scenario review card ─── */
const ScenarioReviewCard = ({
  scenario, reviews, onChangeReview,
}: {
  scenario: Scenario;
  reviews: Record<string, CompReview>;
  onChangeReview: (compType: ComponentType, patch: Partial<CompReview>) => void;
}) => {
  const [expanded, setExpanded] = useState(true);
  const mc = scenario.methodology ? methodologyColors[scenario.methodology] : null;

  const reviewed   = scenario.components.filter(c => reviews[`${scenario.id}-${c.type}`]?.feasibility !== null && reviews[`${scenario.id}-${c.type}`]?.feasibility !== undefined).length;
  const total      = scenario.components.length;

  return (
    <div className="bg-white border border-[#e5e7eb] rounded-xl overflow-hidden">
      {/* Scenario header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#f0f2f5]">
        <div className="flex items-center gap-3">
          <button onClick={() => setExpanded(x => !x)}
            className="w-6 h-6 rounded-lg bg-[#f0ebff] flex items-center justify-center hover:bg-[#ede0ff] transition-colors flex-shrink-0">
            <svg width="12" height="12" viewBox="0 0 14 14" fill="none"
              className={`transition-transform ${expanded ? "rotate-180" : ""}`}>
              <path d="M3 5l4 4 4-4" stroke="#6100ff" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <div>
            <p className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm">{scenario.name}</p>
            <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af] mt-0.5">
              {reviewed}/{total} components reviewed
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {mc && (
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold [font-family:'Inter',Helvetica]"
              style={{ backgroundColor: mc.bg, color: mc.text }}>
              {scenario.methodology}
            </span>
          )}
          <span className="[font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af]">
            {total} component{total !== 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {expanded && (
        <div className="p-4 space-y-3">
          {scenario.components.map(c => (
            <CompReviewCard
              key={c.id}
              compType={c.type}
              scenarioId={scenario.id}
              review={reviews[`${scenario.id}-${c.type}`] ?? { feasibility: null, suggestedValue: "", note: "" }}
              onChange={patch => onChangeReview(c.type, patch)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

/* ─── Ops view summary bar ─── */
const SummaryBar = ({
  scenarios, reviews, remarks, onRemarks, onSubmit, submitted,
}: {
  scenarios: Scenario[];
  reviews: Record<string, CompReview>;
  remarks: string;
  onRemarks: (s: string) => void;
  onSubmit: () => void;
  submitted: boolean;
}) => {
  let feasible = 0, notFeasible = 0, needsDiscussion = 0, pending = 0;
  scenarios.forEach(s => s.components.forEach(c => {
    const r = reviews[`${s.id}-${c.type}`];
    if (!r || r.feasibility === null) { pending++; return; }
    if (r.feasibility === "feasible")         feasible++;
    else if (r.feasibility === "not-feasible") notFeasible++;
    else                                       needsDiscussion++;
  }));

  if (submitted) {
    return (
      <div className="bg-white border border-[#e5e7eb] rounded-xl px-5 py-5 flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-[#dcfce7] flex items-center justify-center flex-shrink-0">
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
            <path d="M4 10l4 4 8-8" stroke="#16a34a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <div>
          <p className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm">Review submitted to Pre-sales</p>
          <p className="[font-family:'Inter',Helvetica] text-xs text-[#6b7280] mt-0.5">
            Pre-sales will now review your suggested changes and create a new RFQ version.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#e5e7eb] rounded-xl px-5 py-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm">Review Summary</h3>
        <span className="[font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af]">
          {pending > 0 ? `${pending} component${pending !== 1 ? "s" : ""} still pending` : "All components reviewed"}
        </span>
      </div>

      {/* Counts */}
      <div className="flex items-center gap-3">
        {[
          { label: "Feasible",         count: feasible,        bg: "#dcfce7", text: "#166534", dot: "#22c55e" },
          { label: "Not Feasible",     count: notFeasible,     bg: "#fee2e2", text: "#991b1b", dot: "#ef4444" },
          { label: "Needs Discussion", count: needsDiscussion, bg: "#fef3c7", text: "#92400e", dot: "#f59e0b" },
          { label: "Pending",          count: pending,         bg: "#f1f2f5", text: "#6b7280", dot: "#9ca3af" },
        ].map(item => (
          <div key={item.label} className="flex items-center gap-2 px-3 py-2 rounded-lg flex-1"
            style={{ backgroundColor: item.bg }}>
            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: item.dot }} />
            <div>
              <p className="[font-family:'Inter',Helvetica] font-bold text-sm" style={{ color: item.text }}>{item.count}</p>
              <p className="[font-family:'Inter',Helvetica] text-[10px] font-medium" style={{ color: item.text }}>{item.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Remarks */}
      <div>
        <p className="[font-family:'Inter',Helvetica] text-xs font-medium text-[#111] mb-1.5">Overall Remarks</p>
        <textarea
          className="w-full px-3 py-2 border border-[#dcdfe6] rounded-lg text-sm [font-family:'Inter',Helvetica] text-[#111] focus:outline-none focus:border-[#6100ff] bg-white placeholder-[#bfc4cc] resize-y min-h-[72px]"
          placeholder="Summarize the review and any important notes for Pre-sales..."
          value={remarks}
          onChange={e => onRemarks(e.target.value)}
        />
      </div>

      {/* CTA */}
      <div className="flex items-center justify-between pt-1">
        <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af]">
          {pending > 0
            ? `${pending} component${pending !== 1 ? "s" : ""} not yet reviewed — you can still submit`
            : "All components have been reviewed."}
        </p>
        <button
          onClick={onSubmit}
          className="flex items-center gap-2 px-4 py-2 bg-[#2e256a] hover:bg-[#231c58] rounded-lg text-white text-xs [font-family:'Inter',Helvetica] font-semibold transition-colors"
        >
          <svg width="13" height="13" viewBox="0 0 18 18" fill="none">
            <path d="M2 9l6 6L16 3" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Submit Review to Pre-sales
        </button>
      </div>
    </div>
  );
};

/* ─── Main Ops View ─── */
export const RFQOpsView = ({
  scenarios, activeVersion,
}: {
  scenarios: Scenario[];
  activeVersion: RFQVersion;
}) => {
  const initialReviews = (): Record<string, CompReview> => {
    const out: Record<string, CompReview> = {};
    scenarios.forEach(s => s.components.forEach(c => {
      out[`${s.id}-${c.type}`] = { feasibility: null, suggestedValue: "", note: "" };
    }));
    return out;
  };

  const [reviews,   setReviews]   = useState<Record<string, CompReview>>(initialReviews);
  const [remarks,   setRemarks]   = useState("");
  const [submitted, setSubmitted] = useState(false);

  const updateReview = (scenarioId: string, compType: ComponentType, patch: Partial<CompReview>) => {
    setReviews(prev => ({
      ...prev,
      [`${scenarioId}-${compType}`]: { ...prev[`${scenarioId}-${compType}`], ...patch },
    }));
  };

  return (
    <div className="space-y-4">
      {/* Ops info bar */}
      <div className="flex items-center gap-3 px-4 py-3 bg-[#ede9fe] border border-[#c4b5fd] rounded-xl">
        <div className="w-7 h-7 rounded-full bg-[#0d9488] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
          PN
        </div>
        <div className="flex-1 min-w-0">
          <p className="[font-family:'Inter',Helvetica] font-semibold text-[#4c1d95] text-xs">
            Reviewing as Priya Nair — Operations
          </p>
          <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#6d28d9]">
            Submitted by Alex Hales · {activeVersion.updatedAt} · {scenarios.length} scenario{scenarios.length !== 1 ? "s" : ""} to review
          </p>
        </div>
        <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#8b5cf6] text-white text-[10px] font-semibold [font-family:'Inter',Helvetica]">
          <svg width="8" height="8" viewBox="0 0 10 10" fill="none">
            <circle cx="5" cy="5" r="3" fill="white"/>
          </svg>
          Under Ops Review
        </span>
      </div>

      {/* Review guide */}
      <div className="flex items-start gap-3 px-4 py-3 bg-white border border-[#e5e7eb] rounded-xl">
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none" className="flex-shrink-0 mt-0.5">
          <circle cx="8" cy="8" r="7" stroke="#6100ff" strokeWidth="1.2"/>
          <path d="M8 5v3.5M8 10.5h.01" stroke="#6100ff" strokeWidth="1.2" strokeLinecap="round"/>
        </svg>
        <div>
          <p className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-xs">How to review</p>
          <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#6b7280] mt-0.5 leading-relaxed">
            For each component, set a feasibility status. Optionally propose a suggested value and add a note. When done, click <strong>Submit Review to Pre-sales</strong> at the bottom.
          </p>
        </div>
      </div>

      {/* Scenario review cards */}
      {scenarios.map(scenario => (
        <ScenarioReviewCard
          key={scenario.id}
          scenario={scenario}
          reviews={reviews}
          onChangeReview={(compType, patch) => updateReview(scenario.id, compType, patch)}
        />
      ))}

      {/* Summary + submit */}
      <SummaryBar
        scenarios={scenarios}
        reviews={reviews}
        remarks={remarks}
        onRemarks={setRemarks}
        onSubmit={() => setSubmitted(true)}
        submitted={submitted}
      />
    </div>
  );
};
