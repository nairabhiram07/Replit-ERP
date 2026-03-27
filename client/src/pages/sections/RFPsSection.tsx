import { useState } from "react";

type RFPStatus = "In Review" | "Draft" | "Active" | "Won" | "Closed";
type RFPSource = "hubspot" | "manual";

interface RFPEntry {
  id: string;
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
  {
    id: "RFP-2024-002", source: "hubspot",
    clientName: "Global Finance Corp.", clientSub: "Enterprise Software Licensing",
    objective: "Consolidate 6 legacy systems into a unified platform, cutting IT overhead by 40%.",
    status: "In Review", owner: "James Miller", ownerInitial: "JM", ownerColor: "#f59e0b",
    rfqs: 3, deadline: "May 1, 2024",
  },
  {
    id: "RFP-2024-003", source: "hubspot",
    clientName: "TechVentures Inc.", clientSub: "Data Center Infrastructure Upgrade",
    objective: "Achieve 99.99% uptime SLA and reduce power consumption by 25%.",
    status: "Draft", owner: null, rfqs: 0, deadline: "Jun 30, 2024",
  },
  {
    id: "RFP-2024-005", source: "hubspot",
    clientName: "Northbank Financial", clientSub: "Cybersecurity Managed Services",
    objective: "Achieve ISO 27001 certification and reduce mean time to detect threats to under 1 hour.",
    status: "Active", owner: null, rfqs: 0, deadline: "Aug 1, 2024",
  },
  {
    id: "RFP-2024-006",
    clientName: "Castleton Retail Group", clientSub: "HR & Payroll Platform Migration",
    objective: "Automate payroll for 5,000 employees across 12 countries, reducing processing time by 60%.",
    status: "Won", owner: "Marcus Webb", ownerInitial: "MW", ownerColor: "#8b5cf6",
    rfqs: 0, deadline: "Jun 10, 2024",
  },
  {
    id: "RFP-2024-007", source: "hubspot",
    clientName: "Sapphire Properties", clientSub: "Smart Building IoT Sensors",
    objective: "Enable dynamic space utilisation and cut building operating costs by 15%.",
    status: "Draft", owner: null, rfqs: 0, deadline: "Sep 30, 2024",
  },
  {
    id: "RFP-2024-008",
    clientName: "Helix Healthcare", clientSub: "Cloud Document Management System",
    objective: "Reduce document retrieval time from 48 hours to under 5 minutes and achieve HIPAA compliance.",
    status: "In Review", owner: "Dr. Anika Rao", ownerInitial: "AR", ownerColor: "#14b8a6",
    rfqs: 0, deadline: "Jul 20, 2024",
  },
  {
    id: "RFP-2024-009", source: "hubspot",
    clientName: "OceanBridge Shipping", clientSub: "Supply Chain Visibility Platform",
    objective: "Reduce missed shipment windows by 35% and provide end-to-end customer tracking transparency.",
    status: "Active", owner: "Lena Hoffman", ownerInitial: "LH", ownerColor: "#0ea5e9",
    rfqs: 0, deadline: "Aug 15, 2024",
  },
  {
    id: "RFP-2024-010",
    clientName: "EduFirst Academy", clientSub: "Digital Learning Management System",
    objective: "Increase student engagement scores by 25% and reduce instructor administrative load by 50%.",
    status: "Closed", owner: "Tom Nguyen", ownerInitial: "TN", ownerColor: "#6100ff",
    rfqs: 0, deadline: "May 20, 2024",
  },
  {
    id: "RFP-2024-011", source: "hubspot",
    clientName: "Precision Robotics Co.", clientSub: "Manufacturing Execution System",
    objective: "Reduce production defect rate by 40% and achieve full traceability across the production line.",
    status: "Draft", owner: null, rfqs: 0, deadline: "Oct 1, 2024",
  },
  {
    id: "RFP-2024-012",
    clientName: "Luminary Brands", clientSub: "Consumer Data Platform",
    objective: "Build a single 360° customer view to power personalisation and improve ROAS by 3×.",
    status: "Active", owner: "Rachel Kim", ownerInitial: "RK", ownerColor: "#22c55e",
    rfqs: 0, deadline: "Jul 1, 2024",
  },
  {
    id: "RFP-2024-013", source: "hubspot",
    clientName: "GreenGrid Utilities", clientSub: "Renewable Energy Monitoring",
    objective: "Maximise energy yield through predictive maintenance and reduce unplanned downtime by 70%.",
    status: "Draft", owner: null, rfqs: 0, deadline: "Sep 15, 2024",
  },
  {
    id: "RFP-2024-014",
    clientName: "Starlight Insurance", clientSub: "Cloud Contact Centre Platform",
    objective: "Improve first-call resolution to 85% and reduce average handle time by 20%.",
    status: "In Review", owner: "Olivia Grant", ownerInitial: "OG", ownerColor: "#ec4899",
    rfqs: 0, deadline: "Jun 25, 2024",
  },
  {
    id: "RFP-2024-015",
    clientName: "FastTrack Fulfilment", clientSub: "Warehouse Robotics Integration",
    objective: "Increase pick-and-pack throughput by 3× while reducing labour costs by 45%.",
    status: "Draft", owner: "Dev Anand", ownerInitial: "DA", ownerColor: "#0ea5e9",
    rfqs: 2, deadline: "Nov 30, 2024",
  },
  {
    id: "RFP-2024-001",
    clientName: "Apex Manufacturing Ltd.", clientSub: "Industrial HVAC System Procurement",
    objective: "Reduce energy costs by 30% and improve air quality compliance across facilities.",
    status: "Active", owner: "Sarah Chen", ownerInitial: "SC", ownerColor: "#22c55e",
    rfqs: 2, deadline: "Apr 15, 2024",
  },
  {
    id: "RFP-2024-004",
    clientName: "Meridian Logistics", clientSub: "Fleet Management & Telematics",
    objective: "Cut fuel spend by 20% and improve on-time delivery rate to 97%.",
    status: "Draft", owner: "Priya Patel", ownerInitial: "PP", ownerColor: "#8b5cf6",
    rfqs: 4, deadline: "Jul 15, 2024",
  },
];

const HubSpotIcon = () => (
  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#fff4f0] border border-[#ffd5c2] rounded text-[#e8490a] text-[10px] [font-family:'Inter',Helvetica] font-semibold leading-none">
    <svg width="8" height="8" viewBox="0 0 12 12" fill="none">
      <circle cx="6" cy="6" r="5.5" fill="#e8490a" />
      <path d="M4.5 4.5C4.5 3.7 5.2 3 6 3s1.5.7 1.5 1.5v.8a1.5 1.5 0 1 1-1 0V4.5a.5.5 0 0 0-1 0v3a.5.5 0 0 0 1 0V7" stroke="white" strokeWidth="0.7" strokeLinecap="round" />
    </svg>
    HubSpot
  </span>
);

export const RFPsSection = (): JSX.Element => {
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState<"All" | "Manual" | "Hubspot">("All");
  const [statusFilter, setStatusFilter] = useState("");

  const filtered = rfps.filter((r) => {
    const matchSearch =
      r.clientName.toLowerCase().includes(search.toLowerCase()) ||
      r.objective.toLowerCase().includes(search.toLowerCase()) ||
      r.id.toLowerCase().includes(search.toLowerCase());
    const matchSource =
      sourceFilter === "All" ||
      (sourceFilter === "Hubspot" && r.source === "hubspot") ||
      (sourceFilter === "Manual" && !r.source);
    const matchStatus = !statusFilter || r.status === statusFilter;
    return matchSearch && matchSource && matchStatus;
  });

  const allStatuses: RFPStatus[] = ["In Review", "Draft", "Active", "Won", "Closed"];

  return (
    <div className="flex flex-col w-full px-9">
      {/* Page header */}
      <div className="flex items-center justify-between py-5">
        <div className="flex items-center gap-3">
          <h1 className="[font-family:'Inter',Helvetica] font-semibold text-[#111111] text-2xl leading-[28px]">
            RFP's
          </h1>
          <div className="inline-flex items-center justify-center px-2.5 py-1 bg-[#eaeaea] rounded-lg">
            <span className="[font-family:'Inter',Helvetica] font-normal text-[#3c3c3c] text-sm">{rfps.length}</span>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-3 pb-5 w-full">
        {/* Search */}
        <div className="flex h-9 items-center gap-2 px-3 bg-white rounded-lg border border-[#dcdfe6] shadow-[0px_1px_2px_#0000000d] w-[260px] flex-shrink-0">
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none" className="flex-shrink-0">
            <circle cx="6.5" cy="6.5" r="5" stroke="#878787" strokeWidth="1.3" />
            <path d="M10.5 10.5L13.5 13.5" stroke="#878787" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
          <input
            className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm bg-transparent border-none outline-none w-full"
            placeholder="Search by Client or Objectives..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Source tabs */}
        <div className="flex items-center h-9 bg-[#f1f2f5] rounded-lg p-1 gap-0.5">
          {(["All", "Manual", "Hubspot"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSourceFilter(s)}
              className={`px-3 h-7 rounded-md [font-family:'Inter',Helvetica] font-normal text-sm transition-colors ${
                sourceFilter === s
                  ? "bg-white text-[#111111] shadow-sm"
                  : "text-[#878787] hover:text-[#3c3c3c]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Status filter */}
        <div className="relative">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={`h-9 pl-8 pr-8 rounded-lg border text-sm appearance-none cursor-pointer outline-none [font-family:'Inter',Helvetica] transition-colors ${
              statusFilter
                ? "border-[#6100ff] bg-[#f0ebff] text-[#6100ff] font-medium"
                : "border-[#dcdfe6] bg-white text-[#3c3c3c]"
            }`}
          >
            <option value="">Add filters</option>
            {allStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <div className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M1 3h12M3 7h8M5 11h4" stroke={statusFilter ? "#6100ff" : "#878787"} strokeWidth="1.3" strokeLinecap="round" />
            </svg>
          </div>
          <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2">
            <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
              <path d="M3 4.5L6 7.5L9 4.5" stroke={statusFilter ? "#6100ff" : "#878787"} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Resync Hubspot */}
        <button className="h-9 flex items-center gap-2 px-4 rounded-lg border border-[#dcdfe6] bg-white [font-family:'Inter',Helvetica] font-normal text-[#3c3c3c] text-sm hover:bg-[#f6f8fa] transition-colors flex-shrink-0">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M12 7A5 5 0 1 1 7 2" stroke="#3c3c3c" strokeWidth="1.3" strokeLinecap="round" />
            <path d="M7 2L9.5 4.5M7 2L9.5 0" stroke="#3c3c3c" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Resync Hubspot
        </button>

        {/* Create RFP */}
        <button className="h-9 flex items-center gap-2 px-4 rounded-lg bg-[#4b1c89] hover:bg-[#3d1670] text-white [font-family:'Inter',Helvetica] font-normal text-sm transition-colors flex-shrink-0">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M7 2V12M2 7H12" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          Create RFP
        </button>
      </div>

      {/* Table */}
      <div className="w-full bg-white rounded-xl border border-[#dcdfe6] overflow-hidden">
        {/* Table header */}
        <div className="grid bg-[#f6f8fa] border-b border-[#dcdfe6]" style={{ gridTemplateColumns: "180px 220px 1fr 120px 160px 60px 110px 48px" }}>
          {["Client ID", "Client", "Objective", "Status", "Owner", "RFQs", "Deadline", "Action"].map((col) => (
            <div key={col} className="px-4 py-3 [font-family:'Inter',Helvetica] font-medium text-[#878787] text-xs uppercase tracking-wide whitespace-nowrap">
              {col}
            </div>
          ))}
        </div>

        {/* Rows */}
        <div className="divide-y divide-[#dcdfe6]">
          {filtered.map((rfp) => {
            const sc = statusConfig[rfp.status];
            return (
              <div
                key={rfp.id}
                className="grid items-center hover:bg-[#fafcfd] transition-colors cursor-pointer"
                style={{ gridTemplateColumns: "180px 220px 1fr 120px 160px 60px 110px 48px" }}
              >
                {/* Client ID */}
                <div className="px-4 py-3 flex flex-col gap-1">
                  <span className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-sm whitespace-nowrap">
                    {rfp.id}
                  </span>
                  {rfp.source === "hubspot" && <HubSpotIcon />}
                </div>

                {/* Client */}
                <div className="px-4 py-3">
                  <p className="[font-family:'Inter',Helvetica] font-semibold text-[#111111] text-sm leading-tight">{rfp.clientName}</p>
                  <p className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs mt-0.5 leading-tight">{rfp.clientSub}</p>
                </div>

                {/* Objective */}
                <div className="px-4 py-3">
                  <p className="[font-family:'Inter',Helvetica] font-normal text-[#3c3c3c] text-sm leading-snug line-clamp-2">
                    {rfp.objective}
                  </p>
                </div>

                {/* Status */}
                <div className="px-4 py-3">
                  <div
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md whitespace-nowrap"
                    style={{ backgroundColor: sc.bg }}
                  >
                    <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: sc.dot }} />
                    <span className="[font-family:'Inter',Helvetica] font-normal text-xs" style={{ color: sc.text }}>
                      {rfp.status}
                    </span>
                  </div>
                </div>

                {/* Owner */}
                <div className="px-4 py-3">
                  {rfp.owner ? (
                    <div className="flex items-center gap-2">
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-semibold flex-shrink-0"
                        style={{ backgroundColor: rfp.ownerColor }}
                      >
                        {rfp.ownerInitial}
                      </div>
                      <span className="[font-family:'Inter',Helvetica] font-normal text-[#111111] text-sm whitespace-nowrap">
                        {rfp.owner}
                      </span>
                    </div>
                  ) : (
                    <button className="[font-family:'Inter',Helvetica] font-normal text-[#6100ff] text-sm hover:underline whitespace-nowrap">
                      Assign owner
                    </button>
                  )}
                </div>

                {/* RFQs */}
                <div className="px-4 py-3">
                  <span className="[font-family:'Inter',Helvetica] font-normal text-[#111111] text-sm">
                    {rfp.rfqs}
                  </span>
                </div>

                {/* Deadline */}
                <div className="px-4 py-3">
                  <span className="[font-family:'Inter',Helvetica] font-normal text-[#3c3c3c] text-sm whitespace-nowrap">
                    {rfp.deadline}
                  </span>
                </div>

                {/* Action */}
                <div className="px-4 py-3 flex items-center justify-center">
                  <button className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-[#f1f2f5] text-[#878787] hover:text-[#111111] transition-colors">
                    <svg width="16" height="4" viewBox="0 0 16 4" fill="none">
                      <circle cx="2" cy="2" r="1.5" fill="currentColor" />
                      <circle cx="8" cy="2" r="1.5" fill="currentColor" />
                      <circle cx="14" cy="2" r="1.5" fill="currentColor" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="py-12 text-center [font-family:'Inter',Helvetica] text-[#878787] text-sm">
              No RFPs match your filters.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
