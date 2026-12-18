"use client";

import {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useMemo,
  useCallback,
} from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import SamTabChrome from "@/components/SamTabChrome";
import { useSuitTransition } from "@/components/SuitTransitionProvider";
import type { DnaProjectNode } from "@/components/HolographicDnaScene";
import {
  SiGithub,
  SiReact,
  SiMysql,
  SiLinux,
  SiCplusplus,
} from "react-icons/si";
import {
  FaArrowLeft,
  FaVideo,
  FaLock,
  FaExternalLinkAlt,
  FaTimes,
  FaDna,
  FaArrowRight,
  FaChevronLeft,
  FaChevronRight,
  FaChevronDown,
  FaEnvelope,
  FaSearch,
  FaThLarge,
} from "react-icons/fa";
import { TbBrandCSharp, TbBrandNextjs } from "react-icons/tb";

const HolographicDnaScene = dynamic(
  () => import("@/components/HolographicDnaScene"),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        className="fixed inset-0 w-full h-full z-10 bg-transparent"
      />
    ),
  }
);

type FilterCategory = "Full-Stack" | "Systems & OS" | "Architecture";
type CategoryFilterOption = "All" | FilterCategory;
type ViewMode = "helix" | "grid";

const CATEGORY_FILTERS: CategoryFilterOption[] = [
  "All",
  "Full-Stack",
  "Systems & OS",
  "Architecture",
];

interface ProjectItem extends DnaProjectNode {
  shortName: string;
  filterCategory: FilterCategory;
  categoryLabel: string;
  status: string;
  statusColor: string;
  desc: string;
  deepDetails: {
    narrative: string;
    highlights: string[];
  };
  tech: string[];
  icon: React.ReactNode;
  github?: string;
  videoUrl?: string;
  isProprietary?: boolean;
  demoUrl?: string;
}

const PROJECT_FILES: ProjectItem[] = [
  {
    id: "P-01",
    title: "Bubbles Social Platform",
    shortName: "Bubbles",
    filterCategory: "Full-Stack",
    baseLeft: "A",
    baseRight: "T",
    accentHex: "#2dd4bf",
    categoryLabel: "Full-Stack // Next.js & React 19",
    status: "WORKING ALPHA",
    statusColor: "border-teal-500/40 bg-teal-950/70 text-teal-300",
    desc: "A topic-oriented social platform engineered around intentional conversations rather than algorithmic feeds. Designed with a clean Frutiger Aero aesthetic. Features Spaces (single-field communities) and Clouds (multi-field communities with 100-member scaling transitions). Discussions feature stance labels (Open, Support, Challenge, Curious), creator-defined lifecycles (active, expiry, and archive windows), same-topic refresh across the Central Field, and local JSON archive exports.",
    deepDetails: {
      narrative:
        "Built to counter engagement-driven social loops with intentional friction and context-preserving community transitions. The browser is treated as an untrusted client: every request validates session identity, role bounds, posting eligibility, and audience rules before committing atomic database transactions with Prisma. Features an isolated HTTP integration test suite and an interactive showcase harness with fictional personas.",
      highlights: [
        "Central Field & Refresh: Same-topic refresh respecting audience bounds, blocks, and expiry rules",
        "Spaces & Clouds: Automatic 100-member community scaling preserving content and membership",
        "Stance-Oriented Discourse: Tagged as Open, Support, Challenge, or Curious for transparent discussion",
        "Discussion Lifecycles: Active participation -> Expiry -> Limited JSON archive export window",
        "Defensive Architecture: Server-enforced permissions, HMAC session auth, and atomic transactions",
        "Showcase & Testing: Isolated HTTP integration suites, read-only trial, and interactive reset harness",
      ],
    },
    tech: [
      "Next.js",
      "React 19",
      "TypeScript",
      "Prisma ORM",
      "SQLite",
      "Tailwind CSS",
    ],
    icon: <SiReact size={20} className="text-teal-400" aria-hidden="true" />,
    github: "https://github.com/Abrar-Quadri26710/BubblesShowcase",
    videoUrl: "https://youtu.be/p5OGBDskJ4k",
    isProprietary: true,
    demoUrl:
      "mailto:mirrowdin@gmail.com?subject=Inquiry%20regarding%20Bubbles%20Social%20Platform",
  },
  {
    id: "P-02",
    title: "MidOS Virtual Operating System",
    shortName: "MidOS",
    filterCategory: "Systems & OS",
    baseLeft: "C",
    baseRight: "G",
    accentHex: "#38bdf8",
    categoryLabel: "Systems // C# & .NET",
    status: "OPEN SOURCE",
    statusColor: "border-sky-500/40 bg-sky-950/70 text-sky-300",
    desc: "A virtual operating system engineered from scratch in C# to explore system-level process scheduling and execution isolation. Implements cooperative and preemptive task switching, virtual memory management with two-level page tables and LRU page eviction, mutex and event synchronization, and dynamic heap allocation.",
    deepDetails: {
      narrative:
        "Directly connects operating system isolation principles to defensive software engineering. Translates kernel-level memory management and scheduling mechanics into a clean software execution model.",
      highlights: [
        "Scheduling: Preemptive (quantum timer) & cooperative round-robin with PCB state saving",
        "Virtual Memory: 2-level hierarchical page tables with LRU page eviction",
        "Synchronization: Custom thread-safe Mutex, Semaphore, and Event primitives",
        "Dynamic Heap: Memory boundary allocation tracking with dirty-bit validation",
      ],
    },
    tech: [
      "C#",
      ".NET",
      "Virtual Memory",
      "Process Scheduling",
      "LRU Eviction",
      "Concurrency",
    ],
    icon: (
      <TbBrandCSharp size={22} className="text-sky-400" aria-hidden="true" />
    ),
    github: "https://github.com/Abrar-Quadri26710/MidOS",
  },
  {
    id: "P-03",
    title: "Storefront E-Commerce Website",
    shortName: "Storefront",
    filterCategory: "Full-Stack",
    baseLeft: "G",
    baseRight: "C",
    accentHex: "#34d399",
    categoryLabel: "Persistence // PHP & MySQL",
    status: "OPEN SOURCE",
    statusColor: "border-emerald-500/40 bg-emerald-950/70 text-emerald-300",
    desc: "An e-commerce web platform engineered with native PHP and MySQL, designed to master backend state management, transactional integrity, and database normalization. Features a custom shopping cart, role-based access control (RBAC), an admin dashboard, and a normalized relational schema preventing data anomalies.",
    deepDetails: {
      narrative:
        "Engineered without third-party frameworks to develop an uncompromising command of native backend mechanics, session serialization, and relational schema normalization.",
      highlights: [
        "Relational Schema: Third Normal Form (3NF) eliminating insert/update/delete anomalies",
        "Role-Based Access Control: Granular separation between customers and administrators",
        "Session Cart Engine: Persistent server-side cart state and checkout flow",
        "Defensive Architecture: Parameterized SQL queries via PDO defending against injection",
      ],
    },
    tech: [
      "PHP",
      "MySQL",
      "SQL Normalization",
      "Session Security",
      "RBAC",
      "Apache",
    ],
    icon: <SiMysql size={22} className="text-emerald-400" aria-hidden="true" />,
    github: "https://github.com/Abrar-Quadri26710/StoreFrontWebsite",
  },
  {
    id: "P-04",
    title: "RV32I Virtual CPU Simulator",
    shortName: "RV32I",
    filterCategory: "Architecture",
    baseLeft: "T",
    baseRight: "A",
    accentHex: "#c084fc",
    categoryLabel: "Architecture // C++ Emulation",
    status: "OPEN SOURCE",
    statusColor: "border-purple-500/40 bg-purple-950/70 text-purple-300",
    desc: "A custom-engineered 32-bit RISC-V CPU simulator capable of decoding and executing raw binary machine instructions. Translates hardware-level execution cycles into functional, object-oriented software logic, including memory management, instruction parsing, and loader classes.",
    deepDetails: {
      narrative:
        "Models the canonical Fetch-Decode-Execute microarchitecture in modern object-oriented C++, translating compiler-generated binary dumps into cycle-accurate software simulation.",
      highlights: [
        "Execution Model: Deterministic Fetch-Decode-Execute microarchitectural pipeline",
        "Instruction Set: Full base RV32I ISA (R-type, I-type, S-type, B-type opcodes)",
        "Hardware Registers: 32 general-purpose 32-bit registers with $x0 hardwired to zero",
        "Binary Loader: Reads machine code hex dumps into byte-addressable memory hierarchy",
      ],
    },
    tech: [
      "C++",
      "RISC-V ISA",
      "Computer Architecture",
      "Binary Emulation",
      "Instruction Decoding",
    ],
    icon: (
      <SiCplusplus size={20} className="text-purple-400" aria-hidden="true" />
    ),
    github: "https://github.com/Abrar-Quadri26710/RV32I-CPU-Simulator",
  },
  {
    id: "P-05",
    title: "Assembler Payroll System",
    shortName: "Payroll",
    filterCategory: "Systems & OS",
    baseLeft: "A",
    baseRight: "T",
    accentHex: "#fbbf24",
    categoryLabel: "Mainframe // IBM/370 Assembly",
    status: "OPEN SOURCE",
    statusColor: "border-amber-500/40 bg-amber-950/70 text-amber-300",
    desc: "A payroll processing program written in IBM System/370 Assembly Language, assembled and executed on a mainframe system using the ASSIST assembler. Reads employee records, performs payroll calculations using packed decimal arithmetic, and formats multi-page enterprise reports.",
    deepDetails: {
      narrative:
        "Exercises explicit memory and register management at the bare-metal mainframe level, utilizing packed decimal instructions for binary-coded decimal financial computations with zero floating-point drift.",
      highlights: [
        "Packed Decimal Math: PACK, AP, SP, MP, DP, UNPK for exact financial calculations",
        "Sequential Parsing: Fixed-width punch card buffer parsing into dynamic in-memory tables",
        "Report Formatting: Multi-page reporting with page breaks and totals using EDMK",
        "Linkage Conventions: Strict IBM/370 register preservation and displacement addressing",
      ],
    },
    tech: [
      "IBM/370 Assembly",
      "Mainframe",
      "TN3270",
      "ASSIST",
      "Packed Decimal",
      "Linkage Conventions",
    ],
    icon: <SiLinux size={20} className="text-amber-400" aria-hidden="true" />,
    github: "https://github.com/Abrar-Quadri26710/AssemblerPayrollSupport",
  },
  {
    id: "P-06",
    title: "Abrar's 3D Orbital Portfolio",
    shortName: "Portfolio",
    filterCategory: "Full-Stack",
    baseLeft: "C",
    baseRight: "G",
    accentHex: "#2dd4bf",
    categoryLabel: "3D WebGL // Next.js & Three.js",
    status: "LIVE",
    statusColor: "border-teal-500/40 bg-teal-950/70 text-teal-300",
    desc: "Interactive 3D planetary mission portfolio built with Next.js 16, React 19, Three.js, and custom GLSL shaders. Features curved 3D camera flybys across 5 textured planets, combustion warp streaks, a diegetic optical visor HUD, and this scroll-driven 3D holographic project archive.",
    deepDetails: {
      narrative:
        "Reimagines the developer portfolio as a cinematic mecha spaceflight mission with real-time WebGL atmospheric shaders, zero-re-render 60fps HUD projection, and unified cockpit diagnostics across every tab.",
      highlights: [
        "Three.js WebGL Engine: 5 bespoke 3D planets with custom GLSL Fresnel atmospheric shaders",
        "Cinematic Flight Physics: Curved 3D flyby arcs, camera banking, FOV warp punch, and ember streaks",
        "Diegetic Cockpit HUD: Live 3D-to-2D planet target-lock reticle & Free-Look cinema mode",
        "Interactive Archive: Dual 3D helix and searchable grid archive with accessible technical dossiers",
      ],
    },
    tech: [
      "Next.js 16",
      "React 19",
      "Three.js",
      "GLSL Shaders",
      "TypeScript",
      "Tailwind CSS",
    ],
    icon: (
      <TbBrandNextjs size={22} className="text-teal-400" aria-hidden="true" />
    ),
    github:
      "https://github.com/Abrar-Quadri26710/AbrarPersonalWebsitePortfolio",
  },
];

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function Projects() {
  const { navigateWithTransition } = useSuitTransition();
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollPct, setScrollPct] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>("helix");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilterOption>("All");
  const [inspectingProject, setInspectingProject] =
    useState<ProjectItem | null>(null);
  const [isUrlHydrated, setIsUrlHydrated] = useState(false);

  const scrollProgressRef = useRef(0);
  const hudRootRef = useRef<HTMLDivElement | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const categoryCounts = useMemo<Record<CategoryFilterOption, number>>(() => {
    const counts: Record<CategoryFilterOption, number> = {
      All: PROJECT_FILES.length,
      "Full-Stack": 0,
      "Systems & OS": 0,
      Architecture: 0,
    };
    for (const proj of PROJECT_FILES) {
      counts[proj.filterCategory] += 1;
    }
    return counts;
  }, []);

  const dnaNodes = useMemo<DnaProjectNode[]>(
    () =>
      PROJECT_FILES.map((p) => ({
        id: p.id,
        title: p.title,
        baseLeft: p.baseLeft,
        baseRight: p.baseRight,
        accentHex: p.accentHex,
      })),
    []
  );

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return PROJECT_FILES.filter((proj) => {
      const matchesCategory =
        selectedCategory === "All" || proj.filterCategory === selectedCategory;
      if (!matchesCategory) return false;
      if (!query) return true;

      const haystack = [
        proj.title,
        proj.shortName,
        proj.id,
        proj.categoryLabel,
        proj.filterCategory,
        proj.status,
        proj.desc,
        proj.tech.join(" "),
        proj.deepDetails.narrative,
        proj.deepDetails.highlights.join(" "),
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [searchQuery, selectedCategory]);

  const openDossier = useCallback(
    (project: ProjectItem, triggerEl?: HTMLElement | null) => {
      lastTriggerRef.current =
        triggerEl ??
        (document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null);
      setInspectingProject(project);
    },
    []
  );

  const closeDossier = useCallback(() => {
    setInspectingProject(null);
    requestAnimationFrame(() => {
      if (lastTriggerRef.current) {
        lastTriggerRef.current.focus();
      } else {
        document.getElementById("main-content")?.focus();
      }
    });
  }, []);

  // Hydrate initial state from URL search params on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const viewParam = params.get("view");
    const categoryParam = params.get("category");
    const queryParam = params.get("q");
    const projectParam = params.get("project");

    let nextCategory: CategoryFilterOption = "All";
    if (
      categoryParam &&
      CATEGORY_FILTERS.includes(categoryParam as CategoryFilterOption)
    ) {
      nextCategory = categoryParam as CategoryFilterOption;
      setSelectedCategory(nextCategory);
    }

    const nextQuery = queryParam ?? "";
    if (nextQuery) {
      setSearchQuery(nextQuery);
    }

    if (viewParam === "grid" || viewParam === "helix") {
      setViewMode(viewParam);
    } else if (nextCategory !== "All" || nextQuery.trim() !== "") {
      setViewMode("grid");
    }

    if (projectParam) {
      const matchIdx = PROJECT_FILES.findIndex(
        (p) => p.id.toLowerCase() === projectParam.toLowerCase()
      );
      if (matchIdx !== -1) {
        setActiveIndex(matchIdx);
        setInspectingProject(PROJECT_FILES[matchIdx]);
      }
    }

    setIsUrlHydrated(true);
  }, []);

  // Sync state changes back to URL search params
  useEffect(() => {
    if (!isUrlHydrated) return;

    const params = new URLSearchParams();
    if (viewMode !== "helix") params.set("view", viewMode);
    if (selectedCategory !== "All") params.set("category", selectedCategory);
    if (searchQuery.trim() !== "") params.set("q", searchQuery.trim());
    if (inspectingProject) params.set("project", inspectingProject.id);

    const queryString = params.toString();
    const nextUrl = queryString
      ? `${window.location.pathname}?${queryString}`
      : window.location.pathname;
    const currentUrl = `${window.location.pathname}${window.location.search}`;

    if (nextUrl !== currentUrl) {
      window.history.replaceState(
        {
          ...(window.history.state && typeof window.history.state === "object"
            ? window.history.state
            : {}),
        },
        "",
        nextUrl
      );
    }
  }, [
    isUrlHydrated,
    viewMode,
    selectedCategory,
    searchQuery,
    inspectingProject,
  ]);

  // Reset scroll position to top after Helix 460vh spacer unmounts into Grid mode
  useLayoutEffect(() => {
    if (viewMode === "grid") {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  }, [viewMode]);

  // Scroll listener drives 3D helix spiral camera traversal & active project
  useEffect(() => {
    if (viewMode !== "helix") return;

    const onScroll = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      scrollProgressRef.current = pct;
      setScrollPct(Math.round(pct * 100));

      const idx = Math.min(
        PROJECT_FILES.length - 1,
        Math.max(0, Math.round(pct * (PROJECT_FILES.length - 1)))
      );
      setActiveIndex(idx);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [viewMode]);

  // Body scroll lock, Escape handler, initial focus, and Tab focus trap for modal
  useEffect(() => {
    if (!inspectingProject) return;

    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const focusTimer = requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeDossier();
        return;
      }

      if (e.key === "Tab" && modalRef.current) {
        const focusables = Array.from(
          modalRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (e.shiftKey) {
          if (!active || active === first || !modalRef.current.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !modalRef.current.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      cancelAnimationFrame(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
    };
  }, [inspectingProject, closeDossier]);

  // Scroll to a specific project along the 3D helix
  const scrollToProject = useCallback(
    (idx: number, openPanel = false) => {
      const clampedIdx = Math.min(
        PROJECT_FILES.length - 1,
        Math.max(0, idx)
      );
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const targetY =
        (clampedIdx / Math.max(1, PROJECT_FILES.length - 1)) * maxScroll;
      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      window.scrollTo({
        top: targetY,
        behavior: prefersReduced ? "auto" : "smooth",
      });
      setActiveIndex(clampedIdx);
      if (openPanel) {
        openDossier(PROJECT_FILES[clampedIdx]);
      }
    },
    [openDossier]
  );

  // Keyboard stepping (ArrowDown / ArrowUp / ArrowRight / ArrowLeft) along the 3D helix
  useEffect(() => {
    if (viewMode !== "helix" || inspectingProject) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key !== "ArrowDown" &&
        e.key !== "ArrowUp" &&
        e.key !== "ArrowRight" &&
        e.key !== "ArrowLeft"
      ) {
        return;
      }

      const activeEl = document.activeElement as HTMLElement | null;
      const tag = activeEl?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        activeEl?.isContentEditable
      ) {
        return;
      }

      e.preventDefault();
      const nextIdx =
        e.key === "ArrowDown" || e.key === "ArrowRight"
          ? activeIndex + 1
          : activeIndex - 1;
      scrollToProject(nextIdx, false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [viewMode, inspectingProject, activeIndex, scrollToProject]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (value.trim().length > 0 && viewMode === "helix") {
      setViewMode("grid");
    }
  };

  const handleCategorySelect = (cat: CategoryFilterOption) => {
    setSelectedCategory(cat);
    if (cat !== "All" && viewMode === "helix") {
      setViewMode("grid");
    }
  };

  const handleSetViewMode = (nextMode: ViewMode) => {
    if (nextMode === viewMode) return;
    if (nextMode === "helix") {
      setSearchQuery("");
      setSelectedCategory("All");
      window.scrollTo({ top: 0, behavior: "auto" });
    }
    setViewMode(nextMode);
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
  };

  const activeProject = PROJECT_FILES[activeIndex] ?? PROJECT_FILES[0];

  const liveAnnouncement =
    viewMode === "grid"
      ? `Showing ${filteredProjects.length} of ${PROJECT_FILES.length} projects${
          selectedCategory !== "All" ? ` in ${selectedCategory}` : ""
        }${searchQuery.trim() ? ` matching "${searchQuery.trim()}"` : ""}.`
      : `Project 0${activeIndex + 1} of 0${PROJECT_FILES.length}: ${
          activeProject.title
        }.`;

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="relative min-h-screen bg-[#020504] text-neutral-200 font-sans selection:bg-teal-400 selection:text-neutral-950 focus:outline-none"
    >
      {viewMode === "helix" && (
        <h1 className="sr-only">Projects Archive — Abrar Quadri</h1>
      )}

      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {liveAnnouncement}
      </div>

      {/* Shared Space Backdrop */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 bg-cover bg-center opacity-70 pointer-events-none"
        style={{ backgroundImage: "url('/textures/dna-backdrop.jpg')" }}
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,rgba(2,12,10,0.28)_0%,rgba(2,5,4,0.85)_78%,rgba(2,5,4,0.97)_100%)]"
      />

      {/* Unified SAM Cockpit Optical Visor Frame */}
      <SamTabChrome
        subsystemCode="SUBSYSTEM 02"
        subsystemLabel="PROJECTS ARCHIVE // ENGINEERING PORTFOLIO"
        statusText={
          viewMode === "grid"
            ? `ARCHIVE // ${filteredProjects.length} OF ${PROJECT_FILES.length} PROJECTS`
            : `HELIX // ${scrollPct.toString().padStart(2, "0")}% TRAVERSED`
        }
        tone="sky"
        showNebula={false}
        showTelemetryStrip={false}
      />

      {/* ================================================================= */}
      {/* SEARCH, CATEGORY FILTERS & VIEW MODE TOOLBAR                      */}
      {/* ================================================================= */}
      <div
        className={
          viewMode === "grid"
            ? "sm:sticky sm:top-0 z-40 sm:bg-gradient-to-b sm:from-[#020504] sm:via-[#020504]/95 sm:to-transparent pt-[68px] md:pt-[72px] pb-2"
            : "fixed top-[68px] md:top-[72px] left-0 right-0 z-40 px-3 sm:px-6 pointer-events-none"
        }
      >
        <div
          className={
            viewMode === "grid"
              ? "max-w-6xl mx-auto px-4 sm:px-8"
              : "max-w-6xl mx-auto pointer-events-auto"
          }
        >
          <div className="bg-[#030b09]/88 backdrop-blur-md border border-teal-400/25 rounded-sm shadow-[0_12px_32px_rgba(0,0,0,0.65)] p-2 sm:px-3 sm:py-2 flex flex-col lg:flex-row lg:items-center gap-2">
            {/* Search Input */}
            <div className="relative flex-1 min-w-0">
              <FaSearch
                size={12}
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-teal-400/80"
              />
              <label htmlFor="projects-search" className="sr-only">
                Search projects
              </label>
              <input
                id="projects-search"
                type="search"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                aria-label="Search projects"
                placeholder="Search projects or tech..."
                className="w-full min-h-[44px] lg:min-h-[36px] pl-9 pr-3 bg-[#020806]/90 border border-white/15 focus:border-teal-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400/80 rounded-sm text-xs sm:text-[13px] text-white placeholder:text-neutral-400 font-mono transition-colors"
              />
            </div>

            {/* Filter Chips & Segmented View Mode Toggle */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between lg:justify-end gap-2 min-w-0">
              <div
                role="group"
                aria-label="Filter projects by category"
                className="flex items-center gap-1.5 flex-wrap min-w-0"
              >
              {CATEGORY_FILTERS.map((cat) => {
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleCategorySelect(cat)}
                    className={`shrink-0 whitespace-nowrap min-w-[44px] min-h-[44px] lg:min-h-[34px] px-2.5 sm:px-3 rounded-sm border font-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                      isSelected
                        ? "bg-teal-400/20 border-teal-400 text-teal-200 font-semibold shadow-[0_0_12px_rgba(45,212,191,0.2)]"
                        : "bg-white/[0.03] border-white/15 text-neutral-300 hover:border-teal-400/50 hover:text-white"
                    }`}
                  >
                    <span>{cat}</span>
                    <span className="tabular-nums opacity-75">
                      {categoryCounts[cat]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              role="group"
              aria-label="View mode"
              className="inline-flex items-center p-0.5 rounded-sm border border-sky-400/40 bg-sky-950/50 shrink-0 self-start sm:self-auto"
            >
              <button
                type="button"
                aria-pressed={viewMode === "helix"}
                onClick={() => handleSetViewMode("helix")}
                className={`min-h-[44px] lg:min-h-[34px] px-3 rounded-sm border font-mono text-[11px] uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  viewMode === "helix"
                    ? "bg-sky-400/20 border-sky-400 text-sky-100 font-semibold shadow-[0_0_12px_rgba(56,189,248,0.22)]"
                    : "bg-transparent border-transparent text-neutral-300 hover:text-white"
                }`}
              >
                <FaDna size={11} aria-hidden="true" />
                <span>3D Helix</span>
              </button>
              <button
                type="button"
                aria-pressed={viewMode === "grid"}
                onClick={() => handleSetViewMode("grid")}
                className={`min-h-[44px] lg:min-h-[34px] px-3 rounded-sm border font-mono text-[11px] uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  viewMode === "grid"
                    ? "bg-sky-400/20 border-sky-400 text-sky-100 font-semibold shadow-[0_0_12px_rgba(56,189,248,0.22)]"
                    : "bg-transparent border-transparent text-neutral-300 hover:text-white"
                }`}
              >
                <FaThLarge size={11} aria-hidden="true" />
                <span>Archive Grid</span>
              </button>
            </div>
          </div>
        </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* VIEW MODE 1: SCANNABLE ARCHIVE GRID                               */}
      {/* ================================================================= */}
      {viewMode === "grid" ? (
        <section
          aria-label="Projects Archive Grid"
          className="relative z-20 max-w-6xl mx-auto px-4 sm:px-8 pt-4 pb-28"
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  navigateWithTransition("/");
                }}
                className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-teal-400 hover:text-amber-300 transition-colors"
              >
                <FaArrowLeft size={10} aria-hidden="true" />
                <span>Back to Home</span>
              </Link>
              <span className="text-neutral-700" aria-hidden="true">
                |
              </span>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                Projects Archive
              </h1>
              <span className="text-xs font-mono uppercase tracking-wider text-neutral-300">
                {filteredProjects.length} of {PROJECT_FILES.length} Projects
              </span>
            </div>

            {(searchQuery.trim() !== "" || selectedCategory !== "All") &&
              filteredProjects.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="min-h-[44px] lg:min-h-[34px] px-3 rounded-sm border border-white/15 bg-white/[0.04] hover:border-teal-400/60 text-xs font-mono uppercase tracking-wider text-neutral-200 hover:text-white transition-colors cursor-pointer"
                >
                  Clear filters
                </button>
              )}
          </div>

          {filteredProjects.length === 0 ? (
            <div className="bg-[#030b09]/90 border border-teal-400/25 rounded-sm p-8 text-center space-y-4 max-w-xl mx-auto mt-8">
              <p className="text-sm sm:text-base text-neutral-200">
                {selectedCategory !== "All" && searchQuery.trim() ? (
                  <>
                    No projects in{" "}
                    <span className="font-mono text-teal-300">
                      {selectedCategory}
                    </span>{" "}
                    match{" "}
                    <span className="font-mono text-teal-300">
                      &ldquo;{searchQuery.trim()}&rdquo;
                    </span>
                    .
                  </>
                ) : searchQuery.trim() ? (
                  <>
                    No projects match{" "}
                    <span className="font-mono text-teal-300">
                      &ldquo;{searchQuery.trim()}&rdquo;
                    </span>
                    .
                  </>
                ) : (
                  <>
                    No projects in{" "}
                    <span className="font-mono text-teal-300">
                      {selectedCategory}
                    </span>
                    .
                  </>
                )}
              </p>
              <button
                type="button"
                onClick={handleClearFilters}
                className="min-h-[44px] lg:min-h-[36px] px-4 rounded-sm bg-gradient-to-r from-teal-400 to-amber-300 text-neutral-950 font-bold font-mono text-xs uppercase tracking-wider hover:brightness-110 transition-all cursor-pointer"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredProjects.map((proj) => (
                <article
                  key={proj.id}
                  className="flex flex-col bg-[#030b09]/90 backdrop-blur-md border border-teal-400/25 hover:border-teal-400/55 rounded-sm p-5 shadow-[0_14px_36px_rgba(0,0,0,0.6)] transition-colors"
                >
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="p-2 rounded-sm bg-white/[0.04] border border-white/10 shrink-0">
                        {proj.icon}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[11px] font-mono uppercase tracking-wider text-teal-300 truncate">
                          {proj.id} // {proj.filterCategory}
                        </div>
                        <h2 className="text-base sm:text-lg font-bold text-white leading-snug">
                          {proj.title}
                        </h2>
                      </div>
                    </div>
                    <span
                      className={`text-[11px] font-mono uppercase px-2 py-0.5 border rounded-sm shrink-0 ${proj.statusColor}`}
                    >
                      {proj.status}
                    </span>
                  </div>

                  {/* Summary */}
                  <p className="text-sm text-neutral-200 leading-relaxed mb-3 line-clamp-4">
                    {proj.desc}
                  </p>

                  {proj.isProprietary && (
                    <div className="mb-3 py-1.5 px-2.5 bg-sky-950/55 border border-sky-400/30 rounded-sm text-[11px] font-mono text-sky-200 flex items-center gap-1.5">
                      <FaLock size={10} aria-hidden="true" />
                      <span>Core source private — architecture public</span>
                    </div>
                  )}

                  {/* Tech Tags */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {proj.tech.map((t) => (
                      <span
                        key={t}
                        className="text-[11px] font-mono uppercase px-2 py-0.5 bg-white/[0.05] border border-white/10 text-neutral-200 rounded-sm"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  {/* Card Proof Links & View Details */}
                  <div className="mt-auto pt-3 border-t border-white/10 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => openDossier(proj, e.currentTarget)}
                      className="min-h-[44px] lg:min-h-[36px] inline-flex items-center gap-1.5 px-3 bg-gradient-to-r from-teal-400 to-amber-300 text-neutral-950 font-bold font-mono text-xs uppercase tracking-wider hover:brightness-110 transition-all rounded-sm cursor-pointer"
                    >
                      <span>View Details</span>
                      <FaArrowRight size={10} aria-hidden="true" />
                    </button>

                    {proj.videoUrl && (
                      <a
                        href={proj.videoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="min-h-[44px] lg:min-h-[36px] inline-flex items-center gap-1.5 px-2.5 bg-sky-400/15 border border-sky-300/45 text-sky-100 hover:text-white hover:bg-sky-400/25 font-mono text-[11px] uppercase tracking-wider transition-colors rounded-sm"
                      >
                        <FaVideo
                          size={11}
                          className="text-sky-300"
                          aria-hidden="true"
                        />
                        <span>Video Demo</span>
                        <FaExternalLinkAlt size={8} aria-hidden="true" />
                      </a>
                    )}

                    {proj.github && (
                      <a
                        href={proj.github}
                        target="_blank"
                        rel="noreferrer"
                        className="min-h-[44px] lg:min-h-[36px] inline-flex items-center gap-1.5 px-2.5 border border-cyan-300/45 bg-cyan-950/50 text-cyan-100 hover:text-white hover:border-cyan-200 font-mono text-[11px] uppercase tracking-wider transition-colors rounded-sm"
                      >
                        <SiGithub size={12} aria-hidden="true" />
                        <span>
                          {proj.isProprietary ? "Showcase Repo" : "Source Repo"}
                        </span>
                        <FaExternalLinkAlt size={8} aria-hidden="true" />
                      </a>
                    )}

                    {proj.demoUrl && (
                      <a
                        href={proj.demoUrl}
                        className="min-h-[44px] lg:min-h-[36px] inline-flex items-center gap-1.5 px-2.5 border border-teal-400/45 bg-teal-950/55 text-teal-100 hover:text-white hover:border-teal-300 font-mono text-[11px] uppercase tracking-wider transition-colors rounded-sm"
                      >
                        <FaEnvelope size={11} aria-hidden="true" />
                        <span>Email for Private Demo</span>
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      ) : (
        /* ================================================================= */
        /* VIEW MODE 2: 3D HOLOGRAPHIC HELIX ARCHIVE                         */
        /* ================================================================= */
        <>
          {/* Tall Scroll Track (Drives 3D Helix Spiral Descent) */}
          <div
            className="h-[460vh] w-full pointer-events-none"
            aria-hidden="true"
          />

          {/* Fixed Full-Viewport 3D Holographic DNA Stage */}
          <div
            ref={hudRootRef}
            className="fixed inset-0 overflow-hidden"
            style={
              {
                "--rung-x": "50%",
                "--rung-y": "50%",
              } as React.CSSProperties
            }
          >
            {/* True Three.js 3D WebGL Holographic DNA Double Helix */}
            <HolographicDnaScene
              projects={dnaNodes}
              scrollProgressRef={scrollProgressRef}
              activeIndex={activeIndex}
              onSelectProject={(idx) => {
                if (idx !== activeIndex) {
                  scrollToProject(idx, false);
                } else {
                  openDossier(PROJECT_FILES[idx]);
                }
              }}
              hudRootRef={hudRootRef}
            />

            {/* Live 3D-Projected Target-Lock Reticle Following Active Node (Desktop) */}
            <div
              aria-hidden="true"
              className="hidden lg:block fixed z-20 pointer-events-none transition-opacity duration-300"
              style={{
                left: "var(--rung-x, 50%)",
                top: "var(--rung-y, 50%)",
                transform: "translate(-50%, -50%)",
                opacity: inspectingProject ? 0.2 : 0.85,
              }}
            >
              <div className="w-24 h-24 rounded-full border border-sky-300/45 border-dashed animate-[spin_14s_linear_infinite] motion-reduce:animate-none flex items-center justify-center shadow-[0_0_24px_rgba(56,189,248,0.3)]">
                <div className="w-14 h-14 rounded-full border border-cyan-300/60" />
              </div>
              <div className="absolute left-full top-1/2 -translate-y-1/2 ml-3 whitespace-nowrap px-2.5 py-0.5 bg-[#031320]/80 border border-sky-400/50 text-[11px] font-mono uppercase tracking-[0.16em] text-sky-200 rounded-sm shadow-[0_0_16px_rgba(56,189,248,0.28)]">
                {activeProject.id} // CLICK FOR DETAILS
              </div>
            </div>

            {/* ============================================================= */}
            {/* LEFT DIEGETIC HUD CARD (Active Project)                       */}
            {/* ============================================================= */}
            <div className="fixed left-3 sm:left-6 md:left-12 bottom-20 sm:bottom-24 z-30 w-[calc(100vw-24px)] sm:w-[400px] pointer-events-auto">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Link
                    href="/"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateWithTransition("/");
                    }}
                    className="min-h-[44px] inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-teal-400 hover:text-amber-300 transition-colors shrink-0"
                  >
                    <FaArrowLeft size={10} aria-hidden="true" />
                    <span>Back to Home</span>
                  </Link>
                  <span className="text-neutral-700" aria-hidden="true">
                    |
                  </span>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-300 tabular-nums truncate">
                    Project 0{activeIndex + 1} / 0{PROJECT_FILES.length}
                  </span>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label="Previous project"
                    disabled={activeIndex <= 0}
                    onClick={() => scrollToProject(activeIndex - 1, false)}
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-sm border border-teal-400/35 bg-[#030b09]/90 text-teal-200 hover:border-teal-400 hover:text-white disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <FaChevronLeft size={12} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next project"
                    disabled={activeIndex >= PROJECT_FILES.length - 1}
                    onClick={() => scrollToProject(activeIndex + 1, false)}
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-sm border border-teal-400/35 bg-[#030b09]/90 text-teal-200 hover:border-teal-400 hover:text-white disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <FaChevronRight size={12} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="bg-[#030b09]/92 backdrop-blur-md border border-teal-400/35 border-l-4 border-l-teal-400 p-4 sm:p-5 rounded-sm shadow-[0_18px_48px_rgba(0,0,0,0.75)] space-y-3 relative">
                <div
                  aria-hidden="true"
                  className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-amber-400/70"
                />

                {/* Project Metadata Header */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="shrink-0">{activeProject.icon}</span>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-teal-300 truncate">
                      {activeProject.id} // {activeProject.categoryLabel}
                    </span>
                  </div>
                  <span
                    className={`text-[11px] font-mono uppercase px-2 py-0.5 border rounded-sm shrink-0 ${activeProject.statusColor}`}
                  >
                    {activeProject.status}
                  </span>
                </div>

                {/* Project Title & Summary */}
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight leading-snug">
                    {activeProject.title}
                  </h2>
                  <p className="text-[13px] sm:text-sm text-neutral-200 leading-relaxed mt-1.5 line-clamp-3">
                    {activeProject.desc}
                  </p>
                </div>

                {activeProject.isProprietary && (
                  <div className="py-1 px-2.5 bg-sky-950/60 border border-sky-400/35 rounded-sm text-[11px] font-mono text-sky-200 flex items-center gap-1.5">
                    <FaLock size={10} aria-hidden="true" />
                    <span>Core source private — public showcase &amp; demo</span>
                  </div>
                )}

                {/* Tech Tags */}
                <div className="flex flex-wrap gap-1.5">
                  {activeProject.tech.slice(0, 4).map((t) => (
                    <span
                      key={t}
                      className="text-[11px] font-mono uppercase px-2 py-0.5 bg-white/[0.05] border border-white/10 text-neutral-200 rounded-sm"
                    >
                      {t}
                    </span>
                  ))}
                  {activeProject.tech.length > 4 && (
                    <span className="text-[11px] font-mono uppercase px-2 py-0.5 bg-teal-400/10 border border-teal-400/30 text-teal-200 rounded-sm tabular-nums">
                      +{activeProject.tech.length - 4}
                    </span>
                  )}
                </div>

                {/* Actions & Direct Proof Links */}
                <div className="pt-1 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => openDossier(activeProject, e.currentTarget)}
                    className="min-h-[44px] lg:min-h-[36px] inline-flex items-center gap-1.5 px-3.5 bg-gradient-to-r from-teal-400 to-amber-300 text-neutral-950 font-bold font-mono text-xs uppercase tracking-wider hover:brightness-110 transition-all rounded-sm cursor-pointer shadow-[0_0_18px_rgba(45,212,191,0.3)]"
                  >
                    <span>View Details</span>
                    <FaArrowRight size={10} aria-hidden="true" />
                  </button>

                  {activeProject.videoUrl && (
                    <a
                      href={activeProject.videoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="min-h-[44px] lg:min-h-[36px] inline-flex items-center gap-1.5 px-2.5 bg-sky-400/15 border border-sky-300/45 text-sky-100 hover:text-white hover:bg-sky-400/25 font-mono text-[11px] uppercase tracking-wider transition-colors rounded-sm"
                    >
                      <FaVideo
                        size={11}
                        className="text-sky-300"
                        aria-hidden="true"
                      />
                      <span>Video Demo</span>
                      <FaExternalLinkAlt size={8} aria-hidden="true" />
                    </a>
                  )}

                  {activeProject.github && (
                    <a
                      href={activeProject.github}
                      target="_blank"
                      rel="noreferrer"
                      className="min-h-[44px] lg:min-h-[36px] inline-flex items-center gap-1.5 px-2.5 border border-cyan-300/45 bg-cyan-950/50 text-cyan-100 hover:text-white hover:border-cyan-200 font-mono text-[11px] uppercase tracking-wider transition-colors rounded-sm"
                    >
                      <SiGithub size={12} aria-hidden="true" />
                      <span>
                        {activeProject.isProprietary
                          ? "Showcase Repo"
                          : "Source Repo"}
                      </span>
                      <FaExternalLinkAlt size={8} aria-hidden="true" />
                    </a>
                  )}

                  <span className="ml-auto text-[11px] font-mono text-neutral-400 uppercase tracking-wider hidden sm:inline-flex items-center gap-1">
                    <span>Scroll · ← →</span>
                    <FaChevronDown
                      size={9}
                      className="text-teal-400"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </div>
            </div>

            {/* ============================================================= */}
            {/* RIGHT-EDGE PROJECT JUMP RAIL (Click to Scroll, No Modal Trap) */}
            {/* ============================================================= */}
            <nav
              aria-label="Project quick navigation"
              className="hidden sm:flex fixed right-2.5 sm:right-6 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-1.5 pointer-events-auto"
            >
              <div className="hidden lg:block text-[11px] font-mono uppercase tracking-[0.16em] text-neutral-400 mb-0.5 pr-1">
                Projects
              </div>
              {PROJECT_FILES.map((proj, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={proj.id}
                    type="button"
                    aria-current={isActive ? "true" : undefined}
                    onClick={() => scrollToProject(idx, false)}
                    className={`min-h-[44px] lg:min-h-[34px] group flex items-center gap-2 px-2.5 rounded-sm border transition-all cursor-pointer backdrop-blur-md ${
                      isActive
                        ? "bg-[#041612]/95 border-teal-400 text-white font-bold shadow-[0_0_14px_rgba(45,212,191,0.3)]"
                        : "bg-[#030807]/80 border-white/15 text-neutral-300 hover:border-teal-400/50 hover:text-white"
                    }`}
                    aria-label={`Jump to ${proj.title}`}
                  >
                    <span className="text-[11px] font-mono uppercase tracking-wider">
                      {proj.shortName}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>
        </>
      )}

      {/* ================================================================= */}
      {/* ACCESSIBLE PROJECT DOSSIER MODAL (Shared by Helix & Grid Views)   */}
      {/* ================================================================= */}
      {inspectingProject && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6 pb-24 lg:pb-6 bg-[#01070d]/85 backdrop-blur-md pointer-events-auto overscroll-contain"
          onClick={closeDossier}
        >
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="dossier-modal-title"
            key={`holo-dossier-${inspectingProject.id}`}
            className="flex flex-col overflow-hidden max-h-[calc(100dvh-7.5rem)] w-full max-w-2xl bg-[#041829]/95 border border-sky-300/55 border-l-4 border-l-sky-300 border-r-4 border-r-cyan-300/70 rounded-sm shadow-[inset_0_0_42px_rgba(56,189,248,0.2),0_0_44px_rgba(56,189,248,0.28)] relative animate-dna-holo-open"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Optical Emitter Corner Brackets (Anchored to Non-Scrolling Outer Frame) */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-sky-200 z-40"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-sky-200 z-40"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-sky-200 z-40"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-sky-200 z-40"
            />

            {/* Top Emitter Bar */}
            <div
              aria-hidden="true"
              className="h-1 w-full shrink-0 bg-gradient-to-r from-sky-400 via-cyan-200 to-sky-400 shadow-[0_0_16px_#38bdf8]"
            />

            {/* 1. Opaque Non-Scrolling Header */}
            <div className="shrink-0 z-30 bg-[#02101c] border-b border-sky-400/30 px-5 py-2.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.16em] text-sky-200">
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full bg-sky-300"
                />
                <span className="font-bold">
                  {inspectingProject.id} // {inspectingProject.filterCategory}
                </span>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeDossier}
                className="h-11 w-11 flex items-center justify-center rounded-sm text-sky-200 hover:text-white hover:bg-sky-400/15 focus:outline-none focus:ring-2 focus:ring-sky-300 transition-colors cursor-pointer"
                aria-label="Close Project Dossier"
              >
                <FaTimes size={16} aria-hidden="true" />
              </button>
            </div>

            {/* 2. Scrollable Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain holo-scrollbar relative z-20 p-5 pb-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-sm bg-sky-950/60 border border-sky-300/40 shrink-0 shadow-[0_0_14px_rgba(56,189,248,0.25)]">
                    {inspectingProject.icon}
                  </div>
                  <h2
                    id="dossier-modal-title"
                    className="text-xl font-bold text-white leading-snug"
                  >
                    {inspectingProject.title}
                  </h2>
                </div>
                <span
                  className={`text-[11px] font-mono uppercase px-2 py-0.5 border rounded-sm shrink-0 ${inspectingProject.statusColor}`}
                >
                  {inspectingProject.status}
                </span>
              </div>

              <p className="text-[13px] sm:text-sm text-sky-50/95 leading-relaxed">
                {inspectingProject.desc}
              </p>

              {inspectingProject.isProprietary && (
                <div className="py-2 px-3 bg-sky-950/70 border border-sky-300/40 rounded-sm text-xs font-mono text-sky-100 flex items-center gap-2">
                  <FaLock size={11} aria-hidden="true" />
                  <span>Core Source Private // Architecture Public</span>
                </div>
              )}

              <div className="p-4 bg-[#020f1a]/80 border border-sky-300/25 rounded-sm space-y-3">
                <h3 className="text-[11px] font-mono uppercase tracking-[0.16em] text-sky-300">
                  Architecture &amp; Engineering Notes
                </h3>
                <p className="text-[13px] sm:text-sm leading-relaxed text-sky-100/90 italic border-l-2 border-sky-300/70 pl-3">
                  {inspectingProject.deepDetails.narrative}
                </p>
                <ul className="space-y-2 pt-1">
                  {inspectingProject.deepDetails.highlights.map((item, idx) => (
                    <li
                      key={idx}
                      className="text-[13px] sm:text-sm text-sky-50/95 flex items-start gap-2 leading-snug"
                    >
                      <span
                        aria-hidden="true"
                        className="text-sky-300 font-mono text-xs mt-0.5"
                      >
                        ▸
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {inspectingProject.tech.map((t) => (
                  <span
                    key={t}
                    className="text-[11px] sm:text-xs font-mono uppercase px-2.5 py-0.5 bg-sky-400/10 border border-sky-300/30 text-sky-100 rounded-sm"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* 3. Pinned Action Footer Bar */}
            <div className="shrink-0 z-30 bg-[#02101c]/95 border-t border-sky-400/25 px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 sm:gap-2.5">
              {(inspectingProject.videoUrl || inspectingProject.github) && (
                <div
                  className={
                    inspectingProject.videoUrl && inspectingProject.github
                      ? "grid grid-cols-2 gap-2 sm:contents"
                      : "flex sm:contents"
                  }
                >
                  {inspectingProject.videoUrl && (
                    <a
                      href={inspectingProject.videoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="min-h-[44px] lg:min-h-[38px] inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 bg-sky-400/15 border border-sky-300/50 text-sky-100 hover:text-white hover:bg-sky-400/25 font-mono text-[11px] sm:text-xs uppercase tracking-wider transition-colors rounded-sm shadow-[0_0_12px_rgba(56,189,248,0.2)]"
                    >
                      <FaVideo
                        size={12}
                        className="text-sky-300 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Video Demo</span>
                      <FaExternalLinkAlt
                        size={9}
                        className="shrink-0"
                        aria-hidden="true"
                      />
                    </a>
                  )}
                  {inspectingProject.github && (
                    <a
                      href={inspectingProject.github}
                      target="_blank"
                      rel="noreferrer"
                      className="min-h-[44px] lg:min-h-[38px] inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 border border-cyan-300/50 bg-cyan-950/50 text-cyan-100 hover:text-white hover:border-cyan-200 font-mono text-[11px] sm:text-xs uppercase tracking-wider transition-colors rounded-sm"
                    >
                      <SiGithub
                        size={13}
                        className="shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        {inspectingProject.isProprietary
                          ? "Showcase Repo"
                          : "Source Repo"}
                      </span>
                      <FaExternalLinkAlt
                        size={9}
                        className="shrink-0"
                        aria-hidden="true"
                      />
                    </a>
                  )}
                </div>
              )}
              {inspectingProject.demoUrl && (
                <a
                  href={inspectingProject.demoUrl}
                  className="w-full sm:w-auto min-h-[44px] lg:min-h-[38px] inline-flex items-center justify-center gap-2 px-3.5 bg-gradient-to-r from-sky-300 to-cyan-200 text-neutral-950 font-bold font-mono text-xs uppercase tracking-wider hover:brightness-110 transition-all rounded-sm shadow-[0_0_16px_rgba(125,211,252,0.45)]"
                >
                  <FaEnvelope size={12} aria-hidden="true" />
                  <span>Email for Private Demo</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
