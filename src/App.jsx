import React, { useState, useMemo, useRef, useEffect } from "react";

/* ============================================================
   TRANSITION2D — Product Information Intelligence & Ecosystem
   Readiness Platform (MVP for GS1 Singapore / IMDA OIP Call 29)
   Covers: readiness assessment, dependency mapping, pathway
   scenarios, ecosystem coordination, value/DPP insights,
   customisable dashboard, AI advisor.
   ============================================================ */

const C = {
  navy: "#002C6C",
  navyDeep: "#001B45",
  orange: "#F26334",
  orangeSoft: "#FDE8E0",
  sky: "#00B6DE",
  skySoft: "#E3F6FC",
  green: "#008C46",
  greenSoft: "#E2F3E9",
  amber: "#E8A013",
  amberSoft: "#FCF3DC",
  red: "#BA1B23",
  redSoft: "#F9E4E5",
  ink: "#0B1F3F",
  slate: "#5B6B85",
  faint: "#8B98AE",
  line: "#E2E8F1",
  bg: "#F5F7FB",
  card: "#FFFFFF",
};

const FONT_D = "'Archivo', system-ui, sans-serif";
const FONT_B = "'Inter', system-ui, sans-serif";
const FONT_M = "'IBM Plex Mono', ui-monospace, monospace";

const fmtSGD = (n) =>
  "S$" + (n >= 1000000 ? (n / 1000000).toFixed(2) + "M" : Math.round(n / 1000) + "K");

/* ---------------- Assessment model ---------------- */

const DOMAINS = [
  {
    id: "pos",
    name: "Point of Sale",
    short: "POS",
    weight: 20,
    questions: [
      {
        id: "pos1",
        text: "Can your POS scanners read 2D barcodes (QR / GS1 DataMatrix)?",
        options: [
          { label: "All lanes have 2D-capable imagers", score: 100 },
          { label: "Mixed fleet — some imagers, some laser-only", score: 55 },
          { label: "Not sure / never audited", score: 30 },
          { label: "Laser-only 1D scanners", score: 12 },
        ],
        fix: "Audit scanner fleet; replace laser units with 2D imagers lane-by-lane",
        cost: [18000, 60000],
      },
      {
        id: "pos2",
        text: "Can your POS software parse GS1 Application Identifiers from a 2D scan (batch, expiry, serial)?",
        options: [
          { label: "Yes — full AI parsing incl. GS1 Digital Link URIs", score: 100 },
          { label: "GTIN lookup only, other AIs discarded", score: 50 },
          { label: "No 2D symbology or AI support", score: 10 },
        ],
        fix: "Engage POS vendor for AI-parsing / Digital Link firmware or middleware update",
        cost: [12000, 45000],
      },
      {
        id: "pos3",
        text: "Do you have a confirmed 2D upgrade path with your POS vendor?",
        options: [
          { label: "Roadmap confirmed with dates", score: 92 },
          { label: "In discussion", score: 55 },
          { label: "No engagement yet", score: 15 },
        ],
        fix: "Open vendor engagement referencing GS1 Ambition 2027 sunrise requirements",
        cost: [0, 5000],
      },
    ],
  },
  {
    id: "erp",
    name: "ERP & Master Data",
    short: "ERP",
    weight: 20,
    questions: [
      {
        id: "erp1",
        text: "Does your ERP store GS1 attributes natively (GTIN-14, batch/lot, expiry, serial)?",
        options: [
          { label: "Full GS1 attribute model", score: 100 },
          { label: "GTIN only — batch/expiry in free-text or absent", score: 45 },
          { label: "Internal SKU codes only, no GTIN field", score: 10 },
        ],
        fix: "Extend item master schema with GS1 attribute fields and validation",
        cost: [25000, 90000],
      },
      {
        id: "erp2",
        text: "Where is your product master data maintained?",
        options: [
          { label: "Central PIM / MDM with governance", score: 100 },
          { label: "Mixed — ERP plus departmental spreadsheets", score: 55 },
          { label: "Spreadsheets per department", score: 25 },
        ],
        fix: "Consolidate to a governed single source of truth before encoding data into 2D codes",
        cost: [30000, 120000],
      },
      {
        id: "erp3",
        text: "Are batch and expiry captured systematically at receiving and despatch?",
        options: [
          { label: "System-captured at every movement", score: 95 },
          { label: "Partially — manual entry at some steps", score: 50 },
          { label: "Not captured", score: 10 },
        ],
        fix: "Add scan-driven batch/expiry capture at goods-in and goods-out",
        cost: [15000, 55000],
      },
    ],
  },
  {
    id: "wms",
    name: "Warehouse & Logistics",
    short: "WMS",
    weight: 15,
    questions: [
      {
        id: "wms1",
        text: "Is warehouse scanning hardware (handhelds, fixed scanners) 2D-capable?",
        options: [
          { label: "Fully 2D-capable", score: 100 },
          { label: "Partial — replacement cycle underway", score: 55 },
          { label: "1D-only fleet", score: 15 },
        ],
        fix: "Schedule 2D imager refresh aligned to device end-of-life",
        cost: [20000, 70000],
      },
      {
        id: "wms2",
        text: "Do you apply SSCC labels to pallets / logistics units?",
        options: [
          { label: "Yes, on all outbound units", score: 95 },
          { label: "Only for selected customers", score: 50 },
          { label: "No SSCC usage", score: 10 },
        ],
        fix: "Adopt GS1-128 / SSCC labelling for logistics units to anchor traceability",
        cost: [8000, 30000],
      },
      {
        id: "wms3",
        text: "How do you share shipment / event data with trading partners?",
        options: [
          { label: "EPCIS or structured event sharing", score: 100 },
          { label: "Basic EDI (orders, ASN)", score: 60 },
          { label: "Email and spreadsheets", score: 15 },
        ],
        fix: "Pilot EPCIS 2.0 event exchange with one anchor retail partner",
        cost: [18000, 65000],
      },
    ],
  },
  {
    id: "pkg",
    name: "Packaging & Artwork",
    short: "PKG",
    weight: 15,
    questions: [
      {
        id: "pkg1",
        text: "Is a 2D code (QR with GS1 Digital Link, or DataMatrix) live on any packaging today?",
        options: [
          { label: "Live on some SKUs", score: 85 },
          { label: "Pilot / design stage", score: 60 },
          { label: "None", score: 15 },
        ],
        fix: "Run a 3-SKU 2D pilot: artwork, print grading, and POS scan validation",
        cost: [10000, 40000],
      },
      {
        id: "pkg2",
        text: "What is your typical artwork change lead time?",
        options: [
          { label: "Under 4 weeks — digital artwork workflow", score: 90 },
          { label: "1–3 months", score: 55 },
          { label: "6+ months, agency-dependent", score: 20 },
        ],
        fix: "Digitise artwork approval workflow; pre-book cylinder/plate changes for 2D rollout waves",
        cost: [5000, 25000],
      },
      {
        id: "pkg3",
        text: "Have on-pack print quality and symbol placement been verified (ISO/IEC 15415 grading)?",
        options: [
          { label: "Verified with grading reports", score: 95 },
          { label: "Known constraints being resolved", score: 50 },
          { label: "Never assessed", score: 28 },
        ],
        fix: "Commission barcode verification / grading for representative pack formats",
        cost: [3000, 12000],
      },
    ],
  },
  {
    id: "pim",
    name: "Product Information",
    short: "PIM",
    weight: 20,
    questions: [
      {
        id: "pim1",
        text: "Where does consumer-facing product content live (ingredients, certifications, usage)?",
        options: [
          { label: "Structured PIM with APIs", score: 100 },
          { label: "E-commerce platform only", score: 55 },
          { label: "Scattered documents and images", score: 15 },
        ],
        fix: "Structure consumer content in a PIM so Digital Link destinations resolve to governed data",
        cost: [25000, 95000],
      },
      {
        id: "pim2",
        text: "Do you have a GS1 Digital Link resolver strategy?",
        options: [
          { label: "Resolver live (own or GS1 service)", score: 100 },
          { label: "Evaluating options", score: 50 },
          { label: "Not started", score: 15 },
        ],
        fix: "Stand up resolver via GS1 SG resolver service; define link types per audience",
        cost: [6000, 28000],
      },
      {
        id: "pim3",
        text: "How is product data synchronised with retailers?",
        options: [
          { label: "GDSN data pool", score: 95 },
          { label: "Manual entry into retailer portals", score: 45 },
          { label: "No structured sync", score: 15 },
        ],
        fix: "Onboard to GDSN-certified data pool to remove per-retailer manual entry",
        cost: [12000, 40000],
      },
    ],
  },
  {
    id: "org",
    name: "People & Governance",
    short: "ORG",
    weight: 10,
    questions: [
      {
        id: "org1",
        text: "Is there an executive sponsor and budget line for the 2D migration?",
        options: [
          { label: "Sponsor and budget approved", score: 95 },
          { label: "Sponsor identified, budget pending", score: 55 },
          { label: "Neither", score: 15 },
        ],
        fix: "Use the generated business case to secure sponsor sign-off and a budget envelope",
        cost: [0, 0],
      },
      {
        id: "org2",
        text: "Has the team been trained on GS1 standards (AIs, Digital Link, 2D symbologies)?",
        options: [
          { label: "Certified / formally trained staff", score: 90 },
          { label: "General awareness only", score: 50 },
          { label: "No exposure", score: 15 },
        ],
        fix: "Enrol key staff in GS1 Singapore training & certification programmes",
        cost: [3000, 12000],
      },
      {
        id: "org3",
        text: "Is there a named migration owner with a cross-functional squad?",
        options: [
          { label: "Yes — owner plus IT/ops/marketing squad", score: 90 },
          { label: "Informal working group", score: 50 },
          { label: "No ownership assigned", score: 15 },
        ],
        fix: "Appoint a migration lead; stand up a fortnightly cross-functional cadence",
        cost: [0, 0],
      },
    ],
  },
];

const DEFAULT_ANSWERS = {
  pos1: 1, pos2: 1, pos3: 1,
  erp1: 1, erp2: 1, erp3: 1,
  wms1: 1, wms2: 1, wms3: 1,
  pkg1: 2, pkg2: 1, pkg3: 2,
  pim1: 1, pim2: 2, pim3: 1,
  org1: 1, org2: 1, org3: 1,
};

/* ---------------- Ecosystem partner seed data ---------------- */

const SUPPLIERS = [
  { name: "Sunrise Fresh Produce", cat: "Fresh & Chilled", readiness: 82, gtin: true, dl: true, tier: 1, risk: "low" },
  { name: "Pacific Beverage Co", cat: "Beverages", readiness: 74, gtin: true, dl: true, tier: 1, risk: "low" },
  { name: "Mei Hwa Foods", cat: "Dry Grocery", readiness: 38, gtin: true, dl: false, tier: 1, risk: "high" },
  { name: "Golden Grain Mills", cat: "Dry Grocery", readiness: 61, gtin: true, dl: false, tier: 2, risk: "medium" },
  { name: "Ocean Harvest Seafood", cat: "Frozen", readiness: 29, gtin: false, dl: false, tier: 1, risk: "high" },
  { name: "Lion City Dairy", cat: "Fresh & Chilled", readiness: 68, gtin: true, dl: false, tier: 2, risk: "medium" },
  { name: "Tampines Snacks Mfg", cat: "Confectionery", readiness: 45, gtin: true, dl: false, tier: 2, risk: "medium" },
  { name: "Nutrapure Health", cat: "Health & Wellness", readiness: 88, gtin: true, dl: true, tier: 1, risk: "low" },
  { name: "Everspring Condiments", cat: "Dry Grocery", readiness: 52, gtin: true, dl: false, tier: 3, risk: "medium" },
  { name: "Jade Orchard Imports", cat: "Beverages", readiness: 21, gtin: false, dl: false, tier: 2, risk: "high" },
  { name: "Merlion Home Care", cat: "Household", readiness: 77, gtin: true, dl: true, tier: 2, risk: "low" },
  { name: "Straits Botanicals", cat: "Health & Wellness", readiness: 58, gtin: true, dl: false, tier: 3, risk: "medium" },
];

/* ---------------- DPP model ---------------- */

const DPP_ITEMS = [
  { id: "d1", label: "Unique product identifier (GTIN) with serialisation capability", domain: "erp" },
  { id: "d2", label: "Data carrier on product (2D code, machine-readable)", domain: "pkg" },
  { id: "d3", label: "Resolvable link from carrier to structured product data", domain: "pim" },
  { id: "d4", label: "Batch-level traceability across the chain", domain: "wms" },
  { id: "d5", label: "Material composition & recyclability attributes captured", domain: "pim" },
  { id: "d6", label: "Supplier attestations / certificates digitally stored", domain: "erp" },
  { id: "d7", label: "Access-controlled data sharing by audience (consumer / regulator / partner)", domain: "pim" },
  { id: "d8", label: "Governance owner for compliance data upkeep", domain: "org" },
];

/* ---------------- Dependency map model ---------------- */

const NODES = [
  { id: "erp", label: "ERP", sub: "Item master · GTIN-14", x: 390, y: 200, domain: "erp" },
  { id: "pos", label: "POS", sub: "Lanes · 2D imagers", x: 130, y: 90, domain: "pos" },
  { id: "wms", label: "WMS", sub: "SSCC · EPCIS events", x: 130, y: 310, domain: "wms" },
  { id: "pim", label: "PIM", sub: "Consumer content", x: 650, y: 90, domain: "pim" },
  { id: "pkg", label: "Artwork & Print", sub: "2D on-pack · grading", x: 650, y: 310, domain: "pkg" },
  { id: "res", label: "GS1 Resolver", sub: "Digital Link routing", x: 880, y: 90, domain: "pim" },
  { id: "gdsn", label: "GDSN / Retail sync", sub: "Data pool", x: 880, y: 310, domain: "pim" },
  { id: "sup", label: "Supplier network", sub: "Inbound readiness", x: 390, y: 400, domain: "org" },
];

const EDGES = [
  { from: "erp", to: "pos", label: "GTIN + AI data" },
  { from: "erp", to: "wms", label: "Batch / expiry" },
  { from: "erp", to: "pim", label: "Item attributes" },
  { from: "pim", to: "res", label: "Link types" },
  { from: "pim", to: "gdsn", label: "Retail attributes" },
  { from: "erp", to: "pkg", label: "Symbol content" },
  { from: "sup", to: "erp", label: "Inbound GTIN quality" },
  { from: "pkg", to: "pos", label: "Scannable symbols" },
];

/* ---------------- helpers ---------------- */

function computeScores(answers) {
  const domains = DOMAINS.map((d) => {
    const qs = d.questions.map((q) => ({ q, score: q.options[answers[q.id] ?? 0].score }));
    const score = Math.round(qs.reduce((s, x) => s + x.score, 0) / qs.length);
    return { ...d, score, qs };
  });
  const overall = Math.round(domains.reduce((s, d) => s + d.score * d.weight, 0) / 100);
  const gaps = [];
  domains.forEach((d) =>
    d.qs.forEach(({ q, score }) => {
      if (score < 60) gaps.push({ domain: d.name, short: d.short, q: q.text, fix: q.fix, cost: q.cost, score });
    })
  );
  gaps.sort((a, b) => a.score - b.score);
  const gapCost = gaps.reduce((s, g) => s + (g.cost[0] + g.cost[1]) / 2, 0);
  return { domains, overall, gaps, gapCost };
}

function statusOf(score) {
  if (score >= 70) return { c: C.green, soft: C.greenSoft, t: "Ready" };
  if (score >= 40) return { c: C.amber, soft: C.amberSoft, t: "Partial" };
  return { c: C.red, soft: C.redSoft, t: "At risk" };
}

function monthsTo2027() {
  const now = new Date();
  const target = new Date("2027-12-31");
  return Math.max(0, Math.round((target - now) / (30.44 * 24 * 3600 * 1000)));
}

/* seeded shuffle for deterministic DataMatrix fill order */
function seededOrder(n, seed = 7) {
  const arr = Array.from({ length: n }, (_, i) => i);
  let s = seed;
  const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/* ============================================================
   Signature element: readiness rendered as a GS1 DataMatrix —
   modules fill in as the organisation approaches 2D readiness.
   ============================================================ */
function DataMatrixScore({ pct, size = 128, color = C.navy, dim = "#D7DEEA" }) {
  const N = 14;
  const cell = size / N;
  const interior = [];
  for (let r = 0; r < N; r++)
    for (let c = 0; c < N; c++) {
      const finderSolid = c === 0 || r === N - 1;
      const finderClock = (r === 0 && c % 2 === 0) || (c === N - 1 && r % 2 === 1);
      if (!finderSolid && !finderClock) interior.push([r, c]);
    }
  const order = useMemo(() => seededOrder(interior.length), []);
  const fillCount = Math.round((pct / 100) * interior.length);
  const filled = new Set(order.slice(0, fillCount));
  const cells = [];
  let idx = 0;
  for (let r = 0; r < N; r++)
    for (let c = 0; c < N; c++) {
      const finderSolid = c === 0 || r === N - 1;
      const finderClock = (r === 0 && c % 2 === 0) || (c === N - 1 && r % 2 === 1);
      let on = false;
      if (finderSolid || finderClock) on = true;
      else {
        on = filled.has(idx);
        idx++;
      }
      cells.push(
        <rect
          key={r + "-" + c}
          x={c * cell}
          y={r * cell}
          width={cell * 0.92}
          height={cell * 0.92}
          rx={cell * 0.12}
          fill={on ? color : dim}
          opacity={on ? 1 : 0.5}
          style={{ transition: "fill 400ms, opacity 400ms" }}
        />
      );
    }
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Readiness ${pct}%`}>
      {cells}
    </svg>
  );
}

/* 1D → 2D motif used as brand mark */
function BrandMark({ h = 26 }) {
  const bars = [3, 1.5, 4, 2, 1.5, 3];
  let x = 0;
  const barEls = bars.map((w, i) => {
    const el = <rect key={i} x={x} y={0} width={w} height={h} fill="#fff" />;
    x += w + 2;
    return el;
  });
  const gx = x + 5;
  const dots = [];
  const g = h / 4;
  const pat = [1,1,0,1, 1,0,1,0, 0,1,1,1, 1,0,1,1];
  pat.forEach((p, i) => {
    if (p)
      dots.push(
        <rect key={"d" + i} x={gx + (i % 4) * g} y={Math.floor(i / 4) * g} width={g * 0.8} height={g * 0.8} rx={1} fill={C.orange} />
      );
  });
  return (
    <svg width={gx + 4 * g} height={h} viewBox={`0 0 ${gx + 4 * g} ${h}`}>
      {barEls}
      {dots}
    </svg>
  );
}

/* ---------------- small primitives ---------------- */

const Card = ({ children, style, pad = 20 }) => (
  <div
    style={{
      background: C.card,
      border: `1px solid ${C.line}`,
      borderRadius: 14,
      padding: pad,
      boxShadow: "0 1px 2px rgba(11,31,63,0.04)",
      ...style,
    }}
  >
    {children}
  </div>
);

const Eyebrow = ({ children, color = C.slate }) => (
  <div style={{ fontFamily: FONT_M, fontSize: 11, letterSpacing: 1.2, textTransform: "uppercase", color, fontWeight: 500 }}>
    {children}
  </div>
);

const H2 = ({ children, style }) => (
  <div style={{ fontFamily: FONT_D, fontWeight: 700, fontSize: 20, color: C.ink, ...style }}>{children}</div>
);

const Pill = ({ text, color, soft }) => (
  <span
    style={{
      fontFamily: FONT_M,
      fontSize: 11,
      fontWeight: 600,
      color,
      background: soft,
      padding: "3px 10px",
      borderRadius: 999,
      whiteSpace: "nowrap",
    }}
  >
    {text}
  </span>
);

const Bar = ({ pct, color, h = 8, bg = "#EDF1F7" }) => (
  <div style={{ height: h, background: bg, borderRadius: 999, overflow: "hidden", width: "100%" }}>
    <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 999, transition: "width 500ms" }} />
  </div>
);

/* ============================================================ TABS */

function OverviewTab({ scores, answers, widgets, setWidgets, revenue, goTo }) {
  const { domains, overall, gaps, gapCost } = scores;
  const st = statusOf(overall);
  const mLeft = monthsTo2027();
  const avgPartner = Math.round(SUPPLIERS.reduce((s, p) => s + p.readiness, 0) / SUPPLIERS.length);
  const atRisk = SUPPLIERS.filter((p) => p.risk === "high").length;
  const estCost = 120000 + gapCost;
  const [showCfg, setShowCfg] = useState(false);
  const [viewConfig, setViewConfig] = useState("all"); // 'all' | 'readiness' | 'dependencies' | 'stakeholders' | 'progress'

  // Interactive Milestones Checklist for Progress View (saved in local memory/state)
  const [completedMilestones, setCompletedMilestones] = useState({
    m1: true, // Appoint 2D lead
    m2: false, // Audit POS scanners
    m3: false, // Extend ERP
    m4: true, // Warehouse hardware
    m5: false, // Artwork agency contract
    m6: false, // Resolver deployment
    m7: false, // Supplier onboarding
  });

  const milestonesList = [
    { id: "m1", label: "Appoint 2D migration lead & define budget envelope", score: 12, domain: "org" },
    { id: "m2", label: "Audit checkout scanner fleet & approve 2D imager replacements", score: 15, domain: "pos" },
    { id: "m3", label: "Extend SAP item master schema with GS1 Application Identifiers", score: 18, domain: "erp" },
    { id: "m4", label: "Verify warehouse CT45 handheld scanning capability", score: 10, domain: "wms" },
    { id: "m5", label: "Establish artwork change contract with agency for GS1 symbol layout", score: 15, domain: "pkg" },
    { id: "m6", label: "Establish GS1 Digital Link Resolver and redirect mapping rules", score: 15, domain: "pim" },
    { id: "m7", label: "Onboard Tier-1 trading partners to standard GDSN attribute sharing", score: 15, domain: "pim" },
  ];

  const completedCount = Object.values(completedMilestones).filter(Boolean).length;
  const progressPercent = Math.round((completedCount / milestonesList.length) * 100);

  const WIDGET_DEFS = [
    ["domains", "Domain readiness"],
    ["gaps", "Critical gaps"],
    ["timeline", "Sunrise 2027 runway"],
    ["partners", "Ecosystem snapshot"],
    ["value", "Value at stake"],
  ];

  const viewConfigs = [
    { id: "all", label: "Custom Dashboard", icon: "📊" },
    { id: "readiness", label: "Organisational Readiness View", icon: "🏢" },
    { id: "dependencies", label: "System Dependencies View", icon: "🕸️" },
    { id: "stakeholders", label: "Stakeholder Mapping View", icon: "🤝" },
    { id: "progress", label: "Implementation Progress View", icon: "📈" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Hero readiness card */}
      <Card style={{ background: C.navyDeep, border: "none", position: "relative", overflow: "hidden" }} pad={28}>
        <div style={{ display: "flex", gap: 28, alignItems: "center", flexWrap: "wrap" }}>
          <DataMatrixScore pct={overall} size={132} color={C.orange} dim="#1E3A66" />
          <div style={{ flex: 1, minWidth: 240 }}>
            <Eyebrow color={C.sky}>2D Migration Readiness — Meridian Foods Pte Ltd</Eyebrow>
            <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginTop: 6 }}>
              <span style={{ fontFamily: FONT_D, fontWeight: 800, fontSize: 56, color: "#fff", lineHeight: 1 }}>{overall}</span>
              <span style={{ fontFamily: FONT_M, fontSize: 14, color: "#9FB4D6" }}>/ 100</span>
              <Pill text={st.t} color={st.c === C.green ? "#B6F0CE" : st.c === C.amber ? "#FFE7B0" : "#FFC9CC"} soft="rgba(255,255,255,0.08)" />
            </div>
            <div style={{ color: "#9FB4D6", fontFamily: FONT_B, fontSize: 13, marginTop: 8, maxWidth: 560, lineHeight: 1.55 }}>
              Every module in the matrix represents closed readiness. {gaps.length} gaps stand between you and a
              scan-ready estate — estimated remediation {fmtSGD(gapCost)} of a {fmtSGD(estCost)} total transition envelope.
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontFamily: FONT_M, fontSize: 11, color: "#9FB4D6", letterSpacing: 1 }}>AMBITION 2027 RUNWAY</div>
            <div style={{ fontFamily: FONT_D, fontWeight: 800, fontSize: 40, color: mLeft < 14 ? "#FFB4A6" : "#fff" }}>{mLeft}<span style={{ fontSize: 16, fontWeight: 600, color: "#9FB4D6" }}> months</span></div>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 8, flexWrap: "wrap" }}>
              <button
                onClick={() => goTo("discover")}
                style={{ background: C.orange, color: "#fff", border: "none", borderRadius: 8, padding: "9px 16px", fontFamily: FONT_D, fontWeight: 600, fontSize: 13, cursor: "pointer" }}
              >
                ⚡ Auto-discover from docs
              </button>
              <button
                onClick={() => goTo("assess")}
                style={{ background: "transparent", color: "#fff", border: "1.5px solid rgba(255,255,255,0.35)", borderRadius: 8, padding: "9px 16px", fontFamily: FONT_D, fontWeight: 600, fontSize: 13, cursor: "pointer" }}
              >
                Update assessment
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* View Configurations Selector */}
      <Card pad={16} style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 12 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <div style={{ fontFamily: FONT_D, fontWeight: 700, fontSize: 15, color: C.ink }}>
              📋 Dashboard View Configuration
            </div>
            <span style={{ fontFamily: FONT_B, fontSize: 11.5, color: C.slate }}>
              Switch configurations to see internal, stakeholder, or implementation metrics
            </span>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {viewConfigs.map((vc) => {
              const on = viewConfig === vc.id;
              return (
                <button
                  key={vc.id}
                  onClick={() => setViewConfig(vc.id)}
                  style={{
                    background: on ? C.navy : "#fff",
                    color: on ? "#fff" : C.ink,
                    border: `1.5px solid ${on ? C.navy : C.line}`,
                    borderRadius: 10,
                    padding: "10px 14px",
                    fontFamily: FONT_D,
                    fontWeight: 600,
                    fontSize: 12.5,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    boxShadow: on ? "0 2px 4px rgba(0,44,108,0.15)" : "none",
                    transition: "all 0.2s"
                  }}
                >
                  <span>{vc.icon}</span>
                  {vc.label}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {/* View Config Customizer Panel (Only for 'all' mode) */}
      {viewConfig === "all" && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <button
            onClick={() => setShowCfg(!showCfg)}
            style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 8, padding: "6px 12px", fontFamily: FONT_M, fontSize: 12, color: C.slate, cursor: "pointer" }}
          >
            ⚙ Customise widgets
          </button>
          {showCfg &&
            WIDGET_DEFS.map(([k, label]) => (
              <label key={k} style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: FONT_B, fontSize: 12, color: C.ink, background: "#fff", border: `1px solid ${C.line}`, borderRadius: 8, padding: "6px 10px", cursor: "pointer" }}>
                <input type="checkbox" checked={widgets[k]} onChange={() => setWidgets({ ...widgets, [k]: !widgets[k] })} />
                {label}
              </label>
            ))}
        </div>
      )}

      {/* Grid rendering based on active View Configuration */}
      {viewConfig === "all" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 16 }}>
          {widgets.domains && (
            <Card>
              <Eyebrow>Domain readiness</Eyebrow>
              <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 14 }}>
                {domains.map((d) => {
                  const s = statusOf(d.score);
                  return (
                    <div key={d.id}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                        <span style={{ fontFamily: FONT_B, fontSize: 13, fontWeight: 600, color: C.ink }}>
                          {d.name} <span style={{ color: C.faint, fontWeight: 400 }}>· w{d.weight}%</span>
                        </span>
                        <span style={{ fontFamily: FONT_M, fontSize: 12, fontWeight: 600, color: s.c }}>{d.score}</span>
                      </div>
                      <Bar pct={d.score} color={s.c} />
                    </div>
                  );
                })}
              </div>
            </Card>
          )}

          {widgets.gaps && (
            <Card>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <Eyebrow>Critical gaps</Eyebrow>
                <span style={{ fontFamily: FONT_M, fontSize: 11, color: C.red }}>{gaps.length} open</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 14 }}>
                {gaps.slice(0, 4).map((g, i) => (
                  <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "10px 12px", background: C.bg, borderRadius: 10 }}>
                    <Pill text={g.short} color={C.navy} soft={C.skySoft} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontFamily: FONT_B, fontSize: 12.5, color: C.ink, fontWeight: 600, lineHeight: 1.4 }}>{g.fix}</div>
                      <div style={{ fontFamily: FONT_M, fontSize: 11, color: C.slate, marginTop: 3 }}>
                        est. {fmtSGD(g.cost[0])}–{fmtSGD(g.cost[1])}
                      </div>
                    </div>
                  </div>
                ))}
                {gaps.length === 0 && <div style={{ fontFamily: FONT_B, fontSize: 13, color: C.green }}>No critical gaps — you're scan-ready. Move to value capture.</div>}
              </div>
            </Card>
          )}

          {widgets.timeline && (
            <Card>
              <Eyebrow>Sunrise 2027 runway</Eyebrow>
              <div style={{ marginTop: 14 }}>
                {(() => {
                  const balancedMonths = Math.max(6, Math.round(24 - overall * 0.14));
                  const buffer = mLeft - balancedMonths;
                  const ok = buffer >= 0;
                  return (
                    <>
                      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT_M, fontSize: 11, color: C.slate, marginBottom: 6 }}>
                        <span>Balanced plan: {balancedMonths} mo</span>
                        <span>Runway: {mLeft} mo</span>
                      </div>
                      <div style={{ position: "relative", height: 22, background: "#EDF1F7", borderRadius: 8, overflow: "hidden" }}>
                        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${Math.min(100, (balancedMonths / mLeft) * 100)}%`, background: ok ? C.sky : C.red, opacity: 0.85 }} />
                      </div>
                      <div style={{ fontFamily: FONT_B, fontSize: 12.5, marginTop: 10, color: ok ? C.ink : C.red, lineHeight: 1.5 }}>
                        {ok
                          ? `${buffer} months of buffer against the point-of-sale 2D sunrise. Starting this quarter keeps one full pilot-and-correct cycle in hand.`
                          : `Plan exceeds the remaining runway by ${-buffer} months — an accelerated pathway or scope cut is required.`}
                      </div>
                    </>
                  );
                })()}
              </div>
            </Card>
          )}

          {widgets.partners && (
            <Card>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <Eyebrow>Ecosystem snapshot</Eyebrow>
                <button onClick={() => goTo("eco")} style={{ background: "none", border: "none", color: C.sky, fontFamily: FONT_M, fontSize: 11, cursor: "pointer" }}>
                  View network →
                </button>
              </div>
              <div style={{ display: "flex", gap: 20, marginTop: 14 }}>
                <div>
                  <div style={{ fontFamily: FONT_D, fontSize: 30, fontWeight: 800, color: C.ink }}>{avgPartner}%</div>
                  <div style={{ fontFamily: FONT_B, fontSize: 11.5, color: C.slate }}>avg partner readiness</div>
                </div>
                <div>
                  <div style={{ fontFamily: FONT_D, fontSize: 30, fontWeight: 800, color: C.green }}>{SUPPLIERS.filter((p) => p.readiness >= 70).length}</div>
                  <div style={{ fontFamily: FONT_B, fontSize: 11.5, color: C.slate }}>partners 2D-ready</div>
                </div>
                <div>
                  <div style={{ fontFamily: FONT_D, fontSize: 30, fontWeight: 800, color: C.red }}>{atRisk}</div>
                  <div style={{ fontFamily: FONT_B, fontSize: 11.5, color: C.slate }}>at-risk suppliers</div>
                </div>
              </div>
              <div style={{ marginTop: 12 }}>
                <Bar pct={avgPartner} color={C.sky} />
              </div>
            </Card>
          )}

          {widgets.value && (
            <Card>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <Eyebrow>Value at stake</Eyebrow>
                <button onClick={() => goTo("value")} style={{ background: "none", border: "none", color: C.sky, fontFamily: FONT_M, fontSize: 11, cursor: "pointer" }}>
                  Full business case →
                </button>
              </div>
              {(() => {
                const annual = revenue * (0.006 + (overall / 100) * 0.008);
                return (
                  <div style={{ marginTop: 12 }}>
                    <div style={{ fontFamily: FONT_D, fontSize: 30, fontWeight: 800, color: C.green }}>{fmtSGD(annual)}<span style={{ fontSize: 14, color: C.slate, fontWeight: 600 }}> / yr</span></div>
                    <div style={{ fontFamily: FONT_B, fontSize: 12.5, color: C.slate, marginTop: 4, lineHeight: 1.5 }}>
                      Modelled annual value from waste reduction, recall precision and consumer engagement at current readiness.
                      EU Digital Product Passport exposure adds market-access risk if unaddressed.
                    </div>
                  </div>
                );
              })()}
            </Card>
          )}
        </div>
      )}

      {/* 🏢 Organisational Readiness View */}
      {viewConfig === "readiness" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))", gap: 16 }}>
          <Card>
            <Eyebrow>Internal System Readiness</Eyebrow>
            <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 14 }}>
              {domains.map((d) => {
                const s = statusOf(d.score);
                return (
                  <div key={d.id}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                      <span style={{ fontFamily: FONT_B, fontSize: 13, fontWeight: 600, color: C.ink }}>
                        {d.name} <span style={{ color: C.faint, fontWeight: 400 }}>· w{d.weight}%</span>
                      </span>
                      <span style={{ fontFamily: FONT_M, fontSize: 12, fontWeight: 600, color: s.c }}>{d.score}</span>
                    </div>
                    <Bar pct={d.score} color={s.c} />
                  </div>
                );
              })}
            </div>
          </Card>

          <Card>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <Eyebrow>Organisational Gaps List</Eyebrow>
              <span style={{ fontFamily: FONT_M, fontSize: 11, color: C.red }}>{gaps.length} open</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 14 }}>
              {gaps.map((g, i) => (
                <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "10px 12px", background: C.bg, borderRadius: 10 }}>
                  <Pill text={g.short} color={C.navy} soft={C.skySoft} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: FONT_B, fontSize: 12.5, color: C.ink, fontWeight: 600, lineHeight: 1.4 }}>{g.fix}</div>
                    <div style={{ fontFamily: FONT_M, fontSize: 11, color: C.slate, marginTop: 3 }}>
                      Remediation cost: {fmtSGD(g.cost[0])}–{fmtSGD(g.cost[1])}
                    </div>
                  </div>
                </div>
              ))}
              {gaps.length === 0 && <div style={{ fontFamily: FONT_B, fontSize: 13, color: C.green }}>No critical gaps — you're ready!</div>}
            </div>
          </Card>

          <Card style={{ gridColumn: "span 1" }}>
            <Eyebrow>Preparedness & Governance Audit</Eyebrow>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 12 }}>
              <div style={{ padding: "12px 14px", background: C.greenSoft, borderRadius: 10 }}>
                <div style={{ fontFamily: FONT_B, fontSize: 13.5, fontWeight: 700, color: C.green }}>Transformation Owner Assigned</div>
                <div style={{ fontFamily: FONT_B, fontSize: 12, color: C.ink, marginTop: 4, lineHeight: 1.45 }}>
                  Wei Ling T. is appointed as digital lead, reporting directly to the COO to maintain cross-functional execution alignment.
                </div>
              </div>
              <div style={{ padding: "12px 14px", background: C.amberSoft, borderRadius: 10 }}>
                <div style={{ fontFamily: FONT_B, fontSize: 13.5, fontWeight: 700, color: C.amber }}>Knowledge Gap Identified</div>
                <div style={{ fontFamily: FONT_B, fontSize: 12, color: C.ink, marginTop: 4, lineHeight: 1.45 }}>
                  No formal GS1 standards training has been completed yet. Only warehouse supervisors have attended brief overview webcasts.
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* 🕸️ System Dependencies View */}
      {viewConfig === "dependencies" && (
        <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 16 }}>
          <Card>
            <Eyebrow>System Compatibility Map</Eyebrow>
            <div style={{ marginTop: 12, border: `1px solid ${C.line}`, borderRadius: 10, padding: 12, background: C.bg }}>
              {/* Simplified graphic node-connector status panel for dashboard context */}
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {NODES.map((n) => {
                  const score = domains.find((d) => d.id === n.domain)?.score ?? 50;
                  const s = statusOf(score);
                  return (
                    <div key={n.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", background: "#fff", borderRadius: 8, borderLeft: `4px solid ${s.c}` }}>
                      <div>
                        <span style={{ fontFamily: FONT_D, fontWeight: 700, fontSize: 13, color: C.ink }}>{n.label}</span>
                        <span style={{ fontFamily: FONT_B, fontSize: 11, color: C.slate, marginLeft: 8 }}>{n.sub}</span>
                      </div>
                      <span style={{ fontFamily: FONT_M, fontSize: 11.5, fontWeight: 600, color: s.c }}>{score} / 100 ({s.t})</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </Card>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Card>
              <Eyebrow>Critical Interoperability Flows</Eyebrow>
              <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
                {EDGES.map((e, idx) => {
                  return (
                    <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${C.line}`, paddingBottom: 8 }}>
                      <div style={{ fontFamily: FONT_B, fontSize: 12.5, color: C.ink }}>
                        <span style={{ fontWeight: 600 }}>{e.from.toUpperCase()}</span> → <span>{e.to.toUpperCase()}</span>
                      </div>
                      <span style={{ fontFamily: FONT_M, fontSize: 11, color: C.slate }}>{e.label}</span>
                    </div>
                  );
                })}
              </div>
            </Card>
            <Card>
              <Eyebrow>Integration Guidance</Eyebrow>
              <p style={{ fontFamily: FONT_B, fontSize: 12.5, color: C.slate, lineHeight: 1.5, marginTop: 8 }}>
                Any breakdown in the item master's product parameters (ERP) will propagate incorrect digital attributes across both 2D artwork and the GS1 Digital Link Resolver.
              </p>
              <button onClick={() => goTo("map")} style={{ marginTop: 12, width: "100%", background: C.navy, color: "#fff", border: "none", borderRadius: 8, padding: "10px", fontFamily: FONT_D, fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
                Interactive Dependency Map →
              </button>
            </Card>
          </div>
        </div>
      )}

      {/* 🤝 Stakeholder Mapping View */}
      {viewConfig === "stakeholders" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: 16 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Card>
              <Eyebrow>Supply Chain Readiness KPIs</Eyebrow>
              <div style={{ display: "flex", gap: 12, marginTop: 14, flexWrap: "wrap" }}>
                <div style={{ flex: 1, minWidth: 120, padding: 12, background: C.bg, borderRadius: 10 }}>
                  <div style={{ fontFamily: FONT_D, fontSize: 26, fontWeight: 800, color: C.ink }}>{avgPartner}%</div>
                  <div style={{ fontFamily: FONT_B, fontSize: 11, color: C.slate }}>avg supplier score</div>
                </div>
                <div style={{ flex: 1, minWidth: 120, padding: 12, background: C.bg, borderRadius: 10 }}>
                  <div style={{ fontFamily: FONT_D, fontSize: 26, fontWeight: 800, color: C.green }}>{SUPPLIERS.filter((p) => p.readiness >= 70).length}</div>
                  <div style={{ fontFamily: FONT_B, fontSize: 11, color: C.slate }}>ready partners</div>
                </div>
                <div style={{ flex: 1, minWidth: 120, padding: 12, background: C.bg, borderRadius: 10 }}>
                  <div style={{ fontFamily: FONT_D, fontSize: 26, fontWeight: 800, color: C.red }}>{atRisk}</div>
                  <div style={{ fontFamily: FONT_B, fontSize: 11, color: C.slate }}>at-risk links</div>
                </div>
              </div>
              <div style={{ marginTop: 14 }}>
                <Bar pct={avgPartner} color={C.sky} />
              </div>
            </Card>
            <Card>
              <Eyebrow>Stakeholder Alignment Map</Eyebrow>
              <p style={{ fontFamily: FONT_B, fontSize: 12.5, color: C.slate, lineHeight: 1.5, marginTop: 8 }}>
                The transition is highly dependent on partner synchronization. High-risk trading partners who have not assigned GTINs or developed 2D roadmaps will delay downstream checkout capabilities.
              </p>
              <button onClick={() => goTo("eco")} style={{ marginTop: 12, width: "100%", background: "transparent", border: `1.5px solid ${C.navy}`, color: C.navy, borderRadius: 8, padding: "9px", fontFamily: FONT_D, fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
                Manage Partner Outreach
              </button>
            </Card>
          </div>
          <Card>
            <Eyebrow>At-Risk Trading Partners requiring Action</Eyebrow>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
              {SUPPLIERS.filter(p => p.risk === "high").map((p) => (
                <div key={p.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 12px", background: C.bg, borderRadius: 8 }}>
                  <div>
                    <div style={{ fontFamily: FONT_B, fontSize: 13, fontWeight: 700, color: C.ink }}>{p.name}</div>
                    <div style={{ fontFamily: FONT_B, fontSize: 11.5, color: C.slate, marginTop: 2 }}>{p.cat} · Tier {p.tier}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <Pill text={`${p.readiness}%`} color={C.red} soft={C.redSoft} />
                    <div style={{ marginTop: 4, fontSize: 10, fontFamily: FONT_M, color: C.faint }}>BLOCKER</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* 📈 Implementation Progress View */}
      {viewConfig === "progress" && (
        <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 16 }}>
          <Card>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Eyebrow>Interactive Milestone Checklist</Eyebrow>
              <span style={{ fontFamily: FONT_M, fontSize: 13, color: C.navy, fontWeight: 700 }}>{progressPercent}% Complete</span>
            </div>
            <div style={{ marginTop: 10 }}>
              <Bar pct={progressPercent} color={C.green} h={8} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 16 }}>
              {milestonesList.map((m) => (
                <label key={m.id} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "10px 12px", background: C.bg, borderRadius: 10, cursor: "pointer", transition: "all 0.2s" }}>
                  <input
                    type="checkbox"
                    checked={completedMilestones[m.id]}
                    onChange={() => setCompletedMilestones({ ...completedMilestones, [m.id]: !completedMilestones[m.id] })}
                    style={{ marginTop: 3, cursor: "pointer", width: 15, height: 15, accentColor: C.green }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: FONT_B, fontSize: 12.5, color: C.ink, fontWeight: completedMilestones[m.id] ? 600 : 400 }}>{m.label}</div>
                  </div>
                </label>
              ))}
            </div>
          </Card>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Card>
              <Eyebrow>Time & Runway Runway</Eyebrow>
              <div style={{ marginTop: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT_M, fontSize: 11, color: C.slate, marginBottom: 6 }}>
                  <span>Completed: {completedCount} / 7</span>
                  <span>Time remaining: {mLeft} mo</span>
                </div>
                <div style={{ position: "relative", height: 22, background: "#EDF1F7", borderRadius: 8, overflow: "hidden" }}>
                  <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${(mLeft / 24) * 100}%`, background: C.orange, opacity: 0.85 }} />
                </div>
              </div>
            </Card>
            <Card>
              <Eyebrow>Transition Cost Allocation</Eyebrow>
              <div style={{ marginTop: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", borderBottom: `1px solid ${C.line}`, paddingBottom: 6 }}>
                  <span style={{ fontFamily: FONT_B, fontSize: 12.5, color: C.slate }}>Base software/consulting</span>
                  <span style={{ fontFamily: FONT_M, fontSize: 12.5, fontWeight: 700, color: C.ink }}>S$120K</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", borderBottom: `1px solid ${C.line}`, padding: "6px 0" }}>
                  <span style={{ fontFamily: FONT_B, fontSize: 12.5, color: C.slate }}>Gap Remediation</span>
                  <span style={{ fontFamily: FONT_M, fontSize: 12.5, fontWeight: 700, color: C.ink }}>{fmtSGD(gapCost)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 8 }}>
                  <span style={{ fontFamily: FONT_B, fontSize: 13, fontWeight: 700, color: C.ink }}>Total Allocation</span>
                  <span style={{ fontFamily: FONT_M, fontSize: 13, fontWeight: 700, color: C.green }}>{fmtSGD(estCost)}</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------- Assessment -------- */
function AssessTab({ answers, setAnswers, scores, evidence = {} }) {
  const [di, setDi] = useState(0);
  const d = DOMAINS[di];
  const ds = scores.domains[di];
  const s = statusOf(ds.score);
  return (
    <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 16, alignItems: "start" }}>
      <Card pad={12}>
        {DOMAINS.map((dm, i) => {
          const sc = scores.domains[i].score;
          const st2 = statusOf(sc);
          return (
            <button
              key={dm.id}
              onClick={() => setDi(i)}
              style={{
                display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%",
                background: i === di ? C.skySoft : "transparent",
                border: "none", borderRadius: 9, padding: "10px 12px", cursor: "pointer", marginBottom: 2,
              }}
            >
              <span style={{ fontFamily: FONT_B, fontSize: 13, fontWeight: i === di ? 700 : 500, color: C.ink, textAlign: "left" }}>{dm.name}</span>
              <span style={{ fontFamily: FONT_M, fontSize: 11.5, fontWeight: 600, color: st2.c }}>{sc}</span>
            </button>
          );
        })}
        <div style={{ borderTop: `1px solid ${C.line}`, marginTop: 8, paddingTop: 10, textAlign: "center" }}>
          <div style={{ fontFamily: FONT_M, fontSize: 10.5, color: C.slate, letterSpacing: 1 }}>OVERALL</div>
          <div style={{ fontFamily: FONT_D, fontSize: 28, fontWeight: 800, color: statusOf(scores.overall).c }}>{scores.overall}</div>
        </div>
      </Card>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <Eyebrow>Domain {di + 1} of {DOMAINS.length} · weight {d.weight}%</Eyebrow>
              <H2 style={{ marginTop: 4 }}>{d.name}</H2>
            </div>
            <Pill text={`${ds.score} · ${s.t}`} color={s.c} soft={s.soft} />
          </div>
        </Card>
        {d.questions.map((q) => {
          const sel = answers[q.id] ?? 0;
          return (
            <Card key={q.id}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "flex-start" }}>
                <div style={{ fontFamily: FONT_B, fontSize: 14, fontWeight: 600, color: C.ink, lineHeight: 1.45 }}>{q.text}</div>
                {evidence[q.id] && <Pill text="⚡ auto-detected" color={C.orange} soft={C.orangeSoft} />}
              </div>
              {evidence[q.id] && (
                <div style={{ marginTop: 8, fontFamily: FONT_M, fontSize: 11, color: C.slate, padding: "7px 10px", background: C.bg, borderRadius: 7, borderLeft: `2px solid ${C.orange}` }}>
                  "{evidence[q.id].evidence}" — {evidence[q.id].source}
                </div>
              )}
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
                {q.options.map((o, oi) => {
                  const active = sel === oi;
                  const os = statusOf(o.score);
                  return (
                    <button
                      key={oi}
                      onClick={() => setAnswers({ ...answers, [q.id]: oi })}
                      style={{
                        display: "flex", justifyContent: "space-between", alignItems: "center",
                        textAlign: "left", padding: "11px 14px", borderRadius: 10, cursor: "pointer",
                        border: `1.5px solid ${active ? C.navy : C.line}`,
                        background: active ? C.skySoft : "#fff",
                      }}
                    >
                      <span style={{ fontFamily: FONT_B, fontSize: 13, color: C.ink, fontWeight: active ? 600 : 400 }}>{o.label}</span>
                      <span style={{ fontFamily: FONT_M, fontSize: 11, fontWeight: 600, color: os.c }}>{o.score}</span>
                    </button>
                  );
                })}
              </div>
              {q.options[sel].score < 60 && (
                <div style={{ marginTop: 12, padding: "10px 14px", background: C.amberSoft, borderRadius: 10, display: "flex", gap: 10 }}>
                  <span style={{ fontFamily: FONT_M, fontSize: 11, fontWeight: 700, color: C.amber }}>FIX</span>
                  <span style={{ fontFamily: FONT_B, fontSize: 12.5, color: C.ink, lineHeight: 1.5 }}>
                    {q.fix}
                    {q.cost[1] > 0 && <span style={{ color: C.slate }}> · est. {fmtSGD(q.cost[0])}–{fmtSGD(q.cost[1])}</span>}
                  </span>
                </div>
              )}
            </Card>
          );
        })}
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <button disabled={di === 0} onClick={() => setDi(di - 1)} style={{ padding: "10px 18px", borderRadius: 9, border: `1px solid ${C.line}`, background: "#fff", fontFamily: FONT_D, fontWeight: 600, fontSize: 13, color: di === 0 ? C.faint : C.ink, cursor: di === 0 ? "default" : "pointer" }}>
            ← Previous
          </button>
          <button disabled={di === DOMAINS.length - 1} onClick={() => setDi(di + 1)} style={{ padding: "10px 18px", borderRadius: 9, border: "none", background: di === DOMAINS.length - 1 ? C.line : C.navy, color: "#fff", fontFamily: FONT_D, fontWeight: 600, fontSize: 13, cursor: di === DOMAINS.length - 1 ? "default" : "pointer" }}>
            Next domain →
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------- Dependency map -------- */
function MapTab({ scores }) {
  const [selected, setSelected] = useState(null);
  const domainScore = (id) => scores.domains.find((d) => d.id === id)?.score ?? 50;
  const nodeStatus = (n) => statusOf(domainScore(n.domain));
  const sel = NODES.find((n) => n.id === selected);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div translate="no" className="notranslate" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Card>
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
          <div>
            <Eyebrow>System dependency map</Eyebrow>
            <H2 style={{ marginTop: 4 }}>Where 2D data must flow — and where it currently breaks</H2>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {[["Ready", C.green], ["Partial", C.amber], ["At risk", C.red]].map(([t, c]) => (
              <span key={t} style={{ display: "flex", alignItems: "center", gap: 5, fontFamily: FONT_M, fontSize: 11, color: C.slate }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: c, display: "inline-block" }} />{t}
              </span>
            ))}
          </div>
        </div>
        <div style={{ overflowX: "auto", marginTop: 10 }}>
          <svg viewBox="0 0 1010 470" style={{ width: "100%", minWidth: 760 }}>
            {EDGES.map((e, i) => {
              const a = NODES.find((n) => n.id === e.from);
              const b = NODES.find((n) => n.id === e.to);
              const worst = Math.min(domainScore(a.domain), domainScore(b.domain));
              const c = statusOf(worst).c;
              const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
              return (
                <g key={i}>
                  <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={c} strokeWidth={worst < 40 ? 2.5 : 1.8} strokeDasharray={worst < 40 ? "6 5" : "none"} opacity={0.6} />
                  <rect x={mx - 52} y={my - 11} width={104} height={20} rx={6} fill="#fff" stroke={C.line} />
                  <text x={mx} y={my + 3.5} textAnchor="middle" style={{ fontFamily: FONT_M, fontSize: 10, fill: C.slate }}>{e.label}</text>
                </g>
              );
            })}
            {NODES.map((n) => {
              const st = nodeStatus(n);
              const active = selected === n.id;
              return (
                <g key={n.id} onClick={() => setSelected(active ? null : n.id)} style={{ cursor: "pointer" }}>
                  <rect x={n.x - 78} y={n.y - 34} width={156} height={68} rx={12} fill={active ? C.navy : "#fff"} stroke={active ? C.navy : st.c} strokeWidth={2} />
                  <circle cx={n.x - 62} cy={n.y - 18} r={5} fill={st.c} />
                  <text x={n.x - 50} y={n.y - 13} style={{ fontFamily: FONT_D, fontWeight: 700, fontSize: 14, fill: active ? "#fff" : C.ink }}>{n.label}</text>
                  <text x={n.x - 62} y={n.y + 8} style={{ fontFamily: FONT_M, fontSize: 10, fill: active ? "#B9CBE8" : C.slate }}>{n.sub}</text>
                  <text x={n.x - 62} y={n.y + 24} style={{ fontFamily: FONT_M, fontSize: 10.5, fontWeight: 600, fill: active ? "#FFD9CC" : st.c }}>{domainScore(n.domain)} / 100 · {st.t}</text>
                </g>
              );
            })}
          </svg>
        </div>
        </Card>
        {sel && (
          <Card style={{ borderLeft: `4px solid ${nodeStatus(sel).c}` }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <H2>{sel.label} — integration notes</H2>
              <button onClick={() => setSelected(null)} style={{ background: "none", border: "none", color: C.slate, cursor: "pointer", fontSize: 16 }}>✕</button>
            </div>
            <div style={{ fontFamily: FONT_B, fontSize: 13.5, color: C.ink, marginTop: 8, lineHeight: 1.6, maxWidth: 780 }}>
              {sel.domain === "pos" && "POS is the sunrise-critical node: lanes must scan and parse 2D symbols before Ambition 2027. Sequence hardware refresh ahead of software AI-parsing, and validate with graded test symbols from the packaging workstream."}
              {sel.domain === "erp" && "ERP is the anchor dependency — every downstream system inherits its item master quality. GTIN-14, batch and expiry fields must be governed here before encoding data into 2D symbols, otherwise the migration propagates bad data at scale."}
              {sel.domain === "wms" && "Warehouse capture turns 2D symbols into traceability events. SSCC coverage and EPCIS-style event sharing determine how much recall precision and partner visibility the migration actually unlocks."}
              {sel.domain === "pkg" && "Artwork lead times are the most common critical-path bottleneck. Symbol size, placement and print grading must be locked before cylinder or plate changes are booked — rework here is measured in months, not days."}
              {sel.domain === "pim" && "Product information systems decide what a scan resolves to. Digital Link routing, consumer content quality and GDSN sync govern the consumer-facing and retailer-facing value of every 2D code you print."}
              {sel.domain === "org" && "Supplier readiness gates your inbound data quality. At-risk partners on this map should be prioritised for outreach through the Ecosystem workspace before their timelines become your timelines."}
            </div>
          </Card>
        )}
      </div>
      <Card>
        <Eyebrow>Sequencing guidance</Eyebrow>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12, marginTop: 12 }}>
          {[
            ["1 · Foundations", "Item master + GTIN governance in ERP; appoint migration owner", C.navy],
            ["2 · Carriers", "Packaging pilots, print grading, resolver setup", C.sky],
            ["3 · Capture", "POS + warehouse 2D hardware and AI parsing", C.orange],
            ["4 · Exchange", "GDSN sync, EPCIS events, supplier onboarding", C.green],
          ].map(([t, d2, c]) => (
            <div key={t} style={{ padding: "12px 14px", background: C.bg, borderRadius: 10, borderTop: `3px solid ${c}` }}>
              <div style={{ fontFamily: FONT_M, fontSize: 11, fontWeight: 700, color: c, letterSpacing: 0.5 }}>{t}</div>
              <div style={{ fontFamily: FONT_B, fontSize: 12.5, color: C.ink, marginTop: 6, lineHeight: 1.5 }}>{d2}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

/* -------- Pathways / scenarios -------- */
function PathwaysTab({ scores }) {
  const { overall, gapCost } = scores;
  const mLeft = monthsTo2027();
  const base = 120000 + gapCost;

  const [active, setActive] = useState("bal");
  const [customMonths, setCustomMonths] = useState(12);
  const [customResource, setCustomResource] = useState("hybrid"); // 'vendor' | 'hybrid' | 'internal'
  const [customPriority, setCustomPriority] = useState("compliance"); // 'compliance' | 'traceability' | 'consumer'

  const customCost = useMemo(() => {
    let multiplier = customResource === "vendor" ? 1.35 : customResource === "hybrid" ? 1.0 : 0.8;
    if (customMonths < 8) multiplier *= 1.25; // Rush premium
    if (customMonths > 15) multiplier *= 0.9;  // Relaxation discount
    return base * multiplier;
  }, [base, customMonths, customResource]);

  const customRisk = useMemo(() => {
    let r = 50;
    if (customMonths < 6) r += 35;
    else if (customMonths < 9) r += 15;
    else if (customMonths > 16 && customMonths <= mLeft) r -= 10;
    
    if (customMonths > mLeft) r += 30; // deadline breach risk

    if (customResource === "vendor") r -= 10;
    if (customResource === "internal") {
      r += 15;
      if (customMonths < 10) r += 15;
    }

    return Math.max(15, Math.min(95, r));
  }, [customMonths, customResource, mLeft]);

  const customValue = useMemo(() => {
    let val = 0.6;
    if (customPriority === "compliance") val = 0.45;
    if (customPriority === "traceability") val = 0.78;
    if (customPriority === "consumer") val = 0.95;

    if (customMonths > 14) {
      val -= (customMonths - 14) * 0.03; // Slower rollout delays returns
    }
    return Math.max(0.2, val);
  }, [customPriority, customMonths]);

  const customPros = useMemo(() => {
    const p = [];
    if (customPriority === "compliance") p.push("High alignment with regulatory bodies & basic GS1 standard checkpoints");
    if (customPriority === "traceability") p.push("High internal ROI from narrow lot-recalls and zero-waste logistics");
    if (customPriority === "consumer") p.push("Accelerated customer trust and Digital Product Passport (DPP) readiness");
    if (customResource === "vendor") p.push("Guaranteed timeline SLAs with professional validation/grading support");
    else if (customResource === "hybrid") p.push("Balanced division of labour: keeps strategic control internal, mechanical changes outsourced");
    else p.push("Zero contractor premiums — maximizes learning curve within internal teams");
    return p;
  }, [customPriority, customResource]);

  const customCons = useMemo(() => {
    const c = [];
    if (customMonths > mLeft) c.push("Fails to meet the Ambition 2027 point-of-sale sunrise deadline");
    if (customMonths < 6) c.push("Extremely compressed timeframes create severe artwork/proofing bottlenecks");
    if (customResource === "internal") c.push("Severe drain on existing internal IT bandwidth; high danger of milestone drift");
    if (customPriority === "compliance") c.push("Misses larger commercial benefits like consumer engagement analytics and brand loyalty");
    if (customResource === "vendor") c.push("High immediate cash-outflow concentration over fewer quarters");
    return c;
  }, [customMonths, customResource, customPriority, mLeft]);

  const scenarios = [
    {
      id: "fast", name: "Accelerated", tagline: "Parallel workstreams, vendor-led",
      months: Math.max(5, Math.round(16 - overall * 0.1)),
      cost: base * 1.3, risk: 72, value1yr: 1.0,
      pros: ["Beats sunrise deadline with widest buffer", "Early consumer engagement & DPP positioning", "Single change-management wave"],
      cons: ["Highest cash concentration in 2 quarters", "Vendor dependency and premium rates", "Less time to correct pilot findings"],
      color: C.orange,
    },
    {
      id: "bal", name: "Balanced", tagline: "Pilot, correct, then scale",
      months: Math.max(7, Math.round(24 - overall * 0.14)),
      cost: base * 1.0, risk: 42, value1yr: 0.72,
      pros: ["Pilot-and-correct cycle before full rollout", "Spend spread across 3–4 quarters", "Aligns hardware refresh to device end-of-life"],
      cons: ["Value capture starts ~2 quarters later", "Requires disciplined phase gates"],
      color: C.navy,
    },
    {
      id: "cons", name: "Conservative", tagline: "Sequential, minimum-spend",
      months: Math.max(10, Math.round(32 - overall * 0.16)),
      cost: base * 0.85, risk: 30, value1yr: 0.45,
      pros: ["Lowest cost and internal disruption", "Maximum learning between phases"],
      cons: ["May breach the 2027 sunrise window", "Late DPP readiness risks EU market access", "Trading partners may outpace you"],
      color: C.slate,
    },
    {
      id: "custom", name: "Custom Scenario", tagline: "Configure your own strategy parameters",
      months: customMonths,
      cost: customCost, risk: customRisk, value1yr: customValue,
      pros: customPros,
      cons: customCons,
      color: C.sky,
    }
  ];

  const sc = scenarios.find((s) => s.id === active);
  const phases = [
    { p: "Foundations", pct: 0.22, note: "Data model, governance, GTIN hygiene" },
    { p: "Carriers & pilots", pct: 0.26, note: "Artwork, grading, resolver, 3-SKU pilot" },
    { p: "Capture rollout", pct: 0.3, note: "POS + WMS hardware/software at scale" },
    { p: "Exchange & scale", pct: 0.22, note: "GDSN, EPCIS, supplier onboarding" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Card>
        <Eyebrow>Scenario comparison</Eyebrow>
        <H2 style={{ marginTop: 4 }}>Compare transition strategies</H2>
        <div style={{ fontFamily: FONT_B, fontSize: 13, color: C.slate, marginTop: 4 }}>
          Modelled from your live readiness score ({overall}/100) and open gap remediation costs. Runway to sunrise: {mLeft} months.
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14, marginTop: 18 }}>
          {scenarios.map((s) => {
            const breach = s.months > mLeft;
            const on = active === s.id;
            return (
              <button key={s.id} onClick={() => setActive(s.id)} style={{ textAlign: "left", border: `2px solid ${on ? s.color : C.line}`, background: on ? "#fff" : C.bg, borderRadius: 14, padding: 18, cursor: "pointer", position: "relative" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontFamily: FONT_D, fontWeight: 800, fontSize: 17, color: s.color }}>{s.name}</span>
                  {breach && <Pill text="Breaches 2027" color={C.red} soft={C.redSoft} />}
                </div>
                <div style={{ fontFamily: FONT_B, fontSize: 12, color: C.slate, marginTop: 2 }}>{s.tagline}</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 14 }}>
                  {[["Timeline", `${s.months} mo`], ["Cost", fmtSGD(s.cost)], ["Risk", `${s.risk}/100`]].map(([k, v]) => (
                    <div key={k}>
                      <div style={{ fontFamily: FONT_M, fontSize: 10, color: C.faint, letterSpacing: 0.8 }}>{k.toUpperCase()}</div>
                      <div style={{ fontFamily: FONT_D, fontWeight: 700, fontSize: 14, color: C.ink }}>{v}</div>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 12 }}>
                  <div style={{ fontFamily: FONT_M, fontSize: 10, color: C.faint, marginBottom: 4 }}>YEAR-1 VALUE CAPTURE</div>
                  <Bar pct={s.value1yr * 100} color={s.color} h={7} />
                </div>
              </button>
            );
          })}
        </div>

        {/* Custom Scenario Settings Panel */}
        {active === "custom" && (
          <div style={{ marginTop: 20, padding: "16px 20px", background: C.skySoft, borderRadius: 12, border: `1.5px solid ${C.sky}` }}>
            <div style={{ fontFamily: FONT_D, fontWeight: 700, fontSize: 15, color: C.navy, marginBottom: 12 }}>
              🔧 Custom Simulation Inputs
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
              <div>
                <label style={{ display: "block", fontFamily: FONT_B, fontSize: 12, fontWeight: 600, color: C.ink, marginBottom: 6 }}>
                  Timeline target: {customMonths} months
                </label>
                <input
                  type="range" min={3} max={24} value={customMonths}
                  onChange={(e) => setCustomMonths(Number(e.target.value))}
                  style={{ width: "100%", accentColor: C.sky }}
                />
                <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT_M, fontSize: 9.5, color: C.faint, marginTop: 4 }}>
                  <span>3 mo (Aggressive)</span>
                  <span>24 mo (Slower)</span>
                </div>
              </div>
              <div>
                <label style={{ display: "block", fontFamily: FONT_B, fontSize: 12, fontWeight: 600, color: C.ink, marginBottom: 6 }}>
                  Resourcing strategy
                </label>
                <select
                  value={customResource} onChange={(e) => setCustomResource(e.target.value)}
                  style={{ width: "100%", border: `1px solid ${C.line}`, borderRadius: 8, padding: "8px 10px", fontFamily: FONT_B, fontSize: 12.5, outline: "none", background: "#fff" }}
                >
                  <option value="vendor">Vendor-led (Outsourced, Fast)</option>
                  <option value="hybrid">Balanced Hybrid (Internal + Vendor)</option>
                  <option value="internal">Internal-only (Organic, Lower cost)</option>
                </select>
              </div>
              <div>
                <label style={{ display: "block", fontFamily: FONT_B, fontSize: 12, fontWeight: 600, color: C.ink, marginBottom: 6 }}>
                  Core priority focus
                </label>
                <select
                  value={customPriority} onChange={(e) => setCustomPriority(e.target.value)}
                  style={{ width: "100%", border: `1px solid ${C.line}`, borderRadius: 8, padding: "8px 10px", fontFamily: FONT_B, fontSize: 12.5, outline: "none", background: "#fff" }}
                >
                  <option value="compliance">Compliance-first (Regulatory Sunrise)</option>
                  <option value="traceability">Traceability-first (Supply Chain ROI)</option>
                  <option value="consumer">Consumer-first (Digital Link & DPP)</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 16 }}>
        <Card>
          <Eyebrow>Phased roadmap — {sc.name}</Eyebrow>
          <div style={{ marginTop: 16 }}>
            {(() => {
              let acc = 0;
              return phases.map((ph, i) => {
                const start = acc;
                const len = Math.max(1, Math.round(sc.months * ph.pct));
                acc += len;
                return (
                  <div key={i} style={{ marginBottom: 14 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT_B, fontSize: 12.5, marginBottom: 5 }}>
                      <span style={{ fontWeight: 700, color: C.ink }}>{i + 1}. {ph.p}</span>
                      <span style={{ fontFamily: FONT_M, fontSize: 11, color: C.slate }}>M{start + 1}–M{acc}</span>
                    </div>
                    <div style={{ position: "relative", height: 20, background: "#EDF1F7", borderRadius: 7 }}>
                      <div style={{ position: "absolute", left: `${(start / sc.months) * 100}%`, width: `${(len / sc.months) * 100}%`, top: 0, bottom: 0, background: sc.color, opacity: 0.25 + i * 0.18, borderRadius: 7 }} />
                    </div>
                    <div style={{ fontFamily: FONT_B, fontSize: 11.5, color: C.slate, marginTop: 4 }}>{ph.note}</div>
                  </div>
                );
              });
            })()}
          </div>
        </Card>
        <Card>
          <Eyebrow>Trade-offs — {sc.name}</Eyebrow>
          <div style={{ marginTop: 12 }}>
            <div style={{ fontFamily: FONT_M, fontSize: 11, fontWeight: 700, color: C.green, letterSpacing: 0.6 }}>WORKS FOR YOU</div>
            {sc.pros.map((p, i) => (
              <div key={i} style={{ fontFamily: FONT_B, fontSize: 12.5, color: C.ink, padding: "6px 0", borderBottom: `1px solid ${C.line}`, lineHeight: 1.45 }}>+ {p}</div>
            ))}
            <div style={{ fontFamily: FONT_M, fontSize: 11, fontWeight: 700, color: C.red, letterSpacing: 0.6, marginTop: 14 }}>WATCH OUT</div>
            {sc.cons.map((p, i) => (
              <div key={i} style={{ fontFamily: FONT_B, fontSize: 12.5, color: C.ink, padding: "6px 0", borderBottom: `1px solid ${C.line}`, lineHeight: 1.45 }}>− {p}</div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

/* -------- Ecosystem -------- */
function EcoTab() {
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const list = SUPPLIERS.filter(
    (s) =>
      (filter === "all" || s.risk === filter) &&
      (q === "" || s.name.toLowerCase().includes(q.toLowerCase()) || s.cat.toLowerCase().includes(q.toLowerCase()))
  ).sort((a, b) => a.readiness - b.readiness);
  const riskColor = { low: C.green, medium: C.amber, high: C.red };
  const riskSoft = { low: C.greenSoft, medium: C.amberSoft, high: C.redSoft };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <div>
            <Eyebrow>Trading partner network</Eyebrow>
            <H2 style={{ marginTop: 4 }}>Your migration is only as fast as your slowest critical supplier</H2>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search partner or category…"
              style={{ border: `1px solid ${C.line}`, borderRadius: 8, padding: "8px 12px", fontFamily: FONT_B, fontSize: 13, outline: "none", width: 210 }}
            />
            {["all", "high", "medium", "low"].map((f) => (
              <button key={f} onClick={() => setFilter(f)} style={{ border: `1px solid ${filter === f ? C.navy : C.line}`, background: filter === f ? C.skySoft : "#fff", borderRadius: 8, padding: "7px 12px", fontFamily: FONT_M, fontSize: 11.5, color: C.ink, cursor: "pointer", textTransform: "capitalize" }}>
                {f === "all" ? "All" : f + " risk"}
              </button>
            ))}
          </div>
        </div>
        <div style={{ marginTop: 16, overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 720 }}>
            <thead>
              <tr>
                {["Partner", "Category", "Tier", "GTIN coverage", "Digital Link", "Readiness", "Risk", ""].map((h) => (
                  <th key={h} style={{ textAlign: "left", fontFamily: FONT_M, fontSize: 10.5, letterSpacing: 0.8, color: C.faint, fontWeight: 600, padding: "8px 10px", borderBottom: `1px solid ${C.line}`, textTransform: "uppercase" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {list.map((s) => (
                <tr key={s.name}>
                  <td style={{ padding: "11px 10px", fontFamily: FONT_B, fontSize: 13, fontWeight: 600, color: C.ink, borderBottom: `1px solid ${C.line}` }}>{s.name}</td>
                  <td style={{ padding: "11px 10px", fontFamily: FONT_B, fontSize: 12.5, color: C.slate, borderBottom: `1px solid ${C.line}` }}>{s.cat}</td>
                  <td style={{ padding: "11px 10px", fontFamily: FONT_M, fontSize: 12, color: C.slate, borderBottom: `1px solid ${C.line}` }}>T{s.tier}</td>
                  <td style={{ padding: "11px 10px", borderBottom: `1px solid ${C.line}` }}>{s.gtin ? <Pill text="✓ Assigned" color={C.green} soft={C.greenSoft} /> : <Pill text="Missing" color={C.red} soft={C.redSoft} />}</td>
                  <td style={{ padding: "11px 10px", borderBottom: `1px solid ${C.line}` }}>{s.dl ? <Pill text="✓ Live" color={C.green} soft={C.greenSoft} /> : <Pill text="Not started" color={C.slate} soft="#EDF1F7" />}</td>
                  <td style={{ padding: "11px 10px", borderBottom: `1px solid ${C.line}`, minWidth: 130 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ flex: 1 }}><Bar pct={s.readiness} color={riskColor[s.risk]} h={7} /></div>
                      <span style={{ fontFamily: FONT_M, fontSize: 11.5, fontWeight: 600, color: C.ink }}>{s.readiness}%</span>
                    </div>
                  </td>
                  <td style={{ padding: "11px 10px", borderBottom: `1px solid ${C.line}` }}><Pill text={s.risk} color={riskColor[s.risk]} soft={riskSoft[s.risk]} /></td>
                  <td style={{ padding: "11px 10px", borderBottom: `1px solid ${C.line}` }}>
                    {s.risk !== "low" && (
                      <button style={{ border: `1px solid ${C.navy}`, background: "#fff", color: C.navy, borderRadius: 7, padding: "5px 10px", fontFamily: FONT_M, fontSize: 11, cursor: "pointer" }}>
                        Send readiness pack
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
        <Card>
          <Eyebrow>Coordination actions this month</Eyebrow>
          <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              ["Ocean Harvest Seafood", "Tier-1 frozen supplier with no GTIN assignment — blocks your chilled-chain traceability pilot. Escalate with commercial team.", C.red],
              ["Mei Hwa Foods", "GTINs assigned but no 2D roadmap. Invite to GS1 SG onboarding workshop; share your artwork spec pack.", C.red],
              ["Jade Orchard Imports", "Import partner — verify source-market GTIN licences before relabelling costs land on you.", C.amber],
            ].map(([n, t, c], i) => (
              <div key={i} style={{ padding: "11px 13px", background: C.bg, borderRadius: 10, borderLeft: `3px solid ${c}` }}>
                <div style={{ fontFamily: FONT_B, fontSize: 13, fontWeight: 700, color: C.ink }}>{n}</div>
                <div style={{ fontFamily: FONT_B, fontSize: 12, color: C.slate, marginTop: 3, lineHeight: 1.5 }}>{t}</div>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <Eyebrow>Collaboration opportunities</Eyebrow>
          <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              ["Nutrapure Health · 88%", "Digital Link already live — co-pilot a shared consumer engagement campaign and split resolver analytics."],
              ["Sunrise Fresh Produce · 82%", "Ready for batch-level EPCIS exchange. First candidate for a farm-to-shelf traceability story."],
              ["Merlion Home Care · 77%", "2D-ready household range — fast-track onboarding to lift your ready-partner ratio above 40%."],
            ].map(([n, t], i) => (
              <div key={i} style={{ padding: "11px 13px", background: C.greenSoft, borderRadius: 10 }}>
                <div style={{ fontFamily: FONT_B, fontSize: 13, fontWeight: 700, color: C.green }}>{n}</div>
                <div style={{ fontFamily: FONT_B, fontSize: 12, color: C.ink, marginTop: 3, lineHeight: 1.5 }}>{t}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

/* -------- Value & DPP -------- */
function ValueTab({ scores, revenue, setRevenue }) {
  const { domains, overall } = scores;
  const dscore = (id) => domains.find((d) => d.id === id).score;
  const dppMet = DPP_ITEMS.map((it) => ({ ...it, s: dscore(it.domain) }));
  const dppScore = Math.round(dppMet.reduce((s, x) => s + Math.min(100, x.s), 0) / dppMet.length);

  const cases = [
    { name: "Recall precision & waste reduction", pct: 0.0045 + (dscore("wms") / 100) * 0.004, note: "Batch-level 2D capture narrows recalls from whole-SKU to affected lots." },
    { name: "Consumer engagement & repeat purchase", pct: 0.003 + (dscore("pim") / 100) * 0.0035, note: "Digital Link turns every pack into an owned media channel." },
    { name: "Retail data sync efficiency", pct: 0.002 + (dscore("erp") / 100) * 0.002, note: "GDSN removes per-retailer manual product data entry." },
    { name: "Anti-counterfeit & grey market control", pct: 0.0015 + (overall / 100) * 0.0015, note: "Serialised identifiers make diversion visible." },
  ];
  const total = cases.reduce((s, c2) => s + c2.pct, 0) * revenue;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 16 }}>
        <Card>
          <Eyebrow>Business case model</Eyebrow>
          <H2 style={{ marginTop: 4 }}>Quantified annual value at your readiness</H2>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 14, flexWrap: "wrap" }}>
            <span style={{ fontFamily: FONT_B, fontSize: 13, color: C.slate }}>Annual revenue</span>
            <input
              type="range" min={5000000} max={200000000} step={5000000} value={revenue}
              onChange={(e) => setRevenue(Number(e.target.value))}
              style={{ flex: 1, minWidth: 160, accentColor: C.navy }}
            />
            <span style={{ fontFamily: FONT_M, fontSize: 14, fontWeight: 700, color: C.navy }}>{fmtSGD(revenue)}</span>
          </div>
          <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 12 }}>
            {cases.map((c2, i) => (
              <div key={i}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontFamily: FONT_B, fontSize: 13, fontWeight: 600, color: C.ink }}>{c2.name}</span>
                  <span style={{ fontFamily: FONT_M, fontSize: 12.5, fontWeight: 700, color: C.green }}>{fmtSGD(c2.pct * revenue)}/yr</span>
                </div>
                <Bar pct={(c2.pct / 0.009) * 100} color={C.sky} h={7} />
                <div style={{ fontFamily: FONT_B, fontSize: 11.5, color: C.slate, marginTop: 3 }}>{c2.note}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 16, padding: "14px 16px", background: C.greenSoft, borderRadius: 10, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: FONT_B, fontSize: 13.5, fontWeight: 700, color: C.ink }}>Total modelled value</span>
            <span style={{ fontFamily: FONT_D, fontSize: 24, fontWeight: 800, color: C.green }}>{fmtSGD(total)}<span style={{ fontSize: 13, color: C.slate }}> / yr</span></span>
          </div>
          <div style={{ fontFamily: FONT_B, fontSize: 11, color: C.faint, marginTop: 8 }}>
            Assumption-based model for scoping. Coefficients calibrate against sector benchmarks during POC; every figure traces to an editable assumption.
          </div>
        </Card>

        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <Eyebrow>Digital Product Passport</Eyebrow>
              <H2 style={{ marginTop: 4 }}>EU DPP gap check</H2>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontFamily: FONT_D, fontSize: 30, fontWeight: 800, color: statusOf(dppScore).c }}>{dppScore}%</div>
              <div style={{ fontFamily: FONT_M, fontSize: 10, color: C.faint, letterSpacing: 0.8 }}>DPP READY</div>
            </div>
          </div>
          <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 7 }}>
            {dppMet.map((it) => {
              const s = statusOf(it.s);
              return (
                <div key={it.id} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "8px 10px", background: C.bg, borderRadius: 8 }}>
                  <span style={{ width: 9, height: 9, borderRadius: 3, background: s.c, marginTop: 4, flexShrink: 0 }} />
                  <span style={{ fontFamily: FONT_B, fontSize: 12.5, color: C.ink, lineHeight: 1.45 }}>{it.label}</span>
                </div>
              );
            })}
          </div>
          <div style={{ fontFamily: FONT_B, fontSize: 12, color: C.slate, marginTop: 10, lineHeight: 1.5 }}>
            EU DPP requirements phase in from 2027 (batteries first, textiles and consumer goods following). Items above inherit their status from your live readiness assessment — closing migration gaps closes DPP gaps.
          </div>
        </Card>
      </div>
    </div>
  );
}

/* -------- Auto-Discovery: document upload → extracted system inventory → pre-filled assessment -------- */

const SAMPLE_DOC = `MERIDIAN FOODS PTE LTD — IT SYSTEMS INVENTORY (extract from annual IT audit, FY2025/26)

1. RETAIL & POINT OF SALE
- POS software: RetailPro NXT v9.2 (vendor: Axion Retail Systems). Supports GTIN lookup at checkout. Vendor roadmap discussion on 2D symbology support started Mar 2026, no committed dates.
- Checkout scanners: 14 lanes across 2 outlets. 9x Zebra DS2208 (2D imager), 5x legacy Motorola LS2208 (1D laser only). Replacement budget not yet approved.

2. ERP & MASTER DATA
- ERP: SAP Business One 10.0, hosted on AWS Singapore. Item master carries internal SKU + GTIN-13 field. Batch numbers stored in free-text remarks field; expiry dates only tracked for chilled category.
- Product master data maintained in ERP, but marketing keeps a parallel Excel product catalogue (ingredients, claims, certifications) on SharePoint.

3. WAREHOUSE
- WMS: in-house module within SAP B1 + HighJump lite for the Tuas DC.
- Handhelds: 22x Honeywell CT45 (2D-capable, deployed 2024).
- Pallet labelling: GS1-128 with SSCC applied for NTUC FairPrice and Sheng Siong shipments only. Other customers receive plain carton labels.
- Partner data exchange: EDI (ORDERS/DESADV) with 2 major retailers via SPS Commerce. All other partners via email + Excel.

4. PACKAGING & ARTWORK
- Artwork managed by external agency (BrandWorks SG). Typical change cycle 8–10 weeks including print proofs.
- No 2D codes on packaging. One QR pilot ran in 2024 for a promo campaign (marketing URL, not GS1 Digital Link), discontinued.
- Barcode verification: never formally graded; occasional scan-fail complaints from one retailer on matte film packs.

5. PRODUCT INFORMATION & E-COMMERCE
- No dedicated PIM. Shopify Plus stores consumer content for D2C; retailer portals (FairPrice supplier hub) updated manually.
- No GDSN participation. GS1 SG membership active (GTIN licence 888 88712).
- No Digital Link resolver.

6. ORGANISATION
- Digital transformation manager (Wei Ling T.) appointed Q1 2026, reports to COO. 2D migration named in FY27 strategy paper; budget envelope pending board approval Aug 2026.
- No formal GS1 standards training completed. Two warehouse supervisors attended a GS1 SG intro webinar.`;

const CANNED_EXTRACTION = {
  summary:
    "Meridian runs a mid-maturity estate: modern 2D-capable warehouse handhelds and partial imager coverage at POS, but batch data lives in free-text, product content is scattered across Shopify and spreadsheets, artwork cycles run 8–10 weeks through an agency, and there is no resolver, GDSN participation, or formal GS1 training. Strongest foundations: SSCC labelling for two anchor retailers and an appointed transformation lead.",
  systems: [
    { name: "RetailPro NXT v9.2 (Axion)", category: "POS software", status: "partial", detail: "GTIN lookup only; 2D roadmap in discussion, no dates" },
    { name: "Zebra DS2208 ×9 / Motorola LS2208 ×5", category: "POS scanners", status: "partial", detail: "9 of 14 lanes 2D-capable; 5 laser-only lanes" },
    { name: "SAP Business One 10.0", category: "ERP", status: "partial", detail: "GTIN-13 field present; batch in free-text, expiry chilled-only" },
    { name: "SharePoint Excel catalogue", category: "Master data (shadow)", status: "blocked", detail: "Parallel marketing catalogue outside governance" },
    { name: "SAP B1 WMS + HighJump lite", category: "WMS", status: "partial", detail: "SSCC/GS1-128 for 2 retailers only; EDI via SPS Commerce" },
    { name: "Honeywell CT45 ×22", category: "Warehouse handhelds", status: "ready", detail: "2D-capable fleet, deployed 2024" },
    { name: "BrandWorks SG (agency)", category: "Artwork workflow", status: "blocked", detail: "8–10 week change cycle; no grading; scan-fail complaints on matte film" },
    { name: "Shopify Plus + retailer portals", category: "Product information", status: "blocked", detail: "No PIM, no GDSN, no Digital Link resolver; manual portal entry" },
  ],
  answers: [
    { questionId: "pos1", optionIndex: 1, confidence: "high", evidence: "9x Zebra DS2208 (2D imager), 5x legacy Motorola LS2208 (1D laser only)" },
    { questionId: "pos2", optionIndex: 1, confidence: "high", evidence: "Supports GTIN lookup at checkout" },
    { questionId: "pos3", optionIndex: 1, confidence: "high", evidence: "Vendor roadmap discussion on 2D symbology support started Mar 2026, no committed dates" },
    { questionId: "erp1", optionIndex: 1, confidence: "high", evidence: "Batch numbers stored in free-text remarks field; expiry dates only tracked for chilled category" },
    { questionId: "erp2", optionIndex: 1, confidence: "high", evidence: "marketing keeps a parallel Excel product catalogue on SharePoint" },
    { questionId: "erp3", optionIndex: 1, confidence: "medium", evidence: "expiry dates only tracked for chilled category" },
    { questionId: "wms1", optionIndex: 0, confidence: "high", evidence: "22x Honeywell CT45 (2D-capable, deployed 2024)" },
    { questionId: "wms2", optionIndex: 1, confidence: "high", evidence: "SSCC applied for NTUC FairPrice and Sheng Siong shipments only" },
    { questionId: "wms3", optionIndex: 1, confidence: "high", evidence: "EDI (ORDERS/DESADV) with 2 major retailers via SPS Commerce" },
    { questionId: "pkg1", optionIndex: 2, confidence: "high", evidence: "No 2D codes on packaging… QR pilot discontinued (marketing URL, not GS1 Digital Link)" },
    { questionId: "pkg2", optionIndex: 1, confidence: "high", evidence: "Typical change cycle 8–10 weeks including print proofs" },
    { questionId: "pkg3", optionIndex: 2, confidence: "high", evidence: "never formally graded; occasional scan-fail complaints on matte film packs" },
    { questionId: "pim1", optionIndex: 1, confidence: "high", evidence: "No dedicated PIM. Shopify Plus stores consumer content for D2C" },
    { questionId: "pim2", optionIndex: 2, confidence: "high", evidence: "No Digital Link resolver" },
    { questionId: "pim3", optionIndex: 1, confidence: "high", evidence: "No GDSN participation… retailer portals updated manually" },
    { questionId: "org1", optionIndex: 1, confidence: "medium", evidence: "budget envelope pending board approval Aug 2026" },
    { questionId: "org2", optionIndex: 1, confidence: "medium", evidence: "No formal GS1 standards training… two supervisors attended an intro webinar" },
    { questionId: "org3", optionIndex: 1, confidence: "medium", evidence: "Digital transformation manager appointed Q1 2026" },
  ],
};

function questionCatalog() {
  return DOMAINS.flatMap((d) =>
    d.questions.map((q) => ({
      id: q.id,
      domain: d.name,
      text: q.text,
      options: q.options.map((o, i) => ({ index: i, label: o.label })),
    }))
  );
}

function fileToBase64(file) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result.split(",")[1]);
    r.onerror = () => rej(new Error("Read failed"));
    r.readAsDataURL(file);
  });
}
function fileToText(file) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = () => rej(new Error("Read failed"));
    r.readAsText(file);
  });
}

const STATUS_META = {
  ready: { c: C.green, soft: C.greenSoft, t: "2D-ready" },
  partial: { c: C.amber, soft: C.amberSoft, t: "Partial" },
  blocked: { c: C.red, soft: C.redSoft, t: "Blocked" },
  unknown: { c: C.slate, soft: "#EDF1F7", t: "Unknown" },
};
const CONF_META = {
  high: { c: C.green, soft: C.greenSoft },
  medium: { c: C.amber, soft: C.amberSoft },
  low: { c: C.slate, soft: "#EDF1F7" },
};

function DiscoverTab({ answers, setAnswers, setEvidence, goTo }) {
  const [files, setFiles] = useState([]);
  const [phase, setPhase] = useState("idle"); // idle | busy | review | error
  const [result, setResult] = useState(null);
  const [source, setSource] = useState("");
  const [selected, setSelected] = useState({});
  const [errMsg, setErrMsg] = useState("");
  const inputRef = useRef(null);
  const qcat = useMemo(questionCatalog, []);

  const beginReview = (res, src) => {
    // keep only proposals that map to a real question/option
    const valid = (res.answers || []).filter((a) => {
      const q = qcat.find((x) => x.id === a.questionId);
      return q && a.optionIndex >= 0 && a.optionIndex < q.options.length;
    });
    const sel = {};
    valid.forEach((a) => (sel[a.questionId] = a.confidence !== "low"));
    setResult({ ...res, answers: valid });
    setSelected(sel);
    setSource(src);
    setPhase("review");
  };

  const runExtraction = async (contentParts, src, fallback) => {
    setPhase("busy");
    setErrMsg("");
    try {
      const res = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text:
                "You extract IT system inventory from corporate documents to assess GS1 2D barcode migration readiness. Respond ONLY with valid JSON, no preamble, no markdown fences. Schema: {\"summary\": string (2-3 sentences), \"systems\": [{\"name\", \"category\", \"status\": one of ready|partial|blocked|unknown (2D-readiness), \"detail\": short string}], \"answers\": [{\"questionId\", \"optionIndex\": integer, \"confidence\": one of high|medium|low, \"evidence\": short verbatim quote from the document}]}. Only propose an answer when the document contains supporting evidence; omit questions with no evidence. Question catalog: " +
                JSON.stringify(qcat),
            }],
          },
          contents: [{ role: "user", parts: contentParts }],
          generationConfig: { maxOutputTokens: 3072, responseMimeType: "application/json" },
        }),
      });
      const data = await res.json();
      const text = (data.candidates?.[0]?.content?.parts || []).map((b) => b.text || "").join("\n");
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      beginReview(parsed, src);
    } catch (e) {
      if (fallback) {
        beginReview(fallback, src + " (offline demo extraction)");
      } else {
        setErrMsg("Extraction failed — the document could not be analysed. Check connectivity and try again, or use the sample inventory to see the flow.");
        setPhase("error");
      }
    }
  };

  const analyseFiles = async () => {
    if (!files.length) return;
    const parts = [];
    for (const f of files) {
      if (f.type === "application/pdf") {
        parts.push({ inlineData: { mimeType: "application/pdf", data: await fileToBase64(f) } });
      } else if (f.type.startsWith("image/")) {
        parts.push({ inlineData: { mimeType: f.type, data: await fileToBase64(f) } });
      } else {
        const t = await fileToText(f);
        parts.push({ text: `--- FILE: ${f.name} ---\n${t.slice(0, 30000)}` });
      }
    }
    parts.push({ text: "Extract the system inventory and propose assessment answers per the schema." });
    runExtraction(parts, files.map((f) => f.name).join(", "), null);
  };

  const analyseSample = () => {
    runExtraction(
      [
        { text: "--- FILE: meridian-it-inventory-fy2526.txt ---\n" + SAMPLE_DOC },
        { text: "Extract the system inventory and propose assessment answers per the schema." },
      ],
      "meridian-it-inventory-fy2526.txt (sample)",
      CANNED_EXTRACTION
    );
  };

  const applySelected = () => {
    const chosen = result.answers.filter((a) => selected[a.questionId]);
    const nextAnswers = { ...answers };
    const ev = {};
    chosen.forEach((a) => {
      nextAnswers[a.questionId] = a.optionIndex;
      ev[a.questionId] = { confidence: a.confidence, evidence: a.evidence, source: source };
    });
    setAnswers(nextAnswers);
    setEvidence((prev) => ({ ...prev, ...ev }));
    goTo("assess");
  };

  const qById = (id) => qcat.find((x) => x.id === id);
  const selCount = result ? result.answers.filter((a) => selected[a.questionId]).length : 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {phase !== "review" && (
        <Card pad={28}>
          <Eyebrow>Auto-discovery</Eyebrow>
          <H2 style={{ marginTop: 4 }}>Drop in what you already have — skip the questionnaire</H2>
          <div style={{ fontFamily: FONT_B, fontSize: 13.5, color: C.slate, marginTop: 6, maxWidth: 680, lineHeight: 1.6 }}>
            Upload IT audit reports, system inventories, vendor contracts, or architecture docs (PDF, image, TXT/CSV).
            The AI reads them, builds your system inventory, and pre-fills the readiness assessment — every proposed
            answer carries a verbatim evidence quote you review before it's applied. Nothing changes without your sign-off.
          </div>

          <div
            onClick={() => phase !== "busy" && inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (phase !== "busy") setFiles([...files, ...Array.from(e.dataTransfer.files)]);
            }}
            style={{
              marginTop: 20, border: `2px dashed ${files.length ? C.navy : C.line}`, borderRadius: 14,
              padding: "36px 24px", textAlign: "center", cursor: phase === "busy" ? "default" : "pointer",
              background: files.length ? C.skySoft : C.bg,
            }}
          >
            <input
              ref={inputRef} type="file" multiple accept=".pdf,.txt,.csv,.md,image/*" style={{ display: "none" }}
              onChange={(e) => setFiles([...files, ...Array.from(e.target.files)])}
            />
            {files.length === 0 ? (
              <>
                <div style={{ fontFamily: FONT_D, fontWeight: 700, fontSize: 15, color: C.ink }}>Drag documents here or click to browse</div>
                <div style={{ fontFamily: FONT_M, fontSize: 11.5, color: C.faint, marginTop: 6 }}>PDF · PNG/JPG · TXT · CSV — processed in-session, not stored</div>
              </>
            ) : (
              <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
                {files.map((f, i) => (
                  <span key={i} style={{ fontFamily: FONT_M, fontSize: 12, background: "#fff", border: `1px solid ${C.line}`, borderRadius: 8, padding: "6px 10px", color: C.ink }}>
                    {f.name}
                    <button onClick={(e) => { e.stopPropagation(); setFiles(files.filter((_, j) => j !== i)); }} style={{ marginLeft: 8, border: "none", background: "none", color: C.slate, cursor: "pointer" }}>✕</button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: "flex", gap: 12, marginTop: 18, alignItems: "center", flexWrap: "wrap" }}>
            <button
              onClick={analyseFiles} disabled={!files.length || phase === "busy"}
              style={{ background: files.length && phase !== "busy" ? C.orange : C.line, color: "#fff", border: "none", borderRadius: 10, padding: "12px 22px", fontFamily: FONT_D, fontWeight: 700, fontSize: 14, cursor: files.length && phase !== "busy" ? "pointer" : "default" }}
            >
              {phase === "busy" ? "Reading documents…" : "Analyse documents"}
            </button>
            <span style={{ fontFamily: FONT_M, fontSize: 11.5, color: C.faint }}>or</span>
            <button
              onClick={analyseSample} disabled={phase === "busy"}
              style={{ background: "#fff", color: C.navy, border: `1.5px solid ${C.navy}`, borderRadius: 10, padding: "11px 20px", fontFamily: FONT_D, fontWeight: 600, fontSize: 13.5, cursor: phase === "busy" ? "default" : "pointer" }}
            >
              Try with sample IT inventory
            </button>
            {phase === "busy" && (
              <span style={{ fontFamily: FONT_B, fontSize: 12.5, color: C.slate }}>
                Extracting systems, matching against 18 readiness questions, quoting evidence…
              </span>
            )}
          </div>
          {phase === "error" && (
            <div style={{ marginTop: 14, padding: "12px 16px", background: C.redSoft, borderRadius: 10, fontFamily: FONT_B, fontSize: 13, color: C.red }}>
              {errMsg}
            </div>
          )}
        </Card>
      )}

      {phase === "review" && result && (
        <>
          <Card style={{ borderLeft: `4px solid ${C.orange}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
              <div style={{ maxWidth: 720 }}>
                <Eyebrow color={C.orange}>Extraction complete · {source}</Eyebrow>
                <div style={{ fontFamily: FONT_B, fontSize: 13.5, color: C.ink, marginTop: 8, lineHeight: 1.6 }}>{result.summary}</div>
              </div>
              <button
                onClick={() => { setPhase("idle"); setResult(null); setFiles([]); }}
                style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 8, padding: "8px 14px", fontFamily: FONT_M, fontSize: 12, color: C.slate, cursor: "pointer" }}
              >
                ↺ Start over
              </button>
            </div>
          </Card>

          <Card>
            <Eyebrow>Detected system inventory · {result.systems.length} systems</Eyebrow>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 10, marginTop: 12 }}>
              {result.systems.map((s, i) => {
                const m = STATUS_META[s.status] || STATUS_META.unknown;
                return (
                  <div key={i} style={{ padding: "12px 14px", background: C.bg, borderRadius: 10, borderLeft: `3px solid ${m.c}` }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                      <span style={{ fontFamily: FONT_B, fontSize: 13, fontWeight: 700, color: C.ink }}>{s.name}</span>
                      <Pill text={m.t} color={m.c} soft={m.soft} />
                    </div>
                    <div style={{ fontFamily: FONT_M, fontSize: 10.5, color: C.faint, marginTop: 3, letterSpacing: 0.5, textTransform: "uppercase" }}>{s.category}</div>
                    <div style={{ fontFamily: FONT_B, fontSize: 12, color: C.slate, marginTop: 5, lineHeight: 1.45 }}>{s.detail}</div>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
              <div>
                <Eyebrow>Proposed assessment answers · {result.answers.length} of 18 questions matched</Eyebrow>
                <div style={{ fontFamily: FONT_B, fontSize: 12.5, color: C.slate, marginTop: 4 }}>
                  Untick anything you disagree with — every proposal shows its source quote.
                </div>
              </div>
              <button
                onClick={applySelected} disabled={selCount === 0}
                style={{ background: selCount ? C.navy : C.line, color: "#fff", border: "none", borderRadius: 10, padding: "12px 22px", fontFamily: FONT_D, fontWeight: 700, fontSize: 14, cursor: selCount ? "pointer" : "default" }}
              >
                Apply {selCount} answers → Assessment
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 14 }}>
              {result.answers.map((a) => {
                const q = qById(a.questionId);
                const cm = CONF_META[a.confidence] || CONF_META.low;
                const on = !!selected[a.questionId];
                return (
                  <label
                    key={a.questionId}
                    style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "12px 14px", borderRadius: 10, border: `1.5px solid ${on ? C.navy : C.line}`, background: on ? "#fff" : C.bg, cursor: "pointer" }}
                  >
                    <input type="checkbox" checked={on} onChange={() => setSelected({ ...selected, [a.questionId]: !on })} style={{ marginTop: 3 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                        <span style={{ fontFamily: FONT_B, fontSize: 12.5, color: C.slate }}>
                          <span style={{ fontFamily: FONT_M, fontSize: 10.5, color: C.faint }}>{q.domain} · </span>{q.text}
                        </span>
                        <Pill text={a.confidence + " confidence"} color={cm.c} soft={cm.soft} />
                      </div>
                      <div style={{ fontFamily: FONT_B, fontSize: 13.5, fontWeight: 700, color: C.ink, marginTop: 5 }}>→ {q.options[a.optionIndex].label}</div>
                      <div style={{ fontFamily: FONT_M, fontSize: 11.5, color: C.slate, marginTop: 5, padding: "7px 10px", background: C.bg, borderRadius: 7, borderLeft: `2px solid ${cm.c}` }}>
                        "{a.evidence}"
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}

/* -------- AI Advisor -------- */
function AdvisorTab({ scores }) {
  const [msgs, setMsgs] = useState([
    {
      role: "assistant",
      text:
        "I'm your migration advisor, grounded in this organisation's live readiness data. Ask me anything — for example: \"What should we do in the next 90 days?\", \"How do I justify the budget to my CFO?\", or \"Which supplier should we escalate first?\"",
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);
  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), [msgs]);

  const send = async () => {
    if (!input.trim() || busy) return;
    const userMsg = { role: "user", text: input.trim() };
    const next = [...msgs, userMsg];
    setMsgs(next);
    setInput("");
    setBusy(true);
    const ctx = {
      overall: scores.overall,
      domains: scores.domains.map((d) => ({ name: d.name, score: d.score, weight: d.weight })),
      topGaps: scores.gaps.slice(0, 6).map((g) => ({ domain: g.domain, fix: g.fix, cost: g.cost })),
      monthsToSunrise: monthsTo2027(),
      partnerAvg: Math.round(SUPPLIERS.reduce((s, p) => s + p.readiness, 0) / SUPPLIERS.length),
      atRiskPartners: SUPPLIERS.filter((p) => p.risk === "high").map((p) => p.name),
    };
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 20000);
    try {
      const res = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text:
                "You are a 2D barcode migration advisor inside a GS1 Singapore readiness platform. Ground every answer in this live organisational context: " +
                JSON.stringify(ctx) +
                ". You advise on GS1 standards (GTIN, Digital Link, DataMatrix, GDSN, EPCIS, SSCC), Ambition 2027 sunrise planning, Digital Product Passport readiness, supplier coordination, and business-case building. Be concrete, reference the actual scores and gaps, keep answers under 200 words, plain prose, no markdown headers.",
            }],
          },
          contents: next.slice(-8).map((m) => ({ role: m.role === "user" ? "user" : "model", parts: [{ text: m.text }] })),
          generationConfig: { maxOutputTokens: 1024 },
        }),
      });
      if (!res.ok) throw new Error("Advisor request failed");
      const data = await res.json();
      const parts = data?.candidates?.[0]?.content?.parts;
      if (!Array.isArray(parts)) throw new Error("Unexpected advisor response");
      const text = parts.map((b) => (typeof b?.text === "string" ? b.text : "")).join("\n").trim();
      if (!text) throw new Error("Empty advisor response");
      setMsgs((m) => [...m, { role: "assistant", text }]);
    } catch (e) {
      setMsgs((m) => [...m, { role: "assistant", text: "Advisor unavailable right now — check connectivity and try again." }]);
    } finally {
      window.clearTimeout(timeoutId);
      setBusy(false);
    }
  };

  return (
    <Card style={{ display: "flex", flexDirection: "column", height: 560 }} pad={0}>
      <div style={{ padding: "16px 20px", borderBottom: `1px solid ${C.line}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <Eyebrow>AI migration advisor</Eyebrow>
          <div style={{ fontFamily: FONT_B, fontSize: 12.5, color: C.slate, marginTop: 3 }}>
            Answers are grounded in your live scores, gaps and partner data — verifiable against the Assessment tab.
          </div>
        </div>
        <Pill text={`context: ${scores.overall}/100 · ${scores.gaps.length} gaps`} color={C.navy} soft={C.skySoft} />
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: 20, display: "flex", flexDirection: "column", gap: 12, background: C.bg }}>
        {msgs.map((m, i) => (
          <div key={i} style={{ alignSelf: m.role === "user" ? "flex-end" : "flex-start", maxWidth: "78%" }}>
            <div
              style={{
                background: m.role === "user" ? C.navy : "#fff",
                color: m.role === "user" ? "#fff" : C.ink,
                border: m.role === "user" ? "none" : `1px solid ${C.line}`,
                borderRadius: 12,
                padding: "11px 14px",
                fontFamily: FONT_B,
                fontSize: 13.5,
                lineHeight: 1.55,
                whiteSpace: "pre-wrap",
              }}
            >
              {m.text}
            </div>
          </div>
        ))}
        {busy && <div style={{ fontFamily: FONT_M, fontSize: 12, color: C.slate }}>Analysing your readiness data…</div>}
        <div ref={endRef} />
      </div>
      <div style={{ padding: 14, borderTop: `1px solid ${C.line}`, display: "flex", gap: 10 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Ask about your migration — sequencing, budget, suppliers, DPP…"
          style={{ flex: 1, border: `1px solid ${C.line}`, borderRadius: 10, padding: "11px 14px", fontFamily: FONT_B, fontSize: 13.5, outline: "none" }}
        />
        <button onClick={send} disabled={busy} style={{ background: busy ? C.line : C.orange, color: "#fff", border: "none", borderRadius: 10, padding: "0 20px", fontFamily: FONT_D, fontWeight: 700, fontSize: 13.5, cursor: busy ? "default" : "pointer" }}>
          Ask
        </button>
      </div>
    </Card>
  );
}

/* ============================================================ APP */

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "discover", label: "Auto-Discover" },
  { id: "assess", label: "Assessment" },
  { id: "map", label: "Dependency Map" },
  { id: "path", label: "Pathways" },
  { id: "eco", label: "Ecosystem" },
  { id: "value", label: "Value & DPP" },
  { id: "ai", label: "AI Advisor" },
];

export default function App() {
  const [tab, setTab] = useState("overview");
  const [answers, setAnswers] = useState(DEFAULT_ANSWERS);
  const [evidence, setEvidence] = useState({});
  const [revenue, setRevenue] = useState(40000000);
  const [widgets, setWidgets] = useState({ domains: true, gaps: true, timeline: true, partners: true, value: true });
  const scores = useMemo(() => computeScores(answers), [answers]);

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: FONT_B }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700;800&family=IBM+Plex+Mono:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        button:focus-visible, input:focus-visible { outline: 2px solid ${C.sky}; outline-offset: 2px; }
        @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
        input[type=range]::-webkit-slider-thumb { cursor: pointer; }
      `}</style>

      {/* Top bar */}
      <div style={{ background: C.navy, padding: "0 24px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", alignItems: "center", gap: 20, height: 62, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <BrandMark />
            <div>
              <div style={{ fontFamily: FONT_D, fontWeight: 800, fontSize: 16, color: "#fff", letterSpacing: 0.2 }}>TRANSITION·2D</div>
              <div style={{ fontFamily: FONT_M, fontSize: 9.5, color: "#8FA6CC", letterSpacing: 1.4 }}>PRODUCT INFORMATION INTELLIGENCE</div>
            </div>
          </div>
          <div style={{ flex: 1 }} />
          <div style={{ fontFamily: FONT_M, fontSize: 11, color: "#8FA6CC" }}>
            Meridian Foods Pte Ltd · <span style={{ color: "#fff" }}>Retail & Consumer Goods</span> · SG
          </div>
        </div>
      </div>

      {/* Tab nav */}
      <div style={{ background: "#fff", borderBottom: `1px solid ${C.line}`, padding: "0 24px", position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", gap: 4, overflowX: "auto" }}>
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                background: "none",
                border: "none",
                borderBottom: `3px solid ${tab === t.id ? C.orange : "transparent"}`,
                padding: "14px 14px 11px",
                fontFamily: FONT_D,
                fontWeight: tab === t.id ? 700 : 500,
                fontSize: 13.5,
                color: tab === t.id ? C.ink : C.slate,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "22px 24px 60px" }}>
        {tab === "overview" && <OverviewTab scores={scores} answers={answers} widgets={widgets} setWidgets={setWidgets} revenue={revenue} goTo={setTab} />}
        {tab === "discover" && <DiscoverTab answers={answers} setAnswers={setAnswers} setEvidence={setEvidence} goTo={setTab} />}
        {tab === "assess" && <AssessTab answers={answers} setAnswers={setAnswers} scores={scores} evidence={evidence} />}
        {tab === "map" && <MapTab scores={scores} />}
        {tab === "path" && <PathwaysTab scores={scores} />}
        {tab === "eco" && <EcoTab />}
        {tab === "value" && <ValueTab scores={scores} revenue={revenue} setRevenue={setRevenue} />}
        {tab === "ai" && <AdvisorTab scores={scores} />}
        <div style={{ marginTop: 28, textAlign: "center", fontFamily: FONT_M, fontSize: 10.5, color: C.faint, letterSpacing: 0.6 }}>
          MVP prototype · IMDA OIP Call 29 · GS1 Singapore challenge — demo data, assumption-based models
        </div>
      </div>
    </div>
  );
}
