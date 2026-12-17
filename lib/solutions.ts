export type SolutionPage = {
  slug: string;
  title: string;
  eyebrow: string;
  description: string;
  intro: string;
  offerings: string[];
  categories?: { id: string; title: string; description: string; overview: string; technologies: string[]; support: string[] }[];
  benefits: string[];
  cta: string;
};

export const solutionPages: SolutionPage[] = [
  {
    slug: "software-development",
    title: "Software Development Services",
    eyebrow: "Build, improve and scale",
    description: "Software development across SAP, legacy systems, frontend, backend, databases, QA/testing, procurement technology and cloud services, with ongoing support options.",
    intro: "From a focused product build to enterprise application development, Navagatha Tech works with your team to shape requirements into secure, maintainable software. Our capabilities span modern application engineering and established enterprise platforms.",
    offerings: ["Custom software and product development", "Web and mobile applications", "Enterprise application development", "Java and .NET engineering", "SAP solutions and integration", "IBM i / AS400 modernization", "Cloud, API, AI and data solutions"],
    categories: [
      {
        id: "sap",
        title: "SAP",
        description: "SAP implementation, enhancement and integration support for organizations running SAP ERP. We help teams plan changes carefully, connect SAP with surrounding systems and support stable operations after release.",
        overview: "Work can cover SAP S/4HANA and ECC landscapes, ABAP development, Fiori experiences and integration requirements. We collaborate with business and technical stakeholders on discovery, migration readiness, implementation tasks, testing, cutover planning and post-go-live improvements, with scope shaped around your existing environment.",
        technologies: ["SAP S/4HANA", "SAP ECC", "ABAP", "SAP Fiori", "Enterprise integration"],
        support: ["Implementation and transformation support", "S/4HANA migration planning and validation", "Post-go-live enhancements, integration and maintenance"],
      },
      {
        id: "legacy",
        title: "Legacy",
        description: "Application development and production support for IBM i / AS400 and other established enterprise platforms. Modernization is planned around your workloads, dependencies and continuity requirements.",
        overview: "Our work may include RPG and COBOL enhancements, DB2 data access, batch processing, interfaces and operational issue resolution. For modernization, we can assess integration points and options such as APIs or phased migration, then help deliver changes incrementally so critical business processes remain understood throughout.",
        technologies: ["IBM i / AS400", "RPG", "COBOL", "DB2", "Mainframe"],
        support: ["Production application support and maintenance", "RPG and COBOL development and enhancements", "Modernization, migration and integration"],
      },
      {
        id: "frontend",
        title: "Front end",
        description: "Responsive user interfaces for web applications and mobile experiences, designed to work across screen sizes and common browsers. We focus on clear interaction, accessibility and maintainable frontend code.",
        overview: "Using React, Next.js, TypeScript and modern web standards, we can build new screens, improve existing journeys, connect interfaces to backend APIs and address layout or usability issues. Support can include accessibility reviews, performance improvements, browser compatibility fixes and ongoing UI maintenance.",
        technologies: ["React", "Next.js", "TypeScript", "JavaScript", "HTML and CSS"],
        support: ["User interface development and enhancement", "Accessibility and performance improvements", "Cross-browser issue resolution and maintenance"],
      },
      {
        id: "backend",
        title: "Backend",
        description: "Backend services, APIs and integrations that support application workflows and business rules. We help build reliable service components and improve systems that need to scale or connect with other platforms.",
        overview: "Depending on the project, delivery can include Java, .NET, Node.js, Python or Go services, REST API design, third-party integrations and data-processing workflows. We work with your architecture and operational needs, including error handling, performance, reliability, documentation and maintenance of existing services.",
        technologies: ["Java", ".NET", "Node.js", "Python", "Go", "REST APIs"],
        support: ["API and service development and integration", "Performance and reliability improvements", "Defect resolution and ongoing maintenance"],
      },
      {
        id: "database",
        title: "Database",
        description: "Database engineering for application data, integrations and reporting workloads. We help teams improve data reliability and performance while planning changes with existing applications and business use in mind.",
        overview: "Support may involve DB2, Oracle, PostgreSQL, SQL Server, MongoDB and Informatica, depending on your stack. Typical work includes schema and query review, data migration, application integration, reporting support, backup or operational considerations, and investigation of database issues affecting production.",
        technologies: ["DB2", "PostgreSQL", "SQL Server", "MongoDB", "Oracle", "Informatica"],
        support: ["Schema and query optimization", "Data migration and reporting support", "Database integration and production issue support"],
      },
      {
        id: "qa-testing",
        title: "QA/Testing",
        description: "Quality assurance and software testing from early development through integration and release. Testing is aligned to project risks and user workflows so teams can identify issues before changes reach production.",
        overview: "We can help define test scope, prepare scenarios and execute functional, regression, API, automated or performance checks. Findings are documented for resolution and retesting; support can also include release validation and improving repeatable test coverage as the application changes.",
        technologies: ["Functional testing", "Regression testing", "API testing", "Test automation", "Performance testing"],
        support: ["Test planning and execution", "Automation and regression coverage", "Performance checks, defect verification and release support"],
      },
      {
        id: "procurement",
        title: "Procurement",
        description: "Technology and process support for procurement and supply-chain operations, including SAP-related initiatives. We help translate purchasing workflows into clearer system requirements and practical improvement work.",
        overview: "Engagements may cover sourcing, supplier workflows, purchase-to-pay processes, SAP procurement configuration or integration, and the reporting that supports procurement teams. We can assist with process mapping, requirements, workflow digitization, system integration and validation, coordinating business and technical stakeholders around measurable operational needs.",
        technologies: ["SAP procurement", "Sourcing", "Purchase-to-pay", "Supplier workflows", "Supply-chain integration"],
        support: ["Procurement process mapping and digitization", "SAP procurement transformation and integration support", "Workflow, reporting and process improvement"],
      },
    ],
    benefits: ["Project-based or end-to-end delivery", "Engineering aligned to your architecture and processes", "Modernization that respects critical business operations"],
    cta: "Discuss a software project",
  },
  {
    slug: "it-subcontracting",
    title: "IT Subcontracting Services",
    eyebrow: "A dependable delivery partner",
    description: "Add engineering capacity behind your client relationships with project-based, white-label software delivery.",
    intro: "When your pipeline outpaces internal capacity, Navagatha Tech can support delivery as a discreet technology partner. We work alongside IT consultancies, software agencies and established technology providers with clear scopes, agreed communication and delivery reporting.",
    offerings: ["Confidential subcontracting arrangements", "White-label software development", "Dedicated engineers or project teams", "Project-based engineering delivery", "Application maintenance and enhancement", "QA and testing assignments", "Technical documentation and reporting"],
    benefits: ["Flexible support for changing project demand", "NDA and contractual confidentiality arrangements", "Delivery coordination that fits your client engagement"],
    cta: "Explore a subcontracting partnership",
  },
  {
    slug: "technology-partnerships",
    title: "Technology Partnerships",
    eyebrow: "Grow delivery capacity together",
    description: "Build a long-term engineering relationship for project delivery, specialist skills and shared growth.",
    intro: "We partner with IT consulting firms, software development agencies and technology providers that need a reliable delivery collaborator. Define the engagement around your customers, processes and the skills required for each opportunity.",
    offerings: ["Project delivery collaboration", "White-label development partnerships", "Specialist engineering capacity", "Application support and maintenance", "Joint solution and integration work", "Technical delivery reporting"],
    benefits: ["A relationship designed around recurring needs", "Flexible project and team engagement models", "Confidential delivery options for partner-led work"],
    cta: "Become a technology partner",
  },
  {
    slug: "hire-dedicated-developers",
    title: "Hire Dedicated Developers",
    eyebrow: "Add skills to your team",
    description: "Access software developers, procurement and supply chain consultants, QA/testing specialists, and cloud professionals for your delivery needs.",
    intro: "Bring in the roles your project needs, from individual software and cloud specialists to procurement and quality professionals. We align on responsibilities, experience, availability and engagement terms before work begins.",
    offerings: ["Java and .NET developers", "IBM i / AS400 specialists", "SAP consultants", "Procurement and supply chain consultants", "Frontend and backend engineers", "QA and software testing specialists", "Cloud and DevOps engineers", "Technical leads and project managers"],
    benefits: ["Hourly, monthly or project-based models where suitable", "Individual contributors or dedicated teams", "Skills and availability confirmed for each request"],
    cta: "Request developer profiles",
  },
  {
    slug: "offshore-development",
    title: "Offshore Development Services",
    eyebrow: "Extend your engineering reach",
    description: "Work with an offshore engineering partner for software projects, ongoing development and technical capacity.",
    intro: "Navagatha Tech supports international businesses and consulting partners with coordinated offshore delivery. We agree on scope, working practices, communication cadence and quality expectations to help distributed teams work effectively.",
    offerings: ["Offshore software development", "Dedicated development teams", "Project-based outsourcing", "White-label partner delivery", "Application maintenance", "QA and testing support"],
    benefits: ["A delivery model tailored to your operating rhythm", "Regular progress updates and documentation", "Flexible capacity as project needs change"],
    cta: "Plan an offshore engagement",
  },
  {
    slug: "enterprise-solutions",
    title: "Enterprise Solutions",
    eyebrow: "Engineering for complex environments",
    description: "Modernize applications, connect platforms and deliver enterprise software with business continuity in view.",
    intro: "We help enterprise teams address technology needs across custom applications, integration, cloud and established platforms. Work can begin with a defined project or a focused discovery and delivery plan.",
    offerings: ["Enterprise application development", "Application modernization", "SAP transformation and integration", "IBM i / AS400 and legacy modernization", "Cloud and API engineering", "Data, AI and analytics solutions"],
    benefits: ["Phased approaches for critical environments", "Work aligned to business priorities and existing systems", "Project teams that can support delivery through implementation"],
    cta: "Discuss enterprise requirements",
  },
  {
    slug: "our-technologies",
    title: "Our Technologies",
    eyebrow: "Practical engineering capabilities",
    description: "Explore the technology areas Navagatha Tech can support across modern software and enterprise systems.",
    intro: "Our teams bring experience across application development, enterprise platforms and modernization. The right skills and delivery capacity are confirmed against each project rather than assumed from a broad catalogue.",
    offerings: ["Java and .NET application development", "Web and mobile engineering", "SAP solutions and integration", "IBM i / AS400, RPG and DB2 modernization", "Cloud platforms, APIs and DevOps", "AI, data engineering and analytics", "Quality engineering and automation"],
    benefits: ["Capabilities matched to your specific requirements", "Modern and established platforms supported together", "Specialist resourcing and project delivery options"],
    cta: "Share your technology requirements",
  },
  {
    slug: "request-a-proposal",
    title: "Request a Proposal",
    eyebrow: "Start with your requirements",
    description: "Tell us about your project, delivery challenge or skills requirement and we will connect you with the right team.",
    intro: "Share the outcomes you need, the technologies involved, target dates and preferred engagement model. We can discuss direct project delivery, subcontracting, technology partnerships or dedicated resources.",
    offerings: ["Software development project proposals", "Subcontracting and white-label delivery", "Offshore development partnerships", "Dedicated developers and teams", "Enterprise modernization initiatives"],
    benefits: ["A conversation shaped around your business need", "Flexible engagement options", "Capability and availability reviewed against your request"],
    cta: "Send your proposal request",
  },
  {
    slug: "as400-ibmi-expertise",
    title: "AS400 / IBM i Expertise",
    eyebrow: "Development, support and migration",
    description: "World-class AS400 and IBM i expertise for complex development, support, modernization and migration projects.",
    intro: "Navagatha Tech helps businesses stabilize, support and modernize complex AS400 and IBM i environments. We work across RPG, COBOL, DB2 and application modernization needs with a practical focus on reliability and continuity.",
    offerings: ["AS400 / IBM i application development", "RPG and COBOL development", "AS400 and IBM i support", "System migration and modernization", "DB2 database support", "Legacy application stabilization", "Testing, documentation and reporting"],
    benefits: ["Deep expertise in AS400 and IBM i environments", "Support for stable and complex production systems", "Practical migration and modernization planning"],
    cta: "Discuss an AS400 / IBM i project",
  },
];

export function getSolutionPage(slug: string) {
  return solutionPages.find((page) => page.slug === slug);
}
