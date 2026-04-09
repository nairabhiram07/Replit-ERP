import { useState } from "react";
import { useLocation, useRoute } from "wouter";
import { RFQTabContent } from "./components/RFQTabContent";

/* ─── Types ─── */
type TabId = "overview" | "rfq" | "proposal" | "activity";
type StepState = "done" | "active" | "future";
interface WorkflowStep { label: string; sub: string | null; state: StepState }

interface RfpDetailData {
  id: string;
  title: string;
  clientName: string;
  clientColor: string;
  status: string;
  statusColor: "blue" | "green" | "amber" | "purple" | "grey";
  priority: "High" | "Normal" | "Low";
  priorityColor: "amber" | "grey" | "green";
  owner: string | null;
  ownerInitial: string;
  ownerColor: string;
  deadline: string;
  rfqs: number;
  objective: string;
  description: string;
  scopeOfWork: string[];
  workflowActiveStep: number;
  hasLatestRfq: boolean;
  documents: { name: string; size: string; icon: string; date: string }[];
}

/* ─── Workflow step builder ─── */
const BASE_STEPS = [
  { label: "New (HubSpot created)",     sub: null },
  { label: "Assigned to Pre-sales",     sub: null },
  { label: "Under review",              sub: null },
  { label: "In feasibility (RFQ loop)", sub: null },
  { label: "Win / Lost",                sub: null },
];

function buildWorkflowSteps(activeStep: number, dates: (string | null)[] = []): WorkflowStep[] {
  return BASE_STEPS.map((s, i) => ({
    ...s,
    sub: dates[i] ?? s.sub,
    state: (i < activeStep ? "done" : i === activeStep ? "active" : "future") as StepState,
  }));
}

/* ─── RFP detail data map ─── */
const rfpDetailMap: Record<string, RfpDetailData> = {
  "RFP-2024-001": {
    id: "RFP-2024-001", title: "Industrial HVAC Procurement",
    clientName: "Apex Manufacturing Ltd.", clientColor: "#22c55e",
    status: "Active", statusColor: "green",
    priority: "Normal", priorityColor: "grey",
    owner: "Sarah Chen", ownerInitial: "SC", ownerColor: "#22c55e",
    deadline: "Apr 15, 2024", rfqs: 2,
    objective: "Reduce energy costs by 30% and improve air quality compliance across facilities.",
    description: "Multi-site HVAC upgrade across 4 manufacturing plants in the US Midwest.",
    scopeOfWork: [
      "Site audits across all 4 facilities",
      "Equipment specification & vendor shortlisting",
      "Energy modelling and ROI analysis",
      "Procurement management and contract negotiation",
      "Installation oversight and commissioning",
      "Compliance testing and sign-off",
    ],
    workflowActiveStep: 3,
    hasLatestRfq: true,
    documents: [
      { name: "Facility Audit Report.pdf",    size: "3.1 MB", icon: "📄", date: "Jan 20, 2024" },
      { name: "HVAC Specs v1.xlsx",           size: "940 KB", icon: "📋", date: "Feb 5, 2024"  },
      { name: "Energy Model.xlsx",            size: "1.2 MB", icon: "📊", date: "Feb 12, 2024" },
      { name: "Vendor Shortlist.pdf",         size: "420 KB", icon: "📄", date: "Feb 28, 2024" },
    ],
  },
  "RFP-2024-002": {
    id: "RFP-2024-002", title: "Enterprise Platform Consolidation",
    clientName: "Global Finance Corp.", clientColor: "#2e256a",
    status: "In Review", statusColor: "blue",
    priority: "High", priorityColor: "amber",
    owner: "James Miller", ownerInitial: "JM", ownerColor: "#f59e0b",
    deadline: "May 1, 2024", rfqs: 3,
    objective: "Consolidate 6 legacy systems into a unified platform, cutting IT overhead by 40%.",
    description: "ERP and CRM licensing consolidation across 8 regional offices.",
    scopeOfWork: [
      "Discovery & current-state assessment",
      "Solution architecture design",
      "Phased migration planning",
      "System integration & API development",
      "UAT support and go-live management",
      "12-month post-launch support SLA",
    ],
    workflowActiveStep: 2,
    hasLatestRfq: true,
    documents: [
      { name: "RFP Document v2.pdf",        size: "2.4 MB", icon: "📄", date: "Feb 14, 2024" },
      { name: "Technical Specifications",   size: "1.1 MB", icon: "📋", date: "Feb 18, 2024" },
      { name: "Vendor Questionnaire.xlsx",  size: "480 KB", icon: "📊", date: "Feb 20, 2024" },
      { name: "NDA – GFC v1.1.pdf",        size: "320 KB", icon: "🔒", date: "Mar 1, 2024"  },
      { name: "Budget Framework.pdf",       size: "760 KB", icon: "💰", date: "Mar 5, 2024"  },
    ],
  },
  "RFP-2024-003": {
    id: "RFP-2024-003", title: "Data Center Infrastructure Upgrade",
    clientName: "TechVentures Inc.", clientColor: "#0ea5e9",
    status: "Draft", statusColor: "grey",
    priority: "Normal", priorityColor: "grey",
    owner: null, ownerInitial: "", ownerColor: "",
    deadline: "Jun 30, 2024", rfqs: 0,
    objective: "Achieve 99.99% uptime SLA and reduce power consumption by 25%.",
    description: "Full hardware refresh and network redesign for primary and DR data centres.",
    scopeOfWork: [
      "Current infrastructure audit and capacity planning",
      "Hardware specification and vendor evaluation",
      "Network topology redesign",
      "Migration strategy and downtime minimisation plan",
      "Power & cooling optimisation",
      "DR and failover validation",
    ],
    workflowActiveStep: 1,
    hasLatestRfq: false,
    documents: [
      { name: "RFP Brief v1.pdf",            size: "1.5 MB", icon: "📄", date: "Mar 10, 2024" },
      { name: "Infrastructure Inventory.xlsx",size: "880 KB", icon: "📊", date: "Mar 14, 2024" },
    ],
  },
  "RFP-2024-004": {
    id: "RFP-2024-004", title: "Fleet Management & Telematics",
    clientName: "Meridian Logistics", clientColor: "#8b5cf6",
    status: "Draft", statusColor: "grey",
    priority: "Normal", priorityColor: "grey",
    owner: "Priya Patel", ownerInitial: "PP", ownerColor: "#8b5cf6",
    deadline: "Jul 15, 2024", rfqs: 4,
    objective: "Cut fuel spend by 20% and improve on-time delivery rate to 97%.",
    description: "Telematics platform for 1,200-vehicle fleet across North America and Europe.",
    scopeOfWork: [
      "Fleet telemetry requirements workshop",
      "Platform vendor evaluation (GPS, IoT, analytics)",
      "Integration with existing TMS and ERP",
      "Driver behaviour analytics design",
      "Fuel optimisation routing algorithms",
      "Change management and driver training",
    ],
    workflowActiveStep: 1,
    hasLatestRfq: true,
    documents: [
      { name: "Fleet Overview.pdf",           size: "2.0 MB", icon: "📄", date: "Feb 28, 2024" },
      { name: "Requirements Workshop.docx",   size: "730 KB", icon: "📋", date: "Mar 8, 2024"  },
      { name: "Vendor Matrix.xlsx",           size: "560 KB", icon: "📊", date: "Mar 15, 2024" },
    ],
  },
  "RFP-2024-005": {
    id: "RFP-2024-005", title: "Cybersecurity Managed Services",
    clientName: "Northbank Financial", clientColor: "#ef4444",
    status: "Active", statusColor: "green",
    priority: "High", priorityColor: "amber",
    owner: null, ownerInitial: "", ownerColor: "",
    deadline: "Aug 1, 2024", rfqs: 0,
    objective: "Achieve ISO 27001 certification and reduce mean time to detect threats to under 1 hour.",
    description: "24/7 SOC-as-a-service, SIEM deployment, and compliance programme for a Tier 1 bank.",
    scopeOfWork: [
      "Security posture assessment and gap analysis",
      "ISO 27001 readiness programme",
      "SIEM platform selection and deployment",
      "24/7 SOC-as-a-service setup and SLA",
      "Incident response runbook creation",
      "Quarterly penetration testing cadence",
    ],
    workflowActiveStep: 3,
    hasLatestRfq: false,
    documents: [
      { name: "Security Audit 2023.pdf",      size: "4.2 MB", icon: "🔒", date: "Jan 15, 2024" },
      { name: "ISO 27001 Gap Report.pdf",     size: "1.8 MB", icon: "📄", date: "Feb 20, 2024" },
      { name: "SOC Requirements.docx",        size: "620 KB", icon: "📋", date: "Mar 1, 2024"  },
    ],
  },
  "RFP-2024-006": {
    id: "RFP-2024-006", title: "HR & Payroll Platform Migration",
    clientName: "Castleton Retail Group", clientColor: "#f59e0b",
    status: "Won", statusColor: "green",
    priority: "High", priorityColor: "amber",
    owner: "Marcus Webb", ownerInitial: "MW", ownerColor: "#8b5cf6",
    deadline: "Jun 10, 2024", rfqs: 0,
    objective: "Automate payroll for 5,000 employees across 12 countries, reducing processing time by 60%.",
    description: "Global payroll and HR platform modernisation replacing three legacy systems.",
    scopeOfWork: [
      "Global payroll compliance mapping (12 countries)",
      "Platform selection (Workday / SAP SuccessFactors)",
      "Data migration from legacy HRIS",
      "Payroll parallel run and reconciliation",
      "Employee self-service portal setup",
      "HR team training and hypercare",
    ],
    workflowActiveStep: 4,
    hasLatestRfq: false,
    documents: [
      { name: "HR Systems Audit.pdf",         size: "3.5 MB", icon: "📄", date: "Nov 10, 2023" },
      { name: "Payroll Compliance Matrix.xlsx",size: "1.4 MB", icon: "📊", date: "Dec 5, 2023"  },
      { name: "Contract – Castleton.pdf",      size: "890 KB", icon: "🔒", date: "Feb 1, 2024"  },
    ],
  },
  "RFP-2024-007": {
    id: "RFP-2024-007", title: "Smart Building IoT Sensors",
    clientName: "Sapphire Properties", clientColor: "#06b6d4",
    status: "Draft", statusColor: "grey",
    priority: "Normal", priorityColor: "grey",
    owner: null, ownerInitial: "", ownerColor: "",
    deadline: "Sep 30, 2024", rfqs: 0,
    objective: "Enable dynamic space utilisation and cut building operating costs by 15%.",
    description: "IoT sensor network and real-time dashboard for 14 commercial properties across London and Manchester.",
    scopeOfWork: [
      "Building audit and sensor placement design",
      "IoT platform and hardware vendor selection",
      "Network infrastructure planning",
      "Real-time dashboard and reporting design",
      "Predictive maintenance alert configuration",
      "Tenant data privacy compliance review",
    ],
    workflowActiveStep: 0,
    hasLatestRfq: false,
    documents: [
      { name: "Property Portfolio Overview.pdf", size: "2.2 MB", icon: "📄", date: "Mar 18, 2024" },
    ],
  },
  "RFP-2024-008": {
    id: "RFP-2024-008", title: "Cloud Document Management",
    clientName: "Helix Healthcare", clientColor: "#14b8a6",
    status: "In Review", statusColor: "blue",
    priority: "High", priorityColor: "amber",
    owner: "Dr. Anika Rao", ownerInitial: "AR", ownerColor: "#14b8a6",
    deadline: "Jul 20, 2024", rfqs: 0,
    objective: "Reduce document retrieval time from 48 hours to under 5 minutes and achieve HIPAA compliance.",
    description: "Cloud-based DMS replacement for a 2,000-bed hospital network with strict HIPAA requirements.",
    scopeOfWork: [
      "HIPAA compliance gap assessment",
      "Cloud DMS platform evaluation",
      "Legacy document migration strategy",
      "Role-based access control design",
      "EHR system integration",
      "Staff training and go-live support",
    ],
    workflowActiveStep: 2,
    hasLatestRfq: false,
    documents: [
      { name: "HIPAA Compliance Brief.pdf",   size: "1.9 MB", icon: "🔒", date: "Feb 22, 2024" },
      { name: "Document Inventory.xlsx",      size: "3.4 MB", icon: "📊", date: "Mar 5, 2024"  },
      { name: "DMS Requirements.docx",        size: "740 KB", icon: "📋", date: "Mar 12, 2024" },
    ],
  },
  "RFP-2024-009": {
    id: "RFP-2024-009", title: "Supply Chain Visibility Platform",
    clientName: "OceanBridge Shipping", clientColor: "#0ea5e9",
    status: "Active", statusColor: "green",
    priority: "Normal", priorityColor: "grey",
    owner: "Lena Hoffman", ownerInitial: "LH", ownerColor: "#0ea5e9",
    deadline: "Aug 15, 2024", rfqs: 0,
    objective: "Reduce missed shipment windows by 35% and provide end-to-end customer tracking transparency.",
    description: "End-to-end supply chain tracking platform spanning 40 global ports and 6 logistics partners.",
    scopeOfWork: [
      "Mapping existing shipment data flows and partner APIs",
      "Platform architecture for global real-time tracking",
      "Customer-facing tracking portal design",
      "ETA prediction model development",
      "Integration with carrier & customs systems",
      "SLA and exception management dashboards",
    ],
    workflowActiveStep: 3,
    hasLatestRfq: false,
    documents: [
      { name: "Logistics Partners API Specs.pdf", size: "2.8 MB", icon: "📄", date: "Feb 14, 2024" },
      { name: "Port Coverage Map.pdf",             size: "1.1 MB", icon: "🗺️", date: "Feb 28, 2024" },
    ],
  },
  "RFP-2024-010": {
    id: "RFP-2024-010", title: "Digital Learning Management",
    clientName: "EduFirst Academy", clientColor: "#6100ff",
    status: "Closed", statusColor: "grey",
    priority: "Normal", priorityColor: "grey",
    owner: "Tom Nguyen", ownerInitial: "TN", ownerColor: "#6100ff",
    deadline: "May 20, 2024", rfqs: 0,
    objective: "Increase student engagement scores by 25% and reduce instructor administrative load by 50%.",
    description: "LMS replacement for 120,000 students across 80 campuses. Project closed — awarded to competitor.",
    scopeOfWork: [
      "Current LMS pain-point analysis",
      "Platform evaluation (Canvas, Moodle, D2L)",
      "Personalised learning pathway design",
      "Instructor admin workflow automation",
      "Content migration from legacy LMS",
      "Accessibility and mobile-first design review",
    ],
    workflowActiveStep: 4,
    hasLatestRfq: false,
    documents: [
      { name: "LMS Evaluation Matrix.xlsx",   size: "980 KB", icon: "📊", date: "Jan 30, 2024" },
      { name: "Bid Submission.pdf",           size: "5.4 MB", icon: "📄", date: "Apr 10, 2024" },
      { name: "Close-out Note.pdf",           size: "320 KB", icon: "📋", date: "May 20, 2024" },
    ],
  },
  "RFP-2024-011": {
    id: "RFP-2024-011", title: "Manufacturing Execution System",
    clientName: "Precision Robotics Co.", clientColor: "#f97316",
    status: "Draft", statusColor: "grey",
    priority: "Normal", priorityColor: "grey",
    owner: null, ownerInitial: "", ownerColor: "",
    deadline: "Oct 1, 2024", rfqs: 0,
    objective: "Reduce production defect rate by 40% and achieve full traceability across the production line.",
    description: "MES deployment across 3 robotics assembly plants with real-time quality control and traceability.",
    scopeOfWork: [
      "Production line audit and process mapping",
      "MES platform vendor selection",
      "Integration with existing ERP (SAP)",
      "Quality control rule engine design",
      "Serialisation and traceability module",
      "Operator HMI and KPI dashboard",
    ],
    workflowActiveStep: 1,
    hasLatestRfq: false,
    documents: [
      { name: "Plant Audit Summary.pdf",      size: "2.6 MB", icon: "📄", date: "Mar 20, 2024" },
    ],
  },
  "RFP-2024-012": {
    id: "RFP-2024-012", title: "Consumer Data Platform",
    clientName: "Luminary Brands", clientColor: "#22c55e",
    status: "Active", statusColor: "green",
    priority: "High", priorityColor: "amber",
    owner: "Rachel Kim", ownerInitial: "RK", ownerColor: "#22c55e",
    deadline: "Jul 1, 2024", rfqs: 0,
    objective: "Build a single 360° customer view to power personalisation and improve ROAS by 3×.",
    description: "CDP implementation unifying data from 8 D2C brands and 4 retail partners into one identity graph.",
    scopeOfWork: [
      "Customer data audit across all brands and channels",
      "Identity resolution and matching strategy",
      "CDP platform evaluation (Segment, Bloomreach, mParticle)",
      "Real-time audience segmentation design",
      "Paid media activation integration",
      "Privacy and consent management framework",
    ],
    workflowActiveStep: 3,
    hasLatestRfq: false,
    documents: [
      { name: "Customer Data Audit.pdf",      size: "3.0 MB", icon: "📄", date: "Feb 10, 2024" },
      { name: "CDP Vendor Comparison.xlsx",   size: "810 KB", icon: "📊", date: "Mar 2, 2024"  },
    ],
  },
  "RFP-2024-013": {
    id: "RFP-2024-013", title: "Renewable Energy Monitoring",
    clientName: "GreenGrid Utilities", clientColor: "#16a34a",
    status: "Draft", statusColor: "grey",
    priority: "Normal", priorityColor: "grey",
    owner: null, ownerInitial: "", ownerColor: "",
    deadline: "Sep 15, 2024", rfqs: 0,
    objective: "Maximise energy yield through predictive maintenance and reduce unplanned downtime by 70%.",
    description: "SCADA and predictive analytics platform for 2.4 GW of solar and wind assets across 6 countries.",
    scopeOfWork: [
      "Asset inventory and sensor mapping",
      "SCADA platform integration design",
      "Predictive failure model development",
      "Real-time yield optimisation algorithms",
      "Multi-country regulatory reporting module",
      "Operations centre dashboard and alerting",
    ],
    workflowActiveStep: 0,
    hasLatestRfq: false,
    documents: [
      { name: "Asset Register 2024.xlsx",     size: "1.7 MB", icon: "📊", date: "Mar 22, 2024" },
    ],
  },
  "RFP-2024-014": {
    id: "RFP-2024-014", title: "Cloud Contact Centre Platform",
    clientName: "Starlight Insurance", clientColor: "#ec4899",
    status: "In Review", statusColor: "blue",
    priority: "High", priorityColor: "amber",
    owner: "Olivia Grant", ownerInitial: "OG", ownerColor: "#ec4899",
    deadline: "Jun 25, 2024", rfqs: 0,
    objective: "Improve first-call resolution to 85% and reduce average handle time by 20%.",
    description: "Cloud CCaaS migration replacing on-premise telephony for 1,800 agents across 5 contact centres.",
    scopeOfWork: [
      "Current-state contact centre assessment",
      "CCaaS platform evaluation (Genesys, NICE, Talkdesk)",
      "IVR and intelligent routing design",
      "CRM integration for real-time agent assist",
      "WFM tool integration and scheduling",
      "Agent and supervisor training programme",
    ],
    workflowActiveStep: 2,
    hasLatestRfq: false,
    documents: [
      { name: "Call Centre Assessment.pdf",   size: "2.3 MB", icon: "📄", date: "Feb 18, 2024" },
      { name: "CCaaS Requirements.docx",      size: "670 KB", icon: "📋", date: "Mar 8, 2024"  },
    ],
  },
  "RFP-2024-015": {
    id: "RFP-2024-015", title: "Warehouse Robotics Integration",
    clientName: "FastTrack Fulfilment", clientColor: "#0ea5e9",
    status: "Draft", statusColor: "grey",
    priority: "High", priorityColor: "amber",
    owner: "Dev Anand", ownerInitial: "DA", ownerColor: "#0ea5e9",
    deadline: "Nov 30, 2024", rfqs: 2,
    objective: "Increase pick-and-pack throughput by 3× while reducing labour costs by 45%.",
    description: "AMR and conveyor integration across 4 fulfilment centres, replacing manual pick operations.",
    scopeOfWork: [
      "Warehouse layout and flow optimisation",
      "AMR vendor evaluation (6-River, Locus, Fetch)",
      "WMS integration for task orchestration",
      "Conveyor and sorter system design",
      "Safety certification and compliance review",
      "Operator retraining and change programme",
    ],
    workflowActiveStep: 1,
    hasLatestRfq: true,
    documents: [
      { name: "Warehouse Floor Plans.pdf",    size: "4.1 MB", icon: "🗺️", date: "Mar 5, 2024"  },
      { name: "AMR Vendor Shortlist.xlsx",    size: "750 KB", icon: "📊", date: "Mar 18, 2024" },
      { name: "WMS Integration Spec.pdf",     size: "1.3 MB", icon: "📋", date: "Mar 25, 2024" },
    ],
  },

  /* ─── New market-research RFPs ─── */
  "RFP-2025-101": {
    id: "RFP-2025-101", title: "KSA Investment & Expansion Study",
    clientName: "Saudi Investment Commission", clientColor: "#6100ff",
    status: "Active", statusColor: "green",
    priority: "High", priorityColor: "amber",
    owner: "Alex Hales", ownerInitial: "AH", ownerColor: "#6100ff",
    deadline: "May 15, 2025", rfqs: 2,
    objective: "Quantify expansion intent among global Founders, Investors, and Ecosystem Enablers toward Saudi Arabia across 5 major geographies.",
    description: "500-respondent global quantitative survey spanning KSA, MENA, Europe, North America, and APAC. Covers investment sentiment, barriers, competitive benchmarking, and strategic priorities for KSA as a destination.",
    scopeOfWork: [
      "CAWI quantitative survey (N = 500) across 5 geographies",
      "3 audience segments: Founders/C-level, Investors, Ecosystem Enablers",
      "KSA overrepresentation (≥50% of total sample)",
      "Quota management across 20+ markets",
      "15 business days fieldwork with mid-point check",
      "Full data tables + executive summary deliverable",
    ],
    workflowActiveStep: 3,
    hasLatestRfq: true,
    documents: [
      { name: "RFP Brief – KSA Study.pdf",    size: "1.8 MB", icon: "📄", date: "Apr 3, 2025" },
      { name: "Survey Draft v1.docx",          size: "560 KB", icon: "📋", date: "Apr 7, 2025" },
      { name: "Sample Allocation Sheet.xlsx",  size: "340 KB", icon: "📊", date: "Apr 9, 2025" },
    ],
  },
  "RFP-2025-102": {
    id: "RFP-2025-102", title: "Global Physicians Study – Rheumatology & Nephrology",
    clientName: "Global BioPharma Corp.", clientColor: "#14b8a6",
    status: "In Review", statusColor: "blue",
    priority: "High", priorityColor: "amber",
    owner: "Rachel Kim", ownerInitial: "RK", ownerColor: "#22c55e",
    deadline: "Jun 1, 2025", rfqs: 1,
    objective: "Assess physician awareness, treatment patterns, and market positioning for CAR-T and T-cell engager therapies across US, EU5, Japan and China.",
    description: "Multi-country B2B physician survey targeting Rheumatologists and Nephrologists across 4 markets/regions. 4 scenario design with specialty-level quotas and strict DQ controls. Proprietary panel sourcing only.",
    scopeOfWork: [
      "4-region study: US (n=160), EU5 (n=80), Japan (n=30), China (n=30)",
      "Specialty-specific eligibility: Rheumatology (SLE) + Nephrology (LN)",
      "Min. patient volume criteria per specialty",
      "CoE vs. Community practice split (US & EU5); CoE-only for Japan & China",
      "Proprietary panel sourcing — no river sampling",
      "Strict DQ: speeder removal, straightlining flags, attention checks",
      "15 business days per market, multi-language programming",
    ],
    workflowActiveStep: 2,
    hasLatestRfq: true,
    documents: [
      { name: "Study Brief – Physicians.pdf",   size: "2.2 MB", icon: "📄", date: "Apr 5, 2025" },
      { name: "Quota Grid v2.xlsx",             size: "480 KB", icon: "📊", date: "Apr 8, 2025" },
      { name: "Screener Logic Map.pdf",         size: "390 KB", icon: "📋", date: "Apr 9, 2025" },
      { name: "Panel Feasibility Report.pdf",   size: "620 KB", icon: "📄", date: "Apr 10, 2025" },
    ],
  },
  "RFP-2025-103": {
    id: "RFP-2025-103", title: "US Hotel Traveler Behavior Study (Conjoint)",
    clientName: "Hilton Hotels & Resorts", clientColor: "#f59e0b",
    status: "Draft", statusColor: "grey",
    priority: "Normal", priorityColor: "grey",
    owner: "James Miller", ownerInitial: "JM", ownerColor: "#f59e0b",
    deadline: "Jun 20, 2025", rfqs: 1,
    objective: "Understand hotel booking drivers and WTP using a conjoint methodology among Hilton loyalists vs. non-Hilton travelers in the US.",
    description: "Large-scale US conjoint study (N = 2,000) exploring booking preferences, loyalty program impact, and competitive set positioning. 25-minute LOI driven by conjoint module. Hard quotas on Hilton vs. non-Hilton, business travelers, and HH tier.",
    scopeOfWork: [
      "Conjoint survey design and programming (N = 2,000)",
      "Hilton customers (1,600) vs. Non-Hilton (400) sample split",
      "Hard quotas: Business travelers ≥600, HH Gold/Diamond ≥200, 4–7 night stay ≥300",
      "Soft-balanced quotas: age, region, income",
      "Speeder removal + attention check DQ protocol",
      "10 business days fieldwork",
      "Conjoint utility analysis and preference simulator",
    ],
    workflowActiveStep: 1,
    hasLatestRfq: true,
    documents: [
      { name: "Research Brief – Hotel Study.pdf", size: "1.5 MB", icon: "📄", date: "Apr 6, 2025" },
      { name: "Conjoint Design Spec.pdf",         size: "780 KB", icon: "📋", date: "Apr 8, 2025" },
      { name: "Quota Framework.xlsx",             size: "410 KB", icon: "📊", date: "Apr 9, 2025" },
    ],
  },
};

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
const WorkflowCard = ({ steps }: { steps: WorkflowStep[] }) => (
  <SectionCard>
    <SectionTitle>Workflow</SectionTitle>
    <div className="space-y-0">
      {steps.map((step, i) => {
        const isLast = i === steps.length - 1;
        return (
          <div key={step.label} className="flex gap-3">
            <div className="flex flex-col items-center">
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
              {!isLast && (
                <div className={`w-px flex-1 my-1 ${step.state === "future" ? "bg-[#e5e7eb]" : "bg-[#2e256a]"}`}
                  style={{ minHeight: 20 }} />
              )}
            </div>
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
const OverviewTab = ({ rfp, onOpenRFQ }: { rfp: RfpDetailData; onOpenRFQ: () => void }) => {
  const [, navigate] = useLocation();
  const steps = buildWorkflowSteps(rfp.workflowActiveStep);
  return (
    <div className="space-y-4">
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

          <div className="grid grid-cols-2 gap-x-8 gap-y-4">
            <div>
              <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-widest mb-1">Title</p>
              <p className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm">{rfp.title}</p>
            </div>
            <div>
              <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-widest mb-1">RFP ID</p>
              <span className="inline-flex px-2.5 py-1 rounded-lg bg-[#f1f2f5] [font-family:'Inter',Helvetica] font-semibold text-[#4b5563] text-xs border border-[#e5e7eb]">
                {rfp.id}
              </span>
            </div>
            <div>
              <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-widest mb-1">Client</p>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0"
                  style={{ backgroundColor: rfp.clientColor }}>
                  {rfp.clientName.charAt(0)}
                </div>
                <a href="#" className="[font-family:'Inter',Helvetica] font-medium text-[#6100ff] text-sm hover:underline">
                  {rfp.clientName}
                </a>
              </div>
            </div>
            <div>
              <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-widest mb-1">RFP Owner</p>
              {rfp.owner ? (
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0"
                    style={{ backgroundColor: rfp.ownerColor }}>
                    {rfp.ownerInitial.charAt(0)}
                  </div>
                  <span className="[font-family:'Inter',Helvetica] font-medium text-[#111] text-sm">{rfp.owner}</span>
                </div>
              ) : (
                <button className="[font-family:'Inter',Helvetica] text-sm text-[#6100ff] hover:underline">Assign owner</button>
              )}
            </div>
            <div>
              <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-widest mb-1">Presales Group</p>
              <span className="[font-family:'Inter',Helvetica] text-sm text-[#9ca3af]">—</span>
            </div>
            <div>
              <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-widest mb-1">Priority</p>
              <span className="inline-flex px-2.5 py-1 rounded-lg [font-family:'Inter',Helvetica] font-medium text-xs border border-[#e5e7eb]"
                style={{
                  backgroundColor: rfp.priority === "High" ? "#fef3c7" : rfp.priority === "Low" ? "#dcfce7" : "#f1f2f5",
                  color: rfp.priority === "High" ? "#92400e" : rfp.priority === "Low" ? "#166534" : "#4b5563",
                }}>
                {rfp.priority}
              </span>
            </div>
          </div>

          <div className="border-t border-[#f0f0f3] my-4" />

          <div className="mb-3">
            <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-widest mb-1">Objective</p>
            <p className="[font-family:'Inter',Helvetica] font-normal text-[#111] text-sm leading-relaxed">{rfp.objective}</p>
          </div>
          <div className="mb-4">
            <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-widest mb-1">Description</p>
            <p className="[font-family:'Inter',Helvetica] font-normal text-[#4b5563] text-sm leading-relaxed">{rfp.description}</p>
          </div>

          <div className="border-t border-[#f0f0f3] mb-4" />

          <div>
            <p className="[font-family:'Inter',Helvetica] text-[10px] font-semibold text-[#9ca3af] uppercase tracking-widest mb-2">Scope of Work</p>
            <ul className="grid grid-cols-2 gap-1.5">
              {rfp.scopeOfWork.map((item) => (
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

        {/* RIGHT: Workflow */}
        <div className="space-y-4">
          <WorkflowCard steps={steps} />
        </div>
      </div>

      {/* Documents */}
      <SectionCard>
        <SectionTitle>Attached Documents</SectionTitle>
        <div className="grid grid-cols-3 gap-3">
          {rfp.documents.map(({ name, size, icon, date }) => (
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

      {/* Latest RFQ card (only when rfqs > 0) */}
      {rfp.hasLatestRfq ? (
        <SectionCard className="!p-0 overflow-hidden">
          <div className="flex items-center justify-between px-5 pt-4 pb-3">
            <span className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm">Latest RFQ in Work</span>
            <button className="flex items-center gap-1 text-xs text-[#6100ff] [font-family:'Inter',Helvetica] font-medium hover:underline">
              View all
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none"><path d="M2.5 6h7M6.5 3l3 3-3 3" stroke="#6100ff" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          </div>
          <div className="flex items-center justify-between px-5 py-2">
            <div className="flex items-center gap-2">
              <span className="[font-family:'Inter',Helvetica] font-bold text-[#111] text-sm">RFQ v{rfp.rfqs}</span>
              <span className="inline-flex px-2 py-0.5 rounded-md bg-[#f1f2f5] border border-[#e5e7eb] [font-family:'Inter',Helvetica] font-medium text-[#6b7280] text-[11px]">
                Draft
              </span>
            </div>
            <button onClick={onOpenRFQ}
              className="flex items-center gap-1 text-xs [font-family:'Inter',Helvetica] font-semibold text-[#6100ff] hover:text-[#4b00cc] transition-colors">
              Open
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none"><path d="M2.5 6h7M6.5 3l3 3-3 3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          </div>
          <div className="mx-5 mb-3 grid grid-cols-3 divide-x divide-[#e5e7eb] border border-[#e5e7eb] rounded-xl overflow-hidden bg-[#f8f9fb]">
            {[
              { label: "Scenarios",      value: "2" },
              { label: "Est. Value",     value: "—" },
              { label: "Total Versions", value: String(rfp.rfqs) },
            ].map(({ label, value }) => (
              <div key={label} className="flex flex-col items-center py-3 px-2">
                <span className="[font-family:'Inter',Helvetica] font-bold text-[#2e256a] text-lg leading-none">{value}</span>
                <span className="[font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af] mt-1">{label}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-4 px-5 py-3 border-t border-[#f0f0f3]">
            <span className="flex items-center gap-1.5 [font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af]">
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6" stroke="#9ca3af" strokeWidth="1.3"/><path d="M8 5v3l2 2" stroke="#9ca3af" strokeWidth="1.3" strokeLinecap="round"/></svg>
              Updated recently
            </span>
            <span className="flex items-center gap-1.5 [font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af]">
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><rect x="2" y="4" width="12" height="2.5" rx="1" fill="#9ca3af"/><rect x="2" y="8" width="12" height="2.5" rx="1" fill="#9ca3af" opacity="0.5"/><rect x="2" y="12" width="8" height="2.5" rx="1" fill="#9ca3af" opacity="0.3"/></svg>
              Not active
            </span>
          </div>
        </SectionCard>
      ) : (
        <SectionCard>
          <div className="flex flex-col items-center py-8 text-center">
            <div className="w-12 h-12 rounded-xl bg-[#f0ebff] flex items-center justify-center mb-3">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#6100ff" strokeWidth="1.5" strokeLinecap="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
            </div>
            <p className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm mb-1">No RFQs yet</p>
            <p className="[font-family:'Inter',Helvetica] text-xs text-[#9ca3af] max-w-xs leading-relaxed mb-4">
              Create an RFQ to define sample size, quotas, methodology, and pricing for this RFP.
            </p>
            <button onClick={onOpenRFQ}
              className="flex items-center gap-2 px-4 py-2 bg-[#6100ff] hover:bg-[#4b00cc] rounded-lg text-white text-xs [font-family:'Inter',Helvetica] font-medium transition-colors">
              <svg width="12" height="12" viewBox="0 0 18 18" fill="none"><path d="M9 3V15M3 9H15" stroke="white" strokeWidth="1.6" strokeLinecap="round"/></svg>
              Create RFQ
            </button>
          </div>
        </SectionCard>
      )}
    </div>
  );
};

/* RFQTab is handled by RFQTabContent (imported above) */

/* ─── Latest Proposal Template tab ─── */
const ProposalTab = ({ rfp }: { rfp: RfpDetailData }) => {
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
    exec:         { heading: "Executive Summary",   body: `This proposal outlines our approach to delivering ${rfp.title} for ${rfp.clientName}. Our solution leverages industry-proven methodologies and a proven delivery framework to meet the client's objectives and provide measurable ROI within the project timeline.` },
    scope:        { heading: "Scope & Methodology", body: "We will adopt an Agile-Waterfall hybrid delivery model across five phases: Discovery, Architecture, Build, Migration, and Hyper-care. Each phase is time-boxed with clear milestones and acceptance criteria agreed upon at kick-off." },
    audience:     { heading: "Audience Definition", body: `Primary stakeholders include senior leadership and operational heads at ${rfp.clientName}. Secondary audience includes end users who will require tailored change management and training programmes.` },
    deliverables: { heading: "Deliverables",        body: `Key deliverables include: ${rfp.scopeOfWork.slice(0, 3).join(", ")}, and full documentation and handover pack.` },
    timeline:     { heading: "Timeline",            body: `The full programme is estimated at 12–24 weeks from contract signature. Delivery is targeted before the ${rfp.deadline} deadline, with a hyper-care period extending 8 weeks post go-live.` },
    assumptions:  { heading: "Assumptions",         body: `This proposal assumes: (1) timely access to all relevant documentation within 2 weeks of kick-off; (2) a dedicated client project manager and technical lead from ${rfp.clientName}; (3) no major scope changes after architecture sign-off.` },
  };

  return (
    <div className="space-y-4">
      <SectionCard>
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h3 className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-base">
                {rfp.clientName} — {rfp.title} Proposal v1.0
              </h3>
              <StatusBadge label={rfp.status} color={rfp.statusColor} />
            </div>
            <div className="flex items-center gap-4 text-[11px] text-[#9ca3af] [font-family:'Inter',Helvetica]">
              <span>Version 1.0</span><span>·</span>
              <span>Owner: {rfp.owner ?? "Unassigned"}</span>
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
    </div>
  );
};

/* ─── Activity tab ─── */
const activityLog = [
  { id: 1, user: "James Miller",  initials: "JM", color: "#f59e0b", action: "Updated the RFP scope section",           time: "Mar 22, 2024 · 3:14 PM",  type: "edit"   },
  { id: 2, user: "Anika Rao",     initials: "AR", color: "#14b8a6", action: "Flagged 2 assumptions for legal review",   time: "Mar 21, 2024 · 11:08 AM", type: "flag"   },
  { id: 3, user: "System",        initials: "SY", color: "#6b7280", action: "Status changed to In Review",              time: "Mar 20, 2024 · 09:00 AM", type: "status" },
  { id: 4, user: "Lena Hoffman",  initials: "LH", color: "#0ea5e9", action: "Uploaded supporting document",             time: "Mar 19, 2024 · 4:52 PM",  type: "file"   },
  { id: 5, user: "James Miller",  initials: "JM", color: "#f59e0b", action: "Linked latest RFQ to this RFP",           time: "Mar 18, 2024 · 2:30 PM",  type: "link"   },
  { id: 6, user: "Anika Rao",     initials: "AR", color: "#14b8a6", action: "Added proposal template v1.0",             time: "Mar 17, 2024 · 10:15 AM", type: "edit"   },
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
              <div className="flex flex-col items-center flex-shrink-0">
                <div className="w-8 h-8 rounded-full bg-[#f8f9fb] border border-[#e5e7eb] flex items-center justify-center">
                  {typeIcon(event.type)}
                </div>
                {!isLast && <div className="w-px flex-1 bg-[#e5e7eb] my-1" style={{ minHeight: 20 }} />}
              </div>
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


/* ─── 404 fallback ─── */
const RfpNotFound = ({ id }: { id: string }) => {
  const [, navigate] = useLocation();
  return (
    <div className="flex flex-col min-h-screen bg-[#f6f8fa] items-center justify-center gap-4">
      <div className="w-14 h-14 rounded-2xl bg-[#f0ebff] flex items-center justify-center">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#6100ff" strokeWidth="1.5" strokeLinecap="round">
          <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
      </div>
      <p className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-lg">RFP not found</p>
      <p className="[font-family:'Inter',Helvetica] text-sm text-[#9ca3af]">No data found for <strong>{id}</strong></p>
      <button onClick={() => navigate("/?tab=rfps")}
        className="px-4 py-2 bg-[#6100ff] text-white rounded-lg text-sm [font-family:'Inter',Helvetica] font-medium hover:bg-[#4b00cc] transition-colors">
        Back to RFP list
      </button>
    </div>
  );
};

/* ─── Main page ─── */
export const RfpDetailPage = (): JSX.Element => {
  const [, navigate] = useLocation();
  const [, params]   = useRoute("/rfp/:id");
  const [activeTab, setActiveTab]     = useState<TabId>("overview");
  const [chatOpen, setChatOpen]       = useState(true);
  const [role, setRole]               = useState<"pre-sales" | "ops">("pre-sales");
  const [roleMenuOpen, setRoleMenu]   = useState(false);

  const USERS = {
    "pre-sales": { name: "Alex Hales",  initials: "AH", color: "#f59e0b", dept: "Pre-sales" },
    "ops":       { name: "Priya Nair",  initials: "PN", color: "#0d9488", dept: "Operations" },
  } as const;
  const currentUser = USERS[role];

  const id  = params?.id ?? "";
  const rfp = rfpDetailMap[id];

  if (!rfp) return <RfpNotFound id={id} />;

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
        <div className="relative">
          <button
            onClick={() => setRoleMenu(x => !x)}
            className="flex items-center gap-3 cursor-pointer hover:opacity-90 transition-opacity"
          >
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
              style={{ backgroundColor: currentUser.color }}>
              {currentUser.initials}
            </div>
            <div className="text-left">
              <p className="[font-family:'Inter',Helvetica] font-medium text-white text-sm leading-tight">{currentUser.name}</p>
              <p className="[font-family:'Inter',Helvetica] text-[10px] text-white opacity-60 leading-tight">{currentUser.dept}</p>
            </div>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" className={`transition-transform ${roleMenuOpen ? "rotate-180" : ""}`}>
              <path d="M4 6l4 4 4-4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>

          {roleMenuOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setRoleMenu(false)} />
              <div className="absolute top-12 right-0 bg-white rounded-xl shadow-2xl border border-[#e5e7eb] py-2 w-60 z-50">
              <p className="text-[10px] uppercase tracking-wider text-[#9ca3af] font-semibold px-3 pb-1.5 pt-0.5 border-b border-[#f0f2f5]">
                Switch Role
              </p>
              {(Object.entries(USERS) as [keyof typeof USERS, (typeof USERS)[keyof typeof USERS]][]).map(([r, u]) => (
                <button
                  key={r}
                  onClick={() => { setRole(r); setRoleMenu(false); }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-[#f6f8fa] transition-colors"
                  style={{ backgroundColor: role === r ? "#f0ebff" : undefined }}
                >
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[11px] font-bold flex-shrink-0"
                    style={{ backgroundColor: u.color }}>
                    {u.initials}
                  </div>
                  <div className="flex-1 text-left">
                    <p className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-[13px]">{u.name}</p>
                    <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af]">{u.dept}</p>
                  </div>
                  {role === r && (
                    <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                      <path d="M2 7l3.5 3.5L12 3" stroke="#6100ff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </button>
              ))}
            </div>
            </>
          )}
        </div>
      </header>

      {/* ── Breadcrumb ── */}
      <div className="bg-white border-b border-[#e5e7eb] px-9 py-2.5 flex items-center gap-2">
        <button
          onClick={() => navigate("/?tab=rfps")}
          className="[font-family:'Inter',Helvetica] text-xs text-[#9ca3af] hover:text-[#6100ff] transition-colors"
        >
          RFP's
        </button>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M4.5 3l3 3-3 3" stroke="#d1d5db" strokeWidth="1.2" strokeLinecap="round"/></svg>
        <span className="[font-family:'Inter',Helvetica] text-xs text-[#6b7280] font-medium">
          {rfp.id} — {rfp.clientName}
        </span>
      </div>

      {/* ── RFP Header card ── */}
      <div className="bg-white border-b border-[#e5e7eb] px-9 py-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="[font-family:'Inter',Helvetica] font-bold text-[#111] text-xl tracking-tight">
                {rfp.title}
              </h1>
              <StatusBadge label={rfp.status} color={rfp.statusColor} />
              {rfp.priority === "High" && <StatusBadge label="High Priority" color="amber" />}
            </div>
            <div className="flex items-center gap-5 text-xs [font-family:'Inter',Helvetica] text-[#6b7280]">
              <span className="flex items-center gap-1.5">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M2 6h12M5 2v2M11 2v2M3 4h10a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z" stroke="#9ca3af" strokeWidth="1.2" strokeLinecap="round"/></svg>
                Due {rfp.deadline}
              </span>
              <span>{rfp.id}</span>
              <span className="flex items-center gap-1.5">
                <div className="w-4 h-4 rounded-full flex items-center justify-center text-white text-[8px] font-bold"
                  style={{ backgroundColor: rfp.clientColor }}>
                  {rfp.clientName.charAt(0)}
                </div>
                <a href="#" className="text-[#6100ff] hover:underline">{rfp.clientName}</a>
              </span>
              {rfp.owner && (
                <span className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded-full flex items-center justify-center text-white text-[8px] font-bold"
                    style={{ backgroundColor: rfp.ownerColor }}>
                    {rfp.ownerInitial.charAt(0)}
                  </div>
                  {rfp.owner}
                </span>
              )}
              <span>{rfp.rfqs} RFQ{rfp.rfqs !== 1 ? "s" : ""} linked</span>
            </div>
          </div>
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
            {activeTab === "overview"  && <OverviewTab rfp={rfp} onOpenRFQ={() => setActiveTab("rfq")} />}
            {activeTab === "rfq"       && <RFQTabContent rfpId={rfp.id} role={role} />}
            {activeTab === "proposal"  && <ProposalTab rfp={rfp} />}
            {activeTab === "activity"  && <ActivityTab />}
          </div>
        </div>

        {/* Right: collapsible chat panel */}
        <aside className={`flex-shrink-0 bg-white border-l border-[#e5e7eb] flex flex-col overflow-hidden transition-all duration-300 ${chatOpen ? "w-[280px]" : "w-10"}`}>
          {chatOpen ? (
            <>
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
              <ChatPanel />
            </>
          ) : (
            <div className="flex flex-col items-center pt-3 gap-3">
              <button
                onClick={() => setChatOpen(true)}
                title="Open chat"
                className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#f0ebff] transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6100ff" strokeWidth="2" strokeLinecap="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </button>
              <div className="w-px flex-1 bg-[#e5e7eb]" />
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
