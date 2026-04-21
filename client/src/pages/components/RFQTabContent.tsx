import { useState, useRef, useEffect, ReactNode } from "react";
import { useLocation } from "wouter";
import { RFQOpsView } from "./RFQOpsView";

/* ─── Types ─── */
type VersionStatus = "Draft" | "Sent to Ops" | "Under Review" | "Changes Suggested" | "Finalized" | "Sent to Client";
type ScenarioStatus = "Draft" | "Sent to Ops" | "Ops Responded" | "Reviewed" | "Needs Changes";
type Methodology = "CATI" | "CAPI" | "CAWI" | null;
type ComponentType = "Audience" | "Incidence" | "Methodology" | "LOI" | "Geography" | "Quota Builder" | "Sample" | "Timeline" | "Feasibility" | "CPI" | "Fees" | "Totals";

interface OpsUser { id: string; name: string; role: string; initials: string; color: string }
interface ScenarioSection { expanded: boolean; summary: string }
interface ScenarioSeed {
  Methodology?:   { panelType?: string[]; devices?: string[] };
  Audience?:      { target?: string; objective?: string };
  Incidence?:     { ir?: string; criteria?: string };
  LOI?:           { loiMin?: string; loiMax?: string; langs?: string[] };
  Geography?:     { market?: string; sampleType?: string; breakdown?: string };
  "Quota Builder"?: { rows?: QuotaBuilderRow[]; fileName?: string; uploadDate?: string };
  Sample?:        { n?: string; ir?: string; oversample?: string };
  Timeline?:      { days?: string; milestones?: string };
  Feasibility?:   { availability?: string; issues?: string; notes?: string };
}
interface Scenario {
  id: string; tag: string; name: string; status: ScenarioStatus;
  methodology: Methodology;
  expanded: boolean;
  sentToOps: boolean;
  submittedOpsChanges?: Partial<Record<ComponentType, string>>;
  assignedOps: OpsUser[];
  sections: Record<ComponentType, ScenarioSection>;
  seed?: ScenarioSeed;
}
interface RFQVersion {
  id: string; name: string; status: VersionStatus;
  updatedAt: string; updatedBy: string; parent?: string;
}

/* ─── Ops team members ─── */
const OPS_USERS: OpsUser[] = [
  { id: "o1", name: "Priya Nair",   role: "Ops Lead",          initials: "PN", color: "#0d9488" },
  { id: "o2", name: "Rahul Mehta",  role: "Field Coordinator", initials: "RM", color: "#6366f1" },
  { id: "o3", name: "Sarah Chen",   role: "Ops Analyst",       initials: "SC", color: "#ec4899" },
  { id: "o4", name: "David Kumar",  role: "Ops Manager",       initials: "DK", color: "#f59e0b" },
];

/* ─── Default section state factory ─── */
const defaultSections = (): Record<ComponentType, ScenarioSection> => ({
  "Methodology":  { expanded: true,  summary: "" },
  "Audience":     { expanded: false, summary: "" },
  "Incidence":    { expanded: false, summary: "" },
  "LOI":          { expanded: false, summary: "" },
  "Geography":    { expanded: false, summary: "" },
  "Quota Builder":{ expanded: false, summary: "" },
  "Sample":       { expanded: false, summary: "" },
  "Timeline":     { expanded: false, summary: "" },
  "Feasibility":  { expanded: false, summary: "" },
  "CPI":          { expanded: false, summary: "" },
  "Fees":         { expanded: false, summary: "" },
  "Totals":       { expanded: false, summary: "" },
});

const seededSections = (data: Partial<Record<ComponentType, string>>): Record<ComponentType, ScenarioSection> => {
  const base = defaultSections();
  (Object.entries(data) as [ComponentType, string][]).forEach(([k, v]) => {
    base[k] = { expanded: false, summary: v };
  });
  return base;
};

/* ─── Seed data ─── */
const initVersions: RFQVersion[] = [
  { id: "v2", name: "RFQ v2", status: "Draft",             updatedAt: "Mar 22, 2024", updatedBy: "James Miller", parent: "v1" },
  { id: "v1", name: "RFQ v1", status: "Changes Suggested", updatedAt: "Mar 17, 2024", updatedBy: "Ops — Priya Nair" },
];

const initScenarios: Scenario[] = [
  {
    id: "s1", tag: "S1", name: "Scenario A — IT Decision Makers (Online)",
    status: "Reviewed", methodology: "CAWI", expanded: true,
    sentToOps: false, assignedOps: [],
    sections: seededSections({
      "Audience":    "IT Decision Makers · Enterprise 500+",
      "Incidence":   "IR: ~15%",
      "Methodology": "CAWI · B2B Panel",
      "LOI":         "12–15 min",
      "Geography":   "Japan (Tokyo, Osaka, Nagoya)",
      "Quota Builder":"22 rows uploaded",
      "Sample":      "n = 600 completes",
      "Timeline":    "21 business days",
    }),
  },
  {
    id: "s2", tag: "S2", name: "Scenario B — Finance Module Users (CATI Boost)",
    status: "Draft", methodology: "CATI", expanded: false,
    sentToOps: false, assignedOps: [],
    sections: seededSections({
      "Audience":    "Finance Module Users · Mid-market",
      "Methodology": "CATI · Telephone",
      "Geography":   "North America (US 70%, CA 30%)",
      "Sample":      "n = 200 completes",
    }),
  },
];

/* ─── Ordered component list ─── */
const ALL_COMP_TYPES: ComponentType[] = [
  "Methodology","Audience","Incidence","LOI","Geography","Quota Builder","Sample","Timeline","Feasibility","CPI","Fees","Totals",
];

const compMeta: Record<ComponentType, { icon: string; label: string; placeholder: string }> = {
  "Audience":     { icon: "👥", label: "AUDIENCE & TARGET GROUP",    placeholder: "Define target respondents" },
  "Incidence":    { icon: "🎯", label: "INCIDENCE & QUALIFICATION",  placeholder: "Set IR% and screening" },
  "Methodology":  { icon: "📋", label: "METHODOLOGY & MODE",         placeholder: "Select research method" },
  "LOI":          { icon: "⏱️", label: "LOI & INTERVIEW LENGTH",     placeholder: "Set interview duration" },
  "Geography":    { icon: "🌍", label: "GEOGRAPHY",                  placeholder: "Define markets" },
  "Quota Builder":{ icon: "📊", label: "QUOTA BUILDER",              placeholder: "Upload quota grid" },
  "Sample":       { icon: "🔢", label: "SAMPLE & COMPLETES",         placeholder: "Set target N-size" },
  "Timeline":     { icon: "📅", label: "TIMELINE",                   placeholder: "Set fieldwork dates" },
  "Feasibility":  { icon: "✅", label: "FEASIBILITY",                placeholder: "Ops feasibility notes" },
  "CPI":          { icon: "💰", label: "CPI / COST NOTES",           placeholder: "Cost per interview" },
  "Fees":         { icon: "📋", label: "ADDITIONAL FEES",            placeholder: "Fees breakdown" },
  "Totals":       { icon: "📈", label: "TOTALS & MARGIN",            placeholder: "Total project cost" },
};

/* ─── Color maps ─── */
const versionColors: Record<VersionStatus, { bg: string; text: string; dot: string }> = {
  "Draft":             { bg: "#f1f2f5", text: "#4b5563", dot: "#9ca3af" },
  "Sent to Ops":       { bg: "#dbeafe", text: "#1e40af", dot: "#3b82f6" },
  "Under Review":      { bg: "#ede9fe", text: "#5b21b6", dot: "#7c3aed" },
  "Changes Suggested": { bg: "#fef3c7", text: "#92400e", dot: "#f59e0b" },
  "Finalized":         { bg: "#dcfce7", text: "#166534", dot: "#22c55e" },
  "Sent to Client":    { bg: "#f0fdf4", text: "#14532d", dot: "#16a34a" },
};
const scenarioStatusColors: Record<ScenarioStatus, { bg: string; text: string; dot: string }> = {
  "Draft":         { bg: "#f1f2f5", text: "#4b5563",  dot: "#9ca3af" },
  "Sent to Ops":   { bg: "#dbeafe", text: "#1e40af",  dot: "#3b82f6" },
  "Ops Responded": { bg: "#faf5ff", text: "#6100ff",  dot: "#6100ff" },
  "Reviewed":      { bg: "#dcfce7", text: "#166534",  dot: "#22c55e" },
  "Needs Changes":{ bg: "#fef3c7", text: "#92400e", dot: "#f59e0b" },
};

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
const ScenarioBadge = ({ status }: { status: ScenarioStatus }) => {
  const c = scenarioStatusColors[status];
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium [font-family:'Inter',Helvetica]"
      style={{ backgroundColor: c.bg, color: c.text }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: c.dot }} />
      {status}
    </span>
  );
};
const FieldLabel = ({ children }: { children: ReactNode }) => (
  <p className="[font-family:'Inter',Helvetica] text-xs font-medium text-[#111] mb-1.5">{children}</p>
);
const inputCls  = "w-full px-3 py-2 border border-[#dcdfe6] rounded-lg text-sm [font-family:'Inter',Helvetica] text-[#111] focus:outline-none focus:border-[#6100ff] bg-white placeholder-[#bfc4cc]";
const textareaCls = `${inputCls} resize-y min-h-[72px]`;

/* ─── View-changes types & seed (uses string for component to not break with new types) ─── */
type ChangeDecision = "pending" | "accepted" | "rejected";
interface SuggestedChange {
  id: string; component: string; field: string;
  before: string; after: string; opsNote?: string; decision: ChangeDecision;
}
const OLD_COMP_ICONS: Record<string, string> = {
  "Scope":"🎯","Configuration":"⚙️","Geography":"🌍","Pricing":"💰","Quota Builder":"📊","Notes":"📝",
};
const OLD_COMP_LABELS: Record<string, string> = {
  "Scope":"SCOPE","Configuration":"CONFIGURATION","Geography":"GEOGRAPHY & SAMPLE","Pricing":"PRICING","Quota Builder":"QUOTA BUILDER","Notes":"NOTES",
};
const INIT_CHANGES: SuggestedChange[] = [
  { id:"ch1", component:"Geography",   field:"Respondents (N)",        before:"800", after:"720", opsNote:"Japan panel capacity is ~40 completes max in 3 weeks. Reducing APAC to maintain feasibility.", decision:"pending" },
  { id:"ch2", component:"Geography",   field:"Country / Market",       before:"North America · EMEA (UK, DE, FR) · APAC (AU, SG, Japan)", after:"North America · EMEA (UK, DE, FR) · APAC (AU, SG, South Korea)", opsNote:"Replacing Japan with South Korea — stronger panel depth for IT decision-makers.", decision:"pending" },
  { id:"ch3", component:"Pricing",     field:"CPI ($ / resp)",         before:"$48", after:"$52", opsNote:"Updated panel costs for APAC region. EMEA CPI unchanged.", decision:"pending" },
  { id:"ch4", component:"Pricing",     field:"LOI Max (min)",          before:"15 min", after:"18 min", opsNote:"Client added 3 additional questions in latest survey draft. LOI re-estimated.", decision:"pending" },
  { id:"ch5", component:"Configuration",field:"Question Language(s)",  before:"English · German · French", after:"English · German · French · Korean", opsNote:"Korean required for South Korea fieldwork. Translation scope to be confirmed with client.", decision:"pending" },
  { id:"ch6", component:"Scope",       field:"Timeline",               before:"18 – 22 business days", after:"22 – 28 business days", opsNote:"Extended to accommodate translation turnaround and Korean panel pre-screening.", decision:"pending" },
];

/* ─── View Changes Modal ─── */
const ViewChangesModal = ({ onClose, onCreateVersion }: { onClose: () => void; onCreateVersion: () => void }) => {
  const [changes, setChanges] = useState<SuggestedChange[]>(INIT_CHANGES);
  const decide = (id: string, d: ChangeDecision) =>
    setChanges(prev => prev.map(c => c.id === id ? { ...c, decision: d } : c));
  const acceptAll = () =>
    setChanges(prev => prev.map(c => c.decision === "pending" ? { ...c, decision: "accepted" } : c));
  const pending  = changes.filter(c => c.decision === "pending").length;
  const accepted = changes.filter(c => c.decision === "accepted").length;
  const rejected = changes.filter(c => c.decision === "rejected").length;
  const grouped: Record<string, SuggestedChange[]> = {};
  changes.forEach(c => { if (!grouped[c.component]) grouped[c.component] = []; grouped[c.component].push(c); });
  const decisionBadge: Record<ChangeDecision, { label: string; cls: string; icon: ReactNode }> = {
    accepted: { label:"Accepted", cls:"bg-[#dcfce7] text-[#166534]", icon:<svg width="11" height="11" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="#166534" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg> },
    rejected: { label:"Rejected", cls:"bg-[#fee2e2] text-[#991b1b]", icon:<svg width="11" height="11" viewBox="0 0 12 12" fill="none"><path d="M2 2l8 8M10 2L2 10" stroke="#991b1b" strokeWidth="1.5" strokeLinecap="round"/></svg> },
    pending:  { label:"", cls:"", icon:null },
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-[680px] max-h-[88vh] flex flex-col overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="px-6 py-4 border-b border-[#e5e7eb] flex-shrink-0">
          <div className="flex items-start justify-between">
            <div>
              <p className="[font-family:'Inter',Helvetica] font-bold text-[#111] text-sm mb-0.5">Suggested Changes by Ops</p>
              <div className="flex items-center gap-2 text-[11px] text-[#9ca3af] [font-family:'Inter',Helvetica]">
                <span>Priya Nair — Mar 19, 2024</span><span>·</span><span>{changes.length} changes</span>
                {pending > 0  && <><span>·</span><span className="text-[#92400e] font-semibold">{pending} pending</span></>}
                {accepted > 0 && <><span>·</span><span className="text-[#166534] font-semibold">{accepted} accepted</span></>}
                {rejected > 0 && <><span>·</span><span className="text-[#991b1b] font-semibold">{rejected} rejected</span></>}
              </div>
            </div>
            <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-[#f0f0f3] text-[#9ca3af] hover:text-[#111] transition-colors">
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
            </button>
          </div>
          <div className="mt-3 flex items-center gap-1.5 p-2.5 bg-[#fffbeb] border border-[#fcd34d] rounded-lg">
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" className="flex-shrink-0"><circle cx="8" cy="8" r="7" stroke="#f59e0b" strokeWidth="1.3"/><path d="M8 5v3.5M8 11h.01" stroke="#f59e0b" strokeWidth="1.3" strokeLinecap="round"/></svg>
            <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#92400e]">Review each change and accept or reject it. Accepted changes will be applied when you create a new version.</p>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
          {Object.entries(grouped).map(([compType, compChanges]) => (
            <div key={compType}>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm">{OLD_COMP_ICONS[compType] ?? "📌"}</span>
                <span className="[font-family:'Inter',Helvetica] font-bold text-[10px] tracking-widest uppercase text-[#6b7280]">{OLD_COMP_LABELS[compType] ?? compType}</span>
              </div>
              <div className="space-y-3">
                {compChanges.map(c => (
                  <div key={c.id} className={`rounded-xl border overflow-hidden transition-colors ${c.decision==="accepted"?"border-[#bbf7d0] bg-[#f0fdf4]":c.decision==="rejected"?"border-[#fecaca] bg-[#fef2f2]":"border-[#e5e7eb] bg-white"}`}>
                    <div className="flex items-center justify-between px-4 py-2.5 border-b border-inherit">
                      <span className="[font-family:'Inter',Helvetica] font-semibold text-xs text-[#111]">{c.field}</span>
                      {c.decision !== "pending" && (
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold [font-family:'Inter',Helvetica] ${decisionBadge[c.decision].cls}`}>
                          {decisionBadge[c.decision].icon}{decisionBadge[c.decision].label}
                        </span>
                      )}
                    </div>
                    <div className="px-4 py-3 grid grid-cols-[1fr_28px_1fr] gap-2 items-start">
                      <div className="rounded-lg bg-[#fff1f2] border border-[#fecaca] px-3 py-2">
                        <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#f87171] uppercase tracking-wider mb-1">Before</p>
                        <p className="[font-family:'Inter',Helvetica] text-xs text-[#7f1d1d] line-through leading-snug">{c.before}</p>
                      </div>
                      <div className="flex items-center justify-center mt-4">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 5l4 3-4 3" stroke="#9ca3af" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      </div>
                      <div className="rounded-lg bg-[#f0fdf4] border border-[#bbf7d0] px-3 py-2">
                        <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#4ade80] uppercase tracking-wider mb-1">After</p>
                        <p className="[font-family:'Inter',Helvetica] text-xs text-[#14532d] font-medium leading-snug">{c.after}</p>
                      </div>
                    </div>
                    {c.opsNote && (
                      <div className="px-4 pb-3">
                        <div className="flex items-start gap-1.5 px-3 py-2 bg-[#f8f9fb] rounded-lg border border-[#e5e7eb]">
                          <svg width="11" height="11" viewBox="0 0 14 14" fill="none" className="mt-0.5 flex-shrink-0"><circle cx="7" cy="7" r="6" stroke="#9ca3af" strokeWidth="1.2"/><path d="M7 6v3.5M7 4.5h.01" stroke="#9ca3af" strokeWidth="1.2" strokeLinecap="round"/></svg>
                          <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#4b5563] leading-snug italic">{c.opsNote}</p>
                        </div>
                      </div>
                    )}
                    {c.decision === "pending" && (
                      <div className="px-4 pb-3 flex items-center gap-2 justify-end">
                        <button onClick={() => decide(c.id, "rejected")} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium border border-[#fca5a5] text-[#dc2626] hover:bg-[#fef2f2] transition-colors">
                          <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="M2 2l8 8M10 2L2 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>Reject
                        </button>
                        <button onClick={() => decide(c.id, "accepted")} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium bg-[#dcfce7] border border-[#86efac] text-[#15803d] hover:bg-[#bbf7d0] transition-colors">
                          <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>Accept
                        </button>
                      </div>
                    )}
                    {c.decision !== "pending" && (
                      <div className="px-4 pb-2.5 flex justify-end">
                        <button onClick={() => decide(c.id, "pending")} className="text-[11px] text-[#9ca3af] [font-family:'Inter',Helvetica] hover:text-[#6b7280] hover:underline transition-colors">Undo</button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="px-6 py-4 border-t border-[#e5e7eb] flex-shrink-0 flex items-center justify-between bg-[#fafbfc]">
          <div className="flex items-center gap-3 text-[11px] [font-family:'Inter',Helvetica] text-[#9ca3af]">
            {pending > 0
              ? <span><strong className="text-[#111]">{pending}</strong> change{pending !== 1 ? "s" : ""} still pending</span>
              : <span className="text-[#166534] font-medium flex items-center gap-1"><svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="#166534" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>All changes reviewed</span>}
          </div>
          <div className="flex items-center gap-2">
            {pending > 0 && (
              <button onClick={acceptAll} className="px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium border border-[#dcdfe6] text-[#111] hover:bg-[#f8f9fb] transition-colors whitespace-nowrap">Accept All Remaining</button>
            )}
            <button onClick={() => { acceptAll(); onClose(); onCreateVersion(); }}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-semibold bg-[#6100ff] hover:bg-[#4b00cc] text-white transition-colors whitespace-nowrap">
              Create New Version<svg width="11" height="11" viewBox="0 0 12 12" fill="none"><path d="M2.5 6h7M6.5 3l3 3-3 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─── Quota builder ─── */
interface QuotaBuilderRow { group: string; category: string; split: string; feasible: number; cpi: number }
const QUOTA_BUILDER_ROWS: QuotaBuilderRow[] = [
  { group:"Geography", category:"South",               split:"Min.10", feasible:50,  cpi:10 },
  { group:"Geography", category:"West",                split:"Min.10", feasible:50,  cpi:15 },
  { group:"Geography", category:"Midwest",             split:"Min.10", feasible:50,  cpi:20 },
  { group:"Geography", category:"Northeast",           split:"Max.10", feasible:50,  cpi:25 },
  { group:"Gender",    category:"Female",              split:"Min.10", feasible:100, cpi:30 },
  { group:"Gender",    category:"Male",                split:"Min.10", feasible:100, cpi:35 },
  { group:"Age",       category:"Gen Z (18–28)",       split:"Min.10", feasible:40,  cpi:40 },
  { group:"Age",       category:"Millennials (29–44)", split:"Min.10", feasible:60,  cpi:45 },
  { group:"Age",       category:"Gen X (45–60)",       split:"Min.10", feasible:20,  cpi:50 },
  { group:"Age",       category:"Boomers (65+)",       split:"Min.10", feasible:80,  cpi:55 },
  { group:"Household Income", category:"$100k–$200k",  split:"Min.20", feasible:80,  cpi:60 },
  { group:"Household Income", category:"$200k+",       split:"Min.20", feasible:120, cpi:65 },
  { group:"Company Size", category:"SMB (50–499)",     split:"Max.10", feasible:50,  cpi:70 },
  { group:"Company Size", category:"Mid-Market (499–999)", split:"Max.10", feasible:50, cpi:75 },
  { group:"Company Size", category:"Enterprise (5000+)", split:"Max.10", feasible:100, cpi:80 },
  { group:"Industries", category:"Manufacturing",      split:"Min.10", feasible:10,  cpi:85 },
  { group:"Industries", category:"Logistics",          split:"Min.10", feasible:20,  cpi:90 },
  { group:"Industries", category:"Commercial & Retail",split:"Min.10", feasible:20,  cpi:95 },
  { group:"Industries", category:"Agricultural",       split:"Min.10", feasible:50,  cpi:100 },
  { group:"Industries", category:"Sports & Leisure",   split:"Min.10", feasible:50,  cpi:105 },
  { group:"Industries", category:"Public Sector",      split:"Min.10", feasible:30,  cpi:110 },
  { group:"Industries", category:"Other industries",   split:"Min.10", feasible:20,  cpi:115 },
];

const downloadCSV = (rows: QuotaBuilderRow[], filename: string) => {
  const header = ["Group","Category","Sample / % Split","Feasible","CPI"].join(",");
  const body = rows.map(r => [r.group,`"${r.category}"`,r.split,r.feasible,r.cpi].join(",")).join("\n");
  const blob = new Blob([header+"\n"+body], { type:"text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
};

const QuotaBuilderModal = ({ rows, onClose }: { rows: QuotaBuilderRow[]; onClose: () => void }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-6" onClick={onClose}>
    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl h-[88vh] flex flex-col overflow-hidden" onClick={e => e.stopPropagation()}>
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#e5e7eb] flex-shrink-0">
        <div>
          <p className="[font-family:'Inter',Helvetica] font-bold text-[#111] text-sm">Quota Builder</p>
          <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af] mt-0.5">quota_builder_v1.xlsx · {rows.length} rows</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => downloadCSV(rows, "quota_builder_v1.csv")} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium border border-[#dcdfe6] text-[#111] hover:bg-[#f8f9fb] transition-colors">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M8 2v8M5 7l3 3 3-3M3 12h10" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>Download CSV
          </button>
          <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-[#f0f0f3] text-[#9ca3af] hover:text-[#111] transition-colors">
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
          </button>
        </div>
      </div>
      <div className="overflow-y-auto flex-1">
        <table className="w-full text-xs [font-family:'Inter',Helvetica]">
          <thead className="sticky top-0"><tr className="bg-[#f8f9fb] border-b border-[#e5e7eb]">
            {["Group","Category","Sample / % Split","Feasible","CPI"].map(h => (
              <th key={h} className="text-left px-4 py-2.5 text-[#9ca3af] font-semibold uppercase tracking-wide text-[10px] whitespace-nowrap">{h}</th>
            ))}
          </tr></thead>
          <tbody className="divide-y divide-[#f0f0f3]">
            {rows.map((r, i) => {
              const prev = i > 0 ? rows[i-1].group : null;
              const ng = r.group !== prev;
              return (
                <tr key={i} className={`hover:bg-[#fafbfc] ${ng && i > 0 ? "border-t-2 border-[#e5e7eb]" : ""}`}>
                  <td className="px-4 py-2.5 font-semibold text-[#111]">{ng ? r.group : <span className="text-transparent select-none">—</span>}</td>
                  <td className="px-4 py-2.5 text-[#374151]">{r.category}</td>
                  <td className="px-4 py-2.5"><span className={`px-2 py-0.5 rounded text-[10px] font-medium ${r.split.startsWith("Min")?"bg-[#dbeafe] text-[#1e40af]":"bg-[#fef3c7] text-[#92400e]"}`}>{r.split}</span></td>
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

/* ─── Section field bodies ─── */
/* ─── Reusable multi-select dropdown with chips ─── */
const GENDER_OPTIONS = ["All Genders","Male","Female","Non-binary","Other / Prefer not to say"];
const COMMON_COUNTRIES = [
  "United States","United Kingdom","Germany","France","Italy","Spain","Japan","China","South Korea","Australia",
  "Canada","Brazil","India","Singapore","Saudi Arabia","UAE","Netherlands","Sweden","Switzerland","Belgium",
  "Poland","Turkey","Mexico","South Africa","Indonesia","Malaysia","Thailand","Vietnam","Argentina","Chile",
  "Norway","Denmark","Finland","Austria","Israel","Egypt","Nigeria","Kenya","Qatar","Kuwait","Bahrain","Oman",
  "New Zealand","Hong Kong","Taiwan","Pakistan","Bangladesh","Philippines","Czech Republic","Hungary","Romania",
  "Greece","Portugal","Ireland","Ukraine","Kazakhstan","Morocco","Tunisia","Ethiopia","Ghana","Tanzania",
];

const MultiSelectChips = ({
  label, placeholder, options, selected, onToggle,
}: {
  label: string; placeholder: string; options: string[];
  selected: string[]; onToggle: (v: string) => void;
}) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const filtered = options.filter(o => o.toLowerCase().includes(search.toLowerCase()) && !selected.includes(o));
  return (
    <div className="space-y-2">
      <FieldLabel>{label}</FieldLabel>
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selected.map(s => (
            <span key={s} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#f0ebff] border border-[#c4b5fd] text-[11px] font-medium text-[#6100ff] [font-family:'Inter',Helvetica]">
              {s}
              <button onClick={() => onToggle(s)} className="ml-0.5 text-[#a78bfa] hover:text-[#6100ff]">
                <svg width="8" height="8" viewBox="0 0 10 10" fill="none"><path d="M2 2l6 6M8 2L2 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
              </button>
            </span>
          ))}
        </div>
      )}
      <div className="relative">
        <button type="button" onClick={() => setOpen(x => !x)}
          className={`w-full flex items-center justify-between px-3 py-2 border rounded-lg text-sm [font-family:'Inter',Helvetica] text-left transition-colors bg-white ${open?"border-[#6100ff]":"border-[#dcdfe6] hover:border-[#6100ff]"}`}>
          <span className={selected.length > 0 ? "text-[#111]" : "text-[#bfc4cc]"}>
            {selected.length > 0 ? `${selected.length} selected` : placeholder}
          </span>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className={`flex-shrink-0 text-[#9ca3af] transition-transform ${open?"rotate-180":""}`}>
            <path d="M2.5 4.5L6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <div className="absolute top-full left-0 right-0 z-20 mt-1 bg-white border border-[#dcdfe6] rounded-xl shadow-xl overflow-hidden">
              <div className="p-2 border-b border-[#f0f2f5]">
                <input autoFocus type="text" value={search} onChange={e => setSearch(e.target.value)} onClick={e => e.stopPropagation()}
                  className="w-full px-2.5 py-1.5 border border-[#dcdfe6] rounded-lg text-xs [font-family:'Inter',Helvetica] focus:outline-none focus:border-[#6100ff] placeholder-[#bfc4cc]"
                  placeholder="Search…" />
              </div>
              <div className="max-h-[180px] overflow-y-auto py-1">
                {filtered.length === 0
                  ? <p className="px-3 py-2 text-xs text-[#9ca3af] [font-family:'Inter',Helvetica]">No results</p>
                  : filtered.map(o => (
                    <button key={o} type="button" onClick={() => { onToggle(o); setSearch(""); }}
                      className="w-full text-left px-3 py-1.5 text-xs [font-family:'Inter',Helvetica] text-[#374151] hover:bg-[#f0ebff] hover:text-[#6100ff] transition-colors">
                      {o}
                    </button>
                  ))
                }
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const AudienceSection = ({ onChange, seed }: { onChange: (s: string) => void; seed?: ScenarioSeed["Audience"] }) => {
  const [target, setTarget] = useState(seed?.target ?? "");
  const [objective, setObj] = useState(seed?.objective ?? "");
  const [gender, setGender] = useState<string[]>([]);
  const [ageFrom, setAgeFrom] = useState("");
  const [ageTo, setAgeTo]   = useState("");
  const update = (t: string) => { setTarget(t); onChange(t || "—"); };
  const toggleGender = (g: string) => setGender(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g]);
  return (
    <div className="space-y-4">
      <div>
        <FieldLabel>Target Audience *</FieldLabel>
        <input type="text" className={inputCls} placeholder="e.g. IT Decision Makers, Enterprise 500+ employees" value={target} onChange={e => update(e.target.value)} />
      </div>
      <div>
        <FieldLabel>Research Objective</FieldLabel>
        <textarea className={textareaCls} placeholder="What is the key research goal for this scenario?" value={objective} onChange={e => setObj(e.target.value)} />
      </div>
      <div>
        <FieldLabel>Age Range</FieldLabel>
        <div className="flex items-center gap-2">
          <input type="number" className={inputCls} placeholder="From" value={ageFrom} onChange={e => setAgeFrom(e.target.value)} />
          <span className="text-[#9ca3af] text-sm flex-shrink-0">–</span>
          <input type="number" className={inputCls} placeholder="To" value={ageTo} onChange={e => setAgeTo(e.target.value)} />
        </div>
      </div>
      <MultiSelectChips label="Gender" placeholder="Select gender(s)…" options={GENDER_OPTIONS} selected={gender} onToggle={toggleGender} />
    </div>
  );
};

const IncidenceSection = ({ onChange, seed }: { onChange: (s: string) => void; seed?: ScenarioSeed["Incidence"] }) => {
  const [ir, setIr]             = useState(seed?.ir ?? "");
  const [criteria, setCriteria] = useState(seed?.criteria ?? "");
  const [logic, setLogic]       = useState("");
  const update = (v: string) => { setIr(v); onChange(v ? `IR: ${v}%` : "—"); };
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <FieldLabel>Incidence Rate (%)</FieldLabel>
          <input type="number" className={inputCls} placeholder="e.g. 15" value={ir} onChange={e => update(e.target.value)} />
        </div>
        <div>
          <FieldLabel>Expected IR Range</FieldLabel>
          <input type="text" className={inputCls} placeholder="e.g. 10–20%" />
        </div>
      </div>
      <div>
        <FieldLabel>Qualification Criteria</FieldLabel>
        <textarea className={textareaCls} placeholder="What must respondents qualify for to participate?" value={criteria} onChange={e => setCriteria(e.target.value)} />
      </div>
      <div>
        <FieldLabel>Screening Logic / Flow</FieldLabel>
        <textarea className={textareaCls} placeholder="Describe the screening sequence or conditions..." value={logic} onChange={e => setLogic(e.target.value)} />
      </div>
    </div>
  );
};

const MethodologySection = ({ defaultMethodology, onChange }: { defaultMethodology: Methodology; onChange: (s: string) => void; seed?: ScenarioSeed["Methodology"] }) => {
  const [method, setMethod] = useState<Methodology>(defaultMethodology);
  const select = (m: Methodology) => { setMethod(m === method ? null : m); onChange(m ?? "—"); };
  return (
    <div className="space-y-5">
      <div>
        <FieldLabel>Research Mode *</FieldLabel>
        <div className="flex gap-2">
          {(["CATI","CAWI","CAPI"] as const).map(m => (
            <button key={m} onClick={() => select(m)}
              className={`px-5 py-2.5 rounded-lg text-xs font-semibold [font-family:'Inter',Helvetica] border transition-colors ${method===m?"bg-[#6100ff] text-white border-[#6100ff]":"bg-white text-[#6b7280] border-[#dcdfe6] hover:border-[#6100ff] hover:text-[#6100ff]"}`}>
              {m}
            </button>
          ))}
        </div>
        {method && (
          <p className="mt-2 text-[11px] text-[#9ca3af] [font-family:'Inter',Helvetica]">
            {method==="CATI"?"Computer-Assisted Telephone Interview":method==="CAWI"?"Computer-Assisted Web Interview":"Computer-Assisted Personal Interview"}
          </p>
        )}
      </div>
    </div>
  );
};

const LOISection = ({ onChange, seed }: { onChange: (s: string) => void; seed?: ScenarioSeed["LOI"] }) => {
  const [loiMin, setMin]   = useState(seed?.loiMin ?? "");
  const [loiMax, setMax]   = useState(seed?.loiMax ?? "");
  const [qCount, setQ]     = useState("");
  const [langs, setLangs]  = useState<string[]>(seed?.langs ?? ["English"]);
  const LANGUAGES = ["English","French","German","Spanish","Italian","Portuguese","Arabic","Chinese","Japanese","Korean"];
  const toggleLang = (l: string) => setLangs(prev => prev.includes(l) ? prev.filter(x=>x!==l) : [...prev, l]);
  const update = (min: string, max: string) => {
    setMin(min); setMax(max);
    onChange(min && max ? `${min}–${max} min` : min ? `${min} min+` : "—");
  };
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <FieldLabel>LOI Min (minutes)</FieldLabel>
          <input type="number" className={inputCls} placeholder="e.g. 10" value={loiMin} onChange={e => update(e.target.value, loiMax)} />
        </div>
        <div>
          <FieldLabel>LOI Max (minutes)</FieldLabel>
          <input type="number" className={inputCls} placeholder="e.g. 15" value={loiMax} onChange={e => update(loiMin, e.target.value)} />
        </div>
      </div>
      <div>
        <FieldLabel>Estimated Question Count</FieldLabel>
        <input type="number" className={inputCls} placeholder="e.g. 25" value={qCount} onChange={e => setQ(e.target.value)} />
      </div>
      <div>
        <FieldLabel>Question Language(s)</FieldLabel>
        <div className="flex gap-1.5 flex-wrap">
          {LANGUAGES.map(l => (
            <button key={l} onClick={() => toggleLang(l)}
              className={`px-2.5 py-1 rounded-full border text-[11px] [font-family:'Inter',Helvetica] font-medium transition-colors ${langs.includes(l)?"bg-[#f0ebff] border-[#c4b5fd] text-[#6100ff]":"bg-white border-[#dcdfe6] text-[#6b7280] hover:border-[#6100ff]"}`}>
              {l}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

const SAMPLE_TYPES = ["N-Size","Panel","Matched Sample","Syndicated"];
const GeographySection = ({ onChange, seed }: { onChange: (s: string) => void; seed?: ScenarioSeed["Geography"] }) => {
  const seedMarkets = seed?.market ? seed.market.split(",").map(s => s.trim()).filter(Boolean) : [];
  const [markets, setMarkets]       = useState<string[]>(seedMarkets);
  const [sampleType, setSampleType] = useState(seed?.sampleType ?? "Panel");
  const [breakdown, setBreakdown]   = useState(seed?.breakdown ?? "");
  const toggleMarket = (m: string) => {
    const next = markets.includes(m) ? markets.filter(x => x !== m) : [...markets, m];
    setMarkets(next);
    onChange(next.length > 0 ? next.join(", ") : "—");
  };
  return (
    <div className="space-y-4">
      <MultiSelectChips
        label="Country / Market *"
        placeholder="Search and select markets…"
        options={COMMON_COUNTRIES}
        selected={markets}
        onToggle={toggleMarket}
      />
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
        <FieldLabel>Regional Breakdown / Quotas</FieldLabel>
        <textarea className={textareaCls} placeholder="e.g. KSA ≥50% · MENA ≥10% · EU flexible" value={breakdown} onChange={e => setBreakdown(e.target.value)} />
      </div>
    </div>
  );
};

const QuotaBuilderSection = ({ onChange, seed }: { onChange: (s: string) => void; seed?: ScenarioSeed["Quota Builder"] }) => {
  const [rows, setRows]           = useState<QuotaBuilderRow[]>(seed?.rows ?? QUOTA_BUILDER_ROWS);
  const [showModal, setShowModal] = useState(false);
  const [fileName, setFileName]   = useState(seed?.fileName ?? "quota_builder_v1.xlsx");
  const [uploadDate, setUploadDate] = useState(seed?.uploadDate ?? "Mar 22, 2024");
  const uploadRef = useRef<HTMLInputElement>(null);
  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name); setUploadDate("Just now");
    onChange(`${file.name} · ${rows.length} rows`);
    e.target.value = "";
  };
  const groups = [...new Set(rows.map(r => r.group))];
  return (
    <>
      <div className="border border-[#e5e7eb] rounded-xl overflow-hidden bg-white">
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-[#f0f0f3]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#f0ebff] flex items-center justify-center flex-shrink-0">
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none"><rect x="3" y="2" width="14" height="16" rx="2" stroke="#6100ff" strokeWidth="1.3"/><path d="M7 7h6M7 10h6M7 13h4" stroke="#6100ff" strokeWidth="1.3" strokeLinecap="round"/></svg>
            </div>
            <div>
              <p className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm leading-none mb-0.5">{fileName}</p>
              <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af]">{rows.length} rows · Uploaded {uploadDate}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setShowModal(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-semibold bg-[#f0ebff] hover:bg-[#e5daff] text-[#6100ff] transition-colors">
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="5" stroke="currentColor" strokeWidth="1.3"/><circle cx="8" cy="8" r="2" fill="currentColor"/></svg>View
            </button>
            <button onClick={() => downloadCSV(rows, fileName.replace(/\.\w+$/,".csv"))} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium border border-[#dcdfe6] text-[#111] hover:bg-[#f8f9fb] transition-colors">
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M8 2v8M5 7l3 3 3-3M3 12h10" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>Download
            </button>
            <button onClick={() => uploadRef.current?.click()} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium border border-dashed border-[#a78bfa] text-[#6100ff] hover:bg-[#f0ebff] transition-colors">
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M8 10V2M5 5l3-3 3 3M3 12h10" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>Upload New
            </button>
            <input ref={uploadRef} type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={handleUpload} />
          </div>
        </div>
        <div className="px-4 py-3 flex flex-wrap gap-1.5">
          {groups.map(g => {
            const count = rows.filter(r => r.group === g).length;
            return (
              <span key={g} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#f8f9fb] border border-[#e5e7eb] text-[11px] [font-family:'Inter',Helvetica] text-[#4b5563]">
                {g}<span className="text-[10px] font-semibold text-[#9ca3af]">{count}</span>
              </span>
            );
          })}
          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#f8f9fb] border border-[#e5e7eb] text-[11px] [font-family:'Inter',Helvetica] text-[#9ca3af]">{rows.length} total rows</span>
        </div>
      </div>
      {showModal && <QuotaBuilderModal rows={rows} onClose={() => setShowModal(false)} />}
    </>
  );
};

const SampleSection = ({ onChange, seed }: { onChange: (s: string) => void; seed?: ScenarioSeed["Sample"] }) => {
  const [n, setN]           = useState(seed?.n ?? "");
  const [oversample, setOs] = useState(seed?.oversample ?? "");
  const [ir, setIr]         = useState(seed?.ir ?? "");
  const update = (v: string) => { setN(v); onChange(v ? `n = ${v} completes` : "—"); };
  const effort = n && ir ? Math.round(parseFloat(n) / (parseFloat(ir) / 100)) : null;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <FieldLabel>Target Completes (N) *</FieldLabel>
          <input type="number" className={inputCls} placeholder="e.g. 600" value={n} onChange={e => update(e.target.value)} />
        </div>
        <div>
          <FieldLabel>Oversampling %</FieldLabel>
          <input type="number" className={inputCls} placeholder="e.g. 10" value={oversample} onChange={e => setOs(e.target.value)} />
        </div>
      </div>
      <div>
        <FieldLabel>Incidence Rate % (for effort calc)</FieldLabel>
        <input type="number" className={inputCls} placeholder="e.g. 15" value={ir} onChange={e => setIr(e.target.value)} />
      </div>
      {effort && (
        <div className="bg-[#f8f9fb] border border-[#e5e7eb] rounded-lg px-4 py-3">
          <p className="[font-family:'Inter',Helvetica] text-xs text-[#9ca3af] mb-0.5">Estimated Invites Required</p>
          <p className="[font-family:'Inter',Helvetica] font-bold text-[#2e256a] text-xl leading-none">{effort.toLocaleString()}</p>
          <p className="[font-family:'Inter',Helvetica] text-[10px] text-[#9ca3af] mt-1">N ÷ IR% (approx.)</p>
        </div>
      )}
    </div>
  );
};

const TimelineSection = ({ onChange, seed }: { onChange: (s: string) => void; seed?: ScenarioSeed["Timeline"] }) => {
  const [start, setStart]       = useState("");
  const [end, setEnd]           = useState("");
  const [milestones, setMiles]  = useState(seed?.milestones ?? "");
  const update = (s: string, e: string) => {
    setStart(s); setEnd(e);
    onChange(s && e ? `${s} → ${e}` : s ? `From ${s}` : "—");
  };
  const days = start && end
    ? Math.max(0, Math.round((new Date(end).getTime() - new Date(start).getTime()) / (1000*60*60*24)))
    : null;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <FieldLabel>Fieldwork Start Date</FieldLabel>
          <input type="date" className={inputCls} value={start} onChange={e => update(e.target.value, end)} />
        </div>
        <div>
          <FieldLabel>Fieldwork End Date</FieldLabel>
          <input type="date" className={inputCls} value={end} onChange={e => update(start, e.target.value)} />
        </div>
      </div>
      {days !== null && (
        <div className="bg-[#f8f9fb] border border-[#e5e7eb] rounded-lg px-4 py-3">
          <p className="[font-family:'Inter',Helvetica] text-xs text-[#9ca3af] mb-0.5">Calendar Days</p>
          <p className="[font-family:'Inter',Helvetica] font-bold text-[#2e256a] text-xl leading-none">{days} days</p>
        </div>
      )}
      <div>
        <FieldLabel>Key Milestones</FieldLabel>
        <textarea className={textareaCls} placeholder="e.g. Day 1: Soft launch · Day 7: Mid-check · Day 14: Close" value={milestones} onChange={e => setMiles(e.target.value)} />
      </div>
    </div>
  );
};

const FeasibilitySection = ({ onChange, seed }: { onChange: (s: string) => void; seed?: ScenarioSeed["Feasibility"] }) => {
  const [avail, setAvail] = useState(seed?.availability ?? "");
  const [issues, setIssues] = useState(seed?.issues ?? "");
  const [notes, setNotes] = useState(seed?.notes ?? "");
  return (
    <div className="space-y-4">
      <div>
        <FieldLabel>Panel / Market Availability</FieldLabel>
        <input type="text" className={inputCls} placeholder="e.g. Good panel depth in NA; limited in APAC" value={avail} onChange={e => { setAvail(e.target.value); onChange(e.target.value || "—"); }} />
      </div>
      <div>
        <FieldLabel>Known Issues / Risks</FieldLabel>
        <textarea className={textareaCls} placeholder="Any known supply issues, panel restrictions, or market flags..." value={issues} onChange={e => setIssues(e.target.value)} />
      </div>
      <div>
        <FieldLabel>Ops Notes</FieldLabel>
        <textarea className={textareaCls} placeholder="Internal ops notes to accompany this scenario..." value={notes} onChange={e => setNotes(e.target.value)} />
      </div>
    </div>
  );
};

/* ─── Club card types ─── */
type ClubId = "study-design" | "sample-execution" | "commercials";

/* ─── Feasibility status helper ─── */
const getFeasStatus = (text: string): "green" | "amber" | "red" | "neutral" => {
  const t = text.toLowerCase();
  if (!text || text === "—") return "neutral";
  if (t.includes("good") || t.includes("strong") || t.includes("excellent")) return "green";
  if (t.includes("risk") || t.includes("challenging") || t.includes("limited") || t.includes("may require") || t.includes("moderate")) return "amber";
  if (t.includes("not feasible") || t.includes("cannot") || t.includes("critical") || t.includes("strict")) return "red";
  return "neutral";
};

/* ─── Summary row ─── */
const SummaryRow = ({ icon, text }: { icon: string; text?: string }) => {
  if (!text || text === "—") return null;
  return (
    <div className="flex items-start gap-1.5 min-w-0">
      <span className="text-[12px] flex-shrink-0 leading-[1.4]">{icon}</span>
      <span className="text-[12px] [font-family:'Inter',Helvetica] text-[#374151] leading-snug line-clamp-2">{text}</span>
    </div>
  );
};

/* ─── Club Card ─── */
const ClubCard = ({
  clubId, scenario, role, onEdit, opsChanges,
}: {
  clubId: ClubId;
  scenario: Scenario;
  role: AppRole;
  onEdit: (id: ClubId) => void;
  opsChanges?: Partial<Record<ComponentType, string>>;
}) => {
  const secs = scenario.sections ?? defaultSections();
  const isStudyDesign = clubId === "study-design";
  const isOpsLocked   = isStudyDesign && role === "ops";
  const isOpsComparable = role === "ops" && !isStudyDesign;

  const title: Record<ClubId, string> = {
    "study-design":     "Study Design",
    "sample-execution": "Sample & Execution",
    "commercials":      "Commercials & Notes",
  };

  const feasText   = secs["Feasibility"]?.summary ?? "";
  const feasStatus = getFeasStatus(feasText);
  const feasDot: Record<string, string>   = { green:"#22c55e", amber:"#f59e0b", red:"#ef4444", neutral:"#9ca3af" };
  const feasLabel: Record<string, string> = { green:"Feasible", amber:"Needs Review", red:"At Risk", neutral:"Pending" };

  const hasStudy = !!(secs["Methodology"]?.summary || secs["Audience"]?.summary || secs["Geography"]?.summary);
  const hasExec  = !!(secs["Sample"]?.summary || secs["Timeline"]?.summary || secs["Quota Builder"]?.summary);

  return (
    <div className="bg-white border border-[#e5e7eb] rounded-xl overflow-hidden flex flex-col min-h-[170px]">
      {/* Header */}
      <div className={`px-4 py-2.5 border-b border-[#f0f2f5] flex items-center justify-between gap-2 ${isStudyDesign ? "bg-[#fafbff]" : "bg-white"}`}>
        <div className="flex items-center gap-1.5 min-w-0">
          {isStudyDesign ? (
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" className="flex-shrink-0 text-[#6100ff]">
              <rect x="2" y="2" width="12" height="3" rx="1" stroke="currentColor" strokeWidth="1.3"/>
              <rect x="2" y="7" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.3"/>
              <rect x="11" y="7" width="3" height="3" rx="0.5" stroke="currentColor" strokeWidth="1.3"/>
              <rect x="11" y="12" width="3" height="2" rx="0.5" stroke="currentColor" strokeWidth="1.3"/>
            </svg>
          ) : clubId === "sample-execution" ? (
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" className="flex-shrink-0 text-[#6b7280]">
              <rect x="2" y="8" width="3" height="6" rx="1" stroke="currentColor" strokeWidth="1.3"/>
              <rect x="6.5" y="5" width="3" height="9" rx="1" stroke="currentColor" strokeWidth="1.3"/>
              <rect x="11" y="2" width="3" height="12" rx="1" stroke="currentColor" strokeWidth="1.3"/>
            </svg>
          ) : (
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" className="flex-shrink-0 text-[#6b7280]">
              <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.3"/>
              <path d="M8 5v6M5.5 6.5C5.5 5 10.5 5 10.5 6.5c0 1.5-5 1.5-5 3s5 1.5 5 0" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
            </svg>
          )}
          <span className="[font-family:'Inter',Helvetica] font-bold text-[10px] uppercase tracking-wider text-[#374151] truncate">
            {title[clubId]}
          </span>
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {isStudyDesign && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-[#f0ebff] text-[#6100ff] text-[9px] font-semibold [font-family:'Inter',Helvetica] uppercase tracking-wide whitespace-nowrap">
              <svg width="8" height="8" viewBox="0 0 12 12" fill="none">
                <rect x="1" y="5" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.3"/>
                <path d="M3.5 5V3.5a2.5 2.5 0 0 1 5 0V5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
              </svg>
              Sales
            </span>
          )}
          {!isOpsLocked && (
            <button
              onClick={() => onEdit(clubId)}
              className="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] [font-family:'Inter',Helvetica] font-medium border border-[#dcdfe6] text-[#6b7280] hover:border-[#6100ff] hover:text-[#6100ff] hover:bg-[#f0ebff] transition-colors whitespace-nowrap"
            >
              <svg width="9" height="9" viewBox="0 0 14 14" fill="none">
                <path d="M9.5 2.5l2 2L4 12H2v-2L9.5 2.5z" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              {role === "ops" ? "Propose" : "Edit"}
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-3 flex-1 space-y-1.5">
        {clubId === "study-design" && (
          hasStudy ? (
            <>
              <SummaryRow icon="📋" text={secs["Methodology"]?.summary} />
              <SummaryRow icon="👥" text={secs["Audience"]?.summary} />
              <SummaryRow icon="🌍" text={secs["Geography"]?.summary} />
              <SummaryRow icon="⏱️" text={secs["LOI"]?.summary} />
              <SummaryRow icon="🎯" text={secs["Incidence"]?.summary} />
            </>
          ) : (
            <p className="text-[11px] text-[#bfc4cc] [font-family:'Inter',Helvetica] italic">No design details yet — click Edit to fill in</p>
          )
        )}

        {/* Sample & Execution — ops compare view */}
        {clubId === "sample-execution" && isOpsComparable && (
          <div className="space-y-2">
            {([ ["🔢","Sample"], ["📊","Quota Builder"], ["📅","Timeline"], ["✅","Feasibility"] ] as [string, ComponentType][]).map(([icon, type]) => {
              const original = secs[type]?.summary;
              const proposed = opsChanges?.[type];
              const changed  = proposed !== undefined && proposed !== original;
              if (!original && !proposed) return null;
              return (
                <div key={type} className={`rounded-lg px-2.5 py-1.5 ${changed ? "bg-[#fffbeb] border border-[#fde68a]" : ""}`}>
                  <div className="flex items-start gap-1.5">
                    <span className="text-[11px] flex-shrink-0">{icon}</span>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      {changed ? (
                        <>
                          <p className="text-[11px] [font-family:'Inter',Helvetica] text-[#dc2626] line-through leading-snug truncate">{original}</p>
                          <p className="text-[11px] [font-family:'Inter',Helvetica] text-[#166534] font-medium leading-snug truncate">{proposed}</p>
                        </>
                      ) : (
                        <p className="text-[12px] [font-family:'Inter',Helvetica] text-[#374151] leading-snug truncate">{original}</p>
                      )}
                    </div>
                    {changed && <span className="flex-shrink-0 w-1.5 h-1.5 rounded-full bg-[#f59e0b] mt-1" />}
                  </div>
                </div>
              );
            })}
            {!hasExec && !opsChanges && (
              <p className="text-[11px] text-[#bfc4cc] [font-family:'Inter',Helvetica] italic">Click Edit to propose changes</p>
            )}
          </div>
        )}

        {/* Sample & Execution — pre-sales view */}
        {clubId === "sample-execution" && !isOpsComparable && (
          hasExec ? (
            <>
              <SummaryRow icon="🔢" text={secs["Sample"]?.summary} />
              <SummaryRow icon="📊" text={secs["Quota Builder"]?.summary} />
              <SummaryRow icon="📅" text={secs["Timeline"]?.summary} />
              {feasText && feasText !== "—" && (
                <div className="flex items-center gap-1.5 pt-0.5">
                  <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: feasDot[feasStatus] }} />
                  <span className="text-[11px] [font-family:'Inter',Helvetica] font-semibold" style={{ color: feasDot[feasStatus] }}>
                    {feasLabel[feasStatus]}
                  </span>
                  <span className="text-[11px] [font-family:'Inter',Helvetica] text-[#9ca3af] truncate">— {feasText}</span>
                </div>
              )}
            </>
          ) : (
            <p className="text-[11px] text-[#bfc4cc] [font-family:'Inter',Helvetica] italic">No execution details yet — click Edit to fill in</p>
          )
        )}

        {/* Commercials — ops compare view */}
        {clubId === "commercials" && isOpsComparable && (
          <div className="space-y-2">
            {([ ["💰","CPI"], ["📋","Fees"], ["📈","Totals"] ] as [string, ComponentType][]).map(([icon, type]) => {
              const original = secs[type]?.summary;
              const proposed = opsChanges?.[type];
              const changed  = proposed !== undefined && proposed !== original;
              if (!original && !proposed) return null;
              return (
                <div key={type} className={`rounded-lg px-2.5 py-1.5 ${changed ? "bg-[#fffbeb] border border-[#fde68a]" : ""}`}>
                  <div className="flex items-start gap-1.5">
                    <span className="text-[11px] flex-shrink-0">{icon}</span>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      {changed ? (
                        <>
                          <p className="text-[11px] [font-family:'Inter',Helvetica] text-[#dc2626] line-through leading-snug truncate">{original}</p>
                          <p className="text-[11px] [font-family:'Inter',Helvetica] text-[#166534] font-medium leading-snug truncate">{proposed}</p>
                        </>
                      ) : (
                        <p className="text-[12px] [font-family:'Inter',Helvetica] text-[#374151] leading-snug truncate">{original}</p>
                      )}
                    </div>
                    {changed && <span className="flex-shrink-0 w-1.5 h-1.5 rounded-full bg-[#f59e0b] mt-1" />}
                  </div>
                </div>
              );
            })}
            {!secs["CPI"]?.summary && !secs["Fees"]?.summary && !secs["Totals"]?.summary && !opsChanges?.["CPI"] && (
              <p className="text-[11px] text-[#bfc4cc] [font-family:'Inter',Helvetica] italic">Click Propose to add commercial details</p>
            )}
          </div>
        )}

        {/* Commercials — pre-sales view */}
        {clubId === "commercials" && !isOpsComparable && (
          secs["CPI"]?.summary || secs["Fees"]?.summary || secs["Totals"]?.summary ? (
            <>
              {secs["CPI"]?.summary    && <SummaryRow icon="💰" text={secs["CPI"]?.summary} />}
              {secs["Fees"]?.summary   && <SummaryRow icon="📋" text={secs["Fees"]?.summary} />}
              {secs["Totals"]?.summary && <SummaryRow icon="📈" text={secs["Totals"]?.summary} />}
            </>
          ) : (
            <p className="text-[11px] text-[#bfc4cc] [font-family:'Inter',Helvetica] italic">Cost breakdown will appear here — click Edit to add</p>
          )
        )}
      </div>
    </div>
  );
};

/* ─── Inline diff annotation shown below each form section in clubs 2 & 3 ─── */
const InlineHint = ({
  type, secs, opsChanges, isPreSales, hasDiffCapability,
}: {
  type: ComponentType;
  secs: Record<ComponentType, ScenarioSection>;
  opsChanges?: Partial<Record<ComponentType, string>>;
  isPreSales: boolean;
  hasDiffCapability: boolean;
}) => {
  if (!hasDiffCapability) return null;
  const original = secs[type]?.summary;
  const proposed = opsChanges?.[type];
  const changed  = proposed !== undefined && proposed !== original;
  if (!changed) return null;

  if (!isPreSales) {
    // Ops: show what the original value was
    return (
      <div className="mt-2 flex items-center gap-1.5 px-2.5 py-1.5 bg-[#fef9c3] border border-[#fde68a] rounded-lg">
        <svg width="9" height="9" viewBox="0 0 12 12" fill="none" className="flex-shrink-0 text-[#92400e]"><path d="M6 2v4l2.5 2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/><circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1.3"/></svg>
        <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#92400e] leading-snug">
          <span className="font-semibold">Original:</span> {original || "—"}
        </p>
      </div>
    );
  } else {
    // Pre-sales: show what ops has proposed
    return (
      <div className="mt-2 flex items-center gap-1.5 px-2.5 py-1.5 bg-[#dcfce7] border border-[#86efac] rounded-lg">
        <svg width="9" height="9" viewBox="0 0 12 12" fill="none" className="flex-shrink-0 text-[#166534]"><path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
        <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#166534] leading-snug">
          <span className="font-semibold">Ops proposed:</span> {proposed}
        </p>
      </div>
    );
  }
};

/* ─── Commercials form sections — wired to onSummaryChange ─── */
const CommercialsSections = ({
  clubId, secs, opsChanges, isPreSales, hasDiffCapability, onSummaryChange,
}: {
  clubId: ClubId | null;
  secs: Record<ComponentType, ScenarioSection>;
  opsChanges?: Partial<Record<ComponentType, string>>;
  isPreSales: boolean;
  hasDiffCapability: boolean;
  onSummaryChange: (type: ComponentType, s: string) => void;
}) => {
  const inputCls = "w-full px-3 py-2 rounded-lg border border-[#dcdfe6] text-[12px] [font-family:'Inter',Helvetica] text-[#111] placeholder-[#bfc4cc] outline-none focus:border-[#6100ff] focus:ring-1 focus:ring-[#6100ff]/20 transition-colors bg-white";
  const textareaCls = `${inputCls} resize-none min-h-[80px]`;

  const [cpi, setCpi]       = useState("");
  const [currency, setCurr] = useState("USD");
  const [translation, setTr]= useState("");
  const [scripting, setSc]  = useState("");
  const [incentives, setIn] = useState("");
  const [setup, setSe]      = useState("");
  const [dataProc, setDp]   = useState("");
  const [other, setOt]      = useState("");
  const [total, setTo]      = useState("");
  const [margin, setMa]     = useState("");
  const [notes, setNo]      = useState("");

  const emitCpi   = (c: string, cur: string) => onSummaryChange("CPI", c   ? `CPI: $${c} · ${cur}` : "");
  const emitFees  = (t: string, s: string, i: string, se: string, d: string, o: string) => {
    const total = [t,s,i,se,d,o].reduce((a, v) => a + (parseFloat(v)||0), 0);
    onSummaryChange("Fees", total > 0 ? `Fees: $${total.toLocaleString()} total` : "");
  };
  const emitTotals = (to: string, ma: string) => onSummaryChange("Totals", to ? `Total: $${parseFloat(to).toLocaleString()} · Margin: ${ma || "—"}%` : "");

  const FieldLabel = ({ children }: { children: ReactNode }) => (
    <p className="[font-family:'Inter',Helvetica] font-semibold text-[11px] text-[#374151] mb-1">{children}</p>
  );
  const SectionHead = ({ label }: { label: string }) => (
    <p className="[font-family:'Inter',Helvetica] font-bold text-[10px] uppercase tracking-wider text-[#9ca3af] mb-3">{label}</p>
  );

  if (clubId !== "commercials") return null;
  return (
    <div className="space-y-0">
      <div>
        <SectionHead label="Cost Per Interview (CPI)" />
        <div className="grid grid-cols-2 gap-3">
          <div>
            <FieldLabel>CPI ($ per complete)</FieldLabel>
            <input type="number" className={inputCls} placeholder="e.g. 55" value={cpi}
              onChange={e => { setCpi(e.target.value); emitCpi(e.target.value, currency); }} />
          </div>
          <div>
            <FieldLabel>Currency</FieldLabel>
            <div className="relative">
              <select className={`${inputCls} appearance-none pr-8 cursor-pointer`} value={currency}
                onChange={e => { setCurr(e.target.value); emitCpi(cpi, e.target.value); }}>
                {["USD","GBP","EUR","JPY","AED","SAR"].map(c => <option key={c}>{c}</option>)}
              </select>
              <svg className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#9ca3af]" width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2.5 4.5L6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
          </div>
        </div>
        <InlineHint type="CPI" secs={secs} opsChanges={opsChanges} isPreSales={isPreSales} hasDiffCapability={hasDiffCapability} />
      </div>
      <div className="border-t border-[#f0f2f5] pt-5 mt-5">
        <SectionHead label="Additional Fees" />
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel>Translation / Localisation ($)</FieldLabel>
              <input type="number" className={inputCls} placeholder="e.g. 1200" value={translation}
                onChange={e => { setTr(e.target.value); emitFees(e.target.value,scripting,incentives,setup,dataProc,other); }} />
            </div>
            <div>
              <FieldLabel>Scripting / Programming ($)</FieldLabel>
              <input type="number" className={inputCls} placeholder="e.g. 800" value={scripting}
                onChange={e => { setSc(e.target.value); emitFees(translation,e.target.value,incentives,setup,dataProc,other); }} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel>Incentives / Panel ($)</FieldLabel>
              <input type="number" className={inputCls} placeholder="e.g. 500" value={incentives}
                onChange={e => { setIn(e.target.value); emitFees(translation,scripting,e.target.value,setup,dataProc,other); }} />
            </div>
            <div>
              <FieldLabel>Setup / Project Mgmt ($)</FieldLabel>
              <input type="number" className={inputCls} placeholder="e.g. 400" value={setup}
                onChange={e => { setSe(e.target.value); emitFees(translation,scripting,incentives,e.target.value,dataProc,other); }} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel>Data Processing / Coding ($)</FieldLabel>
              <input type="number" className={inputCls} placeholder="e.g. 300" value={dataProc}
                onChange={e => { setDp(e.target.value); emitFees(translation,scripting,incentives,setup,e.target.value,other); }} />
            </div>
            <div>
              <FieldLabel>Other ($)</FieldLabel>
              <input type="number" className={inputCls} placeholder="e.g. 0" value={other}
                onChange={e => { setOt(e.target.value); emitFees(translation,scripting,incentives,setup,dataProc,e.target.value); }} />
            </div>
          </div>
        </div>
        <InlineHint type="Fees" secs={secs} opsChanges={opsChanges} isPreSales={isPreSales} hasDiffCapability={hasDiffCapability} />
      </div>
      <div className="border-t border-[#f0f2f5] pt-5 mt-5">
        <SectionHead label="Totals & Margin" />
        <div className="grid grid-cols-2 gap-3">
          <div>
            <FieldLabel>Total Project Cost ($)</FieldLabel>
            <input type="number" className={inputCls} placeholder="Auto-calculated" value={total}
              onChange={e => { setTo(e.target.value); emitTotals(e.target.value, margin); }} />
          </div>
          <div>
            <FieldLabel>Margin (%)</FieldLabel>
            <input type="number" className={inputCls} placeholder="e.g. 30" value={margin}
              onChange={e => { setMa(e.target.value); emitTotals(total, e.target.value); }} />
          </div>
        </div>
        <InlineHint type="Totals" secs={secs} opsChanges={opsChanges} isPreSales={isPreSales} hasDiffCapability={hasDiffCapability} />
      </div>
      <div className="border-t border-[#f0f2f5] pt-5 mt-5">
        <SectionHead label="Commercial Notes" />
        <textarea className={textareaCls} placeholder="Pricing context, client discounts, special commercial terms…"
          value={notes} onChange={e => setNo(e.target.value)} />
      </div>
    </div>
  );
};

/* Stable section wrapper — defined outside EditDrawer so React never remounts children */
const DrawerSection = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <p className="[font-family:'Inter',Helvetica] font-bold text-[10px] uppercase tracking-wider text-[#9ca3af] mb-3">{label}</p>
    {children}
  </div>
);

/* ─── Edit Drawer ─── */
const EditDrawer = ({
  clubId, scenario, onSummaryChange, onClose, onSaveProposal, role, opsChanges,
}: {
  clubId: ClubId | null;
  scenario: Scenario;
  onSummaryChange: (type: ComponentType, s: string) => void;
  onClose: () => void;
  onSaveProposal?: () => void;
  role?: AppRole;
  opsChanges?: Partial<Record<ComponentType, string>>;
}) => {
  // no diff-tab state; highlighting is inline

  const titles: Record<ClubId, string> = {
    "study-design":     "Study Design",
    "sample-execution": "Sample & Execution",
    "commercials":      "Commercials & Notes",
  };

  const isPreSales     = role !== "ops";
  const hasDiffCapability = clubId === "sample-execution" || clubId === "commercials";
  const secs = scenario.sections ?? defaultSections();

  /* field definitions for diff panel */
  const diffFields: { type: ComponentType; label: string; icon: string }[] =
    clubId === "sample-execution"
      ? [
          { type: "Sample",        label: "Sample & Completes", icon: "🔢" },
          { type: "Quota Builder", label: "Quota Builder",      icon: "📊" },
          { type: "Timeline",      label: "Timeline",           icon: "📅" },
          { type: "Feasibility",   label: "Feasibility",        icon: "✅" },
        ]
      : clubId === "commercials"
      ? [
          { type: "CPI",           label: "CPI / Cost Notes",   icon: "💰" },
          { type: "Fees",          label: "Additional Fees",     icon: "📋" },
          { type: "Totals",        label: "Total & Margin",      icon: "📈" },
        ]
      : [];

  const hasDiffChanges = diffFields.some(f => {
    const orig = secs[f.type]?.summary;
    const prop = opsChanges?.[f.type];
    return prop !== undefined && prop !== orig;
  });

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/20 transition-opacity duration-200 ${clubId ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
        onClick={onClose}
      />
      {/* Panel */}
      <div
        className="fixed top-0 right-0 h-full z-50 w-[680px] bg-white shadow-2xl flex flex-col border-l border-[#e5e7eb] transition-transform duration-300 ease-out"
        style={{ transform: clubId ? "translateX(0)" : "translateX(100%)" }}
      >
        {/* Drawer header */}
        <div className="px-5 py-4 border-b border-[#e5e7eb] flex items-center justify-between flex-shrink-0 gap-3">
          <div className="min-w-0 flex-1">
            <p className="[font-family:'Inter',Helvetica] font-bold text-[#111] text-sm">
              {isPreSales ? "Edit" : "Propose Changes"} — {clubId ? titles[clubId] : ""}
            </p>
            <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af] mt-0.5 truncate">{scenario.name}</p>
          </div>
          {/* Ops proposal mode badge */}
          {!isPreSales && hasDiffCapability && (
            <span className="flex-shrink-0 flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#ede9fe] border border-[#c4b5fd] text-[11px] [font-family:'Inter',Helvetica] font-medium text-[#5b21b6]">
              <svg width="9" height="9" viewBox="0 0 12 12" fill="none"><path d="M9.5 2.5l2 2L4 12H2v-2L9.5 2.5z" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
              Ops Proposal
            </span>
          )}
          <button onClick={onClose} className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#f0f0f3] text-[#9ca3af] hover:text-[#111] transition-colors">
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
          </button>
        </div>

        {/* Drawer body — all 3 clubs always mounted; shown/hidden via class for state persistence */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {/* Study Design */}
          <div className={clubId === "study-design" ? "space-y-6" : "hidden"}>
            <DrawerSection label="Methodology & Mode">
              <MethodologySection defaultMethodology={scenario.methodology} onChange={s => onSummaryChange("Methodology", s)} seed={scenario.seed?.Methodology} />
            </DrawerSection>
            <div className="border-t border-[#f0f2f5] pt-5">
              <DrawerSection label="Audience & Target Group">
                <AudienceSection onChange={s => onSummaryChange("Audience", s)} seed={scenario.seed?.Audience} />
              </DrawerSection>
            </div>
            <div className="border-t border-[#f0f2f5] pt-5">
              <DrawerSection label="Incidence & Qualification">
                <IncidenceSection onChange={s => onSummaryChange("Incidence", s)} seed={scenario.seed?.Incidence} />
              </DrawerSection>
            </div>
            <div className="border-t border-[#f0f2f5] pt-5">
              <DrawerSection label="LOI & Interview Length">
                <LOISection onChange={s => onSummaryChange("LOI", s)} seed={scenario.seed?.LOI} />
              </DrawerSection>
            </div>
            <div className="border-t border-[#f0f2f5] pt-5">
              <DrawerSection label="Geography">
                <GeographySection onChange={s => onSummaryChange("Geography", s)} seed={scenario.seed?.Geography} />
              </DrawerSection>
            </div>
          </div>

          {/* Sample & Execution */}
          <div className={clubId === "sample-execution" ? "space-y-6" : "hidden"}>
            <DrawerSection label="Sample & Completes">
              <SampleSection onChange={s => onSummaryChange("Sample", s)} seed={scenario.seed?.Sample} />
              <InlineHint type="Sample" secs={secs} opsChanges={opsChanges} isPreSales={isPreSales} hasDiffCapability={hasDiffCapability} />
            </DrawerSection>
            <div className="border-t border-[#f0f2f5] pt-5">
              <DrawerSection label="Quota Builder">
                <QuotaBuilderSection onChange={s => onSummaryChange("Quota Builder", s)} seed={scenario.seed?.["Quota Builder"]} />
                <InlineHint type="Quota Builder" secs={secs} opsChanges={opsChanges} isPreSales={isPreSales} hasDiffCapability={hasDiffCapability} />
              </DrawerSection>
            </div>
            <div className="border-t border-[#f0f2f5] pt-5">
              <DrawerSection label="Timeline">
                <TimelineSection onChange={s => onSummaryChange("Timeline", s)} seed={scenario.seed?.Timeline} />
                <InlineHint type="Timeline" secs={secs} opsChanges={opsChanges} isPreSales={isPreSales} hasDiffCapability={hasDiffCapability} />
              </DrawerSection>
            </div>
            <div className="border-t border-[#f0f2f5] pt-5">
              <DrawerSection label="Feasibility">
                <FeasibilitySection onChange={s => onSummaryChange("Feasibility", s)} seed={scenario.seed?.Feasibility} />
                <InlineHint type="Feasibility" secs={secs} opsChanges={opsChanges} isPreSales={isPreSales} hasDiffCapability={hasDiffCapability} />
              </DrawerSection>
            </div>
          </div>

          {/* Commercials — wired to data model via onSummaryChange */}
          <CommercialsSections
            clubId={clubId}
            secs={secs}
            opsChanges={opsChanges}
            isPreSales={isPreSales}
            hasDiffCapability={hasDiffCapability}
            onSummaryChange={onSummaryChange}
          />
        </div>

        {/* Drawer footer */}
        <div className="px-5 py-4 border-t border-[#e5e7eb] flex items-center justify-between gap-2 flex-shrink-0">
          <span className="[font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af]">
            {hasDiffCapability && hasDiffChanges
              ? `${diffFields.filter(f => opsChanges?.[f.type] !== undefined && opsChanges?.[f.type] !== secs[f.type]?.summary).length} change${diffFields.filter(f => opsChanges?.[f.type] !== undefined && opsChanges?.[f.type] !== secs[f.type]?.summary).length !== 1 ? "s" : ""} proposed`
              : ""}
          </span>
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="px-4 py-2 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium border border-[#dcdfe6] text-[#111] hover:bg-[#f8f9fb] transition-colors">
              Cancel
            </button>
            <button
              onClick={() => {
                if (!isPreSales && hasDiffCapability && onSaveProposal) {
                  onSaveProposal();
                } else {
                  onClose();
                }
              }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs [font-family:'Inter',Helvetica] font-semibold bg-[#6100ff] hover:bg-[#4b00cc] text-white transition-colors">
              <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              {!isPreSales && hasDiffCapability ? "Submit Proposal" : "Save & Close"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

/* ─── Send to Ops Modal ─── */
const SendToOpsModal = ({
  scenarioName, onClose, onConfirm,
}: {
  scenarioName: string;
  onClose: () => void;
  onConfirm: (users: OpsUser[]) => void;
}) => {
  const [search, setSearch]       = useState("");
  const [selected, setSelected]   = useState<string[]>([]);
  const filtered = OPS_USERS.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.role.toLowerCase().includes(search.toLowerCase())
  );
  const toggle = (id: string) =>
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-[440px] overflow-hidden" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#e5e7eb]">
          <div className="flex items-center justify-between mb-0.5">
            <p className="[font-family:'Inter',Helvetica] font-bold text-[#111] text-sm">Send to Ops</p>
            <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-[#f0f0f3] text-[#9ca3af] hover:text-[#111] transition-colors">
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
            </button>
          </div>
          <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af]">
            Select who should review <strong className="text-[#374151]">{scenarioName}</strong>
          </p>
        </div>

        {/* Search */}
        <div className="px-5 pt-3.5 pb-2">
          <div className="relative">
            <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#9ca3af]" width="13" height="13" viewBox="0 0 16 16" fill="none">
              <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.3"/>
              <path d="M11 11l3 3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
            </svg>
            <input className="w-full pl-8 pr-3 py-2 border border-[#dcdfe6] rounded-lg text-sm [font-family:'Inter',Helvetica] text-[#111] focus:outline-none focus:border-[#6100ff] bg-white placeholder-[#bfc4cc]"
              placeholder="Search by name or role..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        {/* Users list */}
        <div className="px-5 pb-2 space-y-1 max-h-64 overflow-y-auto">
          {filtered.map(u => {
            const active = selected.includes(u.id);
            return (
              <button key={u.id} onClick={() => toggle(u.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors text-left ${active?"bg-[#f0ebff] border border-[#c4b5fd]":"hover:bg-[#f6f8fa] border border-transparent"}`}>
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                  style={{ backgroundColor: u.color }}>
                  {u.initials}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm leading-tight">{u.name}</p>
                  <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af]">{u.role}</p>
                </div>
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${active?"bg-[#6100ff] border-[#6100ff]":"border-[#dcdfe6]"}`}>
                  {active && <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                </div>
              </button>
            );
          })}
          {filtered.length === 0 && (
            <p className="text-center py-4 text-sm text-[#9ca3af] [font-family:'Inter',Helvetica]">No ops users found</p>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-[#e5e7eb] flex items-center justify-between">
          <p className="[font-family:'Inter',Helvetica] text-xs text-[#9ca3af]">
            {selected.length === 0 ? "No one selected" : `${selected.length} person${selected.length !== 1 ? "s" : ""} selected`}
          </p>
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="px-4 py-2 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium border border-[#dcdfe6] text-[#111] hover:bg-[#f8f9fb] transition-colors">Cancel</button>
            <button
              disabled={selected.length === 0}
              onClick={() => { onConfirm(OPS_USERS.filter(u => selected.includes(u.id))); onClose(); }}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs [font-family:'Inter',Helvetica] font-semibold transition-colors ${selected.length>0?"bg-[#2e256a] hover:bg-[#231c58] text-white":"bg-[#f1f2f5] text-[#9ca3af] cursor-not-allowed"}`}>
              <svg width="11" height="11" viewBox="0 0 16 16" fill="none"><path d="M2 8l5 5L14 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              Confirm &amp; Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─── Scenario Card ─── */
const ScenarioCard = ({
  scenario, onToggle, onSummaryChange, onUpdateScenario, onDuplicate, onDelete, role,
}: {
  scenario: Scenario;
  onToggle: () => void;
  onSummaryChange: (type: ComponentType, summary: string) => void;
  onUpdateScenario: (patch: Partial<Scenario>) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  role: AppRole;
}) => {
  const [showSendModal, setShowSendModal] = useState(false);
  const [moreOpen, setMoreOpen]           = useState(false);
  const [drawerClub, setDrawerClub]       = useState<ClubId | null>(null);
  const [opsChanges, setOpsChanges]       = useState<Partial<Record<ComponentType, string>>>({});
  const secs = scenario.sections ?? defaultSections();
  const completedCount = ALL_COMP_TYPES.filter(t => secs[t]?.summary).length;
  const opsChangeCount = Object.keys(opsChanges).filter(k => opsChanges[k as ComponentType] !== secs[k as ComponentType]?.summary).length;

  // What the ClubCards / EditDrawer show for the diff highlights
  // Ops sees submitted + in-progress draft (draft wins); pre-sales sees committed ops changes
  const visibleOpsChanges = role === "ops"
    ? { ...(scenario.submittedOpsChanges ?? {}), ...opsChanges }
    : (scenario.submittedOpsChanges ?? {});
  const hasOpsProposal = role !== "ops" && Object.keys(scenario.submittedOpsChanges ?? {}).length > 0;

  const handleSummaryChange = (type: ComponentType, summary: string) => {
    if (role === "ops" && (drawerClub === "sample-execution" || drawerClub === "commercials")) {
      setOpsChanges(prev => ({ ...prev, [type]: summary }));
    } else {
      onSummaryChange(type, summary);
    }
  };

  const handleSubmitProposal = () => {
    onUpdateScenario({ submittedOpsChanges: { ...(scenario.submittedOpsChanges ?? {}), ...opsChanges }, status: "Ops Responded" });
    setOpsChanges({});
    setDrawerClub(null);
  };

  return (
    <div className={`border rounded-2xl overflow-hidden transition-shadow ${scenario.expanded ? "border-[#dcdfe6] shadow-sm" : "border-[#e5e7eb]"}`}>
      {/* Scenario header */}
      <div className={`flex items-center justify-between px-5 py-4 ${scenario.expanded ? "bg-white border-b border-[#f0f2f5]" : "bg-white"}`}>
        <div className="flex items-center gap-3 min-w-0">
          {/* Collapse toggle */}
          <button onClick={onToggle}
            className="w-7 h-7 rounded-lg bg-[#f6f8fa] hover:bg-[#f0ebff] flex items-center justify-center transition-colors flex-shrink-0">
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none"
              className={`text-[#6b7280] transition-transform ${scenario.expanded ? "rotate-90" : ""}`}>
              <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          {/* Scenario tag */}
          <div className="w-8 h-8 rounded-lg bg-[#2e256a] flex items-center justify-center flex-shrink-0">
            <span className="text-white text-xs font-bold [font-family:'Inter',Helvetica]">{scenario.tag}</span>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm truncate">{scenario.name}</h3>
              <ScenarioBadge status={scenario.status} />
            </div>
            <div className="flex items-center gap-2 mt-0.5 text-[11px] text-[#9ca3af] [font-family:'Inter',Helvetica] flex-wrap">
              <span>{completedCount}/{ALL_COMP_TYPES.length} sections</span>
              {scenario.assignedOps.length > 0 && (
                <>
                  <span>·</span>
                  <span className="flex items-center gap-1">
                    {scenario.assignedOps.map(u => (
                      <span key={u.id} className="flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-medium" style={{ backgroundColor: u.color + "20", color: u.color }}>
                        <span className="w-3.5 h-3.5 rounded-full flex items-center justify-center text-white text-[8px] font-bold" style={{ backgroundColor: u.color }}>{u.initials}</span>
                        {u.name}
                      </span>
                    ))}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Pre-sales: Send to Ops flow */}
          {role !== "ops" && (
            scenario.status !== "Sent to Ops" ? (
              <button onClick={() => setShowSendModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-semibold bg-[#2e256a] hover:bg-[#231c58] text-white transition-colors whitespace-nowrap">
                <svg width="11" height="11" viewBox="0 0 16 16" fill="none"><path d="M14 2L8.5 14l-2-5-5-2L14 2z" stroke="white" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
                Send to Ops
              </button>
            ) : (
              <span className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] [font-family:'Inter',Helvetica] font-medium bg-[#dbeafe] text-[#1e40af]">
                <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                Sent
              </span>
            )
          )}
          {/* Ops: show change count badge if any proposals made */}
          {role === "ops" && opsChangeCount > 0 && (
            <span className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] [font-family:'Inter',Helvetica] font-medium bg-[#fffbeb] border border-[#fde68a] text-[#92400e]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#f59e0b]" />
              {opsChangeCount} change{opsChangeCount !== 1 ? "s" : ""} proposed
            </span>
          )}

          {/* More menu — hidden for ops */}
          {role !== "ops" && (
            <div className="relative">
              <button onClick={() => setMoreOpen(x => !x)}
                className="w-7 h-7 flex items-center justify-center rounded-lg border border-[#dcdfe6] text-[#9ca3af] hover:bg-[#f8f9fb] hover:text-[#111] transition-colors">
                <svg width="13" height="13" viewBox="0 0 16 16" fill="none"><circle cx="4" cy="8" r="1.2" fill="currentColor"/><circle cx="8" cy="8" r="1.2" fill="currentColor"/><circle cx="12" cy="8" r="1.2" fill="currentColor"/></svg>
              </button>
              {moreOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setMoreOpen(false)} />
                  <div className="absolute top-9 right-0 z-40 bg-white border border-[#e5e7eb] rounded-xl shadow-lg py-1 w-44">
                    <button onClick={() => { onDuplicate(); setMoreOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs [font-family:'Inter',Helvetica] text-[#111] hover:bg-[#f6f8fa] transition-colors">
                      <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><rect x="5" y="5" width="9" height="9" rx="1.5" stroke="#6b7280" strokeWidth="1.3"/><path d="M11 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h1" stroke="#6b7280" strokeWidth="1.3" strokeLinecap="round"/></svg>
                      Duplicate
                    </button>
                    <button onClick={() => { onDelete(); setMoreOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs [font-family:'Inter',Helvetica] text-red-500 hover:bg-red-50 transition-colors">
                      <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M3 5h10M6 5V3h4v2M7 8v4M9 8v4M4 5l.8 8h6.4L12 5H4z" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Scenario body — 3 club cards */}
      {scenario.expanded && (
        <div className="p-4 bg-[#fafbfc]">
          {/* Ops: in-progress draft banner */}
          {role === "ops" && opsChangeCount > 0 && (
            <div className="flex items-center gap-2 mb-3 px-3 py-2 bg-[#fffbeb] border border-[#fde68a] rounded-lg">
              <span className="w-2 h-2 rounded-full bg-[#f59e0b] flex-shrink-0" />
              <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#92400e] font-medium">{opsChangeCount} field{opsChangeCount !== 1 ? "s" : ""} changed — open a club to submit</p>
            </div>
          )}
          {/* Pre-sales: Ops has submitted a proposal */}
          {hasOpsProposal && (
            <div className="flex items-center gap-2 mb-3 px-3 py-2 bg-[#faf5ff] border border-[#e0d4ff] rounded-lg">
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none" className="flex-shrink-0"><path d="M8 1l1.8 3.6 4 .6-2.9 2.8.7 4L8 10l-3.6 1.9.7-4L2.2 5.2l4-.6L8 1z" stroke="#6100ff" strokeWidth="1.3" strokeLinejoin="round"/></svg>
              <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#6100ff] font-medium">Ops has proposed changes — highlighted below in each club card</p>
            </div>
          )}
          <div className="grid grid-cols-3 gap-3">
            <ClubCard clubId="study-design"     scenario={scenario} role={role} onEdit={setDrawerClub} opsChanges={visibleOpsChanges} />
            <ClubCard clubId="sample-execution" scenario={scenario} role={role} onEdit={setDrawerClub} opsChanges={visibleOpsChanges} />
            <ClubCard clubId="commercials"      scenario={scenario} role={role} onEdit={setDrawerClub} opsChanges={visibleOpsChanges} />
          </div>
        </div>
      )}

      {/* Edit drawer — always mounted for form-state persistence */}
      <EditDrawer
        clubId={drawerClub}
        scenario={scenario}
        onSummaryChange={handleSummaryChange}
        onClose={() => setDrawerClub(null)}
        onSaveProposal={role === "ops" ? handleSubmitProposal : undefined}
        role={role}
        opsChanges={visibleOpsChanges}
      />

      {showSendModal && (
        <SendToOpsModal
          scenarioName={scenario.name}
          onClose={() => setShowSendModal(false)}
          onConfirm={users => {
            onUpdateScenario({ status: "Sent to Ops", sentToOps: true, assignedOps: users });
          }}
        />
      )}
    </div>
  );
};

/* ─── Version Panel (sidebar) ─── */
const VersionPanel = ({
  versions, activeId, onSelect, onNew,
}: { versions: RFQVersion[]; activeId: string; onSelect: (id: string) => void; onNew: () => void }) => (
  <div className="w-[220px] flex-shrink-0 bg-white border border-[#e5e7eb] rounded-xl overflow-hidden sticky top-4">
    <div className="flex items-center justify-between px-4 py-3 border-b border-[#f0f2f5]">
      <p className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-xs">RFQ Versions</p>
      <button onClick={onNew}
        className="w-6 h-6 rounded-lg bg-[#f0ebff] hover:bg-[#e5daff] flex items-center justify-center transition-colors" title="New version">
        <svg width="11" height="11" viewBox="0 0 18 18" fill="none"><path d="M9 3v12M3 9h12" stroke="#6100ff" strokeWidth="1.6" strokeLinecap="round"/></svg>
      </button>
    </div>
    <div className="py-1">
      {versions.map(v => {
        const c = versionColors[v.status];
        const active = v.id === activeId;
        return (
          <button key={v.id} onClick={() => onSelect(v.id)}
            className={`w-full text-left px-4 py-3 border-l-2 transition-colors ${active?"border-[#6100ff] bg-[#f0ebff]":"border-transparent hover:bg-[#f6f8fa]"}`}>
            <div className="flex items-center justify-between mb-0.5">
              <span className={`[font-family:'Inter',Helvetica] font-semibold text-xs ${active?"text-[#6100ff]":"text-[#111]"}`}>{v.name}</span>
              {v.parent && <svg width="10" height="10" viewBox="0 0 14 14" fill="none"><path d="M7 2v5l3 3" stroke="#9ca3af" strokeWidth="1.2" strokeLinecap="round"/><circle cx="7" cy="7" r="5.5" stroke="#9ca3af" strokeWidth="1.2"/></svg>}
            </div>
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-medium [font-family:'Inter',Helvetica]"
              style={{ backgroundColor: c.bg, color: c.text }}>
              <span className="w-1 h-1 rounded-full" style={{ backgroundColor: c.dot }} />{v.status}
            </span>
            <div className="mt-1 text-[10px] text-[#9ca3af] [font-family:'Inter',Helvetica]">
              <div>{v.updatedAt}</div>
              <div className="truncate">{v.updatedBy}</div>
            </div>
          </button>
        );
      })}
    </div>
  </div>
);

/* ─── Per-RFP scenario seed data ─── */
const KSA_QUOTA_ROWS: QuotaBuilderRow[] = [
  { group:"Audience",  category:"Founders / Co-founders / C-level (CEO, COO, CFO)",             split:"~40%",     feasible:200, cpi:58 },
  { group:"Audience",  category:"Investors (VC, PE, Family Offices, SWF, Asset Managers)",       split:"~40%",     feasible:200, cpi:65 },
  { group:"Audience",  category:"Ecosystem Enablers (Gov, Accelerators, Legal, Consulting)",     split:"~20%",     feasible:100, cpi:52 },
  { group:"Geography", category:"KSA",                                                           split:"≥50%",     feasible:250, cpi:55 },
  { group:"Geography", category:"MENA ex-KSA (UAE, Qatar, Kuwait, Bahrain, Oman, Turkey)",       split:"≥10%",     feasible:50,  cpi:50 },
  { group:"Geography", category:"North America (US, Canada)",                                    split:"≥10%",     feasible:50,  cpi:48 },
  { group:"Geography", category:"APAC (SG, CN, IN, JP, KR, AU, NZ)",                            split:"≥10%",     feasible:50,  cpi:52 },
  { group:"Geography", category:"Europe (UK, FR, DE, NL, CH, IT, LU)",                          split:"Flexible", feasible:150, cpi:45 },
];

const PHYS_US_ROWS: QuotaBuilderRow[] = [
  { group:"Rheumatology", category:"CoE / Academic",  split:"Fixed",  feasible:59,  cpi:120 },
  { group:"Rheumatology", category:"Community",        split:"Fixed",  feasible:59,  cpi:95  },
  { group:"Nephrology",   category:"CoE / Academic",  split:"Fixed",  feasible:21,  cpi:140 },
  { group:"Nephrology",   category:"Community",        split:"Fixed",  feasible:21,  cpi:110 },
];
const PHYS_EU5_ROWS: QuotaBuilderRow[] = [
  { group:"Rheumatology", category:"CoE / Academic",  split:"Fixed",  feasible:30,  cpi:130 },
  { group:"Rheumatology", category:"Community",        split:"Fixed",  feasible:30,  cpi:105 },
  { group:"Nephrology",   category:"CoE / Academic",  split:"Fixed",  feasible:10,  cpi:155 },
  { group:"Nephrology",   category:"Community",        split:"Fixed",  feasible:10,  cpi:120 },
];
const PHYS_JP_ROWS: QuotaBuilderRow[] = [
  { group:"Rheumatology", category:"CoE Only",         split:"Fixed",  feasible:20,  cpi:175 },
  { group:"Nephrology",   category:"CoE Only",          split:"Fixed",  feasible:10,  cpi:200 },
];
const PHYS_CN_ROWS: QuotaBuilderRow[] = [
  { group:"Rheumatology", category:"CoE Only",         split:"Fixed",  feasible:20,  cpi:180 },
  { group:"Nephrology",   category:"CoE Only",          split:"Fixed",  feasible:10,  cpi:210 },
];

const HOTEL_QUOTA_ROWS: QuotaBuilderRow[] = [
  { group:"Brand Split",  category:"Hilton Customers",                  split:"80%",   feasible:1600, cpi:18 },
  { group:"Brand Split",  category:"Non-Hilton Customers",              split:"20%",   feasible:400,  cpi:20 },
  { group:"Hard Quota",   category:"Business Travelers",                split:"≥30%",  feasible:600,  cpi:22 },
  { group:"Hard Quota",   category:"Hilton Honors Gold / Diamond",      split:"≥10%",  feasible:200,  cpi:25 },
  { group:"Hard Quota",   category:"Stay Duration: 4–7 nights",         split:"≥15%",  feasible:300,  cpi:20 },
  { group:"Age",          category:"18–34",                             split:"~20%",  feasible:400,  cpi:18 },
  { group:"Age",          category:"35–49",                             split:"~20%",  feasible:400,  cpi:18 },
  { group:"Age",          category:"50–64",                             split:"~20%",  feasible:400,  cpi:19 },
  { group:"Age",          category:"65+",                               split:"~20%",  feasible:400,  cpi:20 },
  { group:"Region",       category:"Northeast",                         split:"~15%",  feasible:300,  cpi:19 },
  { group:"Region",       category:"Midwest",                           split:"~18%",  feasible:360,  cpi:18 },
  { group:"Region",       category:"South",                             split:"~27%",  feasible:540,  cpi:17 },
  { group:"Region",       category:"West",                              split:"~20%",  feasible:400,  cpi:19 },
  { group:"Income",       category:"Under $50k",                        split:"~10%",  feasible:200,  cpi:16 },
  { group:"Income",       category:"$50k–$99k",                         split:"~25%",  feasible:500,  cpi:18 },
  { group:"Income",       category:"$100k–$149k",                       split:"~20%",  feasible:400,  cpi:20 },
  { group:"Income",       category:"$150k+",                            split:"~25%",  feasible:500,  cpi:22 },
];

const RFP_SCENARIOS_MAP: Record<string, Scenario[]> = {
  "RFP-2025-101": [
    {
      id:"s1", tag:"S1", name:"Core Study Design — KSA Investment & Expansion",
      status:"Draft", methodology:"CAWI", expanded:true, sentToOps:false, assignedOps:[],
      seed: {
        Methodology:   { panelType:["B2B"], devices:["Web"] },
        Audience:      { target:"Founders / C-level · Investors (VC, PE, SWF, AM) · Ecosystem Enablers", objective:"Quantify expansion intent and barriers toward Saudi Arabia across 5 geographies." },
        Incidence:     { ir:"20", criteria:"Must have made or seriously considered a KSA investment or expansion decision. Company/org must already operate in KSA OR have actively evaluated KSA entry." },
        LOI:           { loiMin:"12", loiMax:"15", langs:["English","Arabic"] },
        Geography:     { market:"KSA, UAE, Qatar, UK, France, Germany, US, Canada, Singapore, Japan", breakdown:"KSA ≥50% · MENA ex-KSA ≥10% · North America ≥10% · APAC ≥10% · Europe flexible" },
        "Quota Builder":{ rows:KSA_QUOTA_ROWS, fileName:"ksa_quota_grid_v1.xlsx", uploadDate:"Apr 9, 2025" },
        Sample:        { n:"500", ir:"20", oversample:"10" },
        Timeline:      { days:"15 business days", milestones:"Day 1: Soft launch · Day 5: Mid-check (target 200) · Day 12: Final push · Day 15: Close + data export" },
        Feasibility:   { availability:"Good depth in MENA and North America. APAC markets (JP, KR) may require panel extension.", issues:"KSA panel may need local partner. Investor/PE sub-segment is inherently low-incidence.", notes:"Overrepresentation of KSA (≥50%) is a hard requirement. Europe quota absorbs any flexible remainder." },
      },
      sections: seededSections({
        "Methodology":   "CAWI · B2B Panel · Web",
        "Audience":      "Founders / C-level · Investors · Ecosystem Enablers",
        "Incidence":     "IR: ~20%",
        "LOI":           "12–15 min · EN + AR",
        "Geography":     "KSA, MENA, Europe, North America, APAC (20+ markets)",
        "Quota Builder": "8 rows · KSA ≥250 · Founders ≈200 · Investors ≈200",
        "Sample":        "n = 500 completes",
        "Timeline":      "15 business days",
        "Feasibility":   "Good depth in MENA; APAC may need extension",
      }),
    },
  ],

  "RFP-2025-102": [
    {
      id:"s1", tag:"S1", name:"US — Rheumatology & Nephrology",
      status:"Draft", methodology:"CAWI", expanded:true, sentToOps:false, assignedOps:[],
      seed: {
        Methodology:   { panelType:["Healthcare"], devices:["Web"] },
        Audience:      { target:"Practicing Physicians — Rheumatology & Nephrology", objective:"Assess treatment patterns, awareness & market positioning for CAR-T and T-cell engager therapies." },
        Incidence:     { ir:"12", criteria:"Rheumatologists managing >120 SLE patients/year OR Nephrologists managing >85 LN patients/year. Must be familiar with CAR-T or T-cell engager therapies. CoE/Academic OR Community practice." },
        LOI:           { loiMin:"15", loiMax:"15", langs:["English"] },
        Geography:     { market:"United States", sampleType:"Panel", breakdown:"Proprietary panels only. No river sampling." },
        "Quota Builder":{ rows:PHYS_US_ROWS, fileName:"physicians_us_quota_v1.xlsx", uploadDate:"Apr 8, 2025" },
        Sample:        { n:"160", ir:"12", oversample:"15" },
        Timeline:      { days:"15 business days", milestones:"Day 1: Soft launch · Day 7: Mid-check (target 80) · Day 12: Final push · Day 15: Close" },
        Feasibility:   { availability:"Good supply for Rheumatologists. Nephrologists will be challenging due to specialty volume requirements.", issues:"Nefrologist sub-segment (>85 LN patients/yr) will drive longest fielding. Proprietary-only requirement restricts supply.", notes:"Attention checks + speeder removal (< 1/3 median LOI) mandatory. Straightlining flag required." },
      },
      sections: seededSections({
        "Methodology":   "CAWI · Healthcare Panel · Web",
        "Audience":      "Rheumatologists & Nephrologists — US",
        "Incidence":     "IR: ~12%",
        "LOI":           "15–15 min",
        "Geography":     "United States",
        "Quota Builder": "4 rows · Rheum 118 · Neph 42",
        "Sample":        "n = 160 completes",
        "Timeline":      "15 business days",
        "Feasibility":   "Nephrology supply will be challenging",
      }),
    },
    {
      id:"s2", tag:"S2", name:"EU5 — Rheumatology & Nephrology",
      status:"Draft", methodology:"CAWI", expanded:false, sentToOps:false, assignedOps:[],
      seed: {
        Methodology:   { panelType:["Healthcare"], devices:["Web"] },
        Audience:      { target:"Practicing Physicians — Rheumatology & Nephrology", objective:"EU5 physician sentiment on CAR-T and T-cell engager therapies." },
        Incidence:     { ir:"10", criteria:"Same eligibility as US: SLE/LN volume criteria + CAR-T/T-cell engager familiarity." },
        LOI:           { loiMin:"15", loiMax:"15", langs:["English","German","French","Spanish","Italian"] },
        Geography:     { market:"Germany, France, Spain, Italy, UK", sampleType:"Panel", breakdown:"~20 completes per country per specialty setting." },
        "Quota Builder":{ rows:PHYS_EU5_ROWS, fileName:"physicians_eu5_quota_v1.xlsx", uploadDate:"Apr 8, 2025" },
        Sample:        { n:"80", ir:"10", oversample:"15" },
        Timeline:      { days:"15 business days", milestones:"Day 1: Soft launch · Day 7: Mid-check · Day 15: Close" },
        Feasibility:   { availability:"Moderate. France and Germany have good supply; Spain and Italy may require extension.", issues:"Multi-language programming will add cost and time. UK post-Brexit panel access fine.", notes:"Language validation required for all non-English markets." },
      },
      sections: seededSections({
        "Methodology":   "CAWI · Healthcare Panel · Web",
        "Audience":      "Rheumatologists & Nephrologists — EU5",
        "Incidence":     "IR: ~10%",
        "LOI":           "15–15 min · 5 languages",
        "Geography":     "DE, FR, ES, IT, UK",
        "Quota Builder": "4 rows · Rheum 60 · Neph 20",
        "Sample":        "n = 80 completes",
        "Timeline":      "15 business days",
        "Feasibility":   "Moderate — Spain/Italy may need extension",
      }),
    },
    {
      id:"s3", tag:"S3", name:"Japan — Rheumatology & Nephrology (CoE Only)",
      status:"Draft", methodology:"CAWI", expanded:false, sentToOps:false, assignedOps:[],
      seed: {
        Methodology:   { panelType:["Healthcare"], devices:["Web"] },
        Audience:      { target:"Practicing Physicians — Rheumatology & Nephrology (CoE Only)", objective:"Japan CoE physician landscape for CAR-T and T-cell engager therapies." },
        Incidence:     { ir:"8", criteria:"Same eligibility as US. CoE/Academic setting ONLY. No community physicians." },
        LOI:           { loiMin:"15", loiMax:"15", langs:["Japanese"] },
        Geography:     { market:"Japan", sampleType:"Panel", breakdown:"CoE institutions only (national cancer centers, university hospitals)." },
        "Quota Builder":{ rows:PHYS_JP_ROWS, fileName:"physicians_japan_quota_v1.xlsx", uploadDate:"Apr 8, 2025" },
        Sample:        { n:"30", ir:"8", oversample:"20" },
        Timeline:      { days:"15 business days", milestones:"Day 1: Soft launch · Day 15: Close" },
        Feasibility:   { availability:"Limited. Japan CoE panel access requires strong local partner.", issues:"CoE-only restriction significantly limits panel pool. Japanese-language survey programming required.", notes:"Local panel partner mandatory. Consider extending to 18 business days if needed." },
      },
      sections: seededSections({
        "Methodology":   "CAWI · Healthcare Panel · Web",
        "Audience":      "Rheumatologists & Nephrologists — Japan CoE",
        "Incidence":     "IR: ~8%",
        "LOI":           "15–15 min · Japanese",
        "Geography":     "Japan (CoE institutions only)",
        "Quota Builder": "2 rows · Rheum 20 · Neph 10",
        "Sample":        "n = 30 completes",
        "Timeline":      "15 business days",
        "Feasibility":   "Limited panel — local partner required",
      }),
    },
    {
      id:"s4", tag:"S4", name:"China — Rheumatology & Nephrology (CoE Only)",
      status:"Draft", methodology:"CAWI", expanded:false, sentToOps:false, assignedOps:[],
      seed: {
        Methodology:   { panelType:["Healthcare"], devices:["Web"] },
        Audience:      { target:"Practicing Physicians — Rheumatology & Nephrology (CoE Only)", objective:"China CoE physician landscape for CAR-T and T-cell engager therapies." },
        Incidence:     { ir:"7", criteria:"Same eligibility as US. CoE/Academic setting ONLY. Tier-1 and Tier-2 city hospitals." },
        LOI:           { loiMin:"15", loiMax:"15", langs:["Chinese"] },
        Geography:     { market:"China", sampleType:"Panel", breakdown:"Tier-1 cities (Beijing, Shanghai, Guangzhou) + Tier-2 hospitals." },
        "Quota Builder":{ rows:PHYS_CN_ROWS, fileName:"physicians_china_quota_v1.xlsx", uploadDate:"Apr 8, 2025" },
        Sample:        { n:"30", ir:"7", oversample:"20" },
        Timeline:      { days:"15 business days", milestones:"Day 1: Soft launch · Day 15: Close" },
        Feasibility:   { availability:"Strict. China requires a local licensed panel partner (PIPL compliance).", issues:"CAR-T familiarity criteria may be very restrictive in China where access is limited. Verify with local partner.", notes:"PIPL data compliance required. Survey must be hosted on China-compliant infrastructure." },
      },
      sections: seededSections({
        "Methodology":   "CAWI · Healthcare Panel · Web",
        "Audience":      "Rheumatologists & Nephrologists — China CoE",
        "Incidence":     "IR: ~7%",
        "LOI":           "15–15 min · Mandarin",
        "Geography":     "China (CoE Tier-1 & Tier-2 hospitals)",
        "Quota Builder": "2 rows · Rheum 20 · Neph 10",
        "Sample":        "n = 30 completes",
        "Timeline":      "15 business days",
        "Feasibility":   "Strict — PIPL compliance + local partner",
      }),
    },
  ],

  "RFP-2025-103": [
    {
      id:"s1", tag:"S1", name:"Main Study — US Hotel Traveler Behavior (Conjoint)",
      status:"Draft", methodology:"CAWI", expanded:true, sentToOps:false, assignedOps:[],
      seed: {
        Methodology:   { panelType:["B2C"], devices:["Web","Mobile"] },
        Audience:      { target:"US Adults 18+, stayed in hotel in past 12 months, primary booking decision-maker", objective:"Understand hotel booking drivers, WTP, and conjoint-based preference modelling for Hilton vs. competitive set." },
        Incidence:     { ir:"45", criteria:"Must have stayed in a hotel (any brand) in past 12 months. Must be primary or joint decision-maker for hotel bookings. Hilton quota: must have stayed at a Hilton brand property at least once." },
        LOI:           { loiMin:"25", loiMax:"25", langs:["English"] },
        Geography:     { market:"United States", sampleType:"Panel", breakdown:"Northeast ~15% · Midwest ~18% · South ~27% · West ~20%" },
        "Quota Builder":{ rows:HOTEL_QUOTA_ROWS, fileName:"hotel_traveler_quota_v2.xlsx", uploadDate:"Apr 9, 2025" },
        Sample:        { n:"2000", ir:"45", oversample:"12" },
        Timeline:      { days:"10 business days", milestones:"Day 1: Soft launch (Hilton panel first) · Day 3: Non-Hilton open · Day 7: Mid-check (target 1200) · Day 10: Close + DQ flag review" },
        Feasibility:   { availability:"Good B2C supply in US. Hilton sub-panel should be sourced via loyalty program list if possible.", issues:"25-min LOI is high for B2C and will impact dropout rate and CPI. Large N (2,000) with Hard quotas creates fielding risk.", notes:"Proprietary panels only. Attention + incoherence checks mandatory. Speeder removal (< 5 min). Conjoint block randomisation must be verified pre-launch." },
      },
      sections: seededSections({
        "Methodology":   "CAWI · B2C Panel · Web + Mobile",
        "Audience":      "US Adults 18+ · Hotel stayers · Booking decision-maker",
        "Incidence":     "IR: ~45%",
        "LOI":           "25–25 min",
        "Geography":     "United States (4 regions balanced)",
        "Quota Builder": "17 rows · Hilton 1600 · Non-Hilton 400",
        "Sample":        "n = 2000 completes",
        "Timeline":      "10 business days",
        "Feasibility":   "High LOI + large N = fielding risk",
      }),
    },
  ],
};

/* ─── 3-dots version menu (must live outside RFQTabContent to satisfy Rules of Hooks) ─── */
const VersionMoreMenu = ({ isDraft, onNewVersion }: { isDraft: boolean; onNewVersion: () => void }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen(p => !p)}
        className="flex items-center justify-center w-8 h-8 rounded-lg border border-[#dcdfe6] bg-white text-[#6b7280] hover:bg-[#f8f9fb] hover:text-[#111] transition-colors"
      >
        <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
          <circle cx="8" cy="3.5" r="1.3"/>
          <circle cx="8" cy="8"   r="1.3"/>
          <circle cx="8" cy="12.5" r="1.3"/>
        </svg>
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-9 z-50 bg-white border border-[#e5e7eb] rounded-xl shadow-xl w-44 py-1 overflow-hidden">
            {isDraft && (
              <button
                onClick={() => { setOpen(false); }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-[12px] [font-family:'Inter',Helvetica] text-[#111] hover:bg-[#f5f3ff] transition-colors"
              >
                <svg width="12" height="12" viewBox="0 0 14 14" fill="none"><path d="M9.5 2.5l2 2L4 12H2v-2L9.5 2.5z" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
                Edit RFQ
              </button>
            )}
            <button
              onClick={() => { setOpen(false); onNewVersion(); }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-[12px] [font-family:'Inter',Helvetica] text-[#111] hover:bg-[#f5f3ff] transition-colors"
            >
              <svg width="12" height="12" viewBox="0 0 14 14" fill="none"><rect x="2" y="2" width="10" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.3"/><path d="M5 2v10M2 5h3M2 9h3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>
              Duplicate Version
            </button>
          </div>
        </>
      )}
    </div>
  );
};

/* ─── Main exported component ─── */
export type AppRole = "pre-sales" | "ops";

export const RFQTabContent = ({ rfpId, role = "pre-sales" }: { rfpId: string; role?: AppRole }) => {
  const [, navigate] = useLocation();
  const [versions, setVersions]          = useState<RFQVersion[]>(initVersions);
  const [activeVersionId, setActive]     = useState("v2");
  const [scenarios, setScenarios]        = useState<Scenario[]>(RFP_SCENARIOS_MAP[rfpId] ?? initScenarios);
  const [showViewChanges, setShowVCModal] = useState(false);

  const activeVersion = versions.find(v => v.id === activeVersionId)!;

  const addVersion = () => {
    const newId = `v${versions.length + 1}`;
    setVersions(prev => [
      { id: newId, name: `RFQ v${versions.length + 1}`, status: "Draft", updatedAt: "Just now", updatedBy: "James Miller", parent: activeVersionId },
      ...prev,
    ]);
    setActive(newId);
  };

  const updateScenario = (id: string, patch: Partial<Scenario>) =>
    setScenarios(prev => prev.map(s => s.id === id ? { ...s, ...patch } : s));

  const toggleScenario = (id: string) =>
    setScenarios(prev => prev.map(s => s.id === id ? { ...s, expanded: !s.expanded } : s));

  const toggleSection = (scenarioId: string, type: ComponentType) =>
    setScenarios(prev => prev.map(s => {
      if (s.id !== scenarioId) return s;
      const existing = s.sections?.[type] ?? { expanded: false, summary: "" };
      return { ...s, sections: { ...defaultSections(), ...s.sections, [type]: { ...existing, expanded: !existing.expanded } } };
    }));

  const updateSummary = (scenarioId: string, type: ComponentType, summary: string) =>
    setScenarios(prev => prev.map(s => {
      if (s.id !== scenarioId) return s;
      const existing = s.sections?.[type] ?? { expanded: true, summary: "" };
      return { ...s, sections: { ...defaultSections(), ...s.sections, [type]: { ...existing, summary } } };
    }));

  const dupScenario = (id: string) => {
    const src = scenarios.find(s => s.id === id)!;
    const n   = scenarios.length + 1;
    setScenarios(prev => [...prev, {
      ...src, id:`s${Date.now()}`, tag:`S${n}`, name:`${src.name} (Copy)`,
      status:"Draft", sentToOps:false, assignedOps:[], expanded:true,
    }]);
  };
  const delScenario = (id: string) => setScenarios(prev => prev.filter(s => s.id !== id));

  const newScenario = () => {
    const n = scenarios.length + 1;
    setScenarios(prev => [...prev, {
      id:`s${Date.now()}`, tag:`S${n}`,
      name:`Scenario ${n}`, status:"Draft",
      methodology: null, expanded:true,
      sentToOps:false, assignedOps:[],
      sections: defaultSections(),
    }]);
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
                <span>Updated {activeVersion.updatedAt}</span><span>·</span>
                <span>{activeVersion.updatedBy}</span><span>·</span>
                <span>{scenarios.length} scenario{scenarios.length !== 1 ? "s" : ""}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap justify-end">
              {role === "ops" ? (
                <>
                  <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#ede9fe] border border-[#c4b5fd] text-[11px] [font-family:'Inter',Helvetica] text-[#5b21b6] font-medium">
                    <svg width="9" height="9" viewBox="0 0 10 10" fill="none"><circle cx="5" cy="5" r="4" stroke="#7c3aed" strokeWidth="1.2"/><path d="M5 3v2.5M5 7h.01" stroke="#7c3aed" strokeWidth="1.2" strokeLinecap="round"/></svg>
                    Ops Proposal Mode
                  </span>
                  <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-semibold bg-[#2e256a] hover:bg-[#231c58] text-white transition-colors whitespace-nowrap">
                    <svg width="11" height="11" viewBox="0 0 18 18" fill="none"><path d="M14 2L8.5 14l-2-5-5-2L14 2z" stroke="white" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    Submit Proposal
                  </button>
                </>
              ) : (
                <>
                  {activeVersion.status !== "Draft" && (
                    <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#f8f9fb] border border-[#e5e7eb] text-[11px] [font-family:'Inter',Helvetica] text-[#6b7280]">
                      <svg width="11" height="11" viewBox="0 0 14 14" fill="none"><rect x="2" y="6" width="10" height="7" rx="1.5" stroke="#9ca3af" strokeWidth="1.2"/><path d="M4.5 6V4a2.5 2.5 0 0 1 5 0v2" stroke="#9ca3af" strokeWidth="1.2" strokeLinecap="round"/></svg>
                      Read-only
                    </span>
                  )}
                  {/* 3-dots version menu */}
                  <VersionMoreMenu isDraft={activeVersion.status === "Draft"} onNewVersion={addVersion} />
                  {/* Create Scenario — hidden for ops */}
                  {role !== "ops" && (
                    <button onClick={newScenario}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium bg-white border border-[#dcdfe6] text-[#111] hover:bg-[#f8f9fb] transition-colors whitespace-nowrap">
                      <svg width="11" height="11" viewBox="0 0 18 18" fill="none"><path d="M9 3v12M3 9h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
                      Create Scenario
                    </button>
                  )}
                  {activeVersion.status === "Draft" ? (
                    <button className="px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-semibold bg-[#2e256a] hover:bg-[#231c58] text-white transition-colors whitespace-nowrap">Finalize Version</button>
                  ) : (
                    <button onClick={addVersion} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-semibold bg-[#2e256a] hover:bg-[#231c58] text-white transition-colors whitespace-nowrap">
                      <svg width="11" height="11" viewBox="0 0 18 18" fill="none"><path d="M9 3v12M3 9h12" stroke="white" strokeWidth="1.6" strokeLinecap="round"/></svg>
                      Create New Version
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        <>
          {/* Changes Suggested banner — pre-sales only */}
          {role !== "ops" && activeVersion.status === "Changes Suggested" && (
            <div className="flex items-center gap-3 p-3.5 bg-[#fffbeb] border border-[#fcd34d] rounded-xl">
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none" className="flex-shrink-0"><circle cx="10" cy="10" r="9" stroke="#f59e0b" strokeWidth="1.5"/><path d="M10 6v4M10 13h.01" stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round"/></svg>
              <div className="flex-1 min-w-0">
                <p className="[font-family:'Inter',Helvetica] font-semibold text-[#92400e] text-xs">Ops suggested changes on this version</p>
                <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#b45309]">Review highlighted fields and accept or reject each change before creating a new version.</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button onClick={() => setShowVCModal(true)} className="px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium bg-white border border-[#fcd34d] text-[#92400e] hover:bg-[#fffbeb] transition-colors">View Changes</button>
                <button onClick={addVersion} className="px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium bg-[#f59e0b] text-white hover:bg-[#d97706] transition-colors whitespace-nowrap">
                  Accept All &amp; Create v{versions.length + 1}
                </button>
              </div>
            </div>
          )}

          {/* Ops info banner */}
          {role === "ops" && (
            <div className="flex items-center gap-3 p-3.5 bg-[#ede9fe] border border-[#c4b5fd] rounded-xl">
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none" className="flex-shrink-0"><circle cx="10" cy="10" r="9" stroke="#7c3aed" strokeWidth="1.5"/><path d="M10 6v4M10 13h.01" stroke="#7c3aed" strokeWidth="1.5" strokeLinecap="round"/></svg>
              <div className="flex-1 min-w-0">
                <p className="[font-family:'Inter',Helvetica] font-semibold text-[#5b21b6] text-xs">Ops proposal mode</p>
                <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#6d28d9]">Study Design is read-only. Open Sample &amp; Execution or Commercials &amp; Notes to propose changes — they go back to pre-sales for review.</p>
              </div>
            </div>
          )}

          {/* Scenarios section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm">Scenarios</h3>
                <p className="[font-family:'Inter',Helvetica] text-xs text-[#9ca3af] mt-0.5">Each scenario defines a distinct sample configuration.</p>
              </div>
            </div>

            {scenarios.length === 0 ? (
              <div className="flex flex-col items-center py-16 text-center bg-white border border-[#e5e7eb] rounded-xl">
                <div className="w-12 h-12 rounded-xl bg-[#f0ebff] flex items-center justify-center mb-3">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#6100ff" strokeWidth="1.5" strokeLinecap="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
                </div>
                <p className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm mb-1">No scenarios yet</p>
                <p className="[font-family:'Inter',Helvetica] text-xs text-[#9ca3af] max-w-xs mb-4">Create a scenario to start configuring audience, methodology, geography, and sample requirements.</p>
                {role !== "ops" && (
                  <button onClick={newScenario}
                    className="flex items-center gap-2 px-4 py-2 bg-[#6100ff] hover:bg-[#4b00cc] rounded-lg text-white text-xs [font-family:'Inter',Helvetica] font-medium transition-colors">
                    <svg width="12" height="12" viewBox="0 0 18 18" fill="none"><path d="M9 3v12M3 9h12" stroke="white" strokeWidth="1.6" strokeLinecap="round"/></svg>
                    Create Scenario
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {scenarios.map(s => (
                  <ScenarioCard
                    key={s.id}
                    scenario={s}
                    role={role}
                    onToggle={() => toggleScenario(s.id)}
                    onSummaryChange={(type, summary) => updateSummary(s.id, type, summary)}
                    onUpdateScenario={patch => updateScenario(s.id, patch)}
                    onDuplicate={() => dupScenario(s.id)}
                    onDelete={() => delScenario(s.id)}
                  />
                ))}
              </div>
            )}
          </div>
        </>
      </div>

      {showViewChanges && (
        <ViewChangesModal
          onClose={() => setShowVCModal(false)}
          onCreateVersion={() => { addVersion(); setShowVCModal(false); }}
        />
      )}
    </div>
  );
};
