import { useState } from "react";

/* ─── Types ─── */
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

/* ─── Seed field values per scenario ─── */
const FIELD_SEED: Record<string, {
  Scope:         { objective: string; target: string; startDate: string; eligibility: string };
  Configuration: { platforms: string[]; languages: string[]; pii: boolean };
  Geography:     { country: string; sampleType: string; n: string; timeline: string };
  Pricing:       { setupFee: string; cpi: string; loiMin: string; loiMax: string; n: string };
  "Quota Builder": {};
  Notes:         { text: string };
}> = {
  s1: {
    Scope: {
      objective: "Understand enterprise IT software decision-making processes and vendor evaluation criteria among senior IT leaders in Japan.",
      target: "IT Decision Makers at Enterprise companies (500+ employees) in Japan",
      startDate: "2024-04-01",
      eligibility: "Must be IT Director, CTO, or VP Engineering. Budget authority or direct influence over software purchases required. Min 3 years in current role.",
    },
    Configuration: { platforms: ["Web","Mobile"], languages: ["English","German","French"], pii: true },
    Geography:     { country: "Japan — Tokyo 40%, Osaka 30%, Nagoya 20%, Others 10%", sampleType: "Panel", n: "600", timeline: "21" },
    Pricing:       { setupFee: "0", cpi: "48", loiMin: "12", loiMax: "15", n: "600" },
    "Quota Builder": {},
    Notes:         { text: "" },
  },
  s2: {
    Scope: {
      objective: "Assess satisfaction with Finance module features among active users at mid-market companies.",
      target: "Finance Module users at mid-market companies (100–499 employees)",
      startDate: "2024-04-08",
      eligibility: "Must be actively using ERP Finance module. Department: Finance/Accounting 60%, Operations/IT 40%.",
    },
    Configuration: { platforms: ["Web"], languages: ["English"], pii: false },
    Geography:     { country: "North America — United States 70%, Canada 30%", sampleType: "Panel", n: "200", timeline: "14" },
    Pricing:       { setupFee: "0", cpi: "68", loiMin: "15", loiMax: "20", n: "200" },
    "Quota Builder": {},
    Notes:         { text: "" },
  },
};

/* ─── Quota builder data (same as pre-sales) ─── */
const QUOTA_ROWS = [
  { group:"Geography", category:"North America",              split:"Fixed.30", feasible:300, cpi:48 },
  { group:"Geography", category:"EMEA (UK, DE, FR)",         split:"Fixed.30", feasible:300, cpi:52 },
  { group:"Geography", category:"APAC (AU, SG, Japan)",      split:"Fixed.40", feasible:120, cpi:56 },
  { group:"Gender",    category:"Male",                      split:"Min.40",   feasible:400, cpi:48 },
  { group:"Gender",    category:"Female",                    split:"Min.40",   feasible:400, cpi:48 },
  { group:"Age",       category:"25 – 34",                   split:"Min.20",   feasible:200, cpi:50 },
  { group:"Age",       category:"35 – 44",                   split:"Min.20",   feasible:250, cpi:50 },
  { group:"Age",       category:"45 – 54",                   split:"Min.20",   feasible:200, cpi:52 },
  { group:"Age",       category:"55 – 64",                   split:"Max.20",   feasible:150, cpi:55 },
];

/* ─── Shared style tokens ─── */
const roInput  = "w-full px-3 py-2 border border-[#e5e7eb] rounded-lg text-sm [font-family:'Inter',Helvetica] text-[#374151] bg-[#f6f8fa] cursor-default select-text";
const roTextarea = `${roInput} resize-none min-h-[72px]`;
const inputCls = "w-full px-3 py-2 border border-[#dcdfe6] rounded-lg text-sm [font-family:'Inter',Helvetica] text-[#111] focus:outline-none focus:border-[#6100ff] bg-white placeholder-[#bfc4cc]";
const textareaCls = `${inputCls} resize-y min-h-[64px]`;

const FieldLabel = ({ children }: { children: string }) => (
  <p className="[font-family:'Inter',Helvetica] text-xs font-medium text-[#111] mb-1.5">{children}</p>
);

/* ─── Read-only field components (mirror of pre-sales, but non-interactive) ─── */

const ScopeReadOnly = ({ data }: { data: typeof FIELD_SEED["s1"]["Scope"] }) => (
  <div className="space-y-4">
    <div>
      <FieldLabel>Objective</FieldLabel>
      <textarea readOnly className={roTextarea} value={data.objective} rows={3} />
    </div>
    <div className="grid grid-cols-2 gap-4">
      <div>
        <FieldLabel>Target Audience</FieldLabel>
        <input readOnly className={roInput} value={data.target} />
      </div>
      <div>
        <FieldLabel>Estimated Start Date</FieldLabel>
        <input readOnly className={roInput} value={data.startDate} />
      </div>
    </div>
    <div>
      <FieldLabel>Eligibility Criteria</FieldLabel>
      <textarea readOnly className={roTextarea} value={data.eligibility} rows={3} />
    </div>
  </div>
);

const ConfigurationReadOnly = ({ data }: { data: typeof FIELD_SEED["s1"]["Configuration"] }) => {
  const PLATFORMS = ["Mobile", "Web", "Tablet"];
  const LANGUAGES = ["English","French","German","Spanish","Italian","Portuguese","Arabic","Chinese","Japanese","Korean"];
  return (
    <div className="space-y-5">
      <div>
        <FieldLabel>Platforms</FieldLabel>
        <div className="flex gap-2 flex-wrap">
          {PLATFORMS.map(p => (
            <span key={p} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs [font-family:'Inter',Helvetica] font-medium ${
              data.platforms.includes(p)
                ? "bg-[#f0ebff] border-[#c4b5fd] text-[#6100ff]"
                : "bg-white border-[#e5e7eb] text-[#c4c9d4]"
            }`}>{p}</span>
          ))}
        </div>
      </div>
      <div>
        <FieldLabel>Question Language(s)</FieldLabel>
        <div className="flex gap-1.5 flex-wrap">
          {LANGUAGES.map(l => (
            <span key={l} className={`px-2.5 py-1 rounded-full border text-[11px] [font-family:'Inter',Helvetica] font-medium ${
              data.languages.includes(l)
                ? "bg-[#f0ebff] border-[#c4b5fd] text-[#6100ff]"
                : "bg-white border-[#e5e7eb] text-[#c4c9d4]"
            }`}>{l}</span>
          ))}
        </div>
      </div>
      <div>
        <FieldLabel>PII Check</FieldLabel>
        <div className="flex items-center gap-3 px-3 py-2.5 border border-[#e5e7eb] rounded-lg bg-[#f6f8fa]">
          <div className={`relative w-9 h-5 rounded-full flex-shrink-0 ${data.pii ? "bg-[#6100ff]" : "bg-[#dcdfe6]"}`}>
            <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow ${data.pii ? "translate-x-4" : "translate-x-0.5"}`} />
          </div>
          <span className="[font-family:'Inter',Helvetica] text-sm text-[#4b5563]">
            {data.pii ? "PII screening enabled" : "No PII screening"}
          </span>
        </div>
      </div>
    </div>
  );
};

const GeographyReadOnly = ({ data }: { data: typeof FIELD_SEED["s1"]["Geography"] }) => (
  <div className="space-y-4">
    <div>
      <FieldLabel>Country / Market</FieldLabel>
      <input readOnly className={roInput} value={data.country} />
    </div>
    <div className="grid grid-cols-2 gap-4">
      <div>
        <FieldLabel>Sample Type</FieldLabel>
        <input readOnly className={roInput} value={data.sampleType} />
      </div>
      <div>
        <FieldLabel>Respondents (N)</FieldLabel>
        <input readOnly className={roInput} value={data.n} />
      </div>
    </div>
    <div>
      <FieldLabel>Timeline (Business Days)</FieldLabel>
      <input readOnly className={roInput} value={data.timeline} />
    </div>
  </div>
);

const PricingReadOnly = ({ data }: { data: typeof FIELD_SEED["s1"]["Pricing"] }) => {
  const total = (parseFloat(data.n) || 0) * (parseFloat(data.cpi) || 0);
  const fmtTotal = total > 0
    ? `$${total.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : "—";
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <FieldLabel>Setup Fee ($)</FieldLabel>
          <input readOnly className={roInput} value={data.setupFee || "—"} />
        </div>
        <div>
          <FieldLabel>CPI ($ / resp)</FieldLabel>
          <input readOnly className={roInput} value={data.cpi} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <FieldLabel>LOI Min (min)</FieldLabel>
          <input readOnly className={roInput} value={data.loiMin} />
        </div>
        <div>
          <FieldLabel>LOI Max (min)</FieldLabel>
          <input readOnly className={roInput} value={data.loiMax} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <FieldLabel>Respondents (N)</FieldLabel>
          <input readOnly className={roInput} value={data.n} />
        </div>
      </div>
      <div className="bg-[#f8f9fb] border border-[#e5e7eb] rounded-lg px-4 py-3">
        <p className="[font-family:'Inter',Helvetica] text-xs text-[#9ca3af] mb-0.5">Computed Total</p>
        <p className="[font-family:'Inter',Helvetica] font-bold text-[#2e256a] text-xl leading-none">{fmtTotal}</p>
        <p className="[font-family:'Inter',Helvetica] text-[10px] text-[#9ca3af] mt-1">N × CPI</p>
      </div>
    </div>
  );
};

const QuotaBuilderReadOnly = () => {
  const [showModal, setShowModal] = useState(false);
  const groups = [...new Set(QUOTA_ROWS.map(r => r.group))];
  return (
    <>
      <div className="border border-[#e5e7eb] rounded-xl overflow-hidden bg-white">
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-[#f0f0f3]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#f0ebff] flex items-center justify-center flex-shrink-0">
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                <rect x="3" y="2" width="14" height="16" rx="2" stroke="#6100ff" strokeWidth="1.3"/>
                <path d="M7 7h6M7 10h6M7 13h4" stroke="#6100ff" strokeWidth="1.3" strokeLinecap="round"/>
              </svg>
            </div>
            <div>
              <p className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm leading-none mb-0.5">quota_builder_v1.xlsx</p>
              <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af]">{QUOTA_ROWS.length} rows · Uploaded Mar 22, 2024</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setShowModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-semibold bg-[#f0ebff] hover:bg-[#e5daff] text-[#6100ff] transition-colors">
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="5" stroke="currentColor" strokeWidth="1.3"/><circle cx="8" cy="8" r="2" fill="currentColor"/></svg>
              View
            </button>
          </div>
        </div>
        <div className="px-4 py-3 flex flex-wrap gap-1.5">
          {groups.map(g => {
            const count = QUOTA_ROWS.filter(r => r.group === g).length;
            return (
              <span key={g} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#f8f9fb] border border-[#e5e7eb] text-[11px] [font-family:'Inter',Helvetica] text-[#4b5563]">
                {g}<span className="text-[10px] font-semibold text-[#9ca3af]">{count}</span>
              </span>
            );
          })}
          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#f8f9fb] border border-[#e5e7eb] text-[11px] [font-family:'Inter',Helvetica] text-[#9ca3af]">
            {QUOTA_ROWS.length} total rows
          </span>
        </div>
      </div>
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-[680px] max-h-[80vh] flex flex-col overflow-hidden"
            onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#e5e7eb] flex-shrink-0">
              <div>
                <p className="[font-family:'Inter',Helvetica] font-bold text-[#111] text-sm">Quota Builder</p>
                <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af] mt-0.5">quota_builder_v1.xlsx · {QUOTA_ROWS.length} rows</p>
              </div>
              <button onClick={() => setShowModal(false)}
                className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-[#f0f0f3] text-[#9ca3af] hover:text-[#111] transition-colors">
                <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
              </button>
            </div>
            <div className="overflow-y-auto flex-1">
              <table className="w-full text-xs [font-family:'Inter',Helvetica]">
                <thead className="sticky top-0">
                  <tr className="bg-[#f8f9fb] border-b border-[#e5e7eb]">
                    {["Group","Category","Sample / % Split","Feasible","CPI"].map(h => (
                      <th key={h} className="text-left px-4 py-2.5 text-[#9ca3af] font-semibold uppercase tracking-wide text-[10px] whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0f0f3]">
                  {QUOTA_ROWS.map((r, i) => {
                    const prevGroup = i > 0 ? QUOTA_ROWS[i-1].group : null;
                    const isNewGroup = r.group !== prevGroup;
                    return (
                      <tr key={i} className={`hover:bg-[#fafbfc] ${isNewGroup && i > 0 ? "border-t-2 border-[#e5e7eb]" : ""}`}>
                        <td className="px-4 py-2.5 font-semibold text-[#111]">
                          {isNewGroup ? r.group : <span className="text-transparent">—</span>}
                        </td>
                        <td className="px-4 py-2.5 text-[#374151]">{r.category}</td>
                        <td className="px-4 py-2.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${r.split.startsWith("Fixed") ? "bg-[#fef3c7] text-[#92400e]" : "bg-[#dbeafe] text-[#1e40af]"}`}>{r.split}</span>
                        </td>
                        <td className="px-4 py-2.5 text-[#374151] font-medium">{r.feasible}</td>
                        <td className="px-4 py-2.5 text-[#374151]">${r.cpi}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const NotesReadOnly = ({ data }: { data: { text: string } }) => (
  <div className="space-y-4">
    <textarea readOnly className={roTextarea} value={data.text || "No notes added."} rows={4} />
    <div>
      <FieldLabel>Attachments</FieldLabel>
      <div className="flex items-center gap-3 px-3 py-2.5 border border-dashed border-[#e5e7eb] rounded-lg bg-[#f6f8fa]">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M13.5 10v2a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-2M8 2v8M5 5l3-3 3 3" stroke="#9ca3af" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
        <span className="[font-family:'Inter',Helvetica] text-sm text-[#9ca3af]">No attachments</span>
      </div>
    </div>
  </div>
);

/* ─── Render read-only field body by type ─── */
const ReadOnlyFields = ({ compType, scenarioId }: { compType: ComponentType; scenarioId: string }) => {
  const seed = FIELD_SEED[scenarioId] ?? FIELD_SEED["s1"];
  if (compType === "Scope")         return <ScopeReadOnly data={seed.Scope} />;
  if (compType === "Configuration") return <ConfigurationReadOnly data={seed.Configuration} />;
  if (compType === "Geography")     return <GeographyReadOnly data={seed.Geography} />;
  if (compType === "Pricing")       return <PricingReadOnly data={seed.Pricing} />;
  if (compType === "Quota Builder") return <QuotaBuilderReadOnly />;
  if (compType === "Notes")         return <NotesReadOnly data={seed.Notes} />;
  return null;
};

/* ─── Ops-specific controls ─── */
const compIcons: Record<ComponentType, string> = {
  "Scope":"🎯","Configuration":"⚙️","Geography":"🌍","Pricing":"💰","Quota Builder":"📊","Notes":"📝",
};
const compLabel: Record<ComponentType, string> = {
  "Scope":"SCOPE","Configuration":"CONFIGURATION","Geography":"GEOGRAPHY & SAMPLE",
  "Pricing":"PRICING","Quota Builder":"QUOTA BUILDER","Notes":"NOTES",
};

const feasibilityOptions = [
  { key: "feasible"         as Feasibility, label: "Feasible",         bg:"#dcfce7", text:"#166534", border:"#22c55e", dot:"#22c55e" },
  { key: "not-feasible"     as Feasibility, label: "Not Feasible",     bg:"#fee2e2", text:"#991b1b", border:"#ef4444", dot:"#ef4444" },
  { key: "needs-discussion" as Feasibility, label: "Needs Discussion", bg:"#fef3c7", text:"#92400e", border:"#f59e0b", dot:"#f59e0b" },
];

const FeasibilitySelector = ({ value, onChange }: { value: Feasibility; onChange: (f: Feasibility) => void }) => (
  <div className="flex gap-1.5 flex-wrap">
    {feasibilityOptions.map(opt => {
      const active = value === opt.key;
      return (
        <button key={opt.key} onClick={() => onChange(active ? null : opt.key)}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium [font-family:'Inter',Helvetica] border transition-all"
          style={{ backgroundColor: active ? opt.bg : "#f6f8fa", color: active ? opt.text : "#6b7280", borderColor: active ? opt.border : "#dcdfe6" }}>
          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: active ? opt.dot : "#d1d5db" }} />
          {opt.label}
        </button>
      );
    })}
  </div>
);

/* ─── Component review card ─── */
const CompReviewCard = ({
  compType, scenarioId, review, onChange,
}: {
  compType: ComponentType;
  scenarioId: string;
  review: CompReview;
  onChange: (r: Partial<CompReview>) => void;
}) => {
  const [expanded, setExpanded] = useState(true);
  const needsExtra = review.feasibility === "not-feasible" || review.feasibility === "needs-discussion";

  return (
    <div className="bg-white border border-[#e5e7eb] rounded-xl overflow-hidden">
      {/* Header — matches pre-sales CompSection header style */}
      <div className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-[#fafbfc] transition-colors"
        onClick={() => setExpanded(x => !x)}>
        <div className="flex items-center gap-2">
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none"
            className={`text-[#9ca3af] transition-transform duration-150 flex-shrink-0 ${expanded ? "rotate-90" : ""}`}>
            <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span className="[font-family:'Inter',Helvetica] font-bold text-[10px] tracking-widest uppercase text-[#6b7280]">
            {compIcons[compType]}&nbsp;&nbsp;{compLabel[compType]}
          </span>
        </div>
        {/* Feasibility badge (when set) */}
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

      {expanded && (
        <div className="border-t border-[#f0f0f3]">
          {/* Read-only field body — same layout as pre-sales */}
          <div className="px-4 py-4 bg-[#fafbfc]">
            <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider mb-3">
              Submitted by Pre-sales
            </p>
            <ReadOnlyFields compType={compType} scenarioId={scenarioId} />
          </div>

          {/* Ops review controls */}
          <div className="px-4 py-4 border-t border-[#e5e7eb] space-y-4 bg-white">
            <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider">
              Ops Review
            </p>

            {/* Feasibility */}
            <div>
              <p className="[font-family:'Inter',Helvetica] text-xs font-medium text-[#111] mb-1.5">Feasibility</p>
              <FeasibilitySelector value={review.feasibility} onChange={f => onChange({ feasibility: f })} />
            </div>

            {/* Suggested value */}
            <div>
              <p className="[font-family:'Inter',Helvetica] text-xs font-medium text-[#111] mb-1.5">
                Suggested Value <span className="font-normal text-[#bfc4cc]">(optional)</span>
              </p>
              <input
                className={inputCls}
                placeholder="Propose a revised value for this component..."
                value={review.suggestedValue}
                onChange={e => onChange({ suggestedValue: e.target.value })}
              />
            </div>

            {/* Note — auto-shown when not feasible / needs discussion */}
            {(needsExtra || review.note.trim()) ? (
              <div>
                <p className="[font-family:'Inter',Helvetica] text-xs font-medium text-[#111] mb-1.5">
                  {needsExtra ? "Reason / Note *" : "Note"}
                </p>
                <textarea
                  className={textareaCls}
                  placeholder={needsExtra ? "Explain the issue or what needs to be discussed..." : "Add a note..."}
                  value={review.note}
                  onChange={e => onChange({ note: e.target.value })}
                />
              </div>
            ) : (
              <button className="text-[11px] [font-family:'Inter',Helvetica] text-[#6100ff] hover:underline"
                onClick={() => onChange({ note: " " })}>
                + Add note
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* ─── Methodology colors ─── */
const methodologyColors: Record<string, { bg: string; text: string }> = {
  CATI: { bg:"#dbeafe", text:"#1d4ed8" },
  CAWI: { bg:"#ede9fe", text:"#5b21b6" },
  CAPI: { bg:"#dcfce7", text:"#166534" },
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
  const comps    = scenario.components ?? [];
  const reviewed = comps.filter(c => reviews[`${scenario.id}-${c.type}`]?.feasibility !== null && reviews[`${scenario.id}-${c.type}`]?.feasibility !== undefined).length;
  const total    = comps.length;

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
            <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af] mt-0.5">{reviewed}/{total} components reviewed</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {mc && (
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold [font-family:'Inter',Helvetica]"
              style={{ backgroundColor: mc.bg, color: mc.text }}>
              {scenario.methodology}
            </span>
          )}
          <span className="[font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af]">{total} component{total !== 1 ? "s" : ""}</span>
        </div>
      </div>

      {expanded && (
        <div className="p-4 space-y-3">
          {comps.map(c => (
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

/* ─── Review summary + submit ─── */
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
  scenarios.forEach(s => (s.components ?? []).forEach(c => {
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
          <p className="[font-family:'Inter',Helvetica] text-xs text-[#6b7280] mt-0.5">Pre-sales will now review your suggested changes and create a new RFQ version.</p>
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
      <div className="flex items-center gap-3">
        {[
          { label:"Feasible",         count:feasible,        bg:"#dcfce7", text:"#166534", dot:"#22c55e" },
          { label:"Not Feasible",     count:notFeasible,     bg:"#fee2e2", text:"#991b1b", dot:"#ef4444" },
          { label:"Needs Discussion", count:needsDiscussion, bg:"#fef3c7", text:"#92400e", dot:"#f59e0b" },
          { label:"Pending",          count:pending,         bg:"#f1f2f5", text:"#6b7280", dot:"#9ca3af" },
        ].map(item => (
          <div key={item.label} className="flex items-center gap-2 px-3 py-2 rounded-lg flex-1" style={{ backgroundColor: item.bg }}>
            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: item.dot }} />
            <div>
              <p className="[font-family:'Inter',Helvetica] font-bold text-sm" style={{ color: item.text }}>{item.count}</p>
              <p className="[font-family:'Inter',Helvetica] text-[10px] font-medium" style={{ color: item.text }}>{item.label}</p>
            </div>
          </div>
        ))}
      </div>
      <div>
        <p className="[font-family:'Inter',Helvetica] text-xs font-medium text-[#111] mb-1.5">Overall Remarks</p>
        <textarea
          className="w-full px-3 py-2 border border-[#dcdfe6] rounded-lg text-sm [font-family:'Inter',Helvetica] text-[#111] focus:outline-none focus:border-[#6100ff] bg-white placeholder-[#bfc4cc] resize-y min-h-[72px]"
          placeholder="Summarize the review and any important notes for Pre-sales..."
          value={remarks}
          onChange={e => onRemarks(e.target.value)}
        />
      </div>
      <div className="flex items-center justify-between pt-1">
        <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af]">
          {pending > 0 ? `${pending} component${pending !== 1 ? "s" : ""} not yet reviewed — you can still submit` : "All components have been reviewed."}
        </p>
        <button onClick={onSubmit}
          className="flex items-center gap-2 px-4 py-2 bg-[#2e256a] hover:bg-[#231c58] rounded-lg text-white text-xs [font-family:'Inter',Helvetica] font-semibold transition-colors">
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
  const initReviews = (): Record<string, CompReview> => {
    const out: Record<string, CompReview> = {};
    scenarios.forEach(s => (s.components ?? []).forEach(c => {
      out[`${s.id}-${c.type}`] = { feasibility: null, suggestedValue: "", note: "" };
    }));
    return out;
  };

  const [reviews,   setReviews]   = useState<Record<string, CompReview>>(initReviews);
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
      {/* Ops context bar */}
      <div className="flex items-center gap-3 px-4 py-3 bg-[#ede9fe] border border-[#c4b5fd] rounded-xl">
        <div className="w-7 h-7 rounded-full bg-[#0d9488] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">PN</div>
        <div className="flex-1 min-w-0">
          <p className="[font-family:'Inter',Helvetica] font-semibold text-[#4c1d95] text-xs">Reviewing as Priya Nair — Operations</p>
          <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#6d28d9]">
            Submitted by Alex Hales · {activeVersion.updatedAt} · {scenarios.length} scenario{scenarios.length !== 1 ? "s" : ""} to review
          </p>
        </div>
        <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#8b5cf6] text-white text-[10px] font-semibold [font-family:'Inter',Helvetica]">
          <span className="w-1.5 h-1.5 rounded-full bg-white/60" />
          Under Ops Review
        </span>
      </div>

      {/* Scenarios */}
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
