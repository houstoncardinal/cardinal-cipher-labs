// Content for the homepage "How we think" demo: example portals (each a fictional business) and
// the features a visitor can switch on and off. Everything here is illustrative sample data.
import {
  BarChart3,
  CalendarDays,
  CreditCard,
  FileSignature,
  HardHat,
  HeartPulse,
  KanbanSquare,
  LayoutDashboard,
  MessageSquare,
  Plug,
  ShoppingBag,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react";

export type FeatureId = "projects" | "scheduling" | "documents" | "payments" | "messaging" | "reports" | "automations" | "integrations";

export const FEATURES: { id: FeatureId; label: string; icon: LucideIcon }[] = [
  { id: "projects", label: "Projects & jobs", icon: KanbanSquare },
  { id: "scheduling", label: "Scheduling", icon: CalendarDays },
  { id: "documents", label: "Documents & e-sign", icon: FileSignature },
  { id: "payments", label: "Payments", icon: CreditCard },
  { id: "messaging", label: "Messaging", icon: MessageSquare },
  { id: "reports", label: "Reports", icon: BarChart3 },
  { id: "automations", label: "Automations", icon: Workflow },
  { id: "integrations", label: "Integrations", icon: Plug },
];

export type Portal = {
  id: string;
  tab: string;
  icon: LucideIcon;
  audience: string;
  pitch: string;
  app: string;
  org: string;
  domain: string;
  greeting: string;
  defaults: FeatureId[];
  /** What a unit of work is called in this business */
  workWord: string;
  people: [string, string, string];
  work: [string, string, string];
  progress: [number, number, number];
  docs: [string, string, string];
  messages: [string, string, string];
  slots: [string, string, string];
  amounts: [string, string, string];
  money: string;
  booked: string;
  chart: { label: string; values: number[] };
  /** The event that arrives from the website */
  arrival: string;
};

export const PORTALS: Portal[] = [
  {
    id: "client",
    tab: "Client portal",
    icon: Users,
    audience: "For your clients",
    pitch: "Clients log in to follow progress, approve work, sign and pay, without chasing anyone by email.",
    app: "Client Portal",
    org: "Northline Advisory",
    domain: "portal.northline.com",
    greeting: "Welcome back, Dana",
    defaults: ["projects", "documents", "payments", "messaging"],
    workWord: "Project",
    people: ["Dana Whitfield", "Marcus Lee", "Priya Shah"],
    work: ["Brand refresh", "Website rebuild", "Quarterly reporting"],
    progress: [72, 45, 90],
    docs: ["Statement of work", "Brand guidelines v2", "Change order #3"],
    messages: ["Approved the homepage, thank you!", "Can we move the review to Friday?", "Uploaded the new team photos"],
    slots: ["Kickoff call · Tue 10:00", "Design review · Thu 2:30", "Launch check-in · Mon 9:00"],
    amounts: ["$4,800", "$2,150", "$1,200"],
    money: "$24,800",
    booked: "6",
    chart: { label: "Milestones completed", values: [3, 4, 4, 5, 6, 5, 7, 8, 7, 9, 10, 12] },
    arrival: "New project request from the website",
  },
  {
    id: "contractor",
    tab: "Contractor portal",
    icon: HardHat,
    audience: "For your crews & subs",
    pitch: "Subcontractors get their schedules, drawings, photo uploads and pay applications in one place.",
    app: "Contractor Hub",
    org: "Gulf Coast Builders",
    domain: "subs.gulfcoastbuilders.com",
    greeting: "Morning, Luis",
    defaults: ["projects", "scheduling", "documents", "payments"],
    workWord: "Job",
    people: ["Ortiz Roofing", "BrightLine Electric", "Delta Concrete"],
    work: ["Retail build-out · Westheimer", "Clinic remodel · Katy", "Townhomes · Phase 2"],
    progress: [64, 38, 81],
    docs: ["Permit set, rev. C", "Site safety checklist", "Pay application #7"],
    messages: ["Inspection passed on unit 4", "Need updated drawings for level 2", "Crew on site at 7 tomorrow"],
    slots: ["Framing inspection · Tue 8:00", "Concrete pour · Wed 6:30", "Walkthrough · Fri 3:00"],
    amounts: ["$18,400", "$9,750", "$6,200"],
    money: "$186,400",
    booked: "14",
    chart: { label: "Jobs on schedule", values: [8, 9, 9, 10, 11, 10, 12, 13, 12, 14, 15, 16] },
    arrival: "New bid request from the website",
  },
  {
    id: "patient",
    tab: "Patient portal",
    icon: HeartPulse,
    audience: "For your patients",
    pitch: "Patients book visits, complete intake forms, message the office and pay balances online.",
    app: "Patient Portal",
    org: "Bayou Family Clinic",
    domain: "my.bayoufamilyclinic.com",
    greeting: "Hi, Maria",
    defaults: ["scheduling", "documents", "messaging", "payments"],
    workWord: "Care plan",
    people: ["Maria Gonzales", "James Turner", "Aisha Bello"],
    work: ["Annual physical", "Physical therapy · 6 visits", "Lab follow-up"],
    progress: [100, 50, 20],
    docs: ["New patient intake", "Consent to treat", "Insurance card"],
    messages: ["Can I reschedule to next week?", "Your lab results are ready", "Refill request received"],
    slots: ["Dr. Patel · Tue 9:15", "Telehealth · Wed 1:00", "Therapy session · Fri 11:30"],
    amounts: ["$45", "$120", "$30"],
    money: "$12,350",
    booked: "38",
    chart: { label: "Visits booked online", values: [12, 15, 14, 18, 21, 20, 24, 27, 26, 31, 34, 38] },
    arrival: "New appointment request from the website",
  },
  {
    id: "customer",
    tab: "Customer portal",
    icon: ShoppingBag,
    audience: "For your customers",
    pitch: "Customers track orders and service visits, manage plans, download receipts and get help fast.",
    app: "My Account",
    org: "Lumen Home Services",
    domain: "account.lumenhome.com",
    greeting: "Welcome back, Chris",
    defaults: ["scheduling", "payments", "messaging", "integrations"],
    workWord: "Order",
    people: ["Chris Nguyen", "Laura Kim", "Ben Carter"],
    work: ["Order #4821 · Shipped", "Maintenance plan · Active", "Order #4790 · Delivered"],
    progress: [80, 100, 100],
    docs: ["Receipt #4821", "Service agreement", "Warranty certificate"],
    messages: ["Where is my order?", "Thanks, the technician was great", "Can I add a second location?"],
    slots: ["AC tune-up · Tue 8–10am", "Filter delivery · Thu", "Annual inspection · Mar 3"],
    amounts: ["$189", "$64", "$249"],
    money: "$9,740",
    booked: "52",
    chart: { label: "Repeat orders", values: [20, 22, 25, 24, 28, 31, 30, 34, 37, 36, 41, 45] },
    arrival: "New order from the website",
  },
  {
    id: "team",
    tab: "Team dashboard",
    icon: LayoutDashboard,
    audience: "For your team",
    pitch: "Your staff sees leads, work, schedules and numbers in one place, with the busywork automated.",
    app: "Operations",
    org: "Your business",
    domain: "ops.yourbusiness.com",
    greeting: "Good morning, team",
    defaults: ["projects", "reports", "automations", "integrations"],
    workWord: "Deal",
    people: ["Houston Dental Group", "Reyes Law", "Vela Logistics"],
    work: ["Houston Dental · Proposal", "Reyes Law · Discovery", "Vela Logistics · Won"],
    progress: [60, 25, 100],
    docs: ["Proposal: Houston Dental", "Contract: Vela Logistics", "Onboarding checklist"],
    messages: ["Asked for pricing on three locations", "Contract signed, kickoff next week", "Can we add text alerts?"],
    slots: ["Discovery call · Tue 11:00", "Proposal review · Wed 4:00", "Kickoff · Fri 10:00"],
    amounts: ["$12,500", "$6,800", "$3,400"],
    money: "$61,200",
    booked: "9",
    chart: { label: "Pipeline value ($k)", values: [18, 22, 21, 26, 30, 29, 35, 38, 41, 44, 52, 61] },
    arrival: "New lead from the website",
  },
];

export const AUTOMATIONS = [
  "Website form submitted → create the record and text you",
  "Invoice 3 days late → send a polite reminder",
  "Work marked complete → ask for a Google review",
];

export const INTEGRATIONS = ["QuickBooks", "Stripe", "Google Calendar", "Gmail", "Twilio SMS", "Slack", "HubSpot", "Zapier"];

/** The dashboard card each feature contributes on the overview */
export function kpiFor(id: FeatureId, p: Portal): { label: string; value: string } {
  switch (id) {
    case "projects":
      return { label: `Active ${p.workWord.toLowerCase()}s`, value: "3" };
    case "scheduling":
      return { label: "Booked this week", value: p.booked };
    case "documents":
      return { label: "Awaiting signature", value: "2" };
    case "payments":
      return { label: "Collected this month", value: p.money };
    case "messaging":
      return { label: "Unread messages", value: "3" };
    case "reports":
      return { label: "Growth this quarter", value: "+18%" };
    case "automations":
      return { label: "Hours saved / month", value: "26" };
    case "integrations":
      return { label: "Connected apps", value: "6" };
  }
}

/** A live-activity line for each feature */
export function eventFor(id: FeatureId, p: Portal): string {
  switch (id) {
    case "projects":
      return `${p.work[0]} moved to review`;
    case "scheduling":
      return `${p.slots[1].split(" · ")[0]} booked`;
    case "documents":
      return `${p.docs[0]} signed`;
    case "payments":
      return `${p.people[1]} paid ${p.amounts[1]}`;
    case "messaging":
      return `New message from ${p.people[2]}`;
    case "reports":
      return "Weekly report emailed to you";
    case "automations":
      return "Review request sent automatically";
    case "integrations":
      return "12 invoices synced to QuickBooks";
  }
}
