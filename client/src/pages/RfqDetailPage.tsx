import { useState } from "react";
import { useLocation } from "wouter";

/* ─── Types ─── */
type VersionStatus = "Draft" | "Sent to Ops" | "Under Review" | "Changes Suggested" | "Finalized" | "Sent to Client";
type ScenarioStatus = "Draft" | "Reviewed" | "Needs Changes";
type Methodology   = "CATI" | "CAPI" | "CAWI" | null;
type ComponentType = "Scope" | "Configuration" | "Geography" | "Pricing" | "Quota Builder" | "Notes";

interface QuotaRow { type: string; value: string; indicator: "Min" | "Fixed" }
interface Component { id: string; type: ComponentType; notes: string }
interface Scenario {
  id: string; name: string; status: ScenarioStatus;
  sampleSize: number | ""; timeline: string;
  quotas: QuotaRow[]; methodology: Methodology; components: Component[];
  expanded: boolean;
}
interface RFQVersion {
  id: string; name: string; status: VersionStatus;
  updatedAt: string; updatedBy: string; parent?: string;
}

/* ─── Seed data ─── */
const initVersions: RFQVersion[] = [
  {
    id: "v2", name: "RFQ v2", status: "Draft",
    updatedAt: "Mar 22, 2024", updatedBy: "James Miller", parent: "v1",
  },
  {
    id: "v1", name: "RFQ v1", status: "Changes Suggested",
    updatedAt: "Mar 17, 2024", updatedBy: "Ops — Priya Nair",
  },
];

const initScenarios: Scenario[] = [
  {
    id: "s1",
    name: "Scenario A — IT Decision Makers (Online)",
    status: "Reviewed",
    sampleSize: 800,
    timeline: "18 – 22 business days",
    quotas: [
      { type: "Job Title — C-Suite / VP",        value: "30%",  indicator: "Min"   },
      { type: "Job Title — Director / Manager",   value: "50%",  indicator: "Min"   },
      { type: "Company Size — 1,000–4,999 emp.",  value: "40%",  indicator: "Min"   },
      { type: "Company Size — 5,000+ emp.",        value: "35%",  indicator: "Min"   },
      { type: "Industry — Financial Services",     value: "100%", indicator: "Fixed" },
      { type: "Region — North America",            value: "50%",  indicator: "Fixed" },
      { type: "Region — EMEA",                     value: "30%",  indicator: "Fixed" },
      { type: "Region — APAC",                     value: "20%",  indicator: "Fixed" },
    ],
    methodology: "CAWI",
    components: [
      {
        id: "c1", type: "Scope",
        notes: "B2B online panel targeting IT and finance decision-makers at enterprise companies (1,000+ employees) in the financial services sector. Respondents must be involved in or influence ERP/CRM procurement decisions.",
      },
      {
        id: "c2", type: "Configuration",
        notes: "Survey length: 15 min. Languages: English, German, French. Device: Desktop-optimised. Screening: Must have participated in a technology procurement in the last 24 months.",
      },
      {
        id: "c3", type: "Geography",
        notes: "North America (US + Canada): 400 completes. EMEA (UK, Germany, France): 240 completes. APAC (Australia, Singapore, Japan): 160 completes. All markets to be delivered simultaneously.",
      },
      {
        id: "c4", type: "Quota Builder",
        notes: "Hard quotas on region and industry. Soft quotas on job title and company size. Interlocked quota on Region × Seniority to avoid over-indexing on APAC C-suite.",
      },
      {
        id: "c5", type: "Pricing",
        notes: "Estimated CPI: $45–$60 USD per complete (online B2B panel). Total estimate: $36,000–$48,000 for n=800. IR assumption: 12–15%. Fieldwork buffer: +10% over-recruitment.",
      },
      {
        id: "c6", type: "Notes",
        notes: "Ops flagged potential capacity constraints in APAC (Japan). If Japan feasibility < 50 completes, replace with South Korea. Pre-sales to confirm by Mar 25.",
      },
    ],
    expanded: true,
  },
  {
    id: "s2",
    name: "Scenario B — Finance Module Users (CATI Boost)",
    status: "Needs Changes",
    sampleSize: 200,
    timeline: "12 – 15 business days",
    quotas: [
      { type: "Department — Finance / Accounting",  value: "60%",  indicator: "Fixed" },
      { type: "Department — Operations / IT",        value: "40%",  indicator: "Fixed" },
      { type: "Seniority — Senior Manager+",         value: "50%",  indicator: "Min"   },
      { type: "ERP Experience — Active SAP / Oracle",value: "70%",  indicator: "Min"   },
    ],
    methodology: "CATI",
    components: [
      {
        id: "c7", type: "Scope",
        notes: "Telephone interview with active finance module users at Global Finance Corp. client sites. Screened for daily use of ERP software (SAP, Oracle, or legacy in-house system).",
      },
      {
        id: "c8", type: "Configuration",
        notes: "Interview length: 20 min CATI. Script in English only. Dialling hours: 9 AM – 5 PM respondent local time. All calls recorded with consent. Supervisor monitoring for first 20 interviews.",
      },
      {
        id: "c9", type: "Geography",
        notes: "US only. Target offices: New York HQ, Chicago ops centre, Dallas technology hub. Respondent list to be provided by client (internal staff). Estimated list size: 800 contacts.",
      },
      {
        id: "c10", type: "Notes",
        notes: "Ops change requested (v1 → v2): original n=300 reduced to n=200 due to client list size constraints. Pre-sales confirmed acceptance on Mar 21. Budget to be revised accordingly.",
      },
    ],
    expanded: false,
  },
];

/* ─── Helpers ─── */
const versionColors: Record<VersionStatus, { bg: string; text: string; dot: string }> = {
  "Draft":              { bg: "#f1f2f5", text: "#4b5563", dot: "#9ca3af" },
  "Sent to Ops":        { bg: "#dbeafe", text: "#1e40af", dot: "#3b82f6" },
  "Under Review":       { bg: "#ede9fe", text: "#5b21b6", dot: "#7c3aed" },
  "Changes Suggested":  { bg: "#fef3c7", text: "#92400e", dot: "#f59e0b" },
  "Finalized":          { bg: "#dcfce7", text: "#166534", dot: "#22c55e" },
  "Sent to Client":     { bg: "#f0fdf4", text: "#14532d", dot: "#16a34a" },
};
const scenarioColors: Record<ScenarioStatus, { bg: string; text: string }> = {
  "Draft":         { bg: "#f1f2f5", text: "#4b5563" },
  "Reviewed":      { bg: "#dcfce7", text: "#166534" },
  "Needs Changes": { bg: "#fef3c7", text: "#92400e" },
};

const Chip = ({ label, bg, text }: { label: string; bg: string; text: string }) => (
  <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium [font-family:'Inter',Helvetica]"
    style={{ backgroundColor: bg, color: text }}>{label}</span>
);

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

/* ─── Component type icons ─── */
const compIcon = (type: ComponentType) => {
  const icons: Record<ComponentType, string> = {
    "Scope":         "🎯",
    "Configuration": "⚙️",
    "Geography":     "🌍",
    "Pricing":       "💰",
    "Quota Builder": "📊",
    "Notes":         "📝",
  };
  return icons[type] ?? "📦";
};

const ALL_COMPONENT_TYPES: ComponentType[] = ["Scope","Configuration","Geography","Pricing","Quota Builder","Notes"];

/* ─── Left sidebar ─── */
const VersionSidebar = ({
  versions, activeId, onSelect, open, onToggle, onNew,
}: {
  versions: RFQVersion[]; activeId: string;
  onSelect: (id: string) => void;
  open: boolean; onToggle: () => void; onNew: () => void;
}) => (
  <aside className={`flex-shrink-0 bg-white border-r border-[#e5e7eb] flex flex-col transition-all duration-300 ${open ? "w-[220px]" : "w-10"} overflow-hidden`}>
    {open ? (
      <>
        {/* Header */}
        <div className="px-3 py-3 border-b border-[#e5e7eb] flex items-center justify-between flex-shrink-0">
          <span className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm">RFQ Versions</span>
          <button onClick={onToggle} title="Collapse"
            className="w-6 h-6 flex items-center justify-center rounded hover:bg-[#f0f0f3] transition-colors text-[#9ca3af] hover:text-[#111]">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
        </div>

        {/* New version CTA */}
        <div className="px-3 py-2.5 border-b border-[#e5e7eb]">
          <button onClick={onNew}
            className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-[#f0ebff] hover:bg-[#e5daff] text-[#6100ff] text-xs font-medium [font-family:'Inter',Helvetica] transition-colors">
            <svg width="12" height="12" viewBox="0 0 18 18" fill="none"><path d="M9 3v12M3 9h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
            New RFQ Version
          </button>
        </div>

        {/* Version list */}
        <div className="flex-1 overflow-y-auto py-2 space-y-1 px-2">
          {versions.map((v) => (
            <div key={v.id}>
              {/* lineage indicator */}
              {v.parent && (
                <div className="flex items-center gap-1 pl-3 mb-0.5">
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2 2v5a1 1 0 0 0 1 1h5" stroke="#d1d5db" strokeWidth="1.2" strokeLinecap="round"/></svg>
                  <span className="text-[10px] text-[#c4c9d4] [font-family:'Inter',Helvetica]">from {v.parent}</span>
                </div>
              )}
              <button
                onClick={() => onSelect(v.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors ${
                  activeId === v.id
                    ? "bg-[#f0ebff] border border-[#d4c5ff]"
                    : "hover:bg-[#f8f9fb] border border-transparent"
                }`}
              >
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
      </>
    ) : (
      /* collapsed icon rail */
      <div className="flex flex-col items-center pt-3 gap-3">
        <button onClick={onToggle} title="Expand versions"
          className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#f0ebff] transition-colors">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6100ff" strokeWidth="2" strokeLinecap="round">
            <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M9 8h5M9 12h4M9 16h3"/>
          </svg>
        </button>
        <div className="w-px flex-1 bg-[#e5e7eb]" />
      </div>
    )}
  </aside>
);

/* ─── Methodology selector ─── */
const MethodologySelector = ({ value, onChange }: { value: Methodology; onChange: (m: Methodology) => void }) => (
  <div className="flex gap-2">
    {(["CATI", "CAPI", "CAWI"] as const).map((m) => (
      <button key={m} onClick={() => onChange(value === m ? null : m)}
        className={`px-4 py-1.5 rounded-lg text-xs font-semibold [font-family:'Inter',Helvetica] border transition-colors ${
          value === m
            ? "bg-[#6100ff] text-white border-[#6100ff]"
            : "bg-white text-[#6b7280] border-[#dcdfe6] hover:border-[#6100ff] hover:text-[#6100ff]"
        }`}
      >
        {m}
      </button>
    ))}
  </div>
);

/* ─── Component card ─── */
const ComponentCard = ({ comp, onRemove }: { comp: Component; onRemove: () => void }) => (
  <div className="flex items-start gap-3 p-3 bg-white border border-[#e5e7eb] rounded-xl group hover:border-[#6100ff] transition-colors">
    <span className="text-base mt-0.5 flex-shrink-0">{compIcon(comp.type)}</span>
    <div className="flex-1 min-w-0">
      <p className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-xs mb-1">{comp.type}</p>
      <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#6b7280] leading-snug">{comp.notes}</p>
    </div>
    <button onClick={onRemove}
      className="opacity-0 group-hover:opacity-100 w-5 h-5 flex items-center justify-center rounded text-[#9ca3af] hover:text-red-400 transition-all">
      <svg width="12" height="12" viewBox="0 0 14 14" fill="none"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
    </button>
  </div>
);

/* ─── Add component picker ─── */
const AddComponentPicker = ({ onAdd }: { onAdd: (t: ComponentType) => void }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-3 py-1.5 text-xs [font-family:'Inter',Helvetica] font-medium text-[#6100ff] border border-dashed border-[#a78bfa] rounded-lg hover:bg-[#f0ebff] transition-colors">
        <svg width="12" height="12" viewBox="0 0 18 18" fill="none"><path d="M9 3v12M3 9h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
        Add Component
      </button>
      {open && (
        <div className="absolute top-8 left-0 z-20 bg-white border border-[#e5e7eb] rounded-xl shadow-lg p-1.5 w-44">
          {ALL_COMPONENT_TYPES.map((t) => (
            <button key={t} onClick={() => { onAdd(t); setOpen(false); }}
              className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] text-[#111] hover:bg-[#f0ebff] hover:text-[#6100ff] transition-colors">
              <span>{compIcon(t)}</span>{t}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

/* ─── Quota table ─── */
const QuotaTable = ({ rows }: { rows: QuotaRow[] }) => (
  <div className="overflow-hidden border border-[#e5e7eb] rounded-lg">
    <table className="w-full text-xs [font-family:'Inter',Helvetica]">
      <thead>
        <tr className="bg-[#f8f9fb] border-b border-[#e5e7eb]">
          {["Type","Value","Indicator"].map(h => (
            <th key={h} className="text-left px-3 py-2 text-[#9ca3af] font-semibold uppercase tracking-wide text-[10px]">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-[#f0f0f3]">
        {rows.map((r, i) => (
          <tr key={i} className="hover:bg-[#fafbfc]">
            <td className="px-3 py-2 text-[#111] font-medium">{r.type}</td>
            <td className="px-3 py-2 text-[#4b5563]">{r.value}</td>
            <td className="px-3 py-2">
              <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                r.indicator === "Fixed" ? "bg-[#ede9fe] text-[#5b21b6]" : "bg-[#dbeafe] text-[#1e40af]"
              }`}>{r.indicator}</span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/* ─── Scenario card ─── */
const ScenarioCard = ({
  scenario, onToggle, onMethodology, onAddComponent, onRemoveComponent, onDuplicate, onDelete,
}: {
  scenario: Scenario;
  onToggle: () => void;
  onMethodology: (m: Methodology) => void;
  onAddComponent: (t: ComponentType) => void;
  onRemoveComponent: (id: string) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) => {
  const sc = scenarioColors[scenario.status];
  return (
    <div className="bg-white border border-[#e5e7eb] rounded-xl overflow-hidden">
      {/* Scenario header */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#f0f0f3]">
        <div className="flex items-center gap-3">
          <button onClick={onToggle} className="text-[#9ca3af] hover:text-[#111] transition-colors">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" className={`transition-transform ${scenario.expanded ? "rotate-90" : ""}`}>
              <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <span className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm">{scenario.name}</span>
          <Chip label={scenario.status} bg={sc.bg} text={sc.text} />
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onDuplicate}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#dcdfe6] text-[11px] [font-family:'Inter',Helvetica] text-[#4b5563] hover:bg-[#f8f9fb] transition-colors">
            <svg width="11" height="11" viewBox="0 0 16 16" fill="none"><rect x="5" y="5" width="9" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.3"/><path d="M3 11H2a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v1" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>
            Duplicate
          </button>
          <button onClick={onDelete} className="w-7 h-7 flex items-center justify-center rounded-lg border border-[#dcdfe6] text-[#9ca3af] hover:text-red-400 hover:border-red-200 transition-colors">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M2 4h12M6 4V2h4v2M7 7v5M9 7v5M3 4l1 10h8l1-10" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
        </div>
      </div>

      {/* Expanded body */}
      {scenario.expanded && (
        <div className="px-5 py-4 space-y-5">

          {/* Row: Sample size + Timeline */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-widest mb-1.5">Sample Size (n)</p>
              <input
                type="number"
                defaultValue={scenario.sampleSize as number}
                className="w-full px-3 py-2 border border-[#dcdfe6] rounded-lg text-sm [font-family:'Inter',Helvetica] text-[#111] focus:outline-none focus:border-[#6100ff] bg-[#f8f9fb]"
                placeholder="e.g. 1000"
              />
            </div>
            <div>
              <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-widest mb-1.5">Timeline</p>
              <input
                type="text"
                defaultValue={scenario.timeline}
                className="w-full px-3 py-2 border border-[#dcdfe6] rounded-lg text-sm [font-family:'Inter',Helvetica] text-[#111] focus:outline-none focus:border-[#6100ff] bg-[#f8f9fb]"
                placeholder="e.g. 10 – 15 business days"
              />
            </div>
          </div>

          {/* Quotas */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-widest">Quotas</p>
              <button className="text-[11px] text-[#6100ff] [font-family:'Inter',Helvetica] font-medium hover:underline">+ Add row</button>
            </div>
            <QuotaTable rows={scenario.quotas} />
          </div>

          {/* Divider */}
          <div className="border-t border-[#f0f0f3]" />

          {/* Methodology */}
          <div>
            <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-widest mb-2">Methodology</p>
            <MethodologySelector value={scenario.methodology} onChange={onMethodology} />
          </div>

          {/* Components */}
          {scenario.methodology ? (
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-widest">Components</p>
                <AddComponentPicker onAdd={onAddComponent} />
              </div>
              {scenario.components.length === 0 ? (
                <div className="flex flex-col items-center py-6 text-center border-2 border-dashed border-[#e5e7eb] rounded-xl">
                  <span className="text-2xl mb-2">📦</span>
                  <p className="[font-family:'Inter',Helvetica] text-xs text-[#9ca3af]">No components yet. Click <strong>+ Add Component</strong> to begin.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {scenario.components.map((c) => (
                    <ComponentCard key={c.id} comp={c} onRemove={() => onRemoveComponent(c.id)} />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center py-5 text-center border-2 border-dashed border-[#e5e7eb] rounded-xl">
              <p className="[font-family:'Inter',Helvetica] text-xs text-[#9ca3af]">Select a <strong>methodology</strong> above to enable components</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ─── Chat messages ─── */
const chatMessages = [
  {
    id: 1, author: "James Miller", initials: "JM", color: "#f59e0b", time: "Mar 18 · 9:12 AM",
    text: "Shared RFQ v1 with Ops. Scenario A needs Japan feasibility check before we lock n=800.",
  },
  {
    id: 2, author: "Ops — Priya Nair", initials: "PN", color: "#14b8a6", time: "Mar 19 · 11:40 AM",
    text: "Japan panel capacity is ~40 completes max in 3 weeks. Recommend replacing Japan with South Korea or reducing APAC to n=130.",
  },
  {
    id: 3, author: "Anika Rao", initials: "AR", color: "#0ea5e9", time: "Mar 19 · 2:15 PM",
    text: "Client prefers Japan specifically. Can we extend the field period by 5 days to hit n=50?",
  },
  {
    id: 4, author: "Ops — Priya Nair", initials: "PN", color: "#14b8a6", time: "Mar 20 · 9:00 AM",
    text: "Extended fieldwork to 25 days should give us Japan ~55 completes. Acceptable. Also flagged Scenario B — client list is 800, not 1,200. n=300 isn't feasible. Suggested n=200.",
  },
  {
    id: 5, author: "James Miller", initials: "JM", color: "#f59e0b", time: "Mar 21 · 10:30 AM",
    text: "Confirmed n=200 for Scenario B. Updating v2 now with all ops changes applied. Timeline revised to 25 days for Scenario A.",
  },
  {
    id: 6, author: "Lena Hoffman", initials: "LH", color: "#8b5cf6", time: "Mar 22 · 3:00 PM",
    text: "Pricing updated in Scenario A components — CPI range now $48–$62 for Japan inclusion. Total now $38,400–$49,600. Good to go once James signs off.",
  },
];

const ChatPanel = ({ open, onToggle }: { open: boolean; onToggle: () => void }) => (
  <aside className={`flex-shrink-0 bg-white border-l border-[#e5e7eb] flex flex-col transition-all duration-300 ${open ? "w-[260px]" : "w-10"} overflow-hidden`}>
    {open ? (
      <>
        <div className="px-4 py-3 border-b border-[#e5e7eb] flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6100ff" strokeWidth="2" strokeLinecap="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <span className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm">Workspace Chat</span>
          </div>
          <button onClick={onToggle} title="Collapse"
            className="w-6 h-6 flex items-center justify-center rounded hover:bg-[#f0f0f3] transition-colors text-[#9ca3af] hover:text-[#111]">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
          {chatMessages.map((m) => (
            <div key={m.id} className="flex gap-2.5">
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[9px] font-bold flex-shrink-0"
                style={{ backgroundColor: m.color }}>{m.initials}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2 mb-0.5">
                  <span className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-xs">{m.author}</span>
                  <span className="[font-family:'Inter',Helvetica] text-[10px] text-[#9ca3af]">{m.time}</span>
                </div>
                <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#4b5563] leading-relaxed">{m.text}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="px-3 pb-3 pt-2 border-t border-[#e5e7eb] flex-shrink-0">
          <div className="flex items-center gap-2 bg-[#f8f9fb] border border-[#e5e7eb] rounded-xl px-3 py-2">
            <input className="flex-1 bg-transparent border-none outline-none [font-family:'Inter',Helvetica] text-xs text-[#111] placeholder:text-[#b0b5bf]"
              placeholder="Add a comment…" />
            <button className="w-7 h-7 flex-shrink-0 flex items-center justify-center rounded-lg bg-[#6100ff]">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
                <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </div>
      </>
    ) : (
      <div className="flex flex-col items-center pt-3 gap-3">
        <button onClick={onToggle} title="Open chat"
          className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#f0ebff] transition-colors">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6100ff" strokeWidth="2" strokeLinecap="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        </button>
        <div className="w-px flex-1 bg-[#e5e7eb]" />
      </div>
    )}
  </aside>
);

/* ─── Main page ─── */
export const RfqDetailPage = (): JSX.Element => {
  const [, navigate] = useLocation();
  const [versions, setVersions]       = useState<RFQVersion[]>(initVersions);
  const [activeVersionId, setActiveVersionId] = useState("v2");
  const [scenarios, setScenarios]     = useState<Scenario[]>(initScenarios);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [chatOpen, setChatOpen]       = useState(true);

  const activeVersion = versions.find(v => v.id === activeVersionId)!;

  /* Scenario helpers */
  const toggleScenario = (id: string) =>
    setScenarios(prev => prev.map(s => s.id === id ? { ...s, expanded: !s.expanded } : s));

  const setMethodology = (id: string, m: Methodology) =>
    setScenarios(prev => prev.map(s => s.id === id ? { ...s, methodology: m } : s));

  const addComponent = (id: string, type: ComponentType) =>
    setScenarios(prev => prev.map(s => s.id === id ? {
      ...s,
      components: [...s.components, { id: `c${Date.now()}`, type, notes: "Enter details…" }],
    } : s));

  const removeComponent = (scenarioId: string, compId: string) =>
    setScenarios(prev => prev.map(s => s.id === scenarioId ? {
      ...s, components: s.components.filter(c => c.id !== compId),
    } : s));

  const duplicateScenario = (id: string) => {
    const src = scenarios.find(s => s.id === id)!;
    const newId = `s${Date.now()}`;
    const copy: Scenario = {
      ...src, id: newId,
      name: `${src.name} (Copy)`,
      status: "Draft",
      components: src.components.map(c => ({ ...c, id: `c${Date.now()}${c.id}` })),
      expanded: true,
    };
    setScenarios(prev => [...prev, copy]);
  };

  const deleteScenario = (id: string) =>
    setScenarios(prev => prev.filter(s => s.id !== id));

  const addScenario = () => {
    const n = scenarios.length + 1;
    setScenarios(prev => [...prev, {
      id: `s${Date.now()}`, name: `Scenario ${n}`, status: "Draft",
      sampleSize: "", timeline: "", quotas: [], methodology: null, components: [], expanded: true,
    }]);
  };

  const addVersion = () => {
    const newId = `v${versions.length + 1}`;
    const newV: RFQVersion = {
      id: newId, name: `RFQ v${versions.length + 1}`,
      status: "Draft", updatedAt: "Now", updatedBy: "You",
      parent: activeVersionId,
    };
    setVersions(prev => [newV, ...prev]);
    setActiveVersionId(newId);
  };

  return (
    <div className="flex flex-col w-full min-h-screen bg-[#f6f8fa]">

      {/* ── Top nav ── */}
      <header className="w-full h-16 bg-[#2e256a] flex items-center justify-between px-9 flex-shrink-0">
        <div className="flex items-center gap-4">
          <span
            className="[font-family:'Arial-Bold',Helvetica] font-bold text-white text-xl cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => navigate("/?tab=rfps")}
          >
            Novus Insights
          </span>
          <div className="w-px h-6 bg-white opacity-20" />
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-white rounded-[3px] opacity-60" />
            <span className="[font-family:'Inter',Helvetica] font-normal text-white text-sm opacity-80">Updated just now</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#f59e0b] flex items-center justify-center text-white text-xs font-bold">AH</div>
          <span className="[font-family:'Inter',Helvetica] font-normal text-white text-sm">Alex Hales</span>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M4 6l4 4 4-4" stroke="white" strokeWidth="1.5" strokeLinecap="round"/></svg>
        </div>
      </header>

      {/* ── Breadcrumb ── */}
      <div className="bg-white border-b border-[#e5e7eb] px-9 py-2.5 flex items-center gap-2">
        <button onClick={() => navigate("/?tab=rfps")}
          className="[font-family:'Inter',Helvetica] text-xs text-[#9ca3af] hover:text-[#6100ff] transition-colors">
          RFP's
        </button>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M4.5 3l3 3-3 3" stroke="#d1d5db" strokeWidth="1.2" strokeLinecap="round"/></svg>
        <button onClick={() => navigate("/rfp/RFP-2024-002")}
          className="[font-family:'Inter',Helvetica] text-xs text-[#9ca3af] hover:text-[#6100ff] transition-colors">
          RFP-2024-002 — Global Finance Corp.
        </button>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M4.5 3l3 3-3 3" stroke="#d1d5db" strokeWidth="1.2" strokeLinecap="round"/></svg>
        <span className="[font-family:'Inter',Helvetica] text-xs text-[#6b7280] font-medium">
          {activeVersion.name}
        </span>
      </div>

      {/* ── RFQ header card ── */}
      <div className="bg-white border-b border-[#e5e7eb] px-9 py-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="[font-family:'Inter',Helvetica] font-bold text-[#111] text-xl tracking-tight">
                {activeVersion.name}
              </h1>
              <VersionBadge status={activeVersion.status} />
            </div>
            <div className="flex items-center gap-5 text-xs [font-family:'Inter',Helvetica] text-[#6b7280]">
              <span className="flex items-center gap-1.5">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M13 12s0-2-5-2-5 2-5 2M8 7a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" stroke="#9ca3af" strokeWidth="1.2" strokeLinecap="round"/></svg>
                {activeVersion.updatedBy}
              </span>
              <span>· Updated {activeVersion.updatedAt}</span>
              <span className="flex items-center gap-1.5">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M14 2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z" stroke="#9ca3af" strokeWidth="1.2"/></svg>
                Linked: RFP-2024-002
              </span>
              <span>{scenarios.length} scenario{scenarios.length !== 1 ? "s" : ""}</span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {["Edit RFQ", "Duplicate Version", "View Changes"].map(label => (
              <button key={label}
                className="px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium bg-white border border-[#dcdfe6] text-[#111] hover:bg-[#f8f9fb] transition-colors whitespace-nowrap">
                {label}
              </button>
            ))}
            <button className="px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-semibold bg-[#6100ff] hover:bg-[#4b00cc] text-white transition-colors whitespace-nowrap">
              Send to Ops
            </button>
            {activeVersion.status === "Finalized" && (
              <button className="px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-semibold bg-[#22c55e] hover:bg-[#16a34a] text-white transition-colors whitespace-nowrap">
                Send to Client
              </button>
            )}
            <button className="w-8 h-8 flex items-center justify-center bg-white border border-[#dcdfe6] rounded-lg hover:bg-[#f8f9fb]">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="3" r="1.2" fill="#6b7280"/><circle cx="8" cy="8" r="1.2" fill="#6b7280"/><circle cx="8" cy="13" r="1.2" fill="#6b7280"/></svg>
            </button>
          </div>
        </div>
      </div>

      {/* ── 3-column workspace ── */}
      <div className="flex flex-1 overflow-hidden">

        {/* Left: version sidebar */}
        <VersionSidebar
          versions={versions}
          activeId={activeVersionId}
          onSelect={setActiveVersionId}
          open={sidebarOpen}
          onToggle={() => setSidebarOpen(!sidebarOpen)}
          onNew={addVersion}
        />

        {/* Center: scenario workspace */}
        <div className="flex-1 overflow-y-auto min-w-0">
          {/* Ops feasibility banner (shown when status is "Changes Suggested") */}
          {activeVersion.status === "Changes Suggested" && (
            <div className="mx-6 mt-4 flex items-center gap-3 p-3.5 bg-[#fffbeb] border border-[#fcd34d] rounded-xl">
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none" className="flex-shrink-0"><circle cx="10" cy="10" r="9" stroke="#f59e0b" strokeWidth="1.5"/><path d="M10 6v4M10 13h.01" stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round"/></svg>
              <div className="flex-1 min-w-0">
                <p className="[font-family:'Inter',Helvetica] font-semibold text-[#92400e] text-xs">Ops suggested changes on this version</p>
                <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#b45309]">Review the highlighted fields below and accept or reject each change.</p>
              </div>
              <div className="flex items-center gap-2">
                <button className="px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium bg-white border border-[#fcd34d] text-[#92400e] hover:bg-[#fffbeb] transition-colors">
                  View Changes
                </button>
                <button className="px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium bg-[#f59e0b] text-white hover:bg-[#d97706] transition-colors">
                  Accept All &amp; Create v{versions.length + 1}
                </button>
              </div>
            </div>
          )}

          {/* Scenario section */}
          <div className="px-6 py-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="[font-family:'Inter',Helvetica] font-bold text-[#111] text-base">Scenarios</h2>
                <p className="[font-family:'Inter',Helvetica] text-xs text-[#9ca3af] mt-0.5">
                  Each scenario defines a distinct sample configuration for this RFQ.
                </p>
              </div>
              <button onClick={addScenario}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#2e256a] hover:bg-[#231c58] rounded-lg text-white text-xs [font-family:'Inter',Helvetica] font-semibold transition-colors">
                <svg width="12" height="12" viewBox="0 0 18 18" fill="none"><path d="M9 3v12M3 9h12" stroke="white" strokeWidth="1.6" strokeLinecap="round"/></svg>
                Create Scenario
              </button>
            </div>

            {scenarios.length === 0 ? (
              <div className="flex flex-col items-center py-20 text-center">
                <div className="w-14 h-14 rounded-2xl bg-[#f0ebff] flex items-center justify-center mb-4">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#6100ff" strokeWidth="1.5" strokeLinecap="round">
                    <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>
                  </svg>
                </div>
                <p className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm mb-1">No scenarios added yet</p>
                <p className="[font-family:'Inter',Helvetica] text-xs text-[#9ca3af] max-w-xs mb-5">
                  Create your first scenario to define sample size, quotas, methodology, and components.
                </p>
                <button onClick={addScenario}
                  className="flex items-center gap-2 px-4 py-2 bg-[#6100ff] hover:bg-[#4b00cc] rounded-lg text-white text-sm [font-family:'Inter',Helvetica] font-medium transition-colors">
                  <svg width="14" height="14" viewBox="0 0 18 18" fill="none"><path d="M9 3v12M3 9h12" stroke="white" strokeWidth="1.6" strokeLinecap="round"/></svg>
                  Create Scenario
                </button>
              </div>
            ) : (
              scenarios.map((s) => (
                <ScenarioCard
                  key={s.id}
                  scenario={s}
                  onToggle={() => toggleScenario(s.id)}
                  onMethodology={(m) => setMethodology(s.id, m)}
                  onAddComponent={(t) => addComponent(s.id, t)}
                  onRemoveComponent={(cid) => removeComponent(s.id, cid)}
                  onDuplicate={() => duplicateScenario(s.id)}
                  onDelete={() => deleteScenario(s.id)}
                />
              ))
            )}
          </div>
        </div>

        {/* Right: chat panel */}
        <ChatPanel open={chatOpen} onToggle={() => setChatOpen(!chatOpen)} />
      </div>
    </div>
  );
};
