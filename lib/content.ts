// Site content for Christopher's Workshop.
// Every project summary here is drawn from Christopher's CV and project notes.

export type PartKey =
  | "lock"
  | "ledger"
  | "engine"
  | "turbo"
  | "piston"
  | "brake"
  | "gear"
  | "wheel"
  | "plug"
  | "ecu";

export type Project = {
  id: string;
  code: string;
  name: string;
  part: PartKey;
  partLabel: string;
  role: string;
  stack: string[];
  summary: string;
  highlights: string[];
  context: string;
  group: "Work" | "Client" | "University" | "R&D";
  short: string;
  links?: { label: string; href: string }[];
};

export const person = {
  name: "Christopher Graham",
  fullName: "Christopher Rees Graham",
  title: "Full-Stack Technical Solutions Architect",
  location: "Cape Town, South Africa",
  email: "christopherrgraham@proton.me",
  github: "https://github.com/BIGchrxs",
  githubHandle: "BIGchrxs",
  linkedin: "https://www.linkedin.com/in/christopher-graham-780024269",
  nimbrial: "https://www.nimbrial.net/",
};

export const roles = [
  {
    tag: "Day job",
    title: "Full-Stack Technical Solutions Architect",
    org: "Inhouse Design Studio",
    period: "2026 - Now",
    body:
      "Technical lead and architect of IDA, the studio's in-house management system. I own the solution design across front end, back end and database, and turn the way an interior design and architecture practice actually works into software people use every day.",
  },
  {
    tag: "Own company",
    title: "Founder & Managing Director",
    org: "Nimbrial",
    period: "Now",
    body:
      "A system development studio in Cape Town. We rebuild a business's scattered tools into one connected workflow: business systems, AI automation, premium websites and secure cloud operations.",
  },
];

export const featured = {
  name: "IDA",
  long: "The Inhouse management system",
  intro:
    "IDA is the flagship build. It is the operational backbone of an interior design and architecture studio, and I am the technical lead and architect behind it, owning everything from the database up to the screens designers and managers use every day.",
  pillars: [
    {
      k: "01",
      title: "End-to-end ownership",
      body: "Solution design across front end, back end and database, from schema to interface.",
    },
    {
      k: "02",
      title: "Workflows into software",
      body: "Translating the studio's real operational workflows into technical solutions and internal tooling.",
    },
    {
      k: "03",
      title: "Adoption, not just delivery",
      body: "Driving daily use of IDA across team managers and designers together with the studio lead, at the directors' request.",
    },
    {
      k: "04",
      title: "Security-first AI",
      body: "Produced a security-first evaluation of AI agent tooling for the directors, covering hardening, least-privilege access and risk trade-offs, as they explore AI integrations with IDA.",
    },
  ],
};

export const projects: Project[] = [
  {
    id: "ida",
    group: "Work",
    short: "IDA",
    code: "P-01",
    name: "IDA: Inhouse Management System",
    part: "engine",
    partLabel: "V8 Engine Block",
    role: "Technical lead & solution architect",
    stack: ["Full stack", "Architecture", "Internal platform", "AI integration scoping"],
    summary:
      "The studio's in-house operations platform for managers and designers, running in production. The engine the whole practice runs on.",
    highlights: [
      "Own the architecture and ship the features end to end",
      "Rolling it out as the team's daily driver with the studio lead",
      "Scoping AI assistant integrations, with a security-first evaluation for the directors",
    ],
    context: "Inhouse Design Studio · Production · 2026 - Now",
  },
  {
    id: "ledger",
    group: "Work",
    short: "Nimbrial Ledger",
    code: "P-02",
    name: "Nimbrial Ledger",
    part: "ledger",
    partLabel: "Coin Ledger",
    role: "Founder & MD, Nimbrial",
    stack: ["Nimbrial platform"],
    summary: "Part of the Nimbrial platform, built under the studio's own GitHub organisation.",
    highlights: ["Built under the nimbrial GitHub org", "Part of Nimbrial's connected-workflow platform"],
    context: "Nimbrial · In development",
    links: [{ label: "Repo", href: "https://github.com/nimbrial/nimbrial-ledger" }],
  },
  {
    id: "smartx",
    group: "University",
    short: "Smart-X",
    code: "P-03",
    name: "Smart-X IoT Gateway",
    part: "turbo",
    partLabel: "Turbocharger",
    role: "Full-stack developer",
    stack: ["C# / .NET 10", "ASP.NET Core Minimal API", "React 18 + TypeScript", "Vite", "Node.js simulator", "Docker"],
    summary:
      "A hybrid IoT gateway for a design studio's building systems: environment, power draw and automated actuators across four zones, including an IT closet with CRAC cooling triggered by rack temperature.",
    highlights: [
      "Ingestion pipeline and live dashboard with green, amber and red sensor states",
      "Real-time command stream: queued ingestion, a priority lane for critical readings, manual overrides with undo, live alerts and a suggestion engine",
      "Mesh routing as a weighted graph: BFS and DFS reachability, Prim's and Kruskal's spanning trees, and an AVL tree archive for range queries",
    ],
    context: "PROG7312 · Three-part build · 2026",
    links: [
      { label: "Repo", href: "https://github.com/BIGchrxs/SmartX.Core.PROG7312" },
      { label: "Video", href: "https://youtu.be/GtLOPbRd_fo" },
    ],
  },
  {
    id: "fitright",
    group: "University",
    short: "FitRight",
    code: "P-04",
    name: "FitRight",
    part: "piston",
    partLabel: "Forged Piston",
    role: "API owner, integration & shared UI",
    stack: ["Kotlin", "Ktor", "Android", "Azure App Service"],
    summary:
      "Personal training and nutrition app that generates tailored weekly training and diet schedules, with streaks, points and a social activity feed.",
    highlights: [
      "Owned the Ktor REST API, deployed to Azure App Service",
      "Neumorphic and glassmorphic UI with tactile, haptic interactions",
      "Four-person team: API, integration and shared UI were mine",
    ],
    context: "PROG7314 · Android + REST API · 2026",
  },
  {
    id: "hustlehub",
    group: "University",
    short: "HustleHub+",
    code: "P-05",
    name: "HustleHub+",
    part: "brake",
    partLabel: "Brake Kit",
    role: "Marketplace core, then full stack",
    stack: ["Node.js", "Express", "MongoDB", "React", "JWT + bcrypt"],
    summary:
      "Secure freelance marketplace: freelancers list services, clients book them, and every transaction feeds income and tax estimates.",
    highlights: [
      "Three phases: secure backend foundations, full-stack app, then DevSecOps and monitoring",
      "Built the marketplace core: gigs, bookings, transactions and income aggregation",
      "Carried the frontend through to final delivery",
    ],
    context: "INSY7314 · Security first · 2026",
    links: [{ label: "Repo", href: "https://github.com/BIGchrxs/hustlehub-plus" }],
  },
  {
    id: "crm",
    group: "Client",
    short: "CRM Platform",
    code: "P-06",
    name: "CRM Platform",
    part: "gear",
    partLabel: "Gearbox Cog",
    role: "Sole developer, client build",
    stack: ["Laravel 11", "Azure", "Amazon SES"],
    summary: "A CRM built from scratch for a digital marketing agency, from ER design and a board-level proposal through to delivery.",
    highlights: ["Authentication, data management and reporting", "Full ER design for the agency's data", "Board-level proposal for the client"],
    context: "Client work",
  },
  {
    id: "glms",
    group: "University",
    short: "GLMS",
    code: "P-07",
    name: "Global Logistics Management System",
    part: "wheel",
    partLabel: "Forged Wheel",
    role: "Full-stack developer",
    stack: ["ASP.NET Core MVC", "Web API", "EF Core", "xUnit + Moq"],
    summary:
      "ASP.NET Core MVC and Web API platform for client management, service reports and document handling.",
    highlights: [
      "Cached live exchange rate API",
      "Route calculation via the Strategy pattern",
      "Covered by xUnit and Moq tests",
    ],
    context: ".NET · Academic build",
  },
  {
    id: "cashcompass",
    group: "University",
    short: "CashCompass",
    code: "P-08",
    name: "CashCompass",
    part: "plug",
    partLabel: "Ignition Plug",
    role: "Backend architecture lead",
    stack: ["Kotlin", "Android", "Room / SQLite", "MVVM"],
    summary: "Personal finance app with expense tracking, savings goal allocation, budgets and chart dashboards.",
    highlights: [
      "Full backend architecture: entities, DAOs, ViewModels and activities",
      "Dark and light theme system",
      "Savings allocation and chart features",
    ],
    context: "PROG7313 · Group build",
  },
  {
    id: "cybersteve",
    group: "University",
    short: "CyberSteve",
    code: "P-09",
    name: "CyberSteve",
    part: "lock",
    partLabel: "Padlock",
    role: "Developer",
    stack: ["C#", ".NET console", "Spectre.Console", "System.Speech"],
    summary:
      "A cybersecurity awareness chatbot for the terminal that teaches phishing, ransomware, encryption and more, with a stylish ASCII UI.",
    highlights: [
      "Text-to-speech greeting and startup sound",
      "Spectre.Console terminal UI with ASCII animations and commands",
      "Part two added memory, more terminology, tips and feelings",
    ],
    context: "Cybersecurity assignment · C#",
    links: [{ label: "Repo", href: "https://github.com/BIGchrxs/ST10440190_PartTwoo" }],
  },
  {
    id: "cyberdeck",
    group: "R&D",
    short: "Pi Cyberdeck",
    code: "P-10",
    name: "Pi Cyberdeck",
    part: "ecu",
    partLabel: "ECU Module",
    role: "Hardware & systems build",
    stack: ["Raspberry Pi 5", "Hardened Debian", "Remote access"],
    summary:
      "A Raspberry Pi 5 cyberdeck running hardened Debian: a secure, remotely controllable environment for kicking off dev and learning projects from anywhere.",
    highlights: ["Home-based first, portable later", "Hardened against network monitoring", "Remote control for starting builds on the go"],
    context: "Personal R&D · In progress",
  },
];

export const specs = [
  { label: "Languages", value: 11, items: "C#, Kotlin, Java, TypeScript, JavaScript, Python, Dart, SQL, PL/SQL, Bash, HTML/CSS" },
  { label: "Frameworks", value: 7, items: "ASP.NET Core, EF Core, Ktor, Laravel, React, Node/Express, Android (MVVM, Room)" },
  { label: "Databases", value: 5, items: "SQL Server, MySQL, Oracle, SQLite, MongoDB" },
  { label: "Builds in the garage", value: 10, items: "From studio-wide systems to IoT, mobile and marketplaces" },
];

export const driverSheet = [
  ["Driver", "Christopher Rees Graham"],
  ["Base", "Cape Town, ZA"],
  ["Class", "Full-Stack · Solutions Architect"],
  ["Team", "Inhouse Design Studio"],
  ["Own team", "Nimbrial · Founder & MD"],
  ["Powertrain", "C# / .NET · Kotlin · Laravel · React / TS · Python"],
  ["Chassis", "Azure · Docker · Git · GitHub"],
  ["Tuning", "Security-first system design"],
  ["Off track", "Cars, bodybuilding, hiking, surfing, kitesurfing, climbing"],
  ["Languages", "English · Afrikaans · Dutch"],
];

export const timeline = [
  { year: "2019 - 2023", title: "IEB Matric", org: "Heronbridge College", body: "Where the curiosity for building things started." },
  { year: "2024", title: "BCIS in Application Development", org: "Emeris College Newlands", body: "Software engineering, full-stack, databases, cloud and cybersecurity. Now a graduate." },
  { year: "2024 - 2025", title: "Marketing Coordinator", org: "Genecom", body: "Market research, digital campaigns and content for power generation products." },
  { year: "2026", title: "Full-Stack Technical Solutions Architect", org: "Inhouse Design Studio", body: "Architecting IDA and leading its adoption across the studio." },
  { year: "Now", title: "Founder & MD", org: "Nimbrial", body: "Building my own company and its products." },
];

export const stackMarquee = [
  "C#", ".NET", "ASP.NET Core", "Kotlin", "Ktor", "Android", "Laravel", "React", "Next.js",
  "TypeScript", "Node.js", "Python", "SQL Server", "MySQL", "Oracle", "SQLite", "Azure", "Docker", "Git",
];

// Code snippets for the live editor. Written in the style of Christopher's real stack.
export const codeTabs = [
  {
    file: "TelemetryController.cs",
    lang: "csharp",
    code: `// Ingests a sensor reading and drives the CRAC actuator
[HttpPost("ingest")]
public async Task<IActionResult> Ingest(ReadingDto dto)
{
    var reading = await _gateway.IngestAsync(dto);

    if (reading.Zone == Zone.ServerRoom && reading.TempC > 27.5)
    {
        await _actuators.TriggerAsync("CRAC-01", Mode.Boost);
    }

    return Ok(reading.Status); // green | amber | red
}
//-----------//`,
  },
  {
    file: "ScheduleRoutes.kt",
    lang: "kotlin",
    code: `// Builds a weekly plan from the user's profile and goals
fun Route.scheduleRoutes(service: ScheduleService) {
    authenticate("jwt") {
        post("/schedules/generate") {
            val profile = call.receive<ProfileDto>()
            val bmi = profile.weightKg / (profile.heightM * profile.heightM)
            val plan = service.generateWeek(profile, bmi)
            call.respond(HttpStatusCode.Created, plan)
        }
    }
}
//-----------//`,
  },
  {
    file: "booking.routes.ts",
    lang: "ts",
    code: `// Creates a booking behind auth, validation and RBAC
router.post(
  "/bookings",
  requireAuth,
  requireRole("client"),
  body("gigId").isMongoId(),
  async (req, res) => {
    const gig = await Gig.findById(req.body.gigId);
    if (!gig) return res.status(404).json({ error: "Gig not found" });

    const booking = await Booking.create({ gig, client: req.user.id });
    res.status(201).json(booking);
  }
);
//-----------//`,
  },
];

export const terminalScript = [
  { t: "cmd", s: "git checkout -b feature/workshop" },
  { t: "out", s: "Switched to a new branch 'feature/workshop'" },
  { t: "cmd", s: "dotnet test" },
  { t: "ok", s: "Passed!  Failed: 0, Passed: 42, Skipped: 0" },
  { t: "cmd", s: "./gradlew buildFatJar" },
  { t: "ok", s: "BUILD SUCCESSFUL in 18s" },
  { t: "cmd", s: "az webapp deploy --type jar" },
  { t: "out", s: "Deploying to Azure App Service..." },
  { t: "ok", s: "Deployment complete. Status: Running" },
  { t: "cmd", s: "git push origin feature/workshop" },
  { t: "ok", s: "Ready to ship." },
];

// The tool wall: every tool stands for something in the stack
export type Tool = { id: string; name: string; tech: string; note: string };

export const tools: Tool[] = [
  { id: "wrench", name: "Torque wrench", tech: "C# / .NET", note: "ASP.NET Core MVC and Web API, Entity Framework Core, xUnit" },
  { id: "screwdriver", name: "Screwdriver", tech: "Kotlin", note: "Android (MVVM, Room) and Ktor REST APIs" },
  { id: "hammer", name: "Hammer", tech: "Laravel / PHP", note: "Laravel 11, client CRM work" },
  { id: "pliers", name: "Pliers", tech: "React / TypeScript", note: "React, TypeScript, JavaScript, Node.js / Express" },
  { id: "saw", name: "Hand saw", tech: "Python", note: "Part of the core stack" },
  { id: "spanner", name: "Spanner", tech: "SQL", note: "SQL Server, MySQL, Oracle (PL/SQL), SQLite, plus MongoDB" },
  { id: "level", name: "Spirit level", tech: "Azure", note: "Azure App Service deployments" },
  { id: "tape", name: "Tape measure", tech: "Docker", note: "Containers, part of the DevOps toolkit" },
  { id: "drill", name: "Drill", tech: "Git / GitHub", note: "Version control, on GitHub as BIGchrxs" },
];

export const skillGroups = [
  { label: "Languages", items: ["C#", "Kotlin", "Java", "TypeScript", "JavaScript", "Python", "Dart", "SQL", "PL/SQL", "Bash", "HTML/CSS"] },
  { label: "Frameworks", items: [".NET", "ASP.NET Core", "EF Core", "Ktor", "Laravel", "React", "Next.js", "Node.js / Express", "Android (MVVM, Room)"] },
  { label: "Cloud & DevOps", items: ["AWS (including Amazon SES)", "Vercel", "Azure App Service", "Docker", "Git", "GitHub"] },
  { label: "Databases", items: ["SQL Server", "MySQL", "Oracle", "SQLite", "MongoDB"] },
  { label: "Tools", items: ["Visual Studio", "VS Code", "Android Studio", "SSMS", "Swagger", "xUnit"] },
  { label: "Architecture", items: ["Solution design", "REST API design", "System integration", "IoT data ingestion", "Security-first design"] },
];
