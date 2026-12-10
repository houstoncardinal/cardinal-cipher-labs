// Content for the homepage "How we think" showcase: example businesses (fictional), each with a
// customer-facing app and an owner dashboard, plus the features a visitor can switch on and off.
// Everything here is illustrative sample data.
import { CalendarDays, CreditCard, FileSignature, HardHat, HeartPulse, KanbanSquare, LayoutDashboard, MessageSquare, ShoppingBag, Users, Workflow, type LucideIcon } from "lucide-react";

export type FeatureId = "scheduling" | "payments" | "documents" | "messaging" | "projects" | "automations";

export const FEATURES: { id: FeatureId; label: string; action: string; icon: LucideIcon }[] = [
  { id: "scheduling", label: "Online booking", action: "Book", icon: CalendarDays },
  { id: "payments", label: "Payments", action: "Pay", icon: CreditCard },
  { id: "documents", label: "E‑signatures", action: "Sign", icon: FileSignature },
  { id: "messaging", label: "Messaging", action: "Message", icon: MessageSquare },
  { id: "projects", label: "Progress tracking", action: "Progress", icon: KanbanSquare },
  { id: "automations", label: "Automations", action: "", icon: Workflow },
];

type Three = [string, string, string];

export type Portal = {
  id: string;
  tab: string;
  icon: LucideIcon;
  audience: string;
  /** Who uses the app, for labels like "Your patient's app" */
  userNoun: string;
  org: string;
  domain: string;
  /** The business's own brand color, used across its app and dashboard */
  accent: string;
  user: { name: string; first: string };
  /** Other people who show up in the owner's dashboard */
  others: Three;
  defaults: FeatureId[];
  next: { label: string; title: string; meta: string };
  work: Three;
  progress: [number, number, number];
  docs: Three;
  slots: Three;
  amounts: Three;
  replies: Three;
  kpi: Record<FeatureId, number>;
  chart: { label: string; values: number[] };
  /** What arrives from the website */
  arrival: string;
};

export const PORTALS: Portal[] = [
  {
    id: "client",
    tab: "Client portal",
    icon: Users,
    audience: "Agencies, firms & consultants",
    userNoun: "client",
    org: "Northline Advisory",
    domain: "portal.northline.com",
    accent: "#4f46e5",
    user: { name: "Dana Whitfield", first: "Dana" },
    others: ["Marcus Lee", "Priya Shah", "Tom Becker"],
    defaults: ["projects", "documents", "payments", "messaging"],
    next: { label: "Project status", title: "Website rebuild · 72%", meta: "Next: design review, Thu 2:30" },
    work: ["Website rebuild", "Brand refresh", "Quarterly report"],
    progress: [72, 45, 90],
    docs: ["Statement of work", "Change order #3", "Mutual NDA"],
    slots: ["Design review · Thu 2:30", "Strategy call · Fri 10:00", "Launch check-in · Mon 9:00"],
    amounts: ["$4,800", "$2,150", "$1,200"],
    replies: ["Looks great, approved!", "Can we talk tomorrow?", "Uploaded the logo files"],
    kpi: { scheduling: 6, payments: 24800, documents: 11, messaging: 34, projects: 26, automations: 18 },
    chart: { label: "Milestones delivered", values: [3, 4, 4, 5, 6, 5, 7, 8, 7, 9, 10, 12] },
    arrival: "New project request",
  },
  {
    id: "patient",
    tab: "Patient portal",
    icon: HeartPulse,
    audience: "Clinics, dental & wellness",
    userNoun: "patient",
    org: "Bayou Family Clinic",
    domain: "my.bayoufamilyclinic.com",
    accent: "#0d9488",
    user: { name: "Maria Gonzales", first: "Maria" },
    others: ["James Turner", "Aisha Bello", "Kevin Wu"],
    defaults: ["scheduling", "documents", "messaging", "payments"],
    next: { label: "Next visit", title: "Dr. Patel · Tue 9:15", meta: "Annual physical · check in from your phone" },
    work: ["Annual physical", "Physical therapy plan", "Lab follow-up"],
    progress: [100, 50, 20],
    docs: ["New patient intake", "Consent to treat", "Privacy notice"],
    slots: ["Dr. Patel · Tue 9:15", "Telehealth · Wed 1:00", "Therapy · Fri 11:30"],
    amounts: ["$45", "$120", "$30"],
    replies: ["Running 5 minutes late", "Can I move my visit?", "Thank you, Doctor!"],
    kpi: { scheduling: 38, payments: 12350, documents: 64, messaging: 112, projects: 40, automations: 41 },
    chart: { label: "Visits booked online", values: [12, 15, 14, 18, 21, 20, 24, 27, 26, 31, 34, 38] },
    arrival: "New appointment request",
  },
  {
    id: "contractor",
    tab: "Contractor portal",
    icon: HardHat,
    audience: "Builders, trades & field teams",
    userNoun: "subcontractor",
    org: "Gulf Coast Builders",
    domain: "subs.gulfcoastbuilders.com",
    accent: "#d97706",
    user: { name: "Luis Ortiz", first: "Luis" },
    others: ["BrightLine Electric", "Delta Concrete", "Apex Plumbing"],
    defaults: ["projects", "scheduling", "documents", "payments"],
    next: { label: "Today on site", title: "Framing inspection · 8:00", meta: "Retail build-out, Westheimer" },
    work: ["Retail build-out", "Clinic remodel", "Townhomes, phase 2"],
    progress: [64, 38, 81],
    docs: ["Permit set, rev. C", "Lien waiver", "Site safety checklist"],
    slots: ["Framing inspection · Tue 8:00", "Concrete pour · Wed 6:30", "Final walkthrough · Fri 3:00"],
    amounts: ["$18,400", "$9,750", "$6,200"],
    replies: ["Crew on site at 7", "Inspection passed", "Need updated drawings"],
    kpi: { scheduling: 14, payments: 186400, documents: 23, messaging: 61, projects: 48, automations: 32 },
    chart: { label: "Jobs on schedule", values: [8, 9, 9, 10, 11, 10, 12, 13, 12, 14, 15, 16] },
    arrival: "New bid request",
  },
  {
    id: "customer",
    tab: "Customer portal",
    icon: ShoppingBag,
    audience: "Home services, retail & subscriptions",
    userNoun: "customer",
    org: "Lumen Home Services",
    domain: "account.lumenhome.com",
    accent: "#0284c7",
    user: { name: "Chris Nguyen", first: "Chris" },
    others: ["Laura Kim", "Ben Carter", "Rosa Diaz"],
    defaults: ["scheduling", "payments", "messaging", "automations"],
    next: { label: "Next service", title: "AC tune-up · Tue 8–10am", meta: "Technician: Andre · track arrival live" },
    work: ["AC tune-up", "Maintenance plan", "Filter delivery"],
    progress: [80, 100, 40],
    docs: ["Service agreement", "Maintenance plan terms", "Warranty registration"],
    slots: ["AC tune-up · Tue 8–10am", "Filter delivery · Thu", "Annual inspection · Mar 3"],
    amounts: ["$189", "$64", "$249"],
    replies: ["When will the tech arrive?", "Great service, thanks!", "Add a second location"],
    kpi: { scheduling: 52, payments: 9740, documents: 27, messaging: 88, projects: 70, automations: 24 },
    chart: { label: "Repeat customers", values: [20, 22, 25, 24, 28, 31, 30, 34, 37, 36, 41, 45] },
    arrival: "New service request",
  },
  {
    id: "team",
    tab: "Team app",
    icon: LayoutDashboard,
    audience: "Your staff, sales & operations",
    userNoun: "team member",
    org: "Your business",
    domain: "ops.yourbusiness.com",
    accent: "#be123c",
    user: { name: "Alex Romero", first: "Alex" },
    others: ["Reyes Law", "Vela Logistics", "Kaiser Dental"],
    defaults: ["projects", "scheduling", "messaging", "automations"],
    next: { label: "Your next task", title: "Call Houston Dental · 11:00", meta: "New lead from the website, 4 min ago" },
    work: ["Houston Dental proposal", "Reyes Law discovery", "Vela onboarding"],
    progress: [60, 25, 85],
    docs: ["Proposal: Houston Dental", "Contract: Vela Logistics", "Onboarding checklist"],
    slots: ["Discovery call · Tue 11:00", "Proposal review · Wed 4:00", "Kickoff · Fri 10:00"],
    amounts: ["$12,500", "$6,800", "$3,400"],
    replies: ["On it", "Proposal sent", "Can you review this?"],
    kpi: { scheduling: 9, payments: 61200, documents: 7, messaging: 45, projects: 31, automations: 38 },
    chart: { label: "Pipeline value ($k)", values: [18, 22, 21, 26, 30, 29, 35, 38, 41, 44, 52, 61] },
    arrival: "New lead",
  },
];

export const INTEGRATIONS = ["QuickBooks", "Stripe", "Google Calendar", "Microsoft 365", "Twilio SMS", "Slack", "HubSpot", "Zapier"];

const money = (n: number) => `$${n.toLocaleString("en-US")}`;
export const toNumber = (s: string) => Number(s.replace(/[^0-9.]/g, "")) || 0;

/** Owner-dashboard KPI for each feature */
export const KPI: Record<FeatureId, { label: string; format: (n: number) => string; delta: string }> = {
  scheduling: { label: "Booked this week", format: String, delta: "+12%" },
  payments: { label: "Collected this month", format: money, delta: "+18%" },
  documents: { label: "Signed this month", format: String, delta: "+9%" },
  messaging: { label: "Messages handled", format: String, delta: "+21%" },
  projects: { label: "Status updates sent", format: String, delta: "+15%" },
  automations: { label: "Hours saved", format: (n) => `${n} hrs`, delta: "+6 hrs" },
};

/** What a customer's action looks like in the owner's activity feed */
export function actionText(f: FeatureId, p: Portal, choice = 0): string {
  switch (f) {
    case "scheduling":
      return `booked ${p.slots[choice].replace(" · ", ", ")}`;
    case "payments":
      return `paid ${p.amounts[1]}`;
    case "documents":
      return `signed ${p.docs[0]}`;
    case "messaging":
      return `“${p.replies[choice]}”`;
    case "projects":
      return `approved the ${p.work[0]} milestone`;
    case "automations":
      return "";
  }
}

/** The automation that follows a customer's action, when Automations is on */
export function followUp(f: FeatureId, p: Portal): string {
  switch (f) {
    case "scheduling":
      return `Reminder text scheduled for ${p.user.first}`;
    case "payments":
      return "Receipt emailed and synced to QuickBooks";
    case "documents":
      return `Signed copy filed to ${p.user.first}'s record`;
    case "messaging":
      return "Routed to your team, reply due in 1 hour";
    case "projects":
      return "Milestone invoice sent automatically";
    case "automations":
      return "";
  }
}
