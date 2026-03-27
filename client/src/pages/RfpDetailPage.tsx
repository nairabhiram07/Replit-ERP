import { useState } from "react";
import { Link, useLocation } from "wouter";

/* ─── Types ─── */
type TabId = "overview" | "rfq" | "proposal" | "activity";

/* ─── Shared small components ─── */
const Avatar = ({
  initials, color, size = 7,
}: { initials: string; color: string; size?: number }) => (
  <div
    className="rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0"
    style={{ width: size * 4, height: size * 4, backgroundColor: color, fontSize: size * 1.5 }}
  >
    {initials}
  </div>
);

const StatusBadge = ({ label, color }: { label: string; color: "blue" | "green" | "amber" | "purple" | "grey" }) => {
  const map = {
    blue:   { bg: "#dbeafe", text: "#1e40af", dot: "#3b82f6" },
    green:  { bg: "#dcfce7", text: "#166534", dot: "#22c55e" },
    amber:  { bg: "#fef3c7", text: "#92400e", dot: "#f59e0b" },
    purple: { bg: "#ede9fe", text: "#5b21b6", dot: "#7c3aed" },
    grey:   { bg: "#f1f2f5", text: "#4b5563", dot: "#9ca3af" },
  };
  const c = map[color];
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap [font-family:'Inter',Helvetica]"
      style={{ backgroundColor: c.bg, color: c.text }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: c.dot }} />
      {label}
    </span>
  );
};

const SectionCard = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`bg-white border border-[#e5e7eb] rounded-xl p-5 ${className}`}>
    {children}
  </div>
);

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <h3 className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm mb-3">{children}</h3>
);

/* ─── Chat panel ─── */
const messages = [
  { id: 1, author: "James Miller", initials: "JM", color: "#f59e0b", time: "10:42 AM", text: "Updated the scope section — please review before we send to client." },
  { id: 2, author: "Anika Rao",    initials: "AR", color: "#14b8a6", time: "11:05 AM", text: "Looks good. I've flagged two assumptions that need legal sign-off." },
  { id: 3, author: "Lena Hoffman", initials: "LH", color: "#0ea5e9", time: "11:30 AM", text: "Timeline looks aggressive. Should we discuss with pre-sales today?" },
  { id: 4, author: "James Miller", initials: "JM", color: "#f59e0b", time: "11:45 AM", text: "Agreed. I'll schedule a call. Can you share the revised assumptions doc?" },
];

const ChatPanel = () => {
  const [msg, setMsg] = useState("");
  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-[#e5e7eb] flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#6100ff" strokeWidth="2" strokeLinecap="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          <span className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm">Workspace Chat</span>
        </div>
        <span className="text-[10px] [font-family:'Inter',Helvetica] text-[#9ca3af]">4 messages</span>
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
        {messages.map((m) => (
          <div key={m.id} className="flex gap-2.5">
            <Avatar initials={m.initials} color={m.color} size={7} />
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-2 mb-0.5">
                <span className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-xs">{m.author}</span>
                <span className="[font-family:'Inter',Helvetica] text-[10px] text-[#9ca3af]">{m.time}</span>
              </div>
              <p className="[font-family:'Inter',Helvetica] font-normal text-[#4b5563] text-xs leading-relaxed">{m.text}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="px-3 pb-3 pt-2 border-t border-[#e5e7eb] flex-shrink-0">
        <div className="flex items-center gap-2 bg-[#f8f9fb] border border-[#e5e7eb] rounded-xl px-3 py-2">
          <input
            className="flex-1 bg-transparent border-none outline-none [font-family:'Inter',Helvetica] text-xs text-[#111] placeholder:text-[#b0b5bf]"
            placeholder="Add a comment…"
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
          />
          <button className="w-7 h-7 flex-shrink-0 flex items-center justify-center rounded-lg bg-[#6100ff] disabled:opacity-40"
            disabled={!msg.trim()}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
              <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

/* ─── Workflow stepper ─── */
const workflowSteps = [
  { label: "New (HubSpot created)",    sub: "Feb 18, 09:12 AM", state: "done"   },
  { label: "Assigned to Pre-sales",    sub: "Feb 19, 11:40 AM", state: "done"   },
  { label: "Under review",             sub: null,               state: "active" },
  { label: "In feasibility (RFQ loop)",sub: null,               state: "future" },
  { label: "Win / Lost",               sub: null,               state: "future" },
];

const WorkflowCard = () => (
  <SectionCard>
    <SectionTitle>Workflow</SectionTitle>
    <div className="space-y-0">
      {workflowSteps.map((step, i) => {
        const isLast = i === workflowSteps.length - 1;
        return (
          <div key={step.label} className="flex gap-3">
            {/* Spine */}
            <div className="flex flex-col items-center">
              {/* Node */}
              {step.state === "done" && (
                <div className="w-5 h-5 rounded-full border-2 border-[#2e256a] bg-[#2e256a] flex items-center justify-center flex-shrink-0">
                  <div className="w-2 h-2 rounded-full bg-white" />
                </div>
              )}
              {step.state === "active" && (
                <div className="w-5 h-5 rounded-full border-[3px] border-[#2e256a] bg-[#2e256a] flex items-center justify-center flex-shrink-0">
                  <div className="w-2 h-2 rounded-full bg-white" />
                </div>
              )}
              {step.state === "future" && (
                <div className="w-5 h-5 rounded-full border-2 border-[#d1d5db] bg-white flex-shrink-0" />
              )}
              {/* Connector line */}
              {!isLast && (
                <div className={`w-px flex-1 my-1 ${step.state === "future" ? "bg-[#e5e7eb]" : "bg-[#2e256a]"}`}
                  style={{ minHeight: 20 }} />
              )}
            </div>
            {/* Content */}
            <div className={`pb-4 ${isLast ? "pb-0" : ""}`}>
              <p className={`[font-family:'Inter',Helvetica] text-sm font-medium leading-tight ${
                step.state === "future" ? "text-[#9ca3af]" : "text-[#111]"
              }`}>
                {step.label}
              </p>
              {step.sub && (
                <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af] mt-0.5">{step.sub}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
    <button className="mt-4 w-full flex items-center justify-center gap-2 py-2 border border-[#e5e7eb] rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium text-[#4b5563] hover:bg-[#f8f9fb] transition-colors">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
        <polyline points="15 3 21 3 21 9"/>
        <line x1="10" y1="14" x2="21" y2="3"/>
      </svg>
      View activity trail
    </button>
  </SectionCard>
);

/* ─── Overview tab ─── */
const OverviewTab = () => (
  <div className="space-y-4">
    {/* Top row: RFP Details + right sidebar (Latest RFQ + Workflow) */}
    <div className="grid grid-cols-[1fr_260px] gap-4">

      {/* LEFT: RFP Details card */}
      <SectionCard>
        <div className="flex items-center justify-between mb-4">
          <span className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm">RFP Details</span>
          <button className="flex items-center gap-1.5 text-xs text-[#6100ff] [font-family:'Inter',Helvetica] font-medium hover:underline">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
            Edit RFP
          </button>
        </div>

        {/* Grid of fields */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-4">

          {/* TITLE */}
          <div>
            <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-widest mb-1">Title</p>
            <p className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm">Enterprise Software Licensing</p>
          </div>

          {/* RFP ID */}
          <div>
            <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-widest mb-1">RFP ID</p>
            <span className="inline-flex px-2.5 py-1 rounded-lg bg-[#f1f2f5] [font-family:'Inter',Helvetica] font-semibold text-[#4b5563] text-xs border border-[#e5e7eb]">
              RFP-2024-002
            </span>
          </div>

          {/* CLIENT */}
          <div>
            <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-widest mb-1">Client</p>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-[#2e256a] flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0">G</div>
              <a href="#" className="[font-family:'Inter',Helvetica] font-medium text-[#6100ff] text-sm hover:underline">
                Global Finance Corp.
              </a>
            </div>
          </div>

          {/* RFP OWNER */}
          <div>
            <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-widest mb-1">RFP Owner</p>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-[#f59e0b] flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0">J</div>
              <span className="[font-family:'Inter',Helvetica] font-medium text-[#111] text-sm">James Miller</span>
            </div>
          </div>

          {/* PRESALES GROUP */}
          <div>
            <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-widest mb-1">Presales Group</p>
            <span className="[font-family:'Inter',Helvetica] text-sm text-[#9ca3af]">—</span>
          </div>

          {/* PRIORITY */}
          <div>
            <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-widest mb-1">Priority</p>
            <span className="inline-flex px-2.5 py-1 rounded-lg bg-[#f1f2f5] [font-family:'Inter',Helvetica] font-medium text-[#4b5563] text-xs border border-[#e5e7eb]">
              Normal
            </span>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-[#f0f0f3] my-4" />

        {/* OBJECTIVE */}
        <div className="mb-3">
          <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-widest mb-1">Objective</p>
          <p className="[font-family:'Inter',Helvetica] font-normal text-[#111] text-sm leading-relaxed">
            Consolidate 6 legacy systems into a unified platform, cutting IT overhead by 40%.
          </p>
        </div>

        {/* DESCRIPTION */}
        <div className="mb-4">
          <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-widest mb-1">Description</p>
          <p className="[font-family:'Inter',Helvetica] font-normal text-[#4b5563] text-sm leading-relaxed">
            ERP and CRM licensing consolidation.
          </p>
        </div>

        {/* Divider */}
        <div className="border-t border-[#f0f0f3] mb-4" />

        {/* SCOPE OF WORK */}
        <div>
          <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-widest mb-2">Scope of Work</p>
          <ul className="grid grid-cols-2 gap-1.5">
            {[
              "Discovery & current-state assessment",
              "Solution architecture design",
              "Phased migration planning",
              "System integration & API development",
              "UAT support and go-live management",
              "12-month post-launch support SLA",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <svg width="14" height="14" viewBox="0 0 16 16" className="mt-0.5 flex-shrink-0" fill="none">
                  <circle cx="8" cy="8" r="7" fill="#f0ebff" />
                  <path d="M5 8l2 2 4-4" stroke="#6100ff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="[font-family:'Inter',Helvetica] text-xs text-[#4b5563] leading-snug">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </SectionCard>

      {/* RIGHT: Latest RFQ + Workflow stacked */}
      <div className="space-y-4">
        {/* Latest RFQ in work */}
        <SectionCard className="!p-0 overflow-hidden">
          {/* Card header */}
          <div className="flex items-center justify-between px-4 pt-4 pb-3">
            <span className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm">Latest RFQ in Work</span>
            <button className="flex items-center gap-1 text-xs text-[#6100ff] [font-family:'Inter',Helvetica] font-medium hover:underline">
              View all
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none"><path d="M2.5 6h7M6.5 3l3 3-3 3" stroke="#6100ff" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          </div>

          {/* RFQ row */}
          <div className="flex items-center justify-between px-4 py-2">
            <div className="flex items-center gap-2">
              <span className="[font-family:'Inter',Helvetica] font-bold text-[#111] text-sm">RFQ v2</span>
              <span className="inline-flex px-2 py-0.5 rounded-md bg-[#f1f2f5] border border-[#e5e7eb] [font-family:'Inter',Helvetica] font-medium text-[#6b7280] text-[11px]">
                Draft
              </span>
            </div>
            <button className="flex items-center gap-1.5 px-3 py-1.5 bg-[#2e256a] hover:bg-[#231c58] rounded-lg text-white text-xs [font-family:'Inter',Helvetica] font-semibold transition-colors">
              Open
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none"><path d="M2.5 6h7M6.5 3l3 3-3 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          </div>

          {/* Stats row */}
          <div className="mx-4 mb-3 grid grid-cols-3 divide-x divide-[#e5e7eb] border border-[#e5e7eb] rounded-xl overflow-hidden bg-[#f8f9fb]">
            {[
              { label: "Scenarios",      value: "2" },
              { label: "Est. Value",     value: "—" },
              { label: "Total Versions", value: "2" },
            ].map(({ label, value }) => (
              <div key={label} className="flex flex-col items-center py-3 px-2">
                <span className="[font-family:'Inter',Helvetica] font-bold text-[#2e256a] text-lg leading-none">{value}</span>
                <span className="[font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af] mt-1">{label}</span>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="flex items-center gap-4 px-4 py-3 border-t border-[#f0f0f3]">
            <span className="flex items-center gap-1.5 [font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af]">
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6" stroke="#9ca3af" strokeWidth="1.3"/><path d="M8 5v3l2 2" stroke="#9ca3af" strokeWidth="1.3" strokeLinecap="round"/></svg>
              Updated Mar 17, 2026
            </span>
            <span className="flex items-center gap-1.5 [font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af]">
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><rect x="2" y="4" width="12" height="2.5" rx="1" fill="#9ca3af"/><rect x="2" y="8" width="12" height="2.5" rx="1" fill="#9ca3af" opacity="0.5"/><rect x="2" y="12" width="8" height="2.5" rx="1" fill="#9ca3af" opacity="0.3"/></svg>
              Not active
            </span>
          </div>
        </SectionCard>

        {/* Workflow */}
        <WorkflowCard />
      </div>
    </div>

    {/* Documents */}
    <SectionCard>
      <SectionTitle>Attached Documents</SectionTitle>
      <div className="grid grid-cols-3 gap-3">
        {[
          { name: "RFP Document v2.pdf",       size: "2.4 MB",  icon: "📄", date: "Feb 14, 2024" },
          { name: "Technical Specifications",   size: "1.1 MB",  icon: "📋", date: "Feb 18, 2024" },
          { name: "Vendor Questionnaire.xlsx",  size: "480 KB",  icon: "📊", date: "Feb 20, 2024" },
          { name: "NDA – GFC v1.1.pdf",        size: "320 KB",  icon: "🔒", date: "Mar 1, 2024"  },
          { name: "Budget Framework.pdf",       size: "760 KB",  icon: "💰", date: "Mar 5, 2024"  },
        ].map(({ name, size, icon, date }) => (
          <div key={name} className="flex items-center gap-3 p-3 bg-[#f8f9fb] border border-[#e5e7eb] rounded-lg hover:border-[#6100ff] cursor-pointer group transition-colors">
            <span className="text-lg flex-shrink-0">{icon}</span>
            <div className="min-w-0">
              <p className="[font-family:'Inter',Helvetica] font-medium text-[#111] text-xs truncate group-hover:text-[#6100ff]">{name}</p>
              <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af]">{size} · {date}</p>
            </div>
          </div>
        ))}
        <button className="flex items-center justify-center gap-2 p-3 border-2 border-dashed border-[#dcdfe6] rounded-lg text-[#9ca3af] hover:border-[#6100ff] hover:text-[#6100ff] transition-colors cursor-pointer">
          <svg width="14" height="14" viewBox="0 0 18 18" fill="none"><path d="M9 3V15M3 9H15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
          <span className="[font-family:'Inter',Helvetica] text-xs font-medium">Add file</span>
        </button>
      </div>
    </SectionCard>
  </div>
);

/* ─── RFQ tab ─── */
const RFQTab = () => (
  <div className="flex flex-col items-center justify-center py-24 text-center">
    <div className="w-16 h-16 rounded-2xl bg-[#f0ebff] flex items-center justify-center mb-5">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#6100ff" strokeWidth="1.5" strokeLinecap="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <polyline points="10 9 9 9 8 9" />
      </svg>
    </div>
    <p className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-base mb-2">RFQ details will be added here</p>
    <p className="[font-family:'Inter',Helvetica] font-normal text-[#9ca3af] text-sm max-w-xs leading-relaxed">
      Request for Quotation content will appear in this tab once RFQs are created and linked to this RFP.
    </p>
    <button className="mt-6 flex items-center gap-2 px-4 py-2 bg-[#6100ff] hover:bg-[#4b00cc] rounded-lg text-white text-sm [font-family:'Inter',Helvetica] font-medium transition-colors">
      <svg width="14" height="14" viewBox="0 0 18 18" fill="none"><path d="M9 3V15M3 9H15" stroke="white" strokeWidth="1.6" strokeLinecap="round"/></svg>
      Create RFQ
    </button>
  </div>
);

/* ─── Latest Proposal Template tab ─── */
const ProposalTab = () => {
  const [activeSection, setActiveSection] = useState("exec");
  const sections = [
    { id: "exec",         label: "Executive Summary"  },
    { id: "scope",        label: "Scope & Methodology"},
    { id: "audience",     label: "Audience Definition"},
    { id: "deliverables", label: "Deliverables"       },
    { id: "timeline",     label: "Timeline"           },
    { id: "assumptions",  label: "Assumptions"        },
  ];
  const sectionContent: Record<string, { heading: string; body: string }> = {
    exec:         { heading: "Executive Summary",   body: "This proposal outlines a comprehensive approach to consolidating Global Finance Corp.'s six legacy enterprise platforms into a modern, cloud-native infrastructure. Our solution leverages industry-proven migration frameworks, API-first architecture, and embedded analytics to deliver measurable ROI within 24 months." },
    scope:        { heading: "Scope & Methodology", body: "We will adopt an Agile-Waterfall hybrid delivery model across five phases: Discovery, Architecture, Build, Migration, and Hyper-care. Each phase is time-boxed with clear milestones and acceptance criteria agreed upon at kick-off." },
    audience:     { heading: "Audience Definition", body: "Primary stakeholders include the CIO, CFO, and Heads of Operations across eight regional offices. Secondary audience includes 2,400 end users who will require tailored change management and training programmes." },
    deliverables: { heading: "Deliverables",        body: "Key deliverables include: a unified data platform, API gateway, embedded BI dashboard suite, migration runbooks, UAT sign-off documentation, training materials, and a 12-month hyper-care support pack." },
    timeline:     { heading: "Timeline",            body: "The full programme is estimated at 52 weeks from contract signature. Phase 1 (Discovery) begins week 1. Go-live is targeted for Q1 2026, with hyper-care running through Q4 2026." },
    assumptions:  { heading: "Assumptions",         body: "This proposal assumes: (1) access to all legacy system documentation within 2 weeks of kick-off; (2) a dedicated client project manager and technical lead; (3) no regulatory changes affecting data residency requirements during the programme." },
  };

  return (
    <div className="space-y-4">
      <SectionCard>
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h3 className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-base">
                Global Finance Corp. — Enterprise Proposal v2.1
              </h3>
              <StatusBadge label="In Review" color="blue" />
            </div>
            <div className="flex items-center gap-4 text-[11px] text-[#9ca3af] [font-family:'Inter',Helvetica]">
              <span>Version 2.1</span><span>·</span>
              <span>Last updated Mar 22, 2024</span><span>·</span>
              <span>Owner: James Miller</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {[
              { label: "Edit",            primary: false },
              { label: "Duplicate",       primary: false },
              { label: "Preview",         primary: false },
              { label: "Use for Proposal",primary: true  },
            ].map(({ label, primary }) => (
              <button key={label} className={`px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium transition-colors whitespace-nowrap ${
                primary ? "bg-[#6100ff] hover:bg-[#4b00cc] text-white" : "bg-white border border-[#dcdfe6] hover:bg-[#f8f9fb] text-[#111]"
              }`}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </SectionCard>

      <div className="grid grid-cols-6 gap-3">
        {[
          { label: "Methodology",   value: "Agile-Waterfall Hybrid" },
          { label: "Target Market", value: "Enterprise Finance"      },
          { label: "Sample Size",   value: "2,400 Users"             },
          { label: "Deliverables",  value: "14 Items"                },
          { label: "Timeline",      value: "52 Weeks"                },
          { label: "Assumptions",   value: "3 Defined"               },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white border border-[#e5e7eb] rounded-xl p-3 text-center">
            <p className="[font-family:'Inter',Helvetica] text-[10px] text-[#9ca3af] uppercase tracking-wide mb-1">{label}</p>
            <p className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-xs leading-snug">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-[200px_1fr] gap-4">
        <div className="space-y-0.5">
          {sections.map((s) => (
            <button key={s.id} onClick={() => setActiveSection(s.id)}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs [font-family:'Inter',Helvetica] transition-colors ${
                activeSection === s.id
                  ? "bg-[#f0ebff] text-[#6100ff] font-semibold"
                  : "text-[#6b7280] hover:bg-[#f8f9fb] hover:text-[#111] font-normal"
              }`}>
              {s.label}
            </button>
          ))}
        </div>
        <SectionCard>
          <div className="flex items-center justify-between mb-3">
            <h4 className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm">{sectionContent[activeSection].heading}</h4>
            <button className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] text-[#6100ff] border border-[#dcdfe6] rounded-lg hover:bg-[#f0ebff] [font-family:'Inter',Helvetica] font-medium transition-colors">
              Edit
            </button>
          </div>
          <p className="[font-family:'Inter',Helvetica] font-normal text-[#4b5563] text-sm leading-relaxed">
            {sectionContent[activeSection].body}
          </p>
        </SectionCard>
      </div>

      <SectionCard>
        <SectionTitle>Reference Attachments</SectionTitle>
        <div className="grid grid-cols-4 gap-3">
          {[
            { name: "Proposal Draft v2.1.docx", size: "1.8 MB", icon: "📝" },
            { name: "Pricing Model.xlsx",        size: "640 KB", icon: "📊" },
            { name: "Case Study — FSI.pdf",      size: "2.1 MB", icon: "📄" },
            { name: "Architecture Diagram",      size: "880 KB", icon: "🗺️" },
          ].map(({ name, size, icon }) => (
            <div key={name} className="flex items-center gap-2.5 p-3 bg-[#f8f9fb] border border-[#e5e7eb] rounded-lg hover:border-[#6100ff] cursor-pointer group transition-colors">
              <span className="text-base flex-shrink-0">{icon}</span>
              <div className="min-w-0">
                <p className="[font-family:'Inter',Helvetica] font-medium text-[#111] text-xs truncate group-hover:text-[#6100ff]">{name}</p>
                <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af]">{size}</p>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard>
        <SectionTitle>Version History</SectionTitle>
        <div className="space-y-2.5">
          {[
            { ver: "v2.1", by: "James Miller", date: "Mar 22, 2024", note: "Updated scope section and assumptions"  },
            { ver: "v2.0", by: "Anika Rao",    date: "Mar 15, 2024", note: "Architecture section rewritten"         },
            { ver: "v1.5", by: "Lena Hoffman", date: "Mar 5, 2024",  note: "Added pricing model and timeline"       },
            { ver: "v1.0", by: "James Miller", date: "Feb 28, 2024", note: "Initial draft created"                  },
          ].map(({ ver, by, date, note }) => (
            <div key={ver} className="flex items-center gap-4 py-2 border-b border-[#f0f0f3] last:border-b-0">
              <span className="[font-family:'Inter',Helvetica] font-semibold text-[#6100ff] text-xs w-8 flex-shrink-0">{ver}</span>
              <span className="[font-family:'Inter',Helvetica] text-xs text-[#111] w-28 flex-shrink-0">{by}</span>
              <span className="[font-family:'Inter',Helvetica] text-xs text-[#9ca3af] w-24 flex-shrink-0">{date}</span>
              <span className="[font-family:'Inter',Helvetica] text-xs text-[#6b7280]">{note}</span>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
};

/* ─── Activity tab ─── */
const activityLog = [
  { id: 1, user: "James Miller",  initials: "JM", color: "#f59e0b", action: "Updated the RFP scope section",           time: "Mar 22, 2024 · 3:14 PM",  type: "edit"   },
  { id: 2, user: "Anika Rao",     initials: "AR", color: "#14b8a6", action: "Flagged 2 assumptions for legal review",   time: "Mar 21, 2024 · 11:08 AM", type: "flag"   },
  { id: 3, user: "System",        initials: "SY", color: "#6b7280", action: "Status changed to In Review",              time: "Mar 20, 2024 · 09:00 AM", type: "status" },
  { id: 4, user: "Lena Hoffman",  initials: "LH", color: "#0ea5e9", action: "Uploaded Budget Framework.pdf",            time: "Mar 19, 2024 · 4:52 PM",  type: "file"   },
  { id: 5, user: "James Miller",  initials: "JM", color: "#f59e0b", action: "Linked RFQ-2024-017 to this RFP",         time: "Mar 18, 2024 · 2:30 PM",  type: "link"   },
  { id: 6, user: "Anika Rao",     initials: "AR", color: "#14b8a6", action: "Added proposal template v2.1",             time: "Mar 17, 2024 · 10:15 AM", type: "edit"   },
  { id: 7, user: "System",        initials: "SY", color: "#6b7280", action: "RFP assigned to pre-sales team",           time: "Feb 19, 2024 · 11:40 AM", type: "assign" },
  { id: 8, user: "System",        initials: "SY", color: "#6b7280", action: "RFP created via HubSpot integration",      time: "Feb 18, 2024 · 09:12 AM", type: "create" },
];

const typeIcon = (type: string) => {
  const base = "w-4 h-4";
  if (type === "edit")   return <svg className={base} viewBox="0 0 24 24" fill="none" stroke="#6100ff" strokeWidth="2" strokeLinecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>;
  if (type === "flag")   return <svg className={base} viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>;
  if (type === "status") return <svg className={base} viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
  if (type === "file")   return <svg className={base} viewBox="0 0 24 24" fill="none" stroke="#0ea5e9" strokeWidth="2" strokeLinecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>;
  if (type === "link")   return <svg className={base} viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>;
  return <svg className={base} viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>;
};

const ActivityTab = () => (
  <div className="space-y-4">
    <SectionCard>
      <div className="flex items-center justify-between mb-4">
        <SectionTitle>Activity Log</SectionTitle>
        <span className="text-[11px] text-[#9ca3af] [font-family:'Inter',Helvetica]">{activityLog.length} events</span>
      </div>
      <div className="space-y-0">
        {activityLog.map((event, i) => {
          const isLast = i === activityLog.length - 1;
          return (
            <div key={event.id} className="flex gap-4">
              {/* Timeline spine */}
              <div className="flex flex-col items-center flex-shrink-0">
                <div className="w-8 h-8 rounded-full bg-[#f8f9fb] border border-[#e5e7eb] flex items-center justify-center">
                  {typeIcon(event.type)}
                </div>
                {!isLast && <div className="w-px flex-1 bg-[#e5e7eb] my-1" style={{ minHeight: 20 }} />}
              </div>
              {/* Content */}
              <div className={`flex-1 pb-5 ${isLast ? "pb-0" : ""}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[9px] font-bold flex-shrink-0"
                      style={{ backgroundColor: event.color }}>
                      {event.initials.slice(0, 1)}
                    </div>
                    <span className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-xs">{event.user}</span>
                  </div>
                  <span className="[font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af] whitespace-nowrap">{event.time}</span>
                </div>
                <p className="[font-family:'Inter',Helvetica] font-normal text-[#4b5563] text-xs mt-1 leading-relaxed">
                  {event.action}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </SectionCard>
  </div>
);

/* ─── Main page ─── */
export const RfpDetailPage = (): JSX.Element => {
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [chatOpen, setChatOpen] = useState(true);

  const tabs: { id: TabId; label: string }[] = [
    { id: "overview",  label: "Overview"                 },
    { id: "rfq",       label: "RFQ"                      },
    { id: "proposal",  label: "Latest Proposal Template" },
    { id: "activity",  label: "Activity"                 },
  ];

  return (
    <div className="flex flex-col w-full min-h-screen bg-[#f6f8fa]">

      {/* ── Top navigation bar ── */}
      <header className="w-full h-16 bg-[#2e256a] flex items-center justify-between px-9 flex-shrink-0">
        <div className="flex items-center gap-4">
          <span
            className="[font-family:'Arial-Bold',Helvetica] font-bold text-white text-xl cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => navigate("/")}
          >
            Novus Insights
          </span>
          <div className="w-px h-6 bg-white opacity-20" />
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-white rounded-[3px] opacity-60" />
            <span className="[font-family:'Inter',Helvetica] font-normal text-white text-sm opacity-80">Updated 7 minutes ago</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#f59e0b] flex items-center justify-center text-white text-xs font-bold">AH</div>
          <span className="[font-family:'Inter',Helvetica] font-normal text-white text-sm">Alex Hales</span>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M4 6l4 4 4-4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </div>
      </header>

      {/* ── Breadcrumb ── */}
      <div className="bg-white border-b border-[#e5e7eb] px-9 py-2.5 flex items-center gap-2">
        <button
          onClick={() => navigate("/")}
          className="[font-family:'Inter',Helvetica] text-xs text-[#9ca3af] hover:text-[#6100ff] transition-colors"
        >
          RFP's
        </button>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M4.5 3l3 3-3 3" stroke="#d1d5db" strokeWidth="1.2" strokeLinecap="round"/></svg>
        <span className="[font-family:'Inter',Helvetica] text-xs text-[#6b7280] font-medium">RFP-2024-002 — Global Finance Corp.</span>
      </div>

      {/* ── RFP Header card ── */}
      <div className="bg-white border-b border-[#e5e7eb] px-9 py-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="[font-family:'Inter',Helvetica] font-bold text-[#111] text-xl tracking-tight">
                Enterprise Platform Consolidation
              </h1>
              <StatusBadge label="In Review" color="blue" />
              <StatusBadge label="High Priority" color="amber" />
            </div>
            <div className="flex items-center gap-5 text-xs [font-family:'Inter',Helvetica] text-[#6b7280]">
              <span className="flex items-center gap-1.5">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M2 6h12M5 2v2M11 2v2M3 4h10a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z" stroke="#9ca3af" strokeWidth="1.2" strokeLinecap="round"/></svg>
                Due May 1, 2024
              </span>
              <span>RFP-2024-002</span>
              <span className="flex items-center gap-1.5">
                <div className="w-4 h-4 rounded-full bg-[#2e256a] flex items-center justify-center text-white text-[8px] font-bold">G</div>
                <a href="#" className="text-[#6100ff] hover:underline">Global Finance Corp.</a>
              </span>
              <span className="flex items-center gap-1.5">
                <div className="w-4 h-4 rounded-full bg-[#f59e0b] flex items-center justify-center text-white text-[8px] font-bold">J</div>
                James Miller
              </span>
              <span>3 RFQs linked</span>
            </div>
          </div>

          {/* Action buttons — no "View Client Overview" */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {["Edit RFP", "Share"].map((label) => (
              <button key={label} className="px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium whitespace-nowrap bg-white border border-[#dcdfe6] text-[#111] hover:bg-[#f8f9fb] transition-colors">
                {label}
              </button>
            ))}
            <button className="w-8 h-8 flex items-center justify-center bg-white border border-[#dcdfe6] rounded-lg hover:bg-[#f8f9fb] transition-colors">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="3" r="1.2" fill="#6b7280"/><circle cx="8" cy="8" r="1.2" fill="#6b7280"/><circle cx="8" cy="13" r="1.2" fill="#6b7280"/></svg>
            </button>
          </div>
        </div>
      </div>

      {/* ── Main workspace layout ── */}
      <div className="flex flex-1 overflow-hidden">

        {/* Left: tabs + content */}
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">

          {/* Tab bar */}
          <div className="bg-white border-b border-[#e5e7eb] px-9 flex items-center gap-0 flex-shrink-0">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-4 py-3.5 [font-family:'Inter',Helvetica] text-sm font-medium transition-colors whitespace-nowrap ${
                  activeTab === tab.id ? "text-[#6100ff]" : "text-[#6b7280] hover:text-[#111]"
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#6100ff] rounded-full" />
                )}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="flex-1 px-9 py-6">
            {activeTab === "overview"  && <OverviewTab />}
            {activeTab === "rfq"       && <RFQTab />}
            {activeTab === "proposal"  && <ProposalTab />}
            {activeTab === "activity"  && <ActivityTab />}
          </div>
        </div>

        {/* Right: collapsible chat panel */}
        <aside className={`flex-shrink-0 bg-white border-l border-[#e5e7eb] flex flex-col overflow-hidden transition-all duration-300 ${chatOpen ? "w-[280px]" : "w-10"}`}>
          {chatOpen ? (
            <>
              {/* collapse trigger inside the panel header */}
              <div className="px-4 py-3 border-b border-[#e5e7eb] flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-2">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#6100ff" strokeWidth="2" strokeLinecap="round">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                  <span className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm">Workspace Chat</span>
                </div>
                <button
                  onClick={() => setChatOpen(false)}
                  title="Collapse chat"
                  className="w-6 h-6 flex items-center justify-center rounded hover:bg-[#f0f0f3] transition-colors text-[#9ca3af] hover:text-[#111]"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </button>
              </div>
              {/* Messages */}
              <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
                {messages.map((m) => (
                  <div key={m.id} className="flex gap-2.5">
                    <Avatar initials={m.initials} color={m.color} size={7} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline gap-2 mb-0.5">
                        <span className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-xs">{m.author}</span>
                        <span className="[font-family:'Inter',Helvetica] text-[10px] text-[#9ca3af]">{m.time}</span>
                      </div>
                      <p className="[font-family:'Inter',Helvetica] font-normal text-[#4b5563] text-xs leading-relaxed">{m.text}</p>
                    </div>
                  </div>
                ))}
              </div>
              {/* Input */}
              <div className="px-3 pb-3 pt-2 border-t border-[#e5e7eb] flex-shrink-0">
                <div className="flex items-center gap-2 bg-[#f8f9fb] border border-[#e5e7eb] rounded-xl px-3 py-2">
                  <input
                    className="flex-1 bg-transparent border-none outline-none [font-family:'Inter',Helvetica] text-xs text-[#111] placeholder:text-[#b0b5bf]"
                    placeholder="Add a comment…"
                  />
                  <button className="w-7 h-7 flex-shrink-0 flex items-center justify-center rounded-lg bg-[#6100ff]">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
                      <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
                    </svg>
                  </button>
                </div>
              </div>
            </>
          ) : (
            /* Collapsed state — vertical icon strip */
            <div className="flex flex-col items-center pt-3 gap-3">
              <button
                onClick={() => setChatOpen(true)}
                title="Open chat"
                className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#f0ebff] transition-colors"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#6100ff" strokeWidth="2" strokeLinecap="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </button>
              <div className="w-px flex-1 bg-[#e5e7eb] mx-auto" />
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
