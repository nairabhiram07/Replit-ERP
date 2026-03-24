import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type ActionType = "Created" | "Updated" | "Deleted" | "Approved" | "Rejected" | "Login" | "Logout";
type Module = "Users" | "Roles" | "Teams" | "RFP" | "RFQ" | "Finance" | "Project" | "System";

interface AuditEntry {
  id: string;
  user: string;
  userInitial: string;
  action: ActionType;
  module: Module;
  description: string;
  ipAddress: string;
  timestamp: string;
}

const auditLogs: AuditEntry[] = [
  {
    id: "1",
    user: "Abhiram Nair",
    userInitial: "A",
    action: "Approved",
    module: "RFP",
    description: "Approved RFP #2024-089 for Acme Corp",
    ipAddress: "192.168.1.10",
    timestamp: "27/05/2025 09:42 AM",
  },
  {
    id: "2",
    user: "Bella Thompson",
    userInitial: "B",
    action: "Created",
    module: "Users",
    description: "Added new user Carlos Mendoza",
    ipAddress: "192.168.1.22",
    timestamp: "27/05/2025 09:15 AM",
  },
  {
    id: "3",
    user: "Ethan Park",
    userInitial: "E",
    action: "Updated",
    module: "RFQ",
    description: "Updated RFQ #2024-112 pricing details",
    ipAddress: "192.168.1.35",
    timestamp: "27/05/2025 08:58 AM",
  },
  {
    id: "4",
    user: "Diana Kim",
    userInitial: "D",
    action: "Deleted",
    module: "Project",
    description: "Removed archived project Phoenix v1",
    ipAddress: "192.168.1.18",
    timestamp: "27/05/2025 08:30 AM",
  },
  {
    id: "5",
    user: "Fiona Chen",
    userInitial: "F",
    action: "Created",
    module: "RFP",
    description: "Submitted new RFP #2024-093 for TechGen Ltd",
    ipAddress: "192.168.1.47",
    timestamp: "26/05/2025 05:12 PM",
  },
  {
    id: "6",
    user: "Gabriel Lee",
    userInitial: "G",
    action: "Rejected",
    module: "Finance",
    description: "Rejected expense claim #EXP-2025-401",
    ipAddress: "192.168.1.52",
    timestamp: "26/05/2025 04:45 PM",
  },
  {
    id: "7",
    user: "Hannah Martinez",
    userInitial: "H",
    action: "Updated",
    module: "Roles",
    description: "Modified permissions for Project Manager role",
    ipAddress: "192.168.1.61",
    timestamp: "26/05/2025 03:20 PM",
  },
  {
    id: "8",
    user: "Ishaan Patel",
    userInitial: "I",
    action: "Login",
    module: "System",
    description: "User logged in successfully",
    ipAddress: "192.168.1.74",
    timestamp: "26/05/2025 09:00 AM",
  },
  {
    id: "9",
    user: "Jasmine Rodriguez",
    userInitial: "J",
    action: "Created",
    module: "Teams",
    description: "Created new team: Pre-Sales East",
    ipAddress: "192.168.1.83",
    timestamp: "25/05/2025 11:30 AM",
  },
  {
    id: "10",
    user: "Karan Singh",
    userInitial: "K",
    action: "Updated",
    module: "Project",
    description: "Updated project milestone dates for Q3",
    ipAddress: "192.168.1.91",
    timestamp: "25/05/2025 10:15 AM",
  },
  {
    id: "11",
    user: "Abhiram Nair",
    userInitial: "A",
    action: "Logout",
    module: "System",
    description: "User session ended",
    ipAddress: "192.168.1.10",
    timestamp: "24/05/2025 06:30 PM",
  },
  {
    id: "12",
    user: "Bella Thompson",
    userInitial: "B",
    action: "Updated",
    module: "Users",
    description: "Changed role of Diana Kim to Project Manager",
    ipAddress: "192.168.1.22",
    timestamp: "24/05/2025 02:10 PM",
  },
];

const actionConfig: Record<ActionType, { bg: string; text: string }> = {
  Created:  { bg: "#dcfce7", text: "#166534" },
  Updated:  { bg: "#dbeafe", text: "#1e40af" },
  Deleted:  { bg: "#fee2e2", text: "#991b1b" },
  Approved: { bg: "#d1fae5", text: "#065f46" },
  Rejected: { bg: "#fef3c7", text: "#92400e" },
  Login:    { bg: "#f3e8ff", text: "#6b21a8" },
  Logout:   { bg: "#f1f2f5", text: "#2f3948" },
};

const moduleColors: Record<Module, string> = {
  Users:   "#6100ff",
  Roles:   "#0ea5e9",
  Teams:   "#22c55e",
  RFP:     "#f59e0b",
  RFQ:     "#ef4444",
  Finance: "#8b5cf6",
  Project: "#ec4899",
  System:  "#6b7280",
};

const allModules: Module[] = ["Users", "Roles", "Teams", "RFP", "RFQ", "Finance", "Project", "System"];
const allActions: ActionType[] = ["Created", "Updated", "Deleted", "Approved", "Rejected", "Login", "Logout"];

const AuditFilterDropdown = ({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) => (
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
      {options.map((o) => (
        <option key={o} value={o}>{o}</option>
      ))}
    </select>
    <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2">
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
        <path
          d="M3 4.5L6 7.5L9 4.5"
          stroke={value ? "#6100ff" : "#878787"}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  </div>
);

export const AuditLogSection = (): JSX.Element => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterModule, setFilterModule] = useState("");
  const [filterAction, setFilterAction] = useState("");

  const hasActiveFilter = searchQuery !== "" || filterModule !== "" || filterAction !== "";

  const clearAll = () => { setSearchQuery(""); setFilterModule(""); setFilterAction(""); };

  const filtered = auditLogs.filter((log) => {
    const matchSearch =
      log.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchModule = !filterModule || log.module === filterModule;
    const matchAction = !filterAction || log.action === filterAction;
    return matchSearch && matchModule && matchAction;
  });

  return (
    <div className="flex flex-col w-full">
      {/* Header */}
      <div className="inline-flex items-center gap-4 py-6">
        <h2 className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-xl leading-[24px] whitespace-nowrap">
          Audit Log
        </h2>
        <div className="inline-flex items-center justify-center gap-2.5 px-2 py-1 bg-[#eaeaea] rounded-lg">
          <span className="[font-family:'Inter',Helvetica] font-normal text-[#3c3c3c] text-sm whitespace-nowrap">
            {filtered.length}/{auditLogs.length}
          </span>
        </div>
      </div>

      {/* Filters row — same style as Users page */}
      <div className="flex items-center gap-3 pb-6 w-full">
        {/* Search */}
        <div className="flex h-9 items-center gap-2 px-3 py-2 bg-white rounded-lg border border-solid border-[#dcdfe6] shadow-[0px_1px_2px_#0000000d] min-w-[220px]">
          <img className="w-4 h-4 flex-shrink-0" alt="Search" src="/figmaAssets/remix-icons-line-system-search-line.svg" />
          <input
            className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm bg-transparent border-none outline-none w-full"
            placeholder="Search by user or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Divider */}
        <div className="w-px h-6 bg-[#dcdfe6] flex-shrink-0" />

        {/* Dropdowns */}
        <AuditFilterDropdown
          label="Module"
          options={allModules}
          value={filterModule}
          onChange={setFilterModule}
        />
        <AuditFilterDropdown
          label="Action"
          options={allActions}
          value={filterAction}
          onChange={setFilterAction}
        />

        {/* Clear */}
        {hasActiveFilter && (
          <button
            onClick={clearAll}
            className="[font-family:'Inter',Helvetica] font-normal text-[#6100ff] text-sm hover:underline whitespace-nowrap flex items-center gap-1"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M3 3L11 11M11 3L3 11" stroke="#6100ff" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="w-full bg-[#f6f8fa] rounded-lg p-2">
        <Table className="w-full">
          <TableHeader>
            <TableRow className="bg-[#fafcfd] border-b border-[#dcdfe6] hover:bg-[#fafcfd]">
              <TableHead className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm leading-[16.8px] py-4 px-4">
                User
              </TableHead>
              <TableHead className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm leading-[16.8px] py-4 px-4 w-[120px]">
                Action
              </TableHead>
              <TableHead className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm leading-[16.8px] py-4 px-4 w-[110px]">
                Module
              </TableHead>
              <TableHead className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm leading-[16.8px] py-4 px-4">
                Description
              </TableHead>
              <TableHead className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm leading-[16.8px] py-4 px-4 w-[140px]">
                IP Address
              </TableHead>
              <TableHead className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm leading-[16.8px] py-4 px-4 w-[180px]">
                Timestamp
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((log, index) => (
              <TableRow
                key={log.id}
                className={`h-[49px] bg-white border-b border-[#dcdfe6] hover:bg-gray-50 ${
                  index === filtered.length - 1 ? "border-b-0" : ""
                }`}
              >
                {/* User */}
                <TableCell className="py-0 px-4">
                  <div className="inline-flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#0f1627] flex items-center justify-center flex-shrink-0">
                      <span className="[font-family:'Inter',Helvetica] font-normal text-white text-sm">
                        {log.userInitial}
                      </span>
                    </div>
                    <span className="[font-family:'Inter',Helvetica] font-normal text-[#111111] text-sm whitespace-nowrap">
                      {log.user}
                    </span>
                  </div>
                </TableCell>

                {/* Action badge */}
                <TableCell className="py-0 px-4 w-[120px]">
                  <div
                    className="inline-flex items-center px-2 py-1 rounded"
                    style={{
                      backgroundColor: actionConfig[log.action].bg,
                      color: actionConfig[log.action].text,
                    }}
                  >
                    <span className="[font-family:'Inter',Helvetica] font-normal text-xs whitespace-nowrap">
                      {log.action}
                    </span>
                  </div>
                </TableCell>

                {/* Module badge */}
                <TableCell className="py-0 px-4 w-[110px]">
                  <div
                    className="inline-flex items-center gap-1.5 px-2 py-1 rounded"
                    style={{ backgroundColor: moduleColors[log.module] + "18" }}
                  >
                    <div
                      className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: moduleColors[log.module] }}
                    />
                    <span
                      className="[font-family:'Inter',Helvetica] font-normal text-xs whitespace-nowrap"
                      style={{ color: moduleColors[log.module] }}
                    >
                      {log.module}
                    </span>
                  </div>
                </TableCell>

                {/* Description */}
                <TableCell className="py-0 px-4">
                  <span className="[font-family:'Inter',Helvetica] font-normal text-[#111111] text-sm">
                    {log.description}
                  </span>
                </TableCell>

                {/* IP */}
                <TableCell className="py-0 px-4 w-[140px]">
                  <span className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm font-mono whitespace-nowrap">
                    {log.ipAddress}
                  </span>
                </TableCell>

                {/* Timestamp */}
                <TableCell className="py-0 px-4 w-[180px]">
                  <span className="[font-family:'Inter',Helvetica] font-normal text-[#111111] text-sm whitespace-nowrap">
                    {log.timestamp}
                  </span>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center [font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm">
                  No audit entries found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};
