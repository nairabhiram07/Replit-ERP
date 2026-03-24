import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { RolesPermissionsSection } from "./RolesPermissionsSection";
import { TeamsSection } from "./TeamsSection";
import { HierarchySection } from "./HierarchySection";
import { AuditLogSection } from "./AuditLogSection";
import { InviteUserModal } from "./InviteUserModal";

const tabs = [
  { label: "User", icon: "/figmaAssets/user-line.svg", alt: "User line" },
  { label: "Roles and Permissions", icon: "/figmaAssets/shield-line.svg", alt: "Shield line" },
  {
    label: "Teams",
    icon: "/figmaAssets/remix-icons-line-user-group-line.svg",
    alt: "Remix icons line",
  },
  {
    label: "Hierarchy",
    icon: "/figmaAssets/building-line.svg",
    alt: "Building line",
  },
  { label: "Audit", icon: "/figmaAssets/file-line.svg", alt: "File line" },
];

interface User {
  name: string;
  avatarInitial: string;
  avatarColor: string;
  email: string;
  role: string;
  department: string;
  team: string;
  status: "Active" | "Inactive" | "Pending";
  lastActive: string;
}

const avatarColors = ["#6100ff", "#0ea5e9", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#14b8a6"];

const users: User[] = [
  {
    name: "Abhiram Nair",
    avatarInitial: "A",
    avatarColor: avatarColors[0],
    email: "abhiram.nair@novus.com",
    role: "CEO",
    department: "Head",
    team: "Leadership",
    status: "Active",
    lastActive: "Just now",
  },
  {
    name: "Bella Thompson",
    avatarInitial: "B",
    avatarColor: avatarColors[1],
    email: "bella.thompson@novus.com",
    role: "Team Lead",
    department: "Sales",
    team: "CATI Team",
    status: "Active",
    lastActive: "2 hours ago",
  },
  {
    name: "Carlos Mendoza",
    avatarInitial: "C",
    avatarColor: avatarColors[2],
    email: "carlos.mendoza@novus.com",
    role: "Business Executive",
    department: "Pre-Sales",
    team: "CAVI Team",
    status: "Active",
    lastActive: "Yesterday",
  },
  {
    name: "Diana Kim",
    avatarInitial: "D",
    avatarColor: avatarColors[3],
    email: "diana.kim@novus.com",
    role: "Project Manager",
    department: "Sales",
    team: "CATI Team",
    status: "Inactive",
    lastActive: "3 days ago",
  },
  {
    name: "Ethan Park",
    avatarInitial: "E",
    avatarColor: avatarColors[4],
    email: "ethan.park@novus.com",
    role: "Sales Director",
    department: "Sales",
    team: "CAVI Team",
    status: "Active",
    lastActive: "1 hour ago",
  },
  {
    name: "Fiona Chen",
    avatarInitial: "F",
    avatarColor: avatarColors[5],
    email: "fiona.chen@novus.com",
    role: "Marketing Lead",
    department: "Pre-Sales",
    team: "CAVI Team",
    status: "Active",
    lastActive: "30 min ago",
  },
  {
    name: "Gabriel Lee",
    avatarInitial: "G",
    avatarColor: avatarColors[6],
    email: "gabriel.lee@novus.com",
    role: "Financial Analyst",
    department: "Pre-Sales",
    team: "CATI Team",
    status: "Pending",
    lastActive: "5 hours ago",
  },
  {
    name: "Hannah Martinez",
    avatarInitial: "H",
    avatarColor: avatarColors[7],
    email: "hannah.martinez@novus.com",
    role: "Product Manager",
    department: "Operations",
    team: "CATI Team",
    status: "Active",
    lastActive: "4 hours ago",
  },
  {
    name: "Ishaan Patel",
    avatarInitial: "I",
    avatarColor: avatarColors[0],
    email: "ishaan.patel@novus.com",
    role: "Operations Manager",
    department: "Operations",
    team: "CAVI Team",
    status: "Active",
    lastActive: "Today, 9:00 AM",
  },
  {
    name: "Jasmine Rodriguez",
    avatarInitial: "J",
    avatarColor: avatarColors[1],
    email: "jasmine.rodriguez@novus.com",
    role: "Tech Lead",
    department: "Operations",
    team: "CATI Team",
    status: "Active",
    lastActive: "15 min ago",
  },
  {
    name: "Karan Singh",
    avatarInitial: "K",
    avatarColor: avatarColors[2],
    email: "karan.singh@novus.com",
    role: "Creative Director",
    department: "Pre-Sales",
    team: "CAVI Team",
    status: "Inactive",
    lastActive: "1 week ago",
  },
];

const statusConfig = {
  Active:  { bg: "#dcfce7", text: "#166534", dot: "#22c55e" },
  Inactive: { bg: "#f1f2f5", text: "#2f3948", dot: "#9ca3af" },
  Pending: { bg: "#fef9c3", text: "#854d0e", dot: "#eab308" },
};

const allDepartments = Array.from(new Set(users.map((u) => u.department)));
const allTeams = Array.from(new Set(users.map((u) => u.team)));
const allRoles = Array.from(new Set(users.map((u) => u.role)));

const FilterDropdown = ({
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

const UserTab = (): JSX.Element => {
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState("");
  const [filterTeam, setFilterTeam] = useState("");
  const [filterRole, setFilterRole] = useState("");
  const [showInviteModal, setShowInviteModal] = useState(false);

  const filtered = users.filter((u) => {
    const matchSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchDept = !filterDept || u.department === filterDept;
    const matchTeam = !filterTeam || u.team === filterTeam;
    const matchRole = !filterRole || u.role === filterRole;
    return matchSearch && matchDept && matchTeam && matchRole;
  });

  const hasActiveFilter = search !== "" || filterDept !== "" || filterTeam !== "" || filterRole !== "";

  const clearAll = () => {
    setSearch("");
    setFilterDept("");
    setFilterTeam("");
    setFilterRole("");
  };

  return (
    <div className="flex flex-col w-full">
      {/* Header: Title + Count */}
      <div className="inline-flex items-center gap-4 py-6">
        <h2 className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-xl leading-[24px] whitespace-nowrap">
          Users
        </h2>
        <div className="inline-flex items-center justify-center gap-2.5 px-2 py-1 bg-[#eaeaea] rounded-lg">
          <span className="[font-family:'Inter',Helvetica] font-normal text-[#3c3c3c] text-sm">
            {filtered.length}/{users.length}
          </span>
        </div>
      </div>

      {/* Search + Dropdowns + Add User — all in one line */}
      <div className="flex items-center gap-3 pb-6 w-full">
        {/* Search */}
        <div className="flex h-9 items-center gap-2 px-3 py-2 bg-white rounded-lg border border-solid border-[#dcdfe6] shadow-[0px_1px_2px_#0000000d] min-w-[220px]">
          <img className="w-4 h-4 flex-shrink-0" alt="Search" src="/figmaAssets/remix-icons-line-system-search-line.svg" />
          <input
            className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm bg-transparent border-none outline-none w-full"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Divider */}
        <div className="w-px h-6 bg-[#dcdfe6] flex-shrink-0" />

        {/* Dropdowns */}
        <FilterDropdown label="Department" options={allDepartments} value={filterDept} onChange={setFilterDept} />
        <FilterDropdown label="Team" options={allTeams} value={filterTeam} onChange={setFilterTeam} />
        <FilterDropdown label="Role" options={allRoles} value={filterRole} onChange={setFilterRole} />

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

        {/* Spacer + Add User pushed to right */}
        <div className="flex-1" />
        <Button
          onClick={() => setShowInviteModal(true)}
          className="h-auto inline-flex items-center gap-2 px-3 py-1.5 bg-[#4b1c89] hover:bg-[#3d1670] rounded-lg flex-shrink-0"
        >
          <img className="w-5 h-5" alt="Add" src="/figmaAssets/remix-icons-line-system-add-line.svg" />
          <span className="[font-family:'Inter',Helvetica] font-normal text-white text-sm whitespace-nowrap">
            Add User
          </span>
        </Button>
      </div>

      {/* Table */}
      <div className="w-full bg-[#f6f8fa] rounded-xl border border-[#dcdfe6] overflow-hidden">
        <Table className="w-full">
          <TableHeader>
            <TableRow className="bg-[#f6f8fa] border-b border-[#dcdfe6] hover:bg-[#f6f8fa]">
              <TableHead className="[font-family:'Inter',Helvetica] font-medium text-[#878787] text-xs uppercase tracking-wide py-3 px-5 w-[280px]">
                User
              </TableHead>
              <TableHead className="[font-family:'Inter',Helvetica] font-medium text-[#878787] text-xs uppercase tracking-wide py-3 px-4 w-[160px]">
                Role
              </TableHead>
              <TableHead className="[font-family:'Inter',Helvetica] font-medium text-[#878787] text-xs uppercase tracking-wide py-3 px-4 w-[160px]">
                Department
              </TableHead>
              <TableHead className="[font-family:'Inter',Helvetica] font-medium text-[#878787] text-xs uppercase tracking-wide py-3 px-4 w-[150px]">
                Team
              </TableHead>
              <TableHead className="[font-family:'Inter',Helvetica] font-medium text-[#878787] text-xs uppercase tracking-wide py-3 px-4 w-[120px]">
                Status
              </TableHead>
              <TableHead className="[font-family:'Inter',Helvetica] font-medium text-[#878787] text-xs uppercase tracking-wide py-3 px-4 w-[140px]">
                Last Active
              </TableHead>
              <TableHead className="[font-family:'Inter',Helvetica] font-medium text-[#878787] text-xs uppercase tracking-wide py-3 px-4 w-[100px] text-center">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((user, index) => (
              <TableRow
                key={user.name}
                className={`bg-white border-b border-[#dcdfe6] hover:bg-[#fafcfd] transition-colors ${
                  index === filtered.length - 1 ? "border-b-0" : ""
                }`}
              >
                {/* Name + Email */}
                <TableCell className="py-3 px-5">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-semibold flex-shrink-0"
                      style={{ backgroundColor: user.avatarColor }}
                    >
                      {user.avatarInitial}
                    </div>
                    <div>
                      <div className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-sm leading-[18px]">
                        {user.name}
                      </div>
                      <div className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs leading-[16px] mt-0.5">
                        {user.email}
                      </div>
                    </div>
                  </div>
                </TableCell>

                {/* Role */}
                <TableCell className="py-3 px-4">
                  <span className="[font-family:'Inter',Helvetica] font-normal text-[#111111] text-sm">
                    {user.role}
                  </span>
                </TableCell>

                {/* Department */}
                <TableCell className="py-3 px-4">
                  <span className="[font-family:'Inter',Helvetica] font-normal text-[#111111] text-sm">
                    {user.department}
                  </span>
                </TableCell>

                {/* Team */}
                <TableCell className="py-3 px-4">
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-[#f0ebff] rounded-md [font-family:'Inter',Helvetica] font-normal text-[#6100ff] text-xs whitespace-nowrap">
                    {user.team}
                  </span>
                </TableCell>

                {/* Status */}
                <TableCell className="py-3 px-4">
                  <div
                    className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md"
                    style={{ backgroundColor: statusConfig[user.status].bg }}
                  >
                    <div
                      className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: statusConfig[user.status].dot }}
                    />
                    <span
                      className="[font-family:'Inter',Helvetica] font-normal text-xs whitespace-nowrap"
                      style={{ color: statusConfig[user.status].text }}
                    >
                      {user.status}
                    </span>
                  </div>
                </TableCell>

                {/* Last Active */}
                <TableCell className="py-3 px-4">
                  <span className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm whitespace-nowrap">
                    {user.lastActive}
                  </span>
                </TableCell>

                {/* Actions */}
                <TableCell className="py-3 px-4 text-center">
                  <div className="flex items-center justify-center gap-3">
                    <button className="[font-family:'Inter',Helvetica] font-normal text-[#6100ff] text-sm hover:underline whitespace-nowrap">
                      Edit
                    </button>
                    <span className="text-[#dcdfe6]">|</span>
                    <button className="[font-family:'Inter',Helvetica] font-normal text-[#ef4444] text-sm hover:underline whitespace-nowrap">
                      Remove
                    </button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center [font-family:'Inter',Helvetica] text-[#878787] text-sm">
                  No users found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <InviteUserModal open={showInviteModal} onClose={() => setShowInviteModal(false)} />
    </div>
  );
};

export const UserListSection = (): JSX.Element => {
  const [activeTab, setActiveTab] = useState("User");

  return (
    <div className="flex flex-col w-full">
      {/* Tab Navigation */}
      <div className="flex items-center relative self-stretch w-full bg-white overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.label}
            onClick={() => setActiveTab(tab.label)}
            className={`inline-flex items-center justify-center gap-3 px-6 py-4 relative flex-shrink-0 bg-white cursor-pointer ${
              activeTab === tab.label
                ? "border-b-2 border-[#6100ff]"
                : "border-b border-[#dcdfe6]"
            }`}
          >
            <img className="w-5 h-5" alt={tab.alt} src={tab.icon} />
            <span
              className={`[font-family:'Inter',Helvetica] font-normal text-base leading-[19.2px] whitespace-nowrap ${
                activeTab === tab.label ? "text-[#6100ff]" : "text-[#111111]"
              }`}
            >
              {tab.label}
            </span>
          </button>
        ))}
        <div className="flex-1 min-w-0 h-[52px] bg-white border-b border-[#dcdfe6]" />
      </div>

      {/* Tab Content */}
      <div className="w-full px-9 pt-0">
        {activeTab === "User" && <UserTab />}
        {activeTab === "Roles and Permissions" && <RolesPermissionsSection />}
        {activeTab === "Teams" && <TeamsSection />}
        {activeTab === "Hierarchy" && <HierarchySection />}
        {activeTab === "Audit" && <AuditLogSection />}
      </div>
    </div>
  );
};
