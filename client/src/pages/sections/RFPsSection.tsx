import { useState } from "react";
import { useLocation } from "wouter";

type RFPStatus = "In Review" | "Draft" | "Active" | "Won" | "Closed";
type RFPSource = "hubspot" | "manual";

interface RFPEntry {
  id: string;
  clientId: string;
  source?: RFPSource;
  clientName: string;
  clientSub: string;
  objective: string;
  status: RFPStatus;
  owner: string | null;
  ownerInitial?: string;
  ownerColor?: string;
  rfqs: number;
  deadline: string;
}

const statusConfig: Record<RFPStatus, { bg: string; text: string; dot: string }> = {
  "In Review": { bg: "#dbeafe", text: "#1e40af", dot: "#3b82f6" },
  "Draft":     { bg: "#f1f2f5", text: "#4b5563", dot: "#9ca3af" },
  "Active":    { bg: "#dcfce7", text: "#166534", dot: "#22c55e" },
  "Won":       { bg: "#d1fae5", text: "#065f46", dot: "#10b981" },
  "Closed":    { bg: "#1f2937", text: "#f9fafb", dot: "#6b7280" },
};

const rfps: RFPEntry[] = [
  { id: "RFP-2025-101", clientId: "CLI-0201", source: "hubspot",  clientName: "Saudi Investment Commission", clientSub: "KSA Investment & Expansion Study",                  objective: "Quantify expansion intent among global Founders, Investors, and Ecosystem Enablers toward Saudi Arabia across 5 major geographies.",   status: "Active",    owner: "Alex Hales",   ownerInitial: "AH", ownerColor: "#6100ff", rfqs: 2, deadline: "May 15, 2025" },
  { id: "RFP-2025-102", clientId: "CLI-0202", source: "hubspot",  clientName: "Global BioPharma Corp.",      clientSub: "Global Physicians Study – Rheumatology & Nephrology", objective: "Assess physician awareness, treatment patterns, and positioning for CAR-T and T-cell engager therapies across US, EU5, Japan and China.", status: "In Review", owner: "Rachel Kim",   ownerInitial: "RK", ownerColor: "#22c55e", rfqs: 1, deadline: "Jun 1, 2025" },
  { id: "RFP-2025-103", clientId: "CLI-0203", source: "hubspot",  clientName: "Hilton Hotels & Resorts",     clientSub: "US Hotel Traveler Behavior Study (Conjoint)",         objective: "Understand hotel booking drivers and WTP among Hilton loyalists vs. non-Hilton travelers using conjoint methodology.",                    status: "Draft",     owner: "James Miller", ownerInitial: "JM", ownerColor: "#f59e0b", rfqs: 1, deadline: "Jun 20, 2025" },
  { id: "RFP-2024-002", clientId: "CLI-0042", source: "hubspot",  clientName: "Global Finance Corp.",   clientSub: "Enterprise Software Licensing",       objective: "Consolidate 6 legacy systems into a unified platform, cutting IT overhead by 40%.",                      status: "In Review", owner: "James Miller",  ownerInitial: "JM", ownerColor: "#f59e0b", rfqs: 3, deadline: "May 1, 2024" },
  { id: "RFP-2024-003", clientId: "CLI-0017", source: "hubspot",  clientName: "TechVentures Inc.",      clientSub: "Data Center Infrastructure Upgrade",   objective: "Achieve 99.99% uptime SLA and reduce power consumption by 25%.",                                          status: "Draft",     owner: null,           rfqs: 0, deadline: "Jun 30, 2024" },
  { id: "RFP-2024-005", clientId: "CLI-0088", source: "hubspot",  clientName: "Northbank Financial",    clientSub: "Cybersecurity Managed Services",       objective: "Achieve ISO 27001 certification and reduce mean time to detect threats to under 1 hour.",                 status: "Active",    owner: null,           rfqs: 0, deadline: "Aug 1, 2024" },
  { id: "RFP-2024-006", clientId: "CLI-0033",                      clientName: "Castleton Retail Group", clientSub: "HR & Payroll Platform Migration",      objective: "Automate payroll for 5,000 employees across 12 countries, reducing processing time by 60%.",             status: "Won",       owner: "Marcus Webb",  ownerInitial: "MW", ownerColor: "#8b5cf6", rfqs: 0, deadline: "Jun 10, 2024" },
  { id: "RFP-2024-007", clientId: "CLI-0059", source: "hubspot",  clientName: "Sapphire Properties",   clientSub: "Smart Building IoT Sensors",           objective: "Enable dynamic space utilisation and cut building operating costs by 15%.",                               status: "Draft",     owner: null,           rfqs: 0, deadline: "Sep 30, 2024" },
  { id: "RFP-2024-008", clientId: "CLI-0071",                      clientName: "Helix Healthcare",       clientSub: "Cloud Document Management",            objective: "Reduce document retrieval time from 48 hours to under 5 minutes and achieve HIPAA compliance.",           status: "In Review", owner: "Dr. Anika Rao", ownerInitial: "AR", ownerColor: "#14b8a6", rfqs: 0, deadline: "Jul 20, 2024" },
  { id: "RFP-2024-009", clientId: "CLI-0025", source: "hubspot",  clientName: "OceanBridge Shipping",   clientSub: "Supply Chain Visibility Platform",     objective: "Reduce missed shipment windows by 35% and provide end-to-end customer tracking transparency.",            status: "Active",    owner: "Lena Hoffman", ownerInitial: "LH", ownerColor: "#0ea5e9", rfqs: 0, deadline: "Aug 15, 2024" },
  { id: "RFP-2024-010", clientId: "CLI-0094",                      clientName: "EduFirst Academy",       clientSub: "Digital Learning Management",          objective: "Increase student engagement scores by 25% and reduce instructor administrative load by 50%.",              status: "Closed",    owner: "Tom Nguyen",   ownerInitial: "TN", ownerColor: "#6100ff", rfqs: 0, deadline: "May 20, 2024" },
  { id: "RFP-2024-011", clientId: "CLI-0048", source: "hubspot",  clientName: "Precision Robotics Co.", clientSub: "Manufacturing Execution System",       objective: "Reduce production defect rate by 40% and achieve full traceability across the production line.",           status: "Draft",     owner: null,           rfqs: 0, deadline: "Oct 1, 2024" },
  { id: "RFP-2024-012", clientId: "CLI-0036",                      clientName: "Luminary Brands",        clientSub: "Consumer Data Platform",               objective: "Build a single 360° customer view to power personalisation and improve ROAS by 3×.",                     status: "Active",    owner: "Rachel Kim",   ownerInitial: "RK", ownerColor: "#22c55e", rfqs: 0, deadline: "Jul 1, 2024" },
  { id: "RFP-2024-013", clientId: "CLI-0063", source: "hubspot",  clientName: "GreenGrid Utilities",    clientSub: "Renewable Energy Monitoring",          objective: "Maximise energy yield through predictive maintenance and reduce unplanned downtime by 70%.",               status: "Draft",     owner: null,           rfqs: 0, deadline: "Sep 15, 2024" },
  { id: "RFP-2024-014", clientId: "CLI-0019",                      clientName: "Starlight Insurance",    clientSub: "Cloud Contact Centre Platform",        objective: "Improve first-call resolution to 85% and reduce average handle time by 20%.",                            status: "In Review", owner: "Olivia Grant", ownerInitial: "OG", ownerColor: "#ec4899", rfqs: 0, deadline: "Jun 25, 2024" },
  { id: "RFP-2024-015", clientId: "CLI-0081",                      clientName: "FastTrack Fulfilment",   clientSub: "Warehouse Robotics Integration",       objective: "Increase pick-and-pack throughput by 3× while reducing labour costs by 45%.",                            status: "Draft",     owner: "Dev Anand",    ownerInitial: "DA", ownerColor: "#0ea5e9", rfqs: 2, deadline: "Nov 30, 2024" },
  { id: "RFP-2024-001", clientId: "CLI-0011",                      clientName: "Apex Manufacturing Ltd.", clientSub: "Industrial HVAC Procurement",         objective: "Reduce energy costs by 30% and improve air quality compliance across facilities.",                       status: "Active",    owner: "Sarah Chen",   ownerInitial: "SC", ownerColor: "#22c55e", rfqs: 2, deadline: "Apr 15, 2024" },
  { id: "RFP-2024-004", clientId: "CLI-0055",                      clientName: "Meridian Logistics",     clientSub: "Fleet Management & Telematics",       objective: "Cut fuel spend by 20% and improve on-time delivery rate to 97%.",                                         status: "Draft",     owner: "Priya Patel",  ownerInitial: "PP", ownerColor: "#8b5cf6", rfqs: 4, deadline: "Jul 15, 2024" },
];

const FilterDropdown = ({
  label, options, value, onChange,
}: { label: string; options: string[]; value: string; onChange: (v: string) => void }) => (
  <div className="relative">
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`h-9 pl-3 pr-8 rounded-lg border text-sm appearance-none cursor-pointer outline-none [font-family:'Inter',Helvetica] transition-colors ${
        value
          ? "border-[#6100ff] bg-[#f0ebff] text-[#6100ff] font-medium"
          : "border-[#dcdfe6] bg-white text-[#3c3c3c]"
      }`}
    >
      <option value="">{label}</option>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
    <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2">
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
        <path d="M3 4.5L6 7.5L9 4.5" stroke={value ? "#6100ff" : "#878787"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  </div>
);

const HubSpotBadge = () => (
  <span className="inline-flex w-fit items-center gap-1 px-1.5 py-[3px] bg-[#fff1ec] border border-[#ffc9b3] rounded-full whitespace-nowrap">
    {/* HubSpot sprocket icon — official shape */}
    <svg width="9" height="9" viewBox="0 0 512 512" fill="#ff7a59">
      <path d="M309.4 151.1V107a28.3 28.3 0 0 0 16.3-25.5 28.3 28.3 0 1 0-56.6 0 28.3 28.3 0 0 0 16.3 25.5v44.1a80.2 80.2 0 0 0-38.1 19.4L118.7 91.6A30 30 0 1 0 103 107.3l127 79.2a80.5 80.5 0 0 0 0 139L103.1 404.7a30 30 0 1 0 15.5 15.7l128.8-78.9a80.4 80.4 0 1 0 62-190.4z"/>
    </svg>
    <span className="text-[#ff5c35] text-[10px] [font-family:'Inter',Helvetica] font-semibold leading-none tracking-tight">
      HubSpot
    </span>
  </span>
);

/*
  9-column grid.
  Objective is capped at a fixed 240px so it never balloon on wide viewports.
  Client takes 1fr — company names always benefit from extra width.
  All other columns are fixed.
  Fixed: RFP no.(175) + Client ID(125) + Objective(240) + Status(130) + Owner(195) + RFQs(75) + Deadline(148) + Action(52) = 1140px
  Client → 1fr (fills the rest, e.g. ~228px on 1368px, much more on wider screens)
*/
const COLS = "205px 155px 1fr 1fr 130px 195px 105px 148px 52px";

const TH = ({ label, center }: { label: string; center?: boolean }) => (
  <div
    className={`px-5 py-3 [font-family:'Inter',Helvetica] font-medium text-[11px] text-[#9ca3af] uppercase tracking-wider whitespace-nowrap select-none ${center ? "text-center" : ""}`}
  >
    {label}
  </div>
);

const allStatuses: RFPStatus[] = ["In Review", "Draft", "Active", "Won", "Closed"];

export const RFPsSection = (): JSX.Element => {
  const [, navigate] = useLocation();
  const [search, setSearch]             = useState("");
  const [sourceFilter, setSourceFilter] = useState<"All" | "Manual" | "Hubspot">("All");
  const [statusFilter, setStatusFilter] = useState("");

  const filtered = rfps.filter((r) => {
    const q = search.toLowerCase();
    const matchSearch  = r.clientName.toLowerCase().includes(q) || r.objective.toLowerCase().includes(q) || r.id.toLowerCase().includes(q) || r.clientId.toLowerCase().includes(q);
    const matchSource  = sourceFilter === "All" || (sourceFilter === "Hubspot" && r.source === "hubspot") || (sourceFilter === "Manual" && !r.source);
    const matchStatus  = !statusFilter || r.status === statusFilter;
    return matchSearch && matchSource && matchStatus;
  });

  return (
    <div className="flex flex-col w-full px-9">

      {/* Page title */}
      <div className="flex items-center gap-3 py-5">
        <h1 className="[font-family:'Inter',Helvetica] font-semibold text-[#111111] text-2xl tracking-[0.24px] leading-7 whitespace-nowrap">
          RFP's
        </h1>
        <span className="inline-flex items-center justify-center px-2 py-0.5 bg-[#eaeaea] rounded-lg [font-family:'Inter',Helvetica] font-normal text-[#3c3c3c] text-sm">
          {rfps.length}
        </span>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 pb-5 w-full">

        {/* Left group */}
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="flex h-9 items-center gap-2 px-3 bg-white rounded-lg border border-[#dcdfe6] shadow-[0_1px_2px_rgba(0,0,0,0.05)] w-[240px]">
            <svg width="15" height="15" viewBox="0 0 18 18" fill="none" className="flex-shrink-0">
              <circle cx="8" cy="8" r="5" stroke="#9ca3af" strokeWidth="1.5"/>
              <path d="M12 12L15 15" stroke="#9ca3af" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            <input
              className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm bg-transparent border-none outline-none w-full placeholder:text-[#b0b5bf]"
              placeholder="Search by Client or Objectives..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Source tab group */}
          <div className="flex items-center h-9 bg-[#f2f2f4] border border-[#dcdfe6] rounded-lg px-1 gap-0.5">
            {(["All", "Manual", "Hubspot"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setSourceFilter(s)}
                className={`px-3 py-1.5 rounded-md [font-family:'Inter',Helvetica] text-sm transition-all leading-none ${
                  sourceFilter === s
                    ? "bg-white font-medium text-[#111111] shadow-sm"
                    : "font-normal text-[#6b7280] hover:text-[#111111]"
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          {/* Status filter */}
          <FilterDropdown
            label="Status"
            options={allStatuses}
            value={statusFilter}
            onChange={setStatusFilter}
          />

          {/* Clear */}
          {statusFilter && (
            <button
              onClick={() => setStatusFilter("")}
              className="flex items-center gap-1.5 h-9 px-2 [font-family:'Inter',Helvetica] font-normal text-sm text-[#878787] hover:text-[#111111] transition-colors"
            >
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                <path d="M3 3L11 11M3 11L11 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
              </svg>
              Clear
            </button>
          )}
        </div>

        {/* Right group */}
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-3 py-1.5 bg-white border border-[#dcdfe6] rounded-lg shadow-[0_1px_2px_rgba(0,0,0,0.04)] [font-family:'Inter',Helvetica] font-normal text-[#1d1d1d] text-sm hover:bg-[#f6f8fa] transition-colors whitespace-nowrap">
            {/* Circular sync / refresh arrows */}
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#3c3c3c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="1 4 1 10 7 10" />
              <polyline points="23 20 23 14 17 14" />
              <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10" />
              <path d="M3.51 15a9 9 0 0 0 14.85 3.36L23 14" />
            </svg>
            Resync Hubspot
          </button>
          <button className="flex items-center gap-2 px-3 py-1.5 bg-[#4b1c89] hover:bg-[#3d1670] rounded-lg [font-family:'Inter',Helvetica] font-normal text-white text-sm transition-colors whitespace-nowrap">
            <svg width="15" height="15" viewBox="0 0 18 18" fill="none">
              <path d="M9 3V15M3 9H15" stroke="white" strokeWidth="1.6" strokeLinecap="round"/>
            </svg>
            Create RFP
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="w-full rounded-xl border border-[#e5e7eb] overflow-hidden bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]">

        {/* Header */}
        <div className="grid bg-[#f8f9fb] border-b border-[#e5e7eb]" style={{ gridTemplateColumns: COLS }}>
          <TH label="RFP No." />
          <TH label="Client ID" />
          <TH label="Client" />
          <TH label="Objective" />
          <TH label="Status" />
          <TH label="Owner" />
          <TH label="RFQs" center />
          <TH label="Deadline" />
          <TH label="" />
        </div>

        {/* Rows */}
        <div>
          {filtered.map((rfp, i) => {
            const sc         = statusConfig[rfp.status];
            const isHubspot  = rfp.source === "hubspot";
            const unassigned = !rfp.owner;
            const highlight  = isHubspot && unassigned;
            const isLast     = i === filtered.length - 1;

            return (
              <div
                key={rfp.id}
                onClick={() => navigate(`/rfp/${rfp.id}`)}
                className={`grid items-center group cursor-pointer transition-colors ${!isLast ? "border-b border-[#ebebeb]" : ""} ${
                  highlight ? "bg-[#fffdf5] hover:bg-[#fffbec]" : "bg-white hover:bg-[#fafbfc]"
                }`}
                style={{ gridTemplateColumns: COLS }}
              >
                {/* RFP No. */}
                <div className="px-5 py-4 flex flex-col gap-1.5">
                  <span className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-xs tracking-wide whitespace-nowrap">
                    {rfp.id}
                  </span>
                  {isHubspot && <HubSpotBadge />}
                </div>

                {/* Client ID */}
                <div className="px-5 py-4">
                  <span className="[font-family:'Inter',Helvetica] font-normal text-[#6b7280] text-xs whitespace-nowrap">
                    {rfp.clientId}
                  </span>
                </div>

                {/* Client */}
                <div className="px-5 py-4 min-w-0">
                  <p className="[font-family:'Inter',Helvetica] font-semibold text-[#111111] text-sm leading-snug truncate">
                    {rfp.clientName}
                  </p>
                  <p className="[font-family:'Inter',Helvetica] font-normal text-[#9ca3af] text-xs mt-0.5 leading-tight truncate">
                    {rfp.clientSub}
                  </p>
                </div>

                {/* Objective */}
                <div className="px-5 py-4 min-w-0">
                  <p className="[font-family:'Inter',Helvetica] font-normal text-[#4b5563] text-xs leading-relaxed line-clamp-2">
                    {rfp.objective}
                  </p>
                </div>

                {/* Status */}
                <div className="px-5 py-4">
                  <span
                    className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md [font-family:'Inter',Helvetica] font-normal text-xs whitespace-nowrap"
                    style={{ backgroundColor: sc.bg, color: sc.text }}
                  >
                    <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: sc.dot }} />
                    {rfp.status}
                  </span>
                </div>

                {/* Owner */}
                <div className="px-5 py-4 min-w-0">
                  {rfp.owner ? (
                    <div className="flex items-center gap-2">
                      <div
                        className="w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center text-white text-[9px] font-bold"
                        style={{ backgroundColor: rfp.ownerColor }}
                      >
                        {rfp.ownerInitial}
                      </div>
                      <span className="[font-family:'Inter',Helvetica] text-xs text-[#111111] truncate">
                        {rfp.owner}
                      </span>
                    </div>
                  ) : (
                    <button className="[font-family:'Inter',Helvetica] font-normal text-[#6100ff] text-xs hover:underline whitespace-nowrap">
                      Assign owner
                    </button>
                  )}
                </div>

                {/* RFQs */}
                <div className="px-5 py-4 text-center">
                  <span className="[font-family:'Inter',Helvetica] font-normal text-[#111111] text-sm">
                    {rfp.rfqs}
                  </span>
                </div>

                {/* Deadline */}
                <div className="px-5 py-4">
                  <span className="[font-family:'Inter',Helvetica] font-normal text-[#6b7280] text-xs whitespace-nowrap">
                    {rfp.deadline}
                  </span>
                </div>

                {/* Action */}
                <div className="py-4 flex items-center justify-center">
                  <button className="w-7 h-7 flex items-center justify-center rounded-lg opacity-0 group-hover:opacity-100 hover:bg-[#f1f2f5] transition-all">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <circle cx="8" cy="3.5" r="1.1" fill="#9ca3af"/>
                      <circle cx="8" cy="8"   r="1.1" fill="#9ca3af"/>
                      <circle cx="8" cy="12.5" r="1.1" fill="#9ca3af"/>
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="py-16 text-center [font-family:'Inter',Helvetica] text-[#9ca3af] text-sm">
              No RFPs match your filters.
            </div>
          )}
        </div>
      </div>

      <div className="h-10" />
    </div>
  );
};
