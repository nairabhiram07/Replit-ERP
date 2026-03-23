import { useState } from "react";

// Navigation items data
const navItems = [
  {
    label: "Dashboard",
    icon: "/figmaAssets/remix-icons-line-system-function-line.svg",
    paddingClass: "pl-9 pr-2 py-2",
  },
  {
    label: "RFP's",
    icon: "/figmaAssets/remix-icons-line-document-file-chart-line.svg",
    paddingClass: "p-2",
  },
  {
    label: "Client",
    icon: "/figmaAssets/remix-icons-line-user-group-line.svg",
    paddingClass: "p-2",
  },
  {
    label: "Project",
    icon: "/figmaAssets/remix-icons-line-document-survey-line.svg",
    paddingClass: "p-2",
  },
  {
    label: "Finance",
    icon: "/figmaAssets/remix-icons-line-business-line-chart-line.svg",
    paddingClass: "p-2",
  },
  {
    label: "Members",
    icon: "/figmaAssets/remix-icons-line-user-group-line.svg",
    paddingClass: "p-2",
  },
];

export const MemberManagementHeaderSection = (): JSX.Element => {
  const [activeItem, setActiveItem] = useState("Members");

  return (
    <nav className="flex w-full h-16 items-center gap-6 bg-[#f9f8fd] border-b border-solid border-[#dcdfe6] shadow-[0px_5px_11px_#00000005,0px_20px_20px_#00000005,0px_46px_27px_#00000003,0px_81px_32px_transparent,0px_127px_35px_transparent]">
      {navItems.map((item) => {
        const isActive = activeItem === item.label;
        return (
          <button
            key={item.label}
            onClick={() => setActiveItem(item.label)}
            className={`inline-flex items-center gap-3 ${item.paddingClass} flex-shrink-0 rounded-lg cursor-pointer border-none bg-transparent ${
              isActive ? "bg-[#e4e1f2]" : ""
            }`}
          >
            <img className="w-5 h-5" alt="Remix icons line" src={item.icon} />
            <span
              className={`w-fit [font-family:'Inter',Helvetica] text-base text-center tracking-[0.16px] leading-4 whitespace-nowrap ${
                isActive
                  ? "font-semibold text-[#2e256a]"
                  : "font-normal text-[#3c3c3c]"
              }`}
            >
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
