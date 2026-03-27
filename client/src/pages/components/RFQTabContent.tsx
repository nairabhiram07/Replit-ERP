import { useState, useRef, ReactNode } from "react";
import { useLocation } from "wouter";
import { RFQOpsView } from "./RFQOpsView";

/* ─── Types ─── */
type VersionStatus = "Draft" | "Sent to Ops" | "Under Review" | "Changes Suggested" | "Finalized" | "Sent to Client";
type ScenarioStatus = "Draft" | "Reviewed" | "Needs Changes";
type Methodology = "CATI" | "CAPI" | "CAWI" | null;
type ComponentType = "Scope" | "Configuration" | "Geography" | "Pricing" | "Quota Builder" | "Notes";

interface QuotaRow   { type: string; value: string; indicator: "Min" | "Fixed" }
interface RFQComp    { id: string; type: ComponentType }
interface Scenario   {
  id: string; name: string; status: ScenarioStatus;
  quotas: QuotaRow[]; methodology: Methodology; components: RFQComp[];
  expanded: boolean;
}
interface RFQVersion {
  id: string; name: string; status: VersionStatus;
  updatedAt: string; updatedBy: string; parent?: string;
}

/* ─── Seed data ─── */
const initVersions: RFQVersion[] = [
  { id: "v2", name: "RFQ v2", status: "Draft",             updatedAt: "Mar 22, 2024", updatedBy: "James Miller", parent: "v1" },
  { id: "v1", name: "RFQ v1", status: "Changes Suggested", updatedAt: "Mar 17, 2024", updatedBy: "Ops — Priya Nair" },
];

const initScenarios: Scenario[] = [
  {
    id: "s1", name: "Scenario A — IT Decision Makers (Online)", status: "Reviewed",
    quotas: [
      { type: "Job Title — C-Suite / VP",        value: "30%",  indicator: "Min"   },
      { type: "Job Title — Director / Manager",   value: "50%",  indicator: "Min"   },
      { type: "Industry — Financial Services",     value: "100%", indicator: "Fixed" },
      { type: "Region — North America",            value: "50%",  indicator: "Fixed" },
    ],
    methodology: "CAWI",
    components: [
      { id: "c1", type: "Scope" },
      { id: "c2", type: "Configuration" },
      { id: "c3", type: "Geography" },
      { id: "c4", type: "Pricing" },
    ],
    expanded: true,
  },
  {
    id: "s2", name: "Scenario B — Finance Module Users (CATI Boost)", status: "Needs Changes",
    quotas: [
      { type: "Department — Finance / Accounting",  value: "60%", indicator: "Fixed" },
      { type: "Department — Operations / IT",        value: "40%", indicator: "Fixed" },
    ],
    methodology: "CATI",
    components: [
      { id: "c7", type: "Scope" },
      { id: "c8", type: "Configuration" },
      { id: "c9", type: "Geography" },
    ],
    expanded: false,
  },
];

/* ─── Color maps ─── */
const versionColors: Record<VersionStatus, { bg: string; text: string; dot: string }> = {
  "Draft":             { bg: "#f1f2f5", text: "#4b5563", dot: "#9ca3af" },
  "Sent to Ops":       { bg: "#dbeafe", text: "#1e40af", dot: "#3b82f6" },
  "Under Review":      { bg: "#ede9fe", text: "#5b21b6", dot: "#7c3aed" },
  "Changes Suggested": { bg: "#fef3c7", text: "#92400e", dot: "#f59e0b" },
  "Finalized":         { bg: "#dcfce7", text: "#166534", dot: "#22c55e" },
  "Sent to Client":    { bg: "#f0fdf4", text: "#14532d", dot: "#16a34a" },
};
const scenarioColors: Record<ScenarioStatus, { bg: string; text: string }> = {
  "Draft":         { bg: "#f1f2f5", text: "#4b5563" },
  "Reviewed":      { bg: "#dcfce7", text: "#166534" },
  "Needs Changes": { bg: "#fef3c7", text: "#92400e" },
};
const compIcons: Record<ComponentType, string> = {
  "Scope": "🎯", "Configuration": "⚙️", "Geography": "🌍",
  "Pricing": "💰", "Quota Builder": "📊", "Notes": "📝",
};
const compLabel: Record<ComponentType, string> = {
  "Scope": "SCOPE",
  "Configuration": "CONFIGURATION",
  "Geography": "GEOGRAPHY & SAMPLE",
  "Pricing": "PRICING",
  "Quota Builder": "QUOTA BUILDER",
  "Notes": "NOTES",
};
const ALL_COMP_TYPES: ComponentType[] = ["Scope","Configuration","Geography","Pricing","Quota Builder","Notes"];

/* ─── Tiny UI helpers ─── */
const VersionBadge = ({ status }: { status: VersionStatus }) => {
  const c = versionColors[status];
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium [font-family:'Inter',Helvetica]"
      style={{ backgroundColor: c.bg, color: c.text }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: c.dot }} />
      {status}
    </span>
  );
};
const Chip = ({ label, bg, text }: { label: string; bg: string; text: string }) => (
  <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium [font-family:'Inter',Helvetica]"
    style={{ backgroundColor: bg, color: text }}>{label}</span>
);
const FieldLabel = ({ children }: { children: ReactNode }) => (
  <p className="[font-family:'Inter',Helvetica] text-xs font-medium text-[#111] mb-1.5">{children}</p>
);
const inputCls = "w-full px-3 py-2 border border-[#dcdfe6] rounded-lg text-sm [font-family:'Inter',Helvetica] text-[#111] focus:outline-none focus:border-[#6100ff] bg-white placeholder-[#bfc4cc]";
const textareaCls = `${inputCls} resize-y min-h-[72px]`;

/* ─── Methodology selector ─── */
const MethodologySelector = ({ value, onChange }: { value: Methodology; onChange: (m: Methodology) => void }) => (
  <div className="flex gap-2">
    {(["CATI","CAPI","CAWI"] as const).map((m) => (
      <button key={m} onClick={() => onChange(value === m ? null : m)}
        className={`px-5 py-2 rounded-lg text-xs font-semibold [font-family:'Inter',Helvetica] border transition-colors ${
          value === m
            ? "bg-[#6100ff] text-white border-[#6100ff]"
            : "bg-white text-[#6b7280] border-[#dcdfe6] hover:border-[#6100ff] hover:text-[#6100ff]"
        }`}>{m}</button>
    ))}
  </div>
);

/* ─── View-changes types & seed data ─── */
type ChangeDecision = "pending" | "accepted" | "rejected";
interface SuggestedChange {
  id: string;
  component: ComponentType;
  field: string;
  before: string;
  after: string;
  opsNote?: string;
  decision: ChangeDecision;
}

const INIT_CHANGES: SuggestedChange[] = [
  {
    id: "ch1", component: "Geography", field: "Respondents (N)",
    before: "800", after: "720",
    opsNote: "Japan panel capacity is ~40 completes max in 3 weeks. Reducing APAC to maintain feasibility.",
    decision: "pending",
  },
  {
    id: "ch2", component: "Geography", field: "Country / Market",
    before: "North America · EMEA (UK, DE, FR) · APAC (AU, SG, Japan)",
    after: "North America · EMEA (UK, DE, FR) · APAC (AU, SG, South Korea)",
    opsNote: "Replacing Japan with South Korea — stronger panel depth for IT decision-makers.",
    decision: "pending",
  },
  {
    id: "ch3", component: "Pricing", field: "CPI ($ / resp)",
    before: "$48", after: "$52",
    opsNote: "Updated panel costs for APAC region. EMEA CPI unchanged.",
    decision: "pending",
  },
  {
    id: "ch4", component: "Pricing", field: "LOI Max (min)",
    before: "15 min", after: "18 min",
    opsNote: "Client added 3 additional questions in latest survey draft. LOI re-estimated.",
    decision: "pending",
  },
  {
    id: "ch5", component: "Configuration", field: "Question Language(s)",
    before: "English · German · French",
    after: "English · German · French · Korean",
    opsNote: "Korean required for South Korea fieldwork. Translation scope to be confirmed with client.",
    decision: "pending",
  },
  {
    id: "ch6", component: "Scope", field: "Timeline",
    before: "18 – 22 business days", after: "22 – 28 business days",
    opsNote: "Extended to accommodate translation turnaround and Korean panel pre-screening.",
    decision: "pending",
  },
];

/* ─── View Changes Modal ─── */
const ViewChangesModal = ({
  onClose, onCreateVersion,
}: {
  onClose: () => void;
  onCreateVersion: () => void;
}) => {
  const [changes, setChanges] = useState<SuggestedChange[]>(INIT_CHANGES);

  const decide = (id: string, d: ChangeDecision) =>
    setChanges(prev => prev.map(c => c.id === id ? { ...c, decision: d } : c));

  const acceptAll = () =>
    setChanges(prev => prev.map(c => c.decision === "pending" ? { ...c, decision: "accepted" } : c));

  const pending  = changes.filter(c => c.decision === "pending").length;
  const accepted = changes.filter(c => c.decision === "accepted").length;
  const rejected = changes.filter(c => c.decision === "rejected").length;

  /* Group by component */
  const grouped: Record<string, SuggestedChange[]> = {};
  changes.forEach(c => {
    if (!grouped[c.component]) grouped[c.component] = [];
    grouped[c.component].push(c);
  });

  const decisionBadge: Record<ChangeDecision, { label: string; cls: string; icon: ReactNode }> = {
    accepted: {
      label: "Accepted",
      cls: "bg-[#dcfce7] text-[#166534]",
      icon: <svg width="11" height="11" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="#166534" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    },
    rejected: {
      label: "Rejected",
      cls: "bg-[#fee2e2] text-[#991b1b]",
      icon: <svg width="11" height="11" viewBox="0 0 12 12" fill="none"><path d="M2 2l8 8M10 2L2 10" stroke="#991b1b" strokeWidth="1.5" strokeLinecap="round"/></svg>,
    },
    pending: { label: "", cls: "", icon: null },
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-[680px] max-h-[88vh] flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}>

        {/* Modal header */}
        <div className="px-6 py-4 border-b border-[#e5e7eb] flex-shrink-0">
          <div className="flex items-start justify-between">
            <div>
              <p className="[font-family:'Inter',Helvetica] font-bold text-[#111] text-sm mb-0.5">
                Suggested Changes by Ops
              </p>
              <div className="flex items-center gap-2 text-[11px] text-[#9ca3af] [font-family:'Inter',Helvetica]">
                <span>Priya Nair — Mar 19, 2024</span>
                <span>·</span>
                <span>{changes.length} changes</span>
                {pending > 0  && <><span>·</span><span className="text-[#92400e] font-semibold">{pending} pending</span></>}
                {accepted > 0 && <><span>·</span><span className="text-[#166534] font-semibold">{accepted} accepted</span></>}
                {rejected > 0 && <><span>·</span><span className="text-[#991b1b] font-semibold">{rejected} rejected</span></>}
              </div>
            </div>
            <button onClick={onClose}
              className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-[#f0f0f3] text-[#9ca3af] hover:text-[#111] transition-colors">
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
            </button>
          </div>
          <div className="mt-3 flex items-center gap-1.5 p-2.5 bg-[#fffbeb] border border-[#fcd34d] rounded-lg">
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" className="flex-shrink-0">
              <circle cx="8" cy="8" r="7" stroke="#f59e0b" strokeWidth="1.3"/>
              <path d="M8 5v3.5M8 11h.01" stroke="#f59e0b" strokeWidth="1.3" strokeLinecap="round"/>
            </svg>
            <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#92400e]">
              Review each change and accept or reject it. Accepted changes will be applied when you create a new version.
            </p>
          </div>
        </div>

        {/* Changes list */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
          {Object.entries(grouped).map(([compType, compChanges]) => (
            <div key={compType}>
              {/* Component group header */}
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm">{compIcons[compType as ComponentType]}</span>
                <span className="[font-family:'Inter',Helvetica] font-bold text-[10px] tracking-widest uppercase text-[#6b7280]">
                  {compLabel[compType as ComponentType]}
                </span>
              </div>

              <div className="space-y-3 pl-0">
                {compChanges.map(c => (
                  <div key={c.id}
                    className={`rounded-xl border overflow-hidden transition-colors ${
                      c.decision === "accepted" ? "border-[#bbf7d0] bg-[#f0fdf4]"
                      : c.decision === "rejected" ? "border-[#fecaca] bg-[#fef2f2]"
                      : "border-[#e5e7eb] bg-white"
                    }`}>
                    {/* Field label + decision badge */}
                    <div className="flex items-center justify-between px-4 py-2.5 border-b border-inherit">
                      <span className="[font-family:'Inter',Helvetica] font-semibold text-xs text-[#111]">
                        {c.field}
                      </span>
                      {c.decision !== "pending" && (
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold [font-family:'Inter',Helvetica] ${decisionBadge[c.decision].cls}`}>
                          {decisionBadge[c.decision].icon}
                          {decisionBadge[c.decision].label}
                        </span>
                      )}
                    </div>

                    {/* Before → After diff */}
                    <div className="px-4 py-3 grid grid-cols-[1fr_28px_1fr] gap-2 items-start">
                      {/* Before */}
                      <div className="rounded-lg bg-[#fff1f2] border border-[#fecaca] px-3 py-2">
                        <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#f87171] uppercase tracking-wider mb-1">Before</p>
                        <p className="[font-family:'Inter',Helvetica] text-xs text-[#7f1d1d] line-through leading-snug">{c.before}</p>
                      </div>
                      {/* Arrow */}
                      <div className="flex items-center justify-center mt-4">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <path d="M3 8h10M9 5l4 3-4 3" stroke="#9ca3af" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </div>
                      {/* After */}
                      <div className="rounded-lg bg-[#f0fdf4] border border-[#bbf7d0] px-3 py-2">
                        <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#4ade80] uppercase tracking-wider mb-1">After</p>
                        <p className="[font-family:'Inter',Helvetica] text-xs text-[#14532d] font-medium leading-snug">{c.after}</p>
                      </div>
                    </div>

                    {/* Ops note */}
                    {c.opsNote && (
                      <div className="px-4 pb-3">
                        <div className="flex items-start gap-1.5 px-3 py-2 bg-[#f8f9fb] rounded-lg border border-[#e5e7eb]">
                          <svg width="11" height="11" viewBox="0 0 14 14" fill="none" className="mt-0.5 flex-shrink-0">
                            <circle cx="7" cy="7" r="6" stroke="#9ca3af" strokeWidth="1.2"/>
                            <path d="M7 6v3.5M7 4.5h.01" stroke="#9ca3af" strokeWidth="1.2" strokeLinecap="round"/>
                          </svg>
                          <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#4b5563] leading-snug italic">
                            {c.opsNote}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Accept / Reject buttons — pending only */}
                    {c.decision === "pending" && (
                      <div className="px-4 pb-3 flex items-center gap-2 justify-end">
                        <button onClick={() => decide(c.id, "rejected")}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium border border-[#fca5a5] text-[#dc2626] hover:bg-[#fef2f2] transition-colors">
                          <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="M2 2l8 8M10 2L2 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
                          Reject
                        </button>
                        <button onClick={() => decide(c.id, "accepted")}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium bg-[#dcfce7] border border-[#86efac] text-[#15803d] hover:bg-[#bbf7d0] transition-colors">
                          <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                          Accept
                        </button>
                      </div>
                    )}

                    {/* Undo link for decided changes */}
                    {c.decision !== "pending" && (
                      <div className="px-4 pb-2.5 flex justify-end">
                        <button onClick={() => decide(c.id, "pending")}
                          className="text-[11px] text-[#9ca3af] [font-family:'Inter',Helvetica] hover:text-[#6b7280] hover:underline transition-colors">
                          Undo
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Modal footer */}
        <div className="px-6 py-4 border-t border-[#e5e7eb] flex-shrink-0 flex items-center justify-between bg-[#fafbfc]">
          <div className="flex items-center gap-3 text-[11px] [font-family:'Inter',Helvetica] text-[#9ca3af]">
            {pending > 0
              ? <span><strong className="text-[#111]">{pending}</strong> change{pending !== 1 ? "s" : ""} still pending</span>
              : <span className="text-[#166534] font-medium flex items-center gap-1">
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="#166534" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  All changes reviewed
                </span>
            }
          </div>
          <div className="flex items-center gap-2">
            {pending > 0 && (
              <button onClick={acceptAll}
                className="px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium border border-[#dcdfe6] text-[#111] hover:bg-[#f8f9fb] transition-colors whitespace-nowrap">
                Accept All Remaining
              </button>
            )}
            <button
              onClick={() => { acceptAll(); onClose(); onCreateVersion(); }}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-semibold bg-[#6100ff] hover:bg-[#4b00cc] text-white transition-colors whitespace-nowrap">
              Create New Version
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none"><path d="M2.5 6h7M6.5 3l3 3-3 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─── Quota builder data (from screenshot) ─── */
interface QuotaBuilderRow { group: string; category: string; split: string; feasible: number; cpi: number }
const QUOTA_BUILDER_ROWS: QuotaBuilderRow[] = [
  { group: "Geography",        category: "South",                          split: "Min.10", feasible: 50,  cpi: 10  },
  { group: "Geography",        category: "West",                           split: "Min.10", feasible: 50,  cpi: 15  },
  { group: "Geography",        category: "Midwest",                        split: "Min.10", feasible: 50,  cpi: 20  },
  { group: "Geography",        category: "Northeast",                      split: "Max.10", feasible: 50,  cpi: 25  },
  { group: "Gender",           category: "Female",                         split: "Min.10", feasible: 100, cpi: 30  },
  { group: "Gender",           category: "Male",                           split: "Min.10", feasible: 100, cpi: 35  },
  { group: "Age",              category: "Gen Z (18–28)",                  split: "Min.10", feasible: 40,  cpi: 40  },
  { group: "Age",              category: "Millennials (29–44)",            split: "Min.10", feasible: 60,  cpi: 45  },
  { group: "Age",              category: "Gen X (45–60)",                  split: "Min.10", feasible: 20,  cpi: 50  },
  { group: "Age",              category: "Boomers (65+)",                  split: "Min.10", feasible: 80,  cpi: 55  },
  { group: "Household Income", category: "$100k – $200k",                  split: "Min.20", feasible: 80,  cpi: 60  },
  { group: "Household Income", category: "$200k+",                         split: "Min.20", feasible: 120, cpi: 65  },
  { group: "Company Size",     category: "SMB (50–499 FTEs)",              split: "Max.10", feasible: 50,  cpi: 70  },
  { group: "Company Size",     category: "Mid-Market (499–999 FTEs)",      split: "Max.10", feasible: 50,  cpi: 75  },
  { group: "Company Size",     category: "Enterprise (5,000+ FTEs)",       split: "Max.10", feasible: 100, cpi: 80  },
  { group: "Industries",       category: "Industrial & Manufacturing",      split: "Min.10", feasible: 10,  cpi: 85  },
  { group: "Industries",       category: "Logistics & Warehousing",        split: "Min.10", feasible: 20,  cpi: 90  },
  { group: "Industries",       category: "Commercial & Retail",            split: "Min.10", feasible: 20,  cpi: 95  },
  { group: "Industries",       category: "Agricultural",                   split: "Min.10", feasible: 50,  cpi: 100 },
  { group: "Industries",       category: "Sports & Leisure (non-pro)",     split: "Min.10", feasible: 50,  cpi: 105 },
  { group: "Industries",       category: "Public Sector (local authority)", split: "Min.10", feasible: 30,  cpi: 110 },
  { group: "Industries",       category: "Other infrastructure industries", split: "Min.10", feasible: 20,  cpi: 115 },
];

const downloadCSV = (rows: QuotaBuilderRow[], filename: string) => {
  const header = ["Group","Category","Sample / % Split","Feasible","CPI"].join(",");
  const body = rows.map(r => [r.group, `"${r.category}"`, r.split, r.feasible, r.cpi].join(",")).join("\n");
  const blob = new Blob([header + "\n" + body], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
};

/* ─── Quota builder modal ─── */
const QuotaBuilderModal = ({ rows, onClose }: { rows: QuotaBuilderRow[]; onClose: () => void }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
    <div className="bg-white rounded-2xl shadow-2xl w-[680px] max-h-[80vh] flex flex-col overflow-hidden"
      onClick={e => e.stopPropagation()}>
      {/* Modal header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#e5e7eb] flex-shrink-0">
        <div>
          <p className="[font-family:'Inter',Helvetica] font-bold text-[#111] text-sm">Quota Builder</p>
          <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af] mt-0.5">
            quota_builder_v1.xlsx · {rows.length} rows
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => downloadCSV(rows, "quota_builder_v1.csv")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium border border-[#dcdfe6] text-[#111] hover:bg-[#f8f9fb] transition-colors">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M8 2v8M5 7l3 3 3-3M3 12h10" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
            Download CSV
          </button>
          <button onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-[#f0f0f3] text-[#9ca3af] hover:text-[#111] transition-colors">
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
          </button>
        </div>
      </div>
      {/* Table */}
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
            {rows.map((r, i) => {
              const prevGroup = i > 0 ? rows[i - 1].group : null;
              const isNewGroup = r.group !== prevGroup;
              return (
                <tr key={i} className={`hover:bg-[#fafbfc] ${isNewGroup && i > 0 ? "border-t-2 border-[#e5e7eb]" : ""}`}>
                  <td className="px-4 py-2.5 font-semibold text-[#111]">
                    {isNewGroup ? r.group : <span className="text-transparent select-none">—</span>}
                  </td>
                  <td className="px-4 py-2.5 text-[#374151]">{r.category}</td>
                  <td className="px-4 py-2.5">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                      r.split.startsWith("Min") ? "bg-[#dbeafe] text-[#1e40af]" : "bg-[#fef3c7] text-[#92400e]"
                    }`}>{r.split}</span>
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
);

/* ─── Per-type component field bodies ─── */
const ScopeFields = () => (
  <div className="space-y-4">
    <div>
      <FieldLabel>Objective</FieldLabel>
      <textarea className={textareaCls} placeholder="What is the research objective for this component?" />
    </div>
    <div className="grid grid-cols-2 gap-4">
      <div>
        <FieldLabel>Target Audience</FieldLabel>
        <input type="text" className={inputCls} placeholder="e.g. Male 35–54, college educated" />
      </div>
      <div>
        <FieldLabel>Estimated Start Date</FieldLabel>
        <input type="date" className={inputCls} placeholder="dd/mm/yyyy" />
      </div>
    </div>
    <div>
      <div className="flex items-center gap-1.5 mb-1.5">
        <FieldLabel>Eligibility Criteria</FieldLabel>
        <button className="text-[#9ca3af] hover:text-[#6100ff] transition-colors" title="Eligibility details">
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.2"/><path d="M8 7v4M8 5.5h.01" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>
        </button>
      </div>
      <textarea className={textareaCls} placeholder="Screening criteria, quotas, inclusion / exclusion rules..." />
    </div>
  </div>
);

const PLATFORMS = ["Mobile","Web","Tablet"] as const;
const LANGUAGES = ["English","French","German","Spanish","Italian","Portuguese","Arabic","Chinese","Japanese","Korean"] as const;

const ConfigurationFields = () => {
  const [platforms, setPlatforms] = useState<string[]>(["Web"]);
  const [languages, setLanguages] = useState<string[]>(["English","German","French"]);
  const [pii, setPii] = useState(false);

  const togglePlatform = (p: string) =>
    setPlatforms(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]);
  const toggleLang = (l: string) =>
    setLanguages(prev => prev.includes(l) ? prev.filter(x => x !== l) : [...prev, l]);

  const platformIcons: Record<string, React.ReactNode> = {
    "Mobile": <svg width="11" height="11" viewBox="0 0 14 18" fill="none"><rect x="2" y="1" width="10" height="16" rx="2" stroke="currentColor" strokeWidth="1.2"/><circle cx="7" cy="14.5" r="0.8" fill="currentColor"/></svg>,
    "Web":    <svg width="11" height="11" viewBox="0 0 16 16" fill="none"><rect x="1" y="2" width="14" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.2"/><path d="M5 15h6M8 13v2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>,
    "Tablet": <svg width="11" height="11" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="1.2"/><circle cx="8" cy="12.5" r="0.7" fill="currentColor"/></svg>,
  };

  return (
    <div className="space-y-5">
      <div>
        <FieldLabel>Platforms</FieldLabel>
        <div className="flex gap-2 flex-wrap">
          {PLATFORMS.map(p => (
            <button key={p} onClick={() => togglePlatform(p)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs [font-family:'Inter',Helvetica] font-medium transition-colors ${
                platforms.includes(p)
                  ? "bg-[#f0ebff] border-[#c4b5fd] text-[#6100ff]"
                  : "bg-white border-[#dcdfe6] text-[#6b7280] hover:border-[#6100ff] hover:text-[#6100ff]"
              }`}>
              {platformIcons[p]}{p}
            </button>
          ))}
        </div>
      </div>
      <div>
        <FieldLabel>Question Language(s)</FieldLabel>
        <div className="flex gap-1.5 flex-wrap">
          {LANGUAGES.map(l => (
            <button key={l} onClick={() => toggleLang(l)}
              className={`px-2.5 py-1 rounded-full border text-[11px] [font-family:'Inter',Helvetica] font-medium transition-colors ${
                languages.includes(l)
                  ? "bg-[#f0ebff] border-[#c4b5fd] text-[#6100ff]"
                  : "bg-white border-[#dcdfe6] text-[#6b7280] hover:border-[#6100ff] hover:text-[#6100ff]"
              }`}>{l}</button>
          ))}
        </div>
      </div>
      <div>
        <FieldLabel>PII Check</FieldLabel>
        <div className="flex items-center gap-3 px-3 py-2.5 border border-[#dcdfe6] rounded-lg bg-white">
          <button onClick={() => setPii(!pii)}
            className={`relative w-9 h-5 rounded-full transition-colors flex-shrink-0 ${pii ? "bg-[#6100ff]" : "bg-[#dcdfe6]"}`}>
            <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${pii ? "translate-x-4" : "translate-x-0.5"}`} />
          </button>
          <span className="[font-family:'Inter',Helvetica] text-sm text-[#4b5563]">
            {pii ? "PII screening enabled" : "No PII screening"}
          </span>
        </div>
      </div>
    </div>
  );
};

const SAMPLE_TYPES = ["N-Size","Panel","Matched Sample","Syndicated"];

const GeographyFields = () => {
  const [market, setMarket] = useState("USA");
  const [sampleType, setSampleType] = useState("N-Size");
  const [n, setN] = useState("200");
  const [timeline, setTimeline] = useState("");

  return (
    <div className="space-y-4">
      <div>
        <FieldLabel>Country / Market</FieldLabel>
        <input type="text" className={inputCls} value={market} onChange={e => setMarket(e.target.value)} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <FieldLabel>Sample Type</FieldLabel>
          <div className="relative">
            <select value={sampleType} onChange={e => setSampleType(e.target.value)}
              className={`${inputCls} appearance-none pr-8 cursor-pointer`}>
              {SAMPLE_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
            <svg className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#9ca3af]" width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2.5 4.5L6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </div>
        </div>
        <div>
          <FieldLabel>Respondents (N)</FieldLabel>
          <input type="number" className={inputCls} value={n} onChange={e => setN(e.target.value)} placeholder="e.g. 200" />
        </div>
      </div>
      <div>
        <FieldLabel>Timeline (Business Days)</FieldLabel>
        <input type="number" className={inputCls} value={timeline} onChange={e => setTimeline(e.target.value)} placeholder="e.g. 14" />
      </div>
    </div>
  );
};

const PricingFields = ({ defaultN = 200 }: { defaultN?: number }) => {
  const [setupFee, setSetupFee] = useState("");
  const [cpi, setCpi]           = useState("45");
  const [loiMin, setLoiMin]     = useState("12");
  const [loiMax, setLoiMax]     = useState("15");
  const [n, setN]               = useState(String(defaultN));

  const total = (parseFloat(n) || 0) * (parseFloat(cpi) || 0);
  const fmtTotal = total > 0 ? `$${total.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "—";

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <FieldLabel>Setup Fee ($)</FieldLabel>
          <input type="number" className={inputCls} value={setupFee} onChange={e => setSetupFee(e.target.value)} placeholder="e.g. 500" />
        </div>
        <div>
          <FieldLabel>CPI ($ / resp)</FieldLabel>
          <input type="number" className={inputCls} value={cpi} onChange={e => setCpi(e.target.value)} placeholder="e.g. 45" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <FieldLabel>LOI Min (min)</FieldLabel>
          <input type="number" className={inputCls} value={loiMin} onChange={e => setLoiMin(e.target.value)} />
        </div>
        <div>
          <FieldLabel>LOI Max (min)</FieldLabel>
          <input type="number" className={inputCls} value={loiMax} onChange={e => setLoiMax(e.target.value)} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <FieldLabel>Respondents (N)</FieldLabel>
          <input type="number" className={inputCls} value={n} onChange={e => setN(e.target.value)} placeholder="e.g. 200" />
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

const NotesFields = () => {
  const [notes, setNotes] = useState("");
  return (
    <div className="space-y-4">
      <div>
        <textarea className={textareaCls} value={notes} onChange={e => setNotes(e.target.value)}
          placeholder="Additional context, assumptions, or observations..." />
      </div>
      <div>
        <FieldLabel>Attachments</FieldLabel>
        <div className="flex items-center gap-3 px-3 py-2.5 border border-dashed border-[#dcdfe6] rounded-lg bg-white">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M13.5 10v2a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-2M8 2v8M5 5l3-3 3 3" stroke="#9ca3af" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
          <span className="[font-family:'Inter',Helvetica] text-sm text-[#9ca3af]">No attachments</span>
          <button className="ml-auto text-[11px] text-[#6100ff] [font-family:'Inter',Helvetica] font-medium hover:underline">
            Upload
          </button>
        </div>
      </div>
    </div>
  );
};

const QuotaBuilderFields = () => {
  const [rows, setRows]           = useState<QuotaBuilderRow[]>(QUOTA_BUILDER_ROWS);
  const [showModal, setShowModal] = useState(false);
  const [fileName, setFileName]   = useState("quota_builder_v1.xlsx");
  const [uploadDate, setUploadDate] = useState("Mar 22, 2024");
  const uploadRef = useRef<HTMLInputElement>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setUploadDate("Just now");
    e.target.value = "";
  };

  /* Group summary for the preview chips */
  const groups = [...new Set(rows.map(r => r.group))];

  return (
    <>
      {/* File summary card */}
      <div className="border border-[#e5e7eb] rounded-xl overflow-hidden bg-white">
        {/* Header: file info + actions */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-[#f0f0f3]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#f0ebff] flex items-center justify-center flex-shrink-0">
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                <rect x="3" y="2" width="14" height="16" rx="2" stroke="#6100ff" strokeWidth="1.3"/>
                <path d="M7 7h6M7 10h6M7 13h4" stroke="#6100ff" strokeWidth="1.3" strokeLinecap="round"/>
              </svg>
            </div>
            <div>
              <p className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm leading-none mb-0.5">{fileName}</p>
              <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af]">
                {rows.length} rows · Uploaded {uploadDate}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setShowModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-semibold bg-[#f0ebff] hover:bg-[#e5daff] text-[#6100ff] transition-colors">
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="5" stroke="currentColor" strokeWidth="1.3"/><circle cx="8" cy="8" r="2" fill="currentColor"/></svg>
              View
            </button>
            <button onClick={() => downloadCSV(rows, fileName.replace(/\.\w+$/, ".csv"))}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium border border-[#dcdfe6] text-[#111] hover:bg-[#f8f9fb] transition-colors">
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M8 2v8M5 7l3 3 3-3M3 12h10" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
              Download
            </button>
            <button onClick={() => uploadRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium border border-dashed border-[#a78bfa] text-[#6100ff] hover:bg-[#f0ebff] transition-colors">
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M8 10V2M5 5l3-3 3 3M3 12h10" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
              Upload New
            </button>
            <input ref={uploadRef} type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={handleUpload} />
          </div>
        </div>

        {/* Group summary chips */}
        <div className="px-4 py-3 flex flex-wrap gap-1.5">
          {groups.map(g => {
            const count = rows.filter(r => r.group === g).length;
            return (
              <span key={g}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#f8f9fb] border border-[#e5e7eb] text-[11px] [font-family:'Inter',Helvetica] text-[#4b5563]">
                {g}
                <span className="text-[10px] font-semibold text-[#9ca3af]">{count}</span>
              </span>
            );
          })}
          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#f8f9fb] border border-[#e5e7eb] text-[11px] [font-family:'Inter',Helvetica] text-[#9ca3af]">
            {rows.length} total rows
          </span>
        </div>
      </div>

      {showModal && <QuotaBuilderModal rows={rows} onClose={() => setShowModal(false)} />}
    </>
  );
};

/* ─── Component section card ─── */
const CompSection = ({ comp, quotas, onRemove }: { comp: RFQComp; quotas: QuotaRow[]; onRemove: () => void }) => {
  const [open, setOpen] = useState(true);
  return (
    <div className="bg-white border border-[#e5e7eb] rounded-xl overflow-hidden">
      {/* Section header */}
      <div
        className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-[#fafbfc] transition-colors"
        onClick={() => setOpen(!open)}>
        <div className="flex items-center gap-2">
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none"
            className={`text-[#9ca3af] transition-transform duration-150 flex-shrink-0 ${open ? "rotate-90" : ""}`}>
            <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span className="[font-family:'Inter',Helvetica] font-bold text-[10px] tracking-widest uppercase text-[#6b7280]">
            {compIcons[comp.type]}&nbsp;&nbsp;{compLabel[comp.type]}
          </span>
        </div>
        <button
          onClick={e => { e.stopPropagation(); onRemove(); }}
          className="w-6 h-6 flex items-center justify-center rounded text-[#9ca3af] hover:text-red-400 hover:bg-red-50 transition-colors">
          <svg width="11" height="11" viewBox="0 0 14 14" fill="none"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
        </button>
      </div>

      {/* Fields body */}
      {open && (
        <div className="px-4 py-4 border-t border-[#f0f0f3]">
          {comp.type === "Scope"         && <ScopeFields />}
          {comp.type === "Configuration" && <ConfigurationFields />}
          {comp.type === "Geography"     && <GeographyFields />}
          {comp.type === "Pricing"       && <PricingFields />}
          {comp.type === "Quota Builder" && <QuotaBuilderFields quotas={quotas} />}
          {comp.type === "Notes"         && <NotesFields />}
        </div>
      )}
    </div>
  );
};

/* ─── Add component picker ─── */
const AddCompPicker = ({ onAdd, used }: { onAdd: (t: ComponentType) => void; used: ComponentType[] }) => {
  const [open, setOpen] = useState(false);
  const allUsed = used.length >= ALL_COMP_TYPES.length;
  return (
    <div className="relative">
      <button onClick={() => !allUsed && setOpen(!open)}
        disabled={allUsed}
        className={`flex items-center gap-1.5 px-3 py-1.5 text-xs [font-family:'Inter',Helvetica] font-medium border rounded-lg transition-colors ${
          allUsed
            ? "border-[#e5e7eb] text-[#c4c9d4] cursor-not-allowed"
            : "text-[#6100ff] border-dashed border-[#a78bfa] hover:bg-[#f0ebff]"
        }`}>
        <svg width="11" height="11" viewBox="0 0 18 18" fill="none"><path d="M9 3v12M3 9h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
        Add Component
      </button>
      {open && (
        <div className="absolute top-8 left-0 z-20 bg-white border border-[#e5e7eb] rounded-xl shadow-lg p-1.5 w-52">
          {ALL_COMP_TYPES.map((t) => {
            const alreadyUsed = used.includes(t);
            return (
              <button key={t}
                disabled={alreadyUsed}
                onClick={() => { if (!alreadyUsed) { onAdd(t); setOpen(false); } }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] transition-colors ${
                  alreadyUsed
                    ? "text-[#c4c9d4] cursor-not-allowed"
                    : "text-[#111] hover:bg-[#f0ebff] hover:text-[#6100ff]"
                }`}>
                <span className="flex items-center gap-2">
                  <span>{compIcons[t]}</span>{t}
                </span>
                {alreadyUsed && (
                  <span className="text-[10px] text-[#c4c9d4] [font-family:'Inter',Helvetica]">Added</span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

/* ─── Scenario card ─── */
const ScenarioCard = ({
  scenario, onToggle, onMethodology, onAddComp, onRemoveComp, onDuplicate, onDelete,
}: {
  scenario: Scenario;
  onToggle: () => void;
  onMethodology: (m: Methodology) => void;
  onAddComp: (t: ComponentType) => void;
  onRemoveComp: (id: string) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) => {
  const sc = scenarioColors[scenario.status];
  return (
    <div className="bg-white border border-[#e5e7eb] rounded-xl overflow-hidden">
      {/* Header row */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#f0f0f3]">
        <div className="flex items-center gap-3">
          <button onClick={onToggle} className="text-[#9ca3af] hover:text-[#111] transition-colors">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none"
              className={`transition-transform duration-200 ${scenario.expanded ? "rotate-90" : ""}`}>
              <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <span className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm">{scenario.name}</span>
          <Chip label={scenario.status} bg={sc.bg} text={sc.text} />
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onDuplicate}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#dcdfe6] text-[11px] [font-family:'Inter',Helvetica] text-[#4b5563] hover:bg-[#f8f9fb] transition-colors">
            <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
              <rect x="5" y="5" width="9" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.3"/>
              <path d="M3 11H2a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v1" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
            </svg>
            Duplicate
          </button>
          <button onClick={onDelete}
            className="w-7 h-7 flex items-center justify-center rounded-lg border border-[#dcdfe6] text-[#9ca3af] hover:text-red-400 hover:border-red-200 transition-colors">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
              <path d="M2 4h12M6 4V2h4v2M7 7v5M9 7v5M3 4l1 10h8l1-10" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Expanded body */}
      {scenario.expanded && (
        <div className="px-5 py-5 space-y-5">

          {/* ① Methodology — always first */}
          <div className="bg-[#f8f9fb] border border-[#e5e7eb] rounded-xl px-4 py-4">
            <p className="[font-family:'Inter',Helvetica] text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest mb-3">
              Methodology
            </p>
            <MethodologySelector value={scenario.methodology} onChange={onMethodology} />
            {!scenario.methodology && (
              <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af] mt-2">
                Select a methodology to unlock components below.
              </p>
            )}
          </div>

          {/* ② Components — unlocked after methodology selected */}
          {scenario.methodology ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="[font-family:'Inter',Helvetica] text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest">
                  Components
                </p>
                <AddCompPicker onAdd={onAddComp} used={scenario.components.map(c => c.type)} />
              </div>

              {scenario.components.length === 0 ? (
                <div className="flex flex-col items-center py-8 text-center border-2 border-dashed border-[#e5e7eb] rounded-xl">
                  <span className="text-2xl mb-2">📦</span>
                  <p className="[font-family:'Inter',Helvetica] text-xs text-[#9ca3af]">
                    No components yet. Click <strong>+ Add Component</strong> to begin.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {scenario.components.map((c) => (
                    <CompSection
                      key={c.id}
                      comp={c}
                      quotas={scenario.quotas}
                      onRemove={() => onRemoveComp(c.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center py-6 text-center border-2 border-dashed border-[#e5e7eb] rounded-xl">
              <p className="[font-family:'Inter',Helvetica] text-xs text-[#9ca3af]">
                Select a <strong>methodology</strong> above to enable components.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ─── Version panel (left sidebar) ─── */
const VersionPanel = ({
  versions, activeId, onSelect, onNew,
}: {
  versions: RFQVersion[]; activeId: string;
  onSelect: (id: string) => void; onNew: () => void;
}) => (
  <div className="w-[220px] flex-shrink-0 bg-white border border-[#e5e7eb] rounded-xl overflow-hidden sticky top-0">
    <div className="px-3 py-3 border-b border-[#e5e7eb] flex items-center justify-between">
      <span className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm">RFQ Versions</span>
      <span className="text-[11px] text-[#9ca3af] [font-family:'Inter',Helvetica]">{versions.length}</span>
    </div>
    <div className="px-3 py-2.5 border-b border-[#e5e7eb]">
      <button onClick={onNew}
        className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-[#f0ebff] hover:bg-[#e5daff] text-[#6100ff] text-xs font-medium [font-family:'Inter',Helvetica] transition-colors">
        <svg width="12" height="12" viewBox="0 0 18 18" fill="none"><path d="M9 3v12M3 9h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
        New RFQ Version
      </button>
    </div>
    <div className="py-2 space-y-1 px-2">
      {versions.map((v) => (
        <div key={v.id}>
          {v.parent && (
            <div className="flex items-center gap-1 pl-3 mb-0.5">
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path d="M2 2v5a1 1 0 0 0 1 1h5" stroke="#d1d5db" strokeWidth="1.2" strokeLinecap="round"/>
              </svg>
              <span className="text-[10px] text-[#c4c9d4] [font-family:'Inter',Helvetica]">from {v.parent}</span>
            </div>
          )}
          <button onClick={() => onSelect(v.id)}
            className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors ${
              activeId === v.id
                ? "bg-[#f0ebff] border border-[#d4c5ff]"
                : "hover:bg-[#f8f9fb] border border-transparent"
            }`}>
            <div className="flex items-center justify-between mb-1">
              <span className={`[font-family:'Inter',Helvetica] font-semibold text-xs ${activeId === v.id ? "text-[#6100ff]" : "text-[#111]"}`}>
                {v.name}
              </span>
            </div>
            <VersionBadge status={v.status} />
            <p className="[font-family:'Inter',Helvetica] text-[10px] text-[#9ca3af] mt-1.5 leading-tight">
              {v.updatedAt} · {v.updatedBy}
            </p>
          </button>
        </div>
      ))}
    </div>
  </div>
);

/* ─── Main exported component ─── */
export type AppRole = "pre-sales" | "ops";

export const RFQTabContent = ({ rfpId, role = "pre-sales" }: { rfpId: string; role?: AppRole }) => {
  const [, navigate] = useLocation();
  const [versions, setVersions]          = useState<RFQVersion[]>(initVersions);
  const [activeVersionId, setActive]     = useState("v2");
  const [scenarios, setScenarios]        = useState<Scenario[]>(initScenarios);
  const [showViewChanges, setShowVCModal] = useState(false);

  const activeVersion = versions.find(v => v.id === activeVersionId)!;

  const addVersion = () => {
    const newId = `v${versions.length + 1}`;
    setVersions(prev => [{
      id: newId, name: `RFQ v${versions.length + 1}`,
      status: "Draft", updatedAt: "Just now", updatedBy: "You",
      parent: activeVersionId,
    }, ...prev]);
    setActive(newId);
  };

  const toggle   = (id: string) => setScenarios(prev => prev.map(s => s.id === id ? { ...s, expanded: !s.expanded } : s));
  const setMeth  = (id: string, m: Methodology) => setScenarios(prev => prev.map(s => s.id === id ? { ...s, methodology: m } : s));
  const addComp  = (id: string, t: ComponentType) => setScenarios(prev => prev.map(s => s.id === id ? { ...s, components: [...s.components, { id: `c${Date.now()}`, type: t }] } : s));
  const rmComp   = (sid: string, cid: string) => setScenarios(prev => prev.map(s => s.id === sid ? { ...s, components: s.components.filter(c => c.id !== cid) } : s));
  const dupScene = (id: string) => {
    const src = scenarios.find(s => s.id === id)!;
    setScenarios(prev => [...prev, { ...src, id: `s${Date.now()}`, name: `${src.name} (Copy)`, status: "Draft", expanded: true }]);
  };
  const delScene = (id: string) => setScenarios(prev => prev.filter(s => s.id !== id));
  const newScene = () => {
    const n = scenarios.length + 1;
    setScenarios(prev => [...prev, { id: `s${Date.now()}`, name: `Scenario ${n}`, status: "Draft", quotas: [], methodology: null, components: [], expanded: true }]);
  };

  return (
    <div className="flex gap-5 items-start">
      <VersionPanel versions={versions} activeId={activeVersionId} onSelect={setActive} onNew={addVersion} />

      <div className="flex-1 min-w-0 space-y-4">
        {/* Active version header */}
        <div className="bg-white border border-[#e5e7eb] rounded-xl px-5 py-4">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h2 className="[font-family:'Inter',Helvetica] font-bold text-[#111] text-base">{activeVersion.name}</h2>
                <VersionBadge status={activeVersion.status} />
              </div>
              <div className="flex items-center gap-4 text-[11px] text-[#9ca3af] [font-family:'Inter',Helvetica]">
                <span>Updated {activeVersion.updatedAt}</span>
                <span>·</span>
                <span>{activeVersion.updatedBy}</span>
                <span>·</span>
                <span>{scenarios.length} scenario{scenarios.length !== 1 ? "s" : ""}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap justify-end">
              {role === "ops" ? (
                /* ── OPS actions ── */
                <>
                  <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#ede9fe] border border-[#c4b5fd] text-[11px] [font-family:'Inter',Helvetica] text-[#5b21b6] font-medium">
                    <svg width="9" height="9" viewBox="0 0 10 10" fill="none"><circle cx="5" cy="5" r="4" stroke="#7c3aed" strokeWidth="1.2"/><path d="M5 3v2.5M5 7h.01" stroke="#7c3aed" strokeWidth="1.2" strokeLinecap="round"/></svg>
                    Review Mode
                  </span>
                  <button className="px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium bg-white border border-[#dcdfe6] text-[#111] hover:bg-[#f8f9fb] transition-colors whitespace-nowrap">
                    Return to Pre-sales
                  </button>
                  <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-semibold bg-[#2e256a] hover:bg-[#231c58] text-white transition-colors whitespace-nowrap">
                    <svg width="11" height="11" viewBox="0 0 18 18" fill="none"><path d="M2 9l5 5L16 4" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    Submit Review
                  </button>
                </>
              ) : (
                /* ── PRE-SALES actions ── */
                <>
                  {/* Locked badge — shown when version is no longer a Draft */}
                  {activeVersion.status !== "Draft" && (
                    <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#f8f9fb] border border-[#e5e7eb] text-[11px] [font-family:'Inter',Helvetica] text-[#6b7280]">
                      <svg width="11" height="11" viewBox="0 0 14 14" fill="none">
                        <rect x="2" y="6" width="10" height="7" rx="1.5" stroke="#9ca3af" strokeWidth="1.2"/>
                        <path d="M4.5 6V4a2.5 2.5 0 0 1 5 0v2" stroke="#9ca3af" strokeWidth="1.2" strokeLinecap="round"/>
                      </svg>
                      Read-only
                    </span>
                  )}

                  {/* Edit RFQ — Draft only */}
                  {activeVersion.status === "Draft" && (
                    <button className="px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium bg-white border border-[#dcdfe6] text-[#111] hover:bg-[#f8f9fb] transition-colors whitespace-nowrap">
                      Edit RFQ
                    </button>
                  )}

                  <button className="px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium bg-white border border-[#dcdfe6] text-[#111] hover:bg-[#f8f9fb] transition-colors whitespace-nowrap">
                    Duplicate Version
                  </button>
                  <button
                    onClick={() => setShowVCModal(true)}
                    className={`px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium border transition-colors whitespace-nowrap ${
                      activeVersion.status === "Changes Suggested"
                        ? "bg-[#fffbeb] border-[#fcd34d] text-[#92400e] hover:bg-[#fef3c7]"
                        : "bg-white border-[#dcdfe6] text-[#111] hover:bg-[#f8f9fb]"
                    }`}>
                    {activeVersion.status === "Changes Suggested"
                      ? <span className="flex items-center gap-1.5">
                          <svg width="10" height="10" viewBox="0 0 12 12" fill="none" className="flex-shrink-0"><circle cx="6" cy="6" r="5" stroke="#f59e0b" strokeWidth="1.2"/><path d="M6 4v2.5M6 8h.01" stroke="#f59e0b" strokeWidth="1.2" strokeLinecap="round"/></svg>
                          View Changes
                        </span>
                      : "View Changes"
                    }
                  </button>

                  <button onClick={() => navigate(`/rfp/${rfpId}/rfq/${activeVersionId}`)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-semibold bg-[#6100ff] hover:bg-[#4b00cc] text-white transition-colors whitespace-nowrap">
                    Open Full View
                    <svg width="11" height="11" viewBox="0 0 12 12" fill="none"><path d="M2.5 6h7M6.5 3l3 3-3 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </button>

                  {activeVersion.status === "Draft" ? (
                    <button className="px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-semibold bg-[#2e256a] hover:bg-[#231c58] text-white transition-colors whitespace-nowrap">
                      Send to Ops
                    </button>
                  ) : (
                    <button onClick={addVersion}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-semibold bg-[#2e256a] hover:bg-[#231c58] text-white transition-colors whitespace-nowrap">
                      <svg width="11" height="11" viewBox="0 0 18 18" fill="none"><path d="M9 3v12M3 9h12" stroke="white" strokeWidth="1.6" strokeLinecap="round"/></svg>
                      Create New Version
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {role === "ops" ? (
          /* ── OPS REVIEW WORKSPACE ── */
          <RFQOpsView scenarios={scenarios} activeVersion={activeVersion} />
        ) : (
          /* ── PRE-SALES WORKSPACE ── */
          <>
            {/* Ops banner */}
            {activeVersion.status === "Changes Suggested" && (
              <div className="flex items-center gap-3 p-3.5 bg-[#fffbeb] border border-[#fcd34d] rounded-xl">
                <svg width="16" height="16" viewBox="0 0 20 20" fill="none" className="flex-shrink-0">
                  <circle cx="10" cy="10" r="9" stroke="#f59e0b" strokeWidth="1.5"/>
                  <path d="M10 6v4M10 13h.01" stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                <div className="flex-1 min-w-0">
                  <p className="[font-family:'Inter',Helvetica] font-semibold text-[#92400e] text-xs">Ops suggested changes on this version</p>
                  <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#b45309]">Review highlighted fields and accept or reject each change before creating a new version.</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button onClick={() => setShowVCModal(true)}
                    className="px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium bg-white border border-[#fcd34d] text-[#92400e] hover:bg-[#fffbeb] transition-colors">
                    View Changes
                  </button>
                  <button onClick={addVersion}
                    className="px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium bg-[#f59e0b] text-white hover:bg-[#d97706] transition-colors whitespace-nowrap">
                    Accept All & Create v{versions.length + 1}
                  </button>
                </div>
              </div>
            )}

            {/* Scenarios */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm">Scenarios</h3>
                  <p className="[font-family:'Inter',Helvetica] text-xs text-[#9ca3af] mt-0.5">Each scenario defines a distinct sample configuration.</p>
                </div>
                <button onClick={newScene}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-[#2e256a] hover:bg-[#231c58] rounded-lg text-white text-xs [font-family:'Inter',Helvetica] font-semibold transition-colors">
                  <svg width="12" height="12" viewBox="0 0 18 18" fill="none"><path d="M9 3v12M3 9h12" stroke="white" strokeWidth="1.6" strokeLinecap="round"/></svg>
                  Create Scenario
                </button>
              </div>

              {scenarios.length === 0 ? (
                <div className="flex flex-col items-center py-16 text-center bg-white border border-[#e5e7eb] rounded-xl">
                  <div className="w-12 h-12 rounded-xl bg-[#f0ebff] flex items-center justify-center mb-3">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#6100ff" strokeWidth="1.5" strokeLinecap="round">
                      <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>
                    </svg>
                  </div>
                  <p className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm mb-1">No scenarios yet</p>
                  <p className="[font-family:'Inter',Helvetica] text-xs text-[#9ca3af] max-w-xs mb-4">Create a scenario to define sample size, quotas, methodology, and components.</p>
                  <button onClick={newScene}
                    className="flex items-center gap-2 px-4 py-2 bg-[#6100ff] hover:bg-[#4b00cc] rounded-lg text-white text-xs [font-family:'Inter',Helvetica] font-medium transition-colors">
                    <svg width="12" height="12" viewBox="0 0 18 18" fill="none"><path d="M9 3v12M3 9h12" stroke="white" strokeWidth="1.6" strokeLinecap="round"/></svg>
                    Create Scenario
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {scenarios.map((s) => (
                    <ScenarioCard
                      key={s.id}
                      scenario={s}
                      onToggle={() => toggle(s.id)}
                      onMethodology={(m) => setMeth(s.id, m)}
                      onAddComp={(t) => addComp(s.id, t)}
                      onRemoveComp={(cid) => rmComp(s.id, cid)}
                      onDuplicate={() => dupScene(s.id)}
                      onDelete={() => delScene(s.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* View Changes modal */}
      {showViewChanges && (
        <ViewChangesModal
          onClose={() => setShowVCModal(false)}
          onCreateVersion={() => { addVersion(); setShowVCModal(false); }}
        />
      )}
    </div>
  );
};
