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

type AvatarType = "image" | "initial";

interface User {
  name: string;
  avatarType: AvatarType;
  avatarSrc?: string;
  avatarInitial?: string;
  email: string;
  role: string;
  team: string;
  teamIsUnassigned?: boolean;
  status: "Active" | "Inactive";
  joinDate: string;
  actionSrc: string;
}

const users: User[] = [
  {
    name: "Abhiram Nair",
    avatarType: "image",
    avatarSrc: "/figmaAssets/ellipse-2.svg",
    email: "abhiram.nair@novus.com",
    role: "CEO",
    team: "Head",
    status: "Active",
    joinDate: "15/11/2026",
    actionSrc: "/figmaAssets/frame-2106257324.svg",
  },
  {
    name: "Bella Thompson",
    avatarType: "initial",
    avatarInitial: "B",
    email: "bella.thompson@novus.com",
    role: "Team lead",
    team: "Sales",
    status: "Active",
    joinDate: "22/07/2019",
    actionSrc: "/figmaAssets/frame-2106257325.svg",
  },
  {
    name: "Carlos Mendoza",
    avatarType: "image",
    avatarSrc: "/figmaAssets/ellipse-10-1.png",
    email: "carlos.mendoza@novus.com",
    role: "Business executive",
    team: "Unassigned",
    teamIsUnassigned: true,
    status: "Active",
    joinDate: "03/04/2022",
    actionSrc: "/figmaAssets/frame-2106257326.svg",
  },
  {
    name: "Diana Kim",
    avatarType: "initial",
    avatarInitial: "D",
    email: "diana.kim@novus.com",
    role: "Project Manager",
    team: "Sales",
    status: "Inactive",
    joinDate: "18/09/2018",
    actionSrc: "/figmaAssets/frame-2106257327.svg",
  },
  {
    name: "Ethan Park",
    avatarType: "initial",
    avatarInitial: "E",
    email: "ethan.park@novus.com",
    role: "Sales Director",
    team: "Unassigned",
    teamIsUnassigned: true,
    status: "Active",
    joinDate: "11/01/2024",
    actionSrc: "/figmaAssets/frame-2106257328.svg",
  },
  {
    name: "Fiona Chen",
    avatarType: "image",
    avatarSrc: "/figmaAssets/ellipse-10-1.png",
    email: "fiona.chen@novus.com",
    role: "Marketing Lead",
    team: "Pre-Sales",
    status: "Active",
    joinDate: "29/05/2020",
    actionSrc: "/figmaAssets/frame-2106257329.svg",
  },
  {
    name: "Gabriel Lee",
    avatarType: "image",
    avatarSrc: "/figmaAssets/ellipse-2.svg",
    email: "gabriel.lee@novus.com",
    role: "Financial Analyst",
    team: "Pre-Sales",
    status: "Active",
    joinDate: "07/12/2021",
    actionSrc: "/figmaAssets/frame-2106257330.svg",
  },
  {
    name: "Hannah Martinez",
    avatarType: "initial",
    avatarInitial: "H",
    email: "hannah.martinez@novus.com",
    role: "Product Manager",
    team: "Operations",
    status: "Active",
    joinDate: "14/06/2017",
    actionSrc: "/figmaAssets/frame-2106257331.svg",
  },
  {
    name: "Ishaan Patel",
    avatarType: "initial",
    avatarInitial: "I",
    email: "ishaan.patel@novus.com",
    role: "Operations Manager",
    team: "Operations",
    status: "Active",
    joinDate: "01/02/2023",
    actionSrc: "/figmaAssets/frame-2106257332.svg",
  },
  {
    name: "Jasmine Rodriguez",
    avatarType: "initial",
    avatarInitial: "J",
    email: "jasmine.rodriguez@novus.com",
    role: "Tech Lead",
    team: "Finance",
    status: "Active",
    joinDate: "25/10/2016",
    actionSrc: "/figmaAssets/frame-2106257333.svg",
  },
  {
    name: "Karan Singh",
    avatarType: "initial",
    avatarInitial: "K",
    email: "karan.singh@novus.com",
    role: "Creative Director",
    team: "Finance",
    status: "Active",
    joinDate: "09/08/2025",
    actionSrc: "/figmaAssets/frame-2106257334.svg",
  },
];

const UserTab = (): JSX.Element => (
  <div className="flex flex-col w-full items-start">
    {/* Header: Title + Count */}
    <div className="inline-flex items-center gap-4 px-0 py-6">
      <h2 className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-xl leading-[24px] whitespace-nowrap">
        Users
      </h2>
      <div className="inline-flex items-center justify-center gap-2.5 p-1 bg-[#eaeaea] rounded-lg">
        <span className="[font-family:'Inter',Helvetica] font-normal text-[#3c3c3c] text-sm leading-[18.2px] whitespace-nowrap">
          36
        </span>
      </div>
    </div>

    {/* Search + Add User */}
    <div className="flex items-center justify-between pb-6 w-full">
      <div className="flex w-[312px] h-9 items-center gap-2 px-4 py-2 bg-white rounded-lg border border-solid border-[#dcdfe6] shadow-[0px_1px_2px_#0000000d,0px_4px_4px_#0000000a,0px_9px_6px_#00000008,0px_17px_7px_#00000003]">
        <img
          className="w-6 h-6 flex-shrink-0"
          alt="Search"
          src="/figmaAssets/remix-icons-line-system-search-line.svg"
        />
        <span className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm leading-[18.2px] whitespace-nowrap">
          Search user by name or email.
        </span>
      </div>

      <Button className="h-auto inline-flex items-center gap-[9px] px-3 py-1.5 bg-[#4b1c89] hover:bg-[#3d1670] rounded-lg shadow-[0px_0px_1px_#0000000d,0px_2px_2px_#0000000a,0px_4px_3px_#00000008,0px_8px_3px_#00000003]">
        <img
          className="w-6 h-6"
          alt="Add"
          src="/figmaAssets/remix-icons-line-system-add-line.svg"
        />
        <span className="[font-family:'Inter',Helvetica] font-normal text-white text-base text-center tracking-[0.16px] leading-4 whitespace-nowrap">
          Add User
        </span>
      </Button>
    </div>

    {/* Table */}
    <div className="w-full bg-[#f6f8fa] rounded-lg p-2">
      <Table className="w-full">
        <TableHeader>
          <TableRow className="bg-[#fafcfd] border-b border-[#dcdfe6] hover:bg-[#fafcfd]">
            <TableHead className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm leading-[16.8px] py-4 px-4">
              User
            </TableHead>
            <TableHead className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm leading-[16.8px] py-4 px-4 w-[260px]">
              Mail
            </TableHead>
            <TableHead className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm leading-[16.8px] py-4 px-4 w-[200px]">
              Roles
            </TableHead>
            <TableHead className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm leading-[16.8px] py-4 px-4 w-[200px]">
              Team
            </TableHead>
            <TableHead className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm leading-[16.8px] py-4 px-4 w-[140px]">
              Status
            </TableHead>
            <TableHead className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm leading-[16.8px] py-4 px-4 w-[140px]">
              Join date
            </TableHead>
            <TableHead className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm leading-[16.8px] py-4 px-4 w-20">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user, index) => (
            <TableRow
              key={user.name}
              className={`h-[49px] bg-white border-b border-[#dcdfe6] hover:bg-gray-50 ${
                index === users.length - 1 ? "border-b-0" : ""
              }`}
            >
              {/* User column */}
              <TableCell className="py-0 px-4">
                <div className="inline-flex items-center gap-3">
                  {user.avatarType === "image" ? (
                    <img
                      className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                      alt={user.name}
                      src={user.avatarSrc}
                    />
                  ) : (
                    <div className="relative w-8 h-8 bg-[#0f1627] rounded-2xl flex items-center justify-center flex-shrink-0">
                      <span className="[font-family:'Inter',Helvetica] font-normal text-white text-base leading-[19.2px]">
                        {user.avatarInitial}
                      </span>
                    </div>
                  )}
                  <span className="[font-family:'Inter',Helvetica] font-normal text-[#111111] text-sm leading-[16.8px]">
                    {user.name}
                  </span>
                </div>
              </TableCell>

              {/* Mail column */}
              <TableCell className="py-0 px-4 w-[260px]">
                <div className="flex items-center gap-2">
                  <span className="[font-family:'Inter',Helvetica] font-normal text-[#111111] text-sm leading-[16.8px] whitespace-nowrap">
                    {user.email}
                  </span>
                  {index === 0 && (
                    <img
                      className="w-5 h-5 flex-shrink-0"
                      alt="Content copy"
                      src="/figmaAssets/content-copy.svg"
                    />
                  )}
                </div>
              </TableCell>

              {/* Roles column */}
              <TableCell className="py-0 px-4 w-[200px]">
                <span className="[font-family:'Inter',Helvetica] font-normal text-[#111111] text-sm leading-[16.8px] whitespace-nowrap">
                  {user.role}
                </span>
              </TableCell>

              {/* Team column */}
              <TableCell className="py-0 px-4 w-[200px]">
                {user.teamIsUnassigned ? (
                  <span className="[font-family:'Inter',Helvetica] font-normal text-[#6100ff] text-sm leading-[16.8px] underline whitespace-nowrap cursor-pointer">
                    {user.team}
                  </span>
                ) : (
                  <span className="[font-family:'Inter',Helvetica] font-normal text-[#111111] text-sm leading-[16.8px] whitespace-nowrap">
                    {user.team}
                  </span>
                )}
              </TableCell>

              {/* Status column */}
              <TableCell className="py-0 px-4 w-[140px]">
                <div
                  className={`inline-flex items-center gap-1 px-1.5 py-1 rounded ${
                    user.status === "Active" ? "bg-[#63ffa9]" : "bg-[#f1f2f5]"
                  }`}
                >
                  <span
                    className={`[font-family:'Inter',Helvetica] font-normal text-sm leading-[16.8px] whitespace-nowrap ${
                      user.status === "Active"
                        ? "text-[#39654d]"
                        : "text-[#2f3948]"
                    }`}
                  >
                    {user.status}
                  </span>
                </div>
              </TableCell>

              {/* Join date column */}
              <TableCell className="py-0 px-4 w-[140px]">
                <span className="[font-family:'Inter',Helvetica] font-normal text-[#111111] text-sm leading-[16.8px] whitespace-nowrap">
                  {user.joinDate}
                </span>
              </TableCell>

              {/* Actions column */}
              <TableCell className="py-0 px-0 w-20">
                <img
                  className="w-full h-[49px]"
                  alt="Actions"
                  src={user.actionSrc}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  </div>
);

export const UserListSection = (): JSX.Element => {
  const [activeTab, setActiveTab] = useState("User");

  return (
    <div className="flex flex-col w-full items-start rounded overflow-hidden">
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
      <div className="w-full px-0 pt-0">
        {activeTab === "User" && <UserTab />}
        {activeTab === "Roles and Permissions" && <RolesPermissionsSection />}
        {activeTab === "Teams" && <TeamsSection />}
        {activeTab === "Hierarchy" && <HierarchySection />}
        {activeTab === "Audit" && <AuditLogSection />}
      </div>
    </div>
  );
};
