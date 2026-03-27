import { useState } from "react";
import { useLocation } from "wouter";

/* ─── Types ─── */
type VersionStatus = "Draft" | "Sent to Ops" | "Under Review" | "Changes Suggested" | "Finalized" | "Sent to Client";
type ScenarioStatus = "Draft" | "Reviewed" | "Needs Changes";
type Methodology = "CATI" | "CAPI" | "CAWI" | null;
type ComponentType = "Scope" | "Configuration" | "Geography" | "Pricing" | "Quota Builder" | "Notes";

interface QuotaRow   { type: string; value: string; indicator: "Min" | "Fixed" }
interface RFQComp    { id: string; type: ComponentType; notes: string }
interface Scenario   {
  id: string; name: string; status: ScenarioStatus;
  sampleSize: number | ""; timeline: string;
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
    sampleSize: 800, timeline: "18 – 22 business days",
    quotas: [
      { type: "Job Title — C-Suite / VP",        value: "30%",  indicator: "Min"   },
      { type: "Job Title — Director / Manager",   value: "50%",  indicator: "Min"   },
      { type: "Industry — Financial Services",     value: "100%", indicator: "Fixed" },
      { type: "Region — North America",            value: "50%",  indicator: "Fixed" },
      { type: "Region — EMEA",                     value: "30%",  indicator: "Fixed" },
      { type: "Region — APAC",                     value: "20%",  indicator: "Fixed" },
    ],
    methodology: "CAWI",
    components: [
      { id: "c1", type: "Scope",         notes: "B2B online panel targeting IT and finance decision-makers at enterprise companies (1,000+ employees) in the financial services sector." },
      { id: "c2", type: "Configuration", notes: "Survey length: 15 min. Languages: English, German, French. Device: Desktop-optimised." },
      { id: "c3", type: "Geography",     notes: "North America: 400. EMEA (UK, Germany, France): 240. APAC (AU, SG, Japan): 160." },
      { id: "c4", type: "Pricing",       notes: "Estimated CPI: $48–$62 USD. Total est. $38,400–$49,600 for n=800. IR assumption: 12–15%." },
    ],
    expanded: true,
  },
  {
    id: "s2", name: "Scenario B — Finance Module Users (CATI Boost)", status: "Needs Changes",
    sampleSize: 200, timeline: "12 – 15 business days",
    quotas: [
      { type: "Department — Finance / Accounting",  value: "60%", indicator: "Fixed" },
      { type: "Department — Operations / IT",        value: "40%", indicator: "Fixed" },
      { type: "Seniority — Senior Manager+",         value: "50%", indicator: "Min"   },
    ],
    methodology: "CATI",
    components: [
      { id: "c7", type: "Scope",         notes: "Telephone interview with active finance module users at Global Finance Corp. client sites." },
      { id: "c8", type: "Configuration", notes: "Interview length: 20 min CATI. English only. 9 AM – 5 PM local time." },
      { id: "c9", type: "Geography",     notes: "US only: New York HQ, Chicago ops centre, Dallas technology hub." },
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
const ALL_COMP_TYPES: ComponentType[] = ["Scope","Configuration","Geography","Pricing","Quota Builder","Notes"];

/* ─── Small helpers ─── */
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

/* ─── Methodology selector ─── */
const MethodologySelector = ({ value, onChange }: { value: Methodology; onChange: (m: Methodology) => void }) => (
  <div className="flex gap-2">
    {(["CATI","CAPI","CAWI"] as const).map((m) => (
      <button key={m} onClick={() => onChange(value === m ? null : m)}
        className={`px-4 py-1.5 rounded-lg text-xs font-semibold [font-family:'Inter',Helvetica] border transition-colors ${
          value === m
            ? "bg-[#6100ff] text-white border-[#6100ff]"
            : "bg-white text-[#6b7280] border-[#dcdfe6] hover:border-[#6100ff] hover:text-[#6100ff]"
        }`}>{m}</button>
    ))}
  </div>
);

/* ─── Component card ─── */
const CompCard = ({ comp, onRemove }: { comp: RFQComp; onRemove: () => void }) => (
  <div className="flex items-start gap-3 p-3 bg-[#f8f9fb] border border-[#e5e7eb] rounded-xl group hover:border-[#6100ff] transition-colors">
    <span className="text-sm mt-0.5 flex-shrink-0">{compIcons[comp.type]}</span>
    <div className="flex-1 min-w-0">
      <p className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-xs mb-0.5">{comp.type}</p>
      <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#6b7280] leading-snug">{comp.notes}</p>
    </div>
    <button onClick={onRemove}
      className="opacity-0 group-hover:opacity-100 w-5 h-5 flex items-center justify-center text-[#9ca3af] hover:text-red-400 transition-all">
      <svg width="11" height="11" viewBox="0 0 14 14" fill="none"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
    </button>
  </div>
);

/* ─── Add component picker ─── */
const AddCompPicker = ({ onAdd }: { onAdd: (t: ComponentType) => void }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-3 py-1.5 text-xs [font-family:'Inter',Helvetica] font-medium text-[#6100ff] border border-dashed border-[#a78bfa] rounded-lg hover:bg-[#f0ebff] transition-colors">
        <svg width="11" height="11" viewBox="0 0 18 18" fill="none"><path d="M9 3v12M3 9h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
        Add Component
      </button>
      {open && (
        <div className="absolute top-8 left-0 z-20 bg-white border border-[#e5e7eb] rounded-xl shadow-lg p-1.5 w-44">
          {ALL_COMP_TYPES.map((t) => (
            <button key={t} onClick={() => { onAdd(t); setOpen(false); }}
              className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] text-[#111] hover:bg-[#f0ebff] hover:text-[#6100ff] transition-colors">
              <span>{compIcons[t]}</span>{t}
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
        <div className="px-5 py-4 space-y-5">
          {/* Sample size + Timeline */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-widest mb-1.5">Sample Size (n)</p>
              <input type="number" defaultValue={scenario.sampleSize as number}
                className="w-full px-3 py-2 border border-[#dcdfe6] rounded-lg text-sm [font-family:'Inter',Helvetica] text-[#111] focus:outline-none focus:border-[#6100ff] bg-[#f8f9fb]"
                placeholder="e.g. 1000"/>
            </div>
            <div>
              <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-widest mb-1.5">Timeline</p>
              <input type="text" defaultValue={scenario.timeline}
                className="w-full px-3 py-2 border border-[#dcdfe6] rounded-lg text-sm [font-family:'Inter',Helvetica] text-[#111] focus:outline-none focus:border-[#6100ff] bg-[#f8f9fb]"
                placeholder="e.g. 10 – 15 business days"/>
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
                <AddCompPicker onAdd={onAddComp} />
              </div>
              {scenario.components.length === 0 ? (
                <div className="flex flex-col items-center py-6 text-center border-2 border-dashed border-[#e5e7eb] rounded-xl">
                  <span className="text-2xl mb-2">📦</span>
                  <p className="[font-family:'Inter',Helvetica] text-xs text-[#9ca3af]">No components yet. Click <strong>+ Add Component</strong> to begin.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {scenario.components.map((c) => (
                    <CompCard key={c.id} comp={c} onRemove={() => onRemoveComp(c.id)} />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center py-4 text-center border-2 border-dashed border-[#e5e7eb] rounded-xl">
              <p className="[font-family:'Inter',Helvetica] text-xs text-[#9ca3af]">
                Select a <strong>methodology</strong> above to enable components
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ─── Version sidebar (panel style, not full-height aside) ─── */
const VersionPanel = ({
  versions, activeId, onSelect, onNew,
}: {
  versions: RFQVersion[]; activeId: string;
  onSelect: (id: string) => void; onNew: () => void;
}) => (
  <div className="w-[220px] flex-shrink-0 bg-white border border-[#e5e7eb] rounded-xl overflow-hidden sticky top-0">
    {/* Header */}
    <div className="px-3 py-3 border-b border-[#e5e7eb] flex items-center justify-between">
      <span className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm">RFQ Versions</span>
      <span className="text-[11px] text-[#9ca3af] [font-family:'Inter',Helvetica]">{versions.length}</span>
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
export const RFQTabContent = ({ rfpId }: { rfpId: string }) => {
  const [, navigate] = useLocation();
  const [versions, setVersions]       = useState<RFQVersion[]>(initVersions);
  const [activeVersionId, setActive]  = useState("v2");
  const [scenarios, setScenarios]     = useState<Scenario[]>(initScenarios);

  const activeVersion = versions.find(v => v.id === activeVersionId)!;

  /* Version helpers */
  const addVersion = () => {
    const newId = `v${versions.length + 1}`;
    setVersions(prev => [{
      id: newId, name: `RFQ v${versions.length + 1}`,
      status: "Draft", updatedAt: "Just now", updatedBy: "You",
      parent: activeVersionId,
    }, ...prev]);
    setActive(newId);
  };

  /* Scenario helpers */
  const toggle   = (id: string) => setScenarios(prev => prev.map(s => s.id === id ? { ...s, expanded: !s.expanded } : s));
  const setMeth  = (id: string, m: Methodology) => setScenarios(prev => prev.map(s => s.id === id ? { ...s, methodology: m } : s));
  const addComp  = (id: string, t: ComponentType) => setScenarios(prev => prev.map(s => s.id === id ? { ...s, components: [...s.components, { id: `c${Date.now()}`, type: t, notes: "Enter details…" }] } : s));
  const rmComp   = (sid: string, cid: string) => setScenarios(prev => prev.map(s => s.id === sid ? { ...s, components: s.components.filter(c => c.id !== cid) } : s));
  const dupScene = (id: string) => {
    const src = scenarios.find(s => s.id === id)!;
    setScenarios(prev => [...prev, { ...src, id: `s${Date.now()}`, name: `${src.name} (Copy)`, status: "Draft", expanded: true }]);
  };
  const delScene = (id: string) => setScenarios(prev => prev.filter(s => s.id !== id));
  const newScene = () => {
    const n = scenarios.length + 1;
    setScenarios(prev => [...prev, { id: `s${Date.now()}`, name: `Scenario ${n}`, status: "Draft", sampleSize: "", timeline: "", quotas: [], methodology: null, components: [], expanded: true }]);
  };

  return (
    <div className="flex gap-5 items-start">

      {/* Left: version panel */}
      <VersionPanel
        versions={versions}
        activeId={activeVersionId}
        onSelect={setActive}
        onNew={addVersion}
      />

      {/* Right: scenario workspace */}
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
            <div className="flex items-center gap-2">
              {["Edit RFQ", "Duplicate Version", "View Changes"].map(label => (
                <button key={label}
                  className="px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium bg-white border border-[#dcdfe6] text-[#111] hover:bg-[#f8f9fb] transition-colors whitespace-nowrap">
                  {label}
                </button>
              ))}
              <button
                onClick={() => navigate(`/rfp/${rfpId}/rfq/${activeVersionId}`)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-semibold bg-[#6100ff] hover:bg-[#4b00cc] text-white transition-colors whitespace-nowrap">
                Open Full View
                <svg width="11" height="11" viewBox="0 0 12 12" fill="none"><path d="M2.5 6h7M6.5 3l3 3-3 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
              <button
                className="px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-semibold bg-[#2e256a] hover:bg-[#231c58] text-white transition-colors whitespace-nowrap">
                Send to Ops
              </button>
            </div>
          </div>
        </div>

        {/* Ops banner — shown when version has Changes Suggested */}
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
              <button className="px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium bg-white border border-[#fcd34d] text-[#92400e] hover:bg-[#fffbeb] transition-colors">
                View Changes
              </button>
              <button onClick={addVersion}
                className="px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium bg-[#f59e0b] text-white hover:bg-[#d97706] transition-colors whitespace-nowrap">
                Accept All & Create v{versions.length + 1}
              </button>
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
              <p className="[font-family:'Inter',Helvetica] text-xs text-[#9ca3af] max-w-xs mb-4">
                Create your first scenario to define sample size, quotas, methodology, and components.
              </p>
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
      </div>
    </div>
  );
};
