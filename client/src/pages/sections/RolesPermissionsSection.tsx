import { useState } from "react";
import { Button } from "@/components/ui/button";

interface Permission {
  module: string;
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
  approve: boolean;
}

interface Role {
  id: string;
  name: string;
  description: string;
  usersCount: number;
  permissions: Permission[];
}

const modules = ["RFP Management", "RFQ Management", "Client", "Project", "Finance", "Members", "Reports"];

const roles: Role[] = [
  {
    id: "1",
    name: "CEO",
    description: "Full access to all modules",
    usersCount: 1,
    permissions: modules.map((module) => ({ module, view: true, create: true, edit: true, delete: true, approve: true })),
  },
  {
    id: "2",
    name: "Team Lead",
    description: "Manage team and projects",
    usersCount: 4,
    permissions: modules.map((module, i) => ({
      module,
      view: true,
      create: i < 5,
      edit: i < 5,
      delete: i < 3,
      approve: i < 3,
    })),
  },
  {
    id: "3",
    name: "Business Executive",
    description: "RFP and client operations",
    usersCount: 8,
    permissions: modules.map((module, i) => ({
      module,
      view: true,
      create: i < 3,
      edit: i < 2,
      delete: false,
      approve: false,
    })),
  },
  {
    id: "4",
    name: "Project Manager",
    description: "Project oversight and finance",
    usersCount: 5,
    permissions: modules.map((module, i) => ({
      module,
      view: true,
      create: i === 2 || i === 3 || i === 4,
      edit: i === 2 || i === 3,
      delete: false,
      approve: i === 3,
    })),
  },
  {
    id: "5",
    name: "Sales Director",
    description: "Sales and RFP management",
    usersCount: 3,
    permissions: modules.map((module, i) => ({
      module,
      view: true,
      create: i < 4,
      edit: i < 4,
      delete: i < 2,
      approve: i < 2,
    })),
  },
];

const permissionKeys: Array<keyof Permission> = ["view", "create", "edit", "delete", "approve"];

const CheckIcon = ({ checked }: { checked: boolean }) => (
  <div
    className={`w-5 h-5 rounded flex items-center justify-center ${
      checked ? "bg-[#6100ff]" : "border border-[#dcdfe6] bg-white"
    }`}
  >
    {checked && (
      <svg width="12" height="9" viewBox="0 0 12 9" fill="none">
        <path d="M1 4L4.5 7.5L11 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )}
  </div>
);

export const RolesPermissionsSection = (): JSX.Element => {
  const [expandedRole, setExpandedRole] = useState<string | null>("1");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredRoles = roles.filter(
    (r) =>
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col w-full items-start">
      {/* Header */}
      <div className="inline-flex items-center gap-4 px-0 py-6">
        <h2 className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-xl leading-[24px] whitespace-nowrap">
          Roles &amp; Permissions
        </h2>
        <div className="inline-flex items-center justify-center gap-2.5 p-1 bg-[#eaeaea] rounded-lg">
          <span className="[font-family:'Inter',Helvetica] font-normal text-[#3c3c3c] text-sm leading-[18.2px] whitespace-nowrap">
            {roles.length}
          </span>
        </div>
      </div>

      {/* Search + Add Role */}
      <div className="flex items-center justify-between pb-6 w-full">
        <div className="flex w-[312px] h-9 items-center gap-2 px-4 py-2 bg-white rounded-lg border border-solid border-[#dcdfe6] shadow-[0px_1px_2px_#0000000d,0px_4px_4px_#0000000a,0px_9px_6px_#00000008,0px_17px_7px_#00000003]">
          <img className="w-6 h-6 flex-shrink-0" alt="Search" src="/figmaAssets/remix-icons-line-system-search-line.svg" />
          <input
            className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm leading-[18.2px] whitespace-nowrap bg-transparent border-none outline-none w-full"
            placeholder="Search roles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Button className="h-auto inline-flex items-center gap-[9px] px-3 py-1.5 bg-[#4b1c89] hover:bg-[#3d1670] rounded-lg shadow-[0px_0px_1px_#0000000d,0px_2px_2px_#0000000a,0px_4px_3px_#00000008,0px_8px_3px_#00000003]">
          <img className="w-6 h-6" alt="Add" src="/figmaAssets/remix-icons-line-system-add-line.svg" />
          <span className="[font-family:'Inter',Helvetica] font-normal text-white text-base text-center tracking-[0.16px] leading-4 whitespace-nowrap">
            Add Role
          </span>
        </Button>
      </div>

      {/* Roles list */}
      <div className="w-full flex flex-col gap-3">
        {filteredRoles.map((role) => {
          const isExpanded = expandedRole === role.id;
          return (
            <div key={role.id} className="w-full bg-white rounded-lg border border-[#dcdfe6] overflow-hidden">
              {/* Role header row */}
              <div
                className="flex items-center justify-between px-6 py-4 cursor-pointer hover:bg-[#fafcfd]"
                onClick={() => setExpandedRole(isExpanded ? null : role.id)}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-[#f0ebff] flex items-center justify-center flex-shrink-0">
                    <img className="w-5 h-5" alt="Shield" src="/figmaAssets/shield-line.svg" />
                  </div>
                  <div>
                    <div className="[font-family:'Inter',Helvetica] font-semibold text-[#111111] text-sm leading-[16.8px]">
                      {role.name}
                    </div>
                    <div className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs leading-[14.4px] mt-0.5">
                      {role.description}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="inline-flex items-center gap-2">
                    <img className="w-4 h-4" alt="Users" src="/figmaAssets/user-line.svg" />
                    <span className="[font-family:'Inter',Helvetica] font-normal text-[#3c3c3c] text-sm">
                      {role.usersCount} users
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button className="[font-family:'Inter',Helvetica] font-normal text-[#6100ff] text-sm hover:underline">
                      Edit
                    </button>
                    <button className="[font-family:'Inter',Helvetica] font-normal text-[#ef4444] text-sm hover:underline">
                      Delete
                    </button>
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 20 20"
                      fill="none"
                      className={`transition-transform ${isExpanded ? "rotate-180" : ""}`}
                    >
                      <path d="M5 7.5L10 12.5L15 7.5" stroke="#878787" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Permissions table (expanded) */}
              {isExpanded && (
                <div className="border-t border-[#dcdfe6] bg-[#f9f8fd]">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-[#dcdfe6]">
                          <th className="text-left py-3 px-6 [font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs w-[200px]">
                            Module
                          </th>
                          {permissionKeys.map((key) => (
                            <th
                              key={key}
                              className="text-center py-3 px-4 [font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs capitalize"
                            >
                              {key}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {role.permissions.map((perm, idx) => (
                          <tr
                            key={perm.module}
                            className={`border-b border-[#dcdfe6] last:border-0 ${idx % 2 === 0 ? "bg-white" : "bg-[#fafcfd]"}`}
                          >
                            <td className="py-3 px-6 [font-family:'Inter',Helvetica] font-normal text-[#111111] text-sm">
                              {perm.module}
                            </td>
                            {permissionKeys.map((key) => (
                              <td key={key} className="py-3 px-4 text-center">
                                <div className="flex justify-center">
                                  <CheckIcon checked={perm[key] as boolean} />
                                </div>
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
