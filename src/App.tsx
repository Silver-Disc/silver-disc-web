import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import * as THREE from 'three';

// ============================================================================
// TYPES & DATA MODELS
// ============================================================================

interface WorkflowStory {
  id: string;
  category: string;
  title: string;
  summary: string;
  whereItStarted: string;
  whatWasPutInPlace: string;
  humanDifference: string;
  tags: string[];
  plateVariant: number;
}

interface DeliverableItem {
  name: string;
  detail: string;
}

interface ServicePillar {
  id: 'revenue' | 'operations' | 'brand';
  code: string;
  division: string;
  title: string;
  description: string;
  outcome: string;
  deliverables: DeliverableItem[];
  architectureNodes: { step: string; label: string; note: string }[];
}

interface ProcessStage {
  number: string;
  title: string;
  description: string;
  artifact: string;
}

// 10 Illustrative Workflow Scenarios (Strictly non-fabricated, no invented clients or metrics)
const WORKFLOW_STORIES: WorkflowStory[] = [
  {
    id: 'story-01',
    category: 'Field Note 01 · Inbound & Follow-Up',
    title: 'The Unanswered Enquiry',
    summary: 'Web forms, phone calls, and direct messages were landing in separate inboxes with no clear owner, leaving warm prospects waiting days for a reply.',
    whereItStarted: 'Enquiries arrived across a website contact form, a shared info inbox, and missed mobile calls during site visits. Nobody knew who had replied or what had been promised.',
    whatWasPutInPlace: 'A unified intake pipeline that routes every form, message, and missed call into one structured board, sends an immediate human-toned acknowledgement, and assigns a single clear owner.',
    humanDifference: 'Prospects feel heard within moments without anyone having to interrupt client work or manually copy details between tabs.',
    tags: ['Lead Capture', 'CRM Routing', 'Missed-Call Recovery'],
    plateVariant: 0
  },
  {
    id: 'story-02',
    category: 'Field Note 02 · Quoting & Proposals',
    title: 'From Notes to Proposal',
    summary: 'Scoping calls were documented in scattered notebooks, turning every quote into a slow, repetitive formatting exercise.',
    whereItStarted: 'After each discovery call, senior staff spent evenings rebuilding scope documents from scratch, delaying proposals while momentum cooled.',
    whatWasPutInPlace: 'Structured intake fields inside the CRM that populate clean, brand-consistent proposal templates and notify the team the moment a document is reviewed.',
    humanDifference: 'Proposals go out while the conversation is still fresh, and leadership regains quiet evenings instead of wrestling with document layout.',
    tags: ['Quotation Workflows', 'CRM Stages', 'Document Systems'],
    plateVariant: 1
  },
  {
    id: 'story-03',
    category: 'Field Note 03 · Client Retention',
    title: 'Quiet Accounts Re-Engaged',
    summary: 'Past customers who needed periodic service or renewal were forgotten because the team was consumed by daily firefighting.',
    whereItStarted: 'Completed projects sat archived in spreadsheets with no reminder cadence, forcing the business to constantly hunt for brand-new leads.',
    whatWasPutInPlace: 'A calm, calendar-aware rebooking workflow that surfaces past clients at natural check-in intervals with pre-drafted personal outreach.',
    humanDifference: 'Repeat conversations happen naturally on schedule, turning silent past relationships into steady, predictable work.',
    tags: ['Dormant-Client Rebooking', 'Lifecycle Cadence', 'Pipeline Visibility'],
    plateVariant: 2
  },
  {
    id: 'story-04',
    category: 'Field Note 04 · Brand & Web Clarity',
    title: 'Outgrowing the Patchwork Site',
    summary: 'A capable operational business was still represented by an outdated template site that buried what they actually did.',
    whereItStarted: 'Years of bolted-on pages, inconsistent visuals, and vague headlines forced the sales team to re-explain the company from zero on every call.',
    whatWasPutInPlace: 'Meancore by Silver Disc stripped the positioning back to plain language, built a disciplined visual identity, and launched an editorial website wired directly to the CRM.',
    humanDifference: 'Visitors understand the value immediately and arrive at the first conversation already aligned with how the team works.',
    tags: ['Brand Identity', 'Editorial Web', 'Meancore'],
    plateVariant: 3
  },
  {
    id: 'story-05',
    category: 'Field Note 05 · Internal Hand-Offs',
    title: 'When Sales Hands Over to Delivery',
    summary: 'Closed deals frequently stalled at kick-off because context lived in email threads rather than a shared operational record.',
    whereItStarted: 'Delivery teams had to ask clients questions they had already answered during the sales process, creating friction on day one.',
    whatWasPutInPlace: 'An automated stage transition that locks agreed scope, creates the delivery workspace, generates onboarding tasks, and briefs the team automatically.',
    humanDifference: 'Clients experience a seamless transition from first call to active delivery, and internal teams start with complete clarity.',
    tags: ['Process Automation', 'Hand-Off Routines', 'Operational SOPs'],
    plateVariant: 4
  },
  {
    id: 'story-06',
    category: 'Field Note 06 · Practical AI Triage',
    title: 'Sorting Signal from Noise',
    summary: 'High-volume operational inboxes mixed urgent client requests with routine questions and supplier updates.',
    whereItStarted: 'Staff spent the first two hours of every morning reading, tagging, and forwarding messages before any real work began.',
    whatWasPutInPlace: 'A human-supervised AI classification layer that categorises incoming requests, drafts responses grounded in approved company documentation, and flags urgent items.',
    humanDifference: 'The team reviews and approves clear drafts in minutes rather than starting every day buried in triage.',
    tags: ['Practical AI', 'Knowledge Assistant', 'Human-Supervised'],
    plateVariant: 5
  },
  {
    id: 'story-07',
    category: 'Field Note 07 · Leadership Visibility',
    title: 'Seeing the Pipeline Without Chasing',
    summary: 'Weekly status meetings were spent asking everyone where deals stood instead of making decisions.',
    whereItStarted: 'Pipeline health was guessed from gut feeling and manual spreadsheet updates compiled right before Monday meetings.',
    whatWasPutInPlace: 'A live operational dashboard reflecting real stage progression, stalled deals, and team workload directly from daily CRM activity.',
    humanDifference: 'Leadership sees truth at a glance, and team check-ins shift from status interrogation to solving real bottlenecks.',
    tags: ['Visibility Dashboards', 'Pipeline Reporting', 'Decision Clarity'],
    plateVariant: 6
  },
  {
    id: 'story-08',
    category: 'Field Note 08 · Visual & Campaign Direction',
    title: 'Coherent Presence Across Channels',
    summary: 'Product photography, social announcements, and sales decks looked like they came from three different companies.',
    whereItStarted: 'Ad-hoc graphics and inconsistent templates diluted trust whenever prospective partners researched the business.',
    whatWasPutInPlace: 'A unified visual system, art-directed product imagery, and modular communication templates governed by clear typographic rules.',
    humanDifference: 'Every customer touchpoint carries the same quiet authority, reducing the friction of earning trust.',
    tags: ['Creative Direction', 'Visual System', 'Meancore'],
    plateVariant: 7
  },
  {
    id: 'story-09',
    category: 'Field Note 09 · Administrative Relief',
    title: 'Ending Double Data Entry',
    summary: 'Customer details were typed manually into forms, accounting tools, project trackers, and messaging apps.',
    whereItStarted: 'Every new engagement required six repetitive manual updates, introducing typos and silent sync failures.',
    whatWasPutInPlace: 'Event-driven integrations connecting intake forms, CRM records, invoicing, and team notifications from a single source of truth.',
    humanDifference: 'Data is entered once accurately, freeing operational staff to focus on client care instead of clerical repair.',
    tags: ['System Integrations', 'Admin Automation', 'Data Integrity'],
    plateVariant: 8
  },
  {
    id: 'story-10',
    category: 'Field Note 10 · Unified Brand-to-Revenue',
    title: 'One Spine, Inside and Out',
    summary: 'A growing service firm needed both a sharper market presence and the internal machinery to handle the resulting demand.',
    whereItStarted: 'Marketing efforts were paused because internal follow-up was already stretched, while the brand no longer matched the calibre of their work.',
    whatWasPutInPlace: 'A coordinated build pairing Meancore brand and web architecture on the outside with Silver Disc CRM, routing, and automation on the inside.',
    humanDifference: 'Growth stops feeling chaotic because the external promise and internal capacity are built together.',
    tags: ['Brand-to-Revenue', 'Unified Architecture', 'Silver Disc + Meancore'],
    plateVariant: 9
  }
];

const SERVICE_PILLARS: ServicePillar[] = [
  {
    id: 'revenue',
    code: 'Pillar A',
    division: 'Silver Disc · Core Systems',
    title: 'Revenue and Sales Systems',
    description: 'We replace leaky inboxes and forgotten follow-ups with structured, transparent sales infrastructure built around how your team actually sells.',
    outcome: 'Clear ownership, timely follow-up and visibility across the sales process.',
    deliverables: [
      { name: 'Lead capture and CRM setup', detail: 'Clean data architecture, custom properties, and disciplined pipeline architecture tailored to your sales cycle.' },
      { name: 'Contact and pipeline configuration', detail: 'Explicit deal stages with clear entry and exit criteria so every opportunity has an accountable owner.' },
      { name: 'Form, call and messaging enquiry routing', detail: 'Instant capture and assignment from website forms, WhatsApp, email, and inbound phone lines.' },
      { name: 'Sales follow-up automation', detail: 'Timely, human-written reminders and task triggers that prevent warm conversations from going cold.' },
      { name: 'Missed-call recovery', detail: 'Immediate automated text acknowledgement when a call goes unanswered so callers do not move on to the next option.' },
      { name: 'Quotation workflows', detail: 'Streamlined scoping-to-proposal generation with clear approval steps and status tracking.' },
      { name: 'Dormant-client rebooking', detail: 'Structured check-in cadences that bring past clients back into conversation without manual list scrubbing.' },
      { name: 'Sales visibility dashboards & conversion reporting', detail: 'Honest, uncluttered views of stage velocity, response times, and bottlenecks.' }
    ],
    architectureNodes: [
      { step: '01', label: 'Unified Intake', note: 'Web, phone & messaging captured once' },
      { step: '02', label: 'Instant Response', note: 'Sub-minute acknowledgement & routing' },
      { step: '03', label: 'Disciplined Pipeline', note: 'Clear stage ownership & follow-up' },
      { step: '04', label: 'Live Visibility', note: 'Conversion & bottleneck reporting' }
    ]
  },
  {
    id: 'operations',
    code: 'Pillar B',
    division: 'Silver Disc · Core Systems',
    title: 'Operations and AI Automation',
    description: 'We audit repetitive internal routines, connect disconnected tools, and deploy practical, human-supervised AI where it genuinely saves hours.',
    outcome: 'Less duplicate work, cleaner hand-offs and more dependable routines.',
    deliverables: [
      { name: 'Business process & administrative automation', detail: 'Eliminate repetitive status updates, file creation, and manual scheduling across departments.' },
      { name: 'Approvals and data entry workflows', detail: 'Structured sign-off paths that keep records accurate without chasing signatures in chat threads.' },
      { name: 'CRM, forms, spreadsheets and communication integrations', detail: 'Reliable two-way synchronisation between the tools your team already relies on.' },
      { name: 'Practical AI workflows', detail: 'Focused classification, extraction, and drafting tasks bounded by clear rules and human sign-off.' },
      { name: 'Internal knowledge assistants', detail: 'Searchable assistants grounded strictly in your company SOPs, policies, and technical documentation.' },
      { name: 'Human-supervised inquiry handling', detail: 'AI-assisted triage that prepares context and draft replies for rapid team review.' },
      { name: 'Operational audits, SOP documentation & team training', detail: 'Clear written playbooks and hands-on sessions so your people own the system confidently.' }
    ],
    architectureNodes: [
      { step: '01', label: 'Workflow Audit', note: 'Map actual hand-offs & friction points' },
      { step: '02', label: 'System Bridge', note: 'Connect CRM, docs, ops & comms' },
      { step: '03', label: 'Supervised AI', note: 'Grounded triage & draft preparation' },
      { step: '04', label: 'Team Ownership', note: 'SOP playbooks & live training' }
    ]
  },
  {
    id: 'brand',
    code: 'Pillar C',
    division: 'Meancore by Silver Disc',
    title: 'Brand and Digital Experience',
    description: 'Delivered through Meancore by Silver Disc. We shape how customers perceive, understand, and interact with your business—with restraint and editorial clarity.',
    outcome: 'A clearer identity and a better customer-facing experience.',
    deliverables: [
      { name: 'Brand strategy, positioning and naming', detail: 'Define what makes your company distinct in plain, defensible language.' },
      { name: 'Verbal and visual identity', detail: 'Cohesive marks, typographic systems, tone of voice, and brand guidelines built to endure.' },
      { name: 'Creative direction & communication design', detail: 'Disciplined art direction across presentations, print collateral, and digital touchpoints.' },
      { name: 'Advertising, photography, video & motion production', detail: 'Purposeful visual storytelling, 3D product renders, and motion graphics without decorative clutter.' },
      { name: 'Websites, UI/UX, landing pages & e-commerce interfaces', detail: 'Fast, responsive, conversion-aware digital experiences engineered to connect cleanly to your backend.' }
    ],
    architectureNodes: [
      { step: '01', label: 'Positioning', note: 'Plain-language clarity & verbal spine' },
      { step: '02', label: 'Visual Identity', note: 'Marks, typography & grid discipline' },
      { step: '03', label: 'Production', note: 'Web craft, 3D, motion & film' },
      { step: '04', label: 'Connected Launch', note: 'Wired directly into Silver Disc CRM' }
    ]
  }
];

const STARTING_POINTS = [
  {
    code: 'A',
    title: 'Lead & CRM Kickstart',
    division: 'Silver Disc',
    summary: 'For teams losing momentum between initial enquiry, quote, and follow-up. Establishes clean intake routing, pipeline stages, and missed-call recovery.'
  },
  {
    code: 'B',
    title: 'Brand & Website Sprint',
    division: 'meancore by Silver Disc',
    summary: 'For established businesses whose external identity no longer reflects their calibre. Delivers sharp positioning, visual system, and an editorial web flagship.'
  },
  {
    code: 'C',
    title: 'Full Brand-to-Revenue System',
    division: 'Silver Disc + meancore',
    summary: 'Complete alignment across outside perception and inside operations—uniting brand identity, web experience, CRM pipelines, and practical automation.'
  }
];

const PROCESS_STAGES: ProcessStage[] = [
  {
    number: '01',
    title: 'Discover',
    description: 'Understand the business, team, customers and existing tools.',
    artifact: 'Operational & brand brief'
  },
  {
    number: '02',
    title: 'Audit',
    description: 'Map the actual workflow and identify bottlenecks.',
    artifact: 'Friction & latency map'
  },
  {
    number: '03',
    title: 'Design',
    description: 'Agree on the workflow, outcomes, scope and tools.',
    artifact: 'System & visual blueprint'
  },
  {
    number: '04',
    title: 'Implement',
    description: 'Configure systems, integrations and automations.',
    artifact: 'Production build'
  },
  {
    number: '05',
    title: 'Test & Train',
    description: 'Run real scenarios and bring the team along.',
    artifact: 'SOPs & team walkthroughs'
  },
  {
    number: '06',
    title: 'Support & Improve',
    description: 'Monitor results and refine the system.',
    artifact: 'Ongoing telemetry & care'
  }
];

// ============================================================================
// HELPER: PROCEDURAL ARCHITECTURAL & EDITORIAL PLATES FOR 3D TUNNEL & CAROUSEL
// ============================================================================

function generateEditorialPlateCanvas(variant: number, labelPrefix = 'PLATE'): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 400;
  const ctx = c.getContext('2d')!;

  const isDark = variant % 2 === 0;
  ctx.fillStyle = isDark ? '#0B0B0C' : '#F4F4F4';
  ctx.fillRect(0, 0, 640, 400);

  const ink = isDark ? '#FFFFFF' : '#000000';
  const muted = isDark ? '#737373' : '#525252';
  const line = isDark ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.14)';

  // Outer frame border
  ctx.strokeStyle = line;
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, 604, 364);

  const v = variant % 10;
  ctx.save();
  ctx.beginPath();
  ctx.rect(32, 32, 576, 302);
  ctx.clip();

  if (v === 0) {
    // Architectural grid & routing nodes
    ctx.strokeStyle = line;
    for (let x = 32; x <= 608; x += 48) {
      ctx.beginPath(); ctx.moveTo(x, 32); ctx.lineTo(x, 334); ctx.stroke();
    }
    for (let y = 32; y <= 334; y += 48) {
      ctx.beginPath(); ctx.moveTo(32, y); ctx.lineTo(608, y); ctx.stroke();
    }
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(72, 92, 130, 120);
    ctx.strokeRect(254, 92, 130, 120);
    ctx.strokeRect(436, 92, 130, 120);
    ctx.beginPath();
    ctx.moveTo(202, 152); ctx.lineTo(254, 152);
    ctx.moveTo(384, 152); ctx.lineTo(436, 152);
    ctx.stroke();
  } else if (v === 1) {
    // Editorial Swiss typography composition
    ctx.fillStyle = ink;
    ctx.font = '700 44px Satoshi, sans-serif';
    ctx.fillText('Run the business.', 54, 118);
    ctx.fillStyle = muted;
    ctx.fillText('Not after it.', 54, 168);
    ctx.fillRect(54, 198, 220, 2);
    ctx.font = '400 16px Satoshi, sans-serif';
    ctx.fillText('Structured pipeline architecture & intake routing.', 54, 234);
  } else if (v === 2) {
    // Concentric optical disc geometry
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    [34, 68, 102, 136].forEach((r, idx) => {
      ctx.globalAlpha = idx === 3 ? 0.9 : 0.35;
      ctx.beginPath();
      ctx.arc(320, 184, r, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(320, 184, 10, 0, Math.PI * 2);
    ctx.fill();
  } else if (v === 3) {
    // Meancore typographic specimen
    ctx.fillStyle = ink;
    ctx.font = '700 64px Satoshi, sans-serif';
    ctx.fillText('meancore', 54, 168);
    ctx.font = '400 18px Satoshi, sans-serif';
    ctx.fillStyle = muted;
    ctx.fillText('by Silver Disc · Visual Identity & Digital Craft', 56, 206);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(56, 234, 520, 64);
  } else if (v === 4) {
    // Vertical architectural columns
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? (isDark ? '#1A1A1D' : '#E2E2E0') : (isDark ? '#26262A' : '#D2D2CF');
      ctx.fillRect(54 + i * 68, 56, 48, 250);
    }
    ctx.fillStyle = ink;
    ctx.fillRect(54, 178, 524, 3);
  } else if (v === 5) {
    // Signal waveform / queue triage
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    for (let row = 0; row < 5; row++) {
      const yBase = 80 + row * 48;
      ctx.beginPath();
      for (let x = 54; x <= 586; x += 8) {
        const amp = Math.exp(-Math.pow((x - 320) / 110, 2)) * (18 - row * 2);
        const y = yBase + Math.sin(x * 0.06 + row) * amp;
        if (x === 54) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  } else if (v === 6) {
    // High-contrast stepped blocks
    ctx.fillStyle = ink;
    ctx.fillRect(56, 76, 150, 220);
    ctx.fillStyle = muted;
    ctx.fillRect(226, 126, 150, 170);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(396, 176, 176, 120);
  } else if (v === 7) {
    // Monochromatic horizon & aperture
    ctx.strokeStyle = line;
    ctx.lineWidth = 1.5;
    for (let y = 52; y < 320; y += 22) {
      ctx.beginPath(); ctx.moveTo(48, y); ctx.lineTo(592, y); ctx.stroke();
    }
    ctx.fillStyle = isDark ? '#0B0B0C' : '#F4F4F4';
    ctx.fillRect(190, 86, 260, 190);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(190, 86, 260, 190);
  } else if (v === 8) {
    // Precision coordinate matrix
    ctx.fillStyle = ink;
    for (let gx = 72; gx <= 568; gx += 44) {
      for (let gy = 68; gy <= 300; gy += 44) {
        ctx.beginPath();
        ctx.arc(gx, gy, (gx + gy) % 88 === 0 ? 4 : 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    // Unified Inside + Outside Split Diagram
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(56, 72, 248, 224);
    ctx.fillStyle = ink;
    ctx.fillRect(336, 72, 248, 224);
    ctx.font = '700 22px Satoshi, sans-serif';
    ctx.fillText('INSIDE OPS', 82, 190);
    ctx.fillStyle = isDark ? '#000000' : '#FFFFFF';
    ctx.fillText('OUTSIDE BRAND', 362, 190);
  }

  ctx.restore();

  // Footer metadata line inside plate
  ctx.strokeStyle = line;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(32, 344);
  ctx.lineTo(608, 344);
  ctx.stroke();

  ctx.fillStyle = muted;
  ctx.font = '500 12px Satoshi, sans-serif';
  ctx.fillText(`${labelPrefix} ${(variant + 1).toString().padStart(2, '0')} · SILVER DISC / MEANCORE`, 32, 368);
  ctx.fillText('MONOCHROME ARCHIVE', 462, 368);

  return c;
}

// ============================================================================
// BRAND MARK SVG COMPONENT (Strict Brand Kit v1.1 Specification)
// ============================================================================

const SilverDiscMark: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg
    className={className}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 4H52C56.4183 4 60 7.58172 60 12V52C60 56.4183 56.4183 60 52 60H12C7.58172 60 4 56.4183 4 52V42H10V22H4V12C4 7.58172 7.58172 4 12 4ZM34 52C45.0457 52 54 43.0457 54 32C54 20.9543 45.0457 12 34 12C22.9543 12 14 20.9543 14 32C14 43.0457 22.9543 52 34 52ZM34 40C38.4183 40 42 36.4183 42 32C42 27.5817 38.4183 24 34 24C29.5817 24 26 27.5817 26 32C26 36.4183 29.5817 40 34 40Z"
      fill="currentColor"
    />
    <circle cx="34" cy="32" r="3.5" fill="currentColor" />
  </svg>
);

// ============================================================================
// THREE.JS PROCEDURAL MD-01 CARTRIDGE FACTORY (Shared by Hero/Tunnel & Carousel)
// ============================================================================

function buildProceduralCartridge(renderer: THREE.WebGLRenderer) {
  const cartridge = new THREE.Group();

  const W = 2.0;
  const H = 1.9;
  const CORNER_R = 0.11;
  const DISC_CX = 0.063;
  const DISC_CY = 0.018;
  const DISC_WELL_R = 0.872;
  const Z_FRONT = 0.080;

  // Shell depth & cavity AO texture
  const shellCanvas = document.createElement('canvas');
  shellCanvas.width = 512;
  shellCanvas.height = 512;
  const sCtx = shellCanvas.getContext('2d')!;
  const bgGrad = sCtx.createLinearGradient(0, 0, 512, 512);
  bgGrad.addColorStop(0, '#848484');
  bgGrad.addColorStop(0.5, '#929292');
  bgGrad.addColorStop(1, '#787878');
  sCtx.fillStyle = bgGrad;
  sCtx.fillRect(0, 0, 512, 512);

  const wellAO = sCtx.createRadialGradient(512 * 0.5315, 512 * 0.4905, 512 * 0.425, 512 * 0.5315, 512 * 0.4905, 512 * 0.50);
  wellAO.addColorStop(0, 'rgba(18,18,18,0.75)');
  wellAO.addColorStop(0.35, 'rgba(42,42,42,0.38)');
  wellAO.addColorStop(1, 'rgba(130,130,130,0)');
  sCtx.fillStyle = wellAO;
  sCtx.fillRect(0, 0, 512, 512);

  const shellTex = new THREE.CanvasTexture(shellCanvas);
  shellTex.colorSpace = THREE.SRGBColorSpace;
  shellTex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());

  // Brushed stainless steel shutter texture
  const shutterCanvas = document.createElement('canvas');
  shutterCanvas.width = 256;
  shutterCanvas.height = 256;
  const shCtx = shutterCanvas.getContext('2d')!;
  const shGrad = shCtx.createLinearGradient(0, 0, 256, 256);
  shGrad.addColorStop(0, '#b4b4b4');
  shGrad.addColorStop(0.5, '#969696');
  shGrad.addColorStop(1, '#7e7e7e');
  shCtx.fillStyle = shGrad;
  shCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 320; i++) {
    shCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.025)';
    shCtx.fillRect((i * 19) % 256, 0, 1, 256);
  }
  const shutterTex = new THREE.CanvasTexture(shutterCanvas);
  shutterTex.colorSpace = THREE.SRGBColorSpace;

  // JAPAN stamp texture
  const jpCanvas = document.createElement('canvas');
  jpCanvas.width = 96;
  jpCanvas.height = 256;
  const jpCtx = jpCanvas.getContext('2d')!;
  jpCtx.fillStyle = '#707070';
  jpCtx.fillRect(0, 0, 96, 256);
  jpCtx.strokeStyle = '#3a3a3a';
  jpCtx.lineWidth = 6;
  jpCtx.strokeRect(5, 5, 86, 246);
  jpCtx.save();
  jpCtx.translate(48, 128);
  jpCtx.rotate(-Math.PI / 2);
  jpCtx.font = '700 36px Satoshi, sans-serif';
  jpCtx.textAlign = 'center';
  jpCtx.textBaseline = 'middle';
  jpCtx.fillStyle = '#ababab';
  jpCtx.fillText('JAPAN', 0, 0);
  jpCtx.restore();
  const jpTex = new THREE.CanvasTexture(jpCanvas);
  jpTex.colorSpace = THREE.SRGBColorSpace;

  // Materials
  const shellBodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: shellTex,
    roughness: 0.38,
    metalness: 0.06,
    clearcoat: 0.65,
    clearcoatRoughness: 0.14,
    envMapIntensity: 0.92
  });

  const shellRibMat = new THREE.MeshPhysicalMaterial({
    color: 0x8a8a8a,
    roughness: 0.32,
    metalness: 0.08,
    clearcoat: 0.72,
    clearcoatRoughness: 0.12
  });

  const darkSmokedMat = new THREE.MeshPhysicalMaterial({
    color: 0x070707,
    roughness: 0.16,
    metalness: 0.14,
    clearcoat: 0.90,
    clearcoatRoughness: 0.08
  });

  const pitchBlackMat = new THREE.MeshBasicMaterial({ color: 0x020202 });

  const screwMat = new THREE.MeshStandardMaterial({
    color: 0x161616,
    metalness: 0.68,
    roughness: 0.30
  });

  // Main shell extrusion with central circular cavity & D-notch
  const hw = W / 2;
  const hh = H / 2;
  const r = CORNER_R;
  const shellShape = new THREE.Shape();
  shellShape.moveTo(-hw + r, -hh);
  shellShape.lineTo(hw - r, -hh);
  shellShape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shellShape.lineTo(hw, 0.615);
  shellShape.lineTo(hw - 0.015, 0.615);
  shellShape.absarc(hw - 0.015, 0.715, 0.10, -Math.PI / 2, Math.PI / 2, true);
  shellShape.lineTo(hw, 0.815);
  shellShape.lineTo(hw, hh - r);
  shellShape.quadraticCurveTo(hw, hh, hw - r, hh);
  shellShape.lineTo(-hw + r, hh);
  shellShape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shellShape.lineTo(-hw, -hh + r);
  shellShape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const discHole = new THREE.Path();
  discHole.absarc(DISC_CX, DISC_CY, DISC_WELL_R, 0, Math.PI * 2, true);
  shellShape.holes.push(discHole);

  const mainShellGeo = new THREE.ExtrudeGeometry(shellShape, {
    depth: 0.128,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.014,
    bevelSegments: 4,
    curveSegments: 64
  });
  mainShellGeo.translate(0, 0, -0.064);

  const mPos = mainShellGeo.attributes.position;
  const mUV = mainShellGeo.attributes.uv;
  for (let i = 0; i < mPos.count; i++) {
    mUV.setXY(i, (mPos.getX(i) + hw) / W, (mPos.getY(i) + hh) / H);
  }
  mUV.needsUpdate = true;

  const shellGroup = new THREE.Group();
  shellGroup.add(new THREE.Mesh(mainShellGeo, shellBodyMat));

  // Disc well bezel & pitch-black cavity backing
  const wellBezel = new THREE.Mesh(
    new THREE.TorusGeometry(DISC_WELL_R + 0.008, 0.020, 16, 96),
    new THREE.MeshStandardMaterial({ color: 0x525252, roughness: 0.44 })
  );
  wellBezel.position.set(DISC_CX, DISC_CY, Z_FRONT - 0.006);
  shellGroup.add(wellBezel);

  const cavityBack = new THREE.Mesh(
    new THREE.CircleGeometry(DISC_WELL_R + 0.01, 72),
    pitchBlackMat
  );
  cavityBack.position.set(DISC_CX, DISC_CY, -0.056);
  shellGroup.add(cavityBack);

  // Left smoked optical window & 8 index ticks
  const windowPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.20, 1.06, 0.012),
    darkSmokedMat
  );
  windowPlate.position.set(-0.798, -0.24, Z_FRONT - 0.001);
  shellGroup.add(windowPlate);

  const tickMat = new THREE.MeshBasicMaterial({ color: 0xd4d4d4 });
  [-0.31, -0.39, -0.47, -0.54, -0.60, -0.65, -0.69, -0.73].forEach((ty, idx) => {
    const th = idx < 4 ? 0.054 : 0.022;
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.015, th, 0.004), tickMat);
    tick.position.set(-0.716, ty, Z_FRONT + 0.007);
    shellGroup.add(tick);
  });

  // 4 Countersunk Phillips screws
  [
    [-0.816, 0.884],
    [0.822, 0.878],
    [-0.828, -0.856],
    [0.779, -0.724]
  ].forEach(([sx, sy]) => {
    const g = new THREE.Group();
    g.position.set(sx, sy, 0);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.070, 0.012, 12, 28), shellRibMat);
    collar.position.z = Z_FRONT + 0.002;
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.010, 24), screwMat);
    head.rotation.x = Math.PI / 2;
    head.position.z = Z_FRONT + 0.004;
    const s1 = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.011, 0.004), pitchBlackMat);
    s1.position.z = Z_FRONT + 0.009;
    const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.048, 0.004), pitchBlackMat);
    s2.position.z = Z_FRONT + 0.009;
    const backHead = head.clone();
    backHead.position.z = -Z_FRONT - 0.004;
    g.add(collar, head, s1, s2, backHead);
    shellGroup.add(g);
  });

  // JAPAN Stamp & Write-protect lock mechanism
  const japanBadge = new THREE.Mesh(
    new THREE.BoxGeometry(0.078, 0.225, 0.010),
    new THREE.MeshStandardMaterial({ map: jpTex, roughness: 0.42 })
  );
  japanBadge.position.set(0.948, 0.468, Z_FRONT + 0.003);
  shellGroup.add(japanBadge);

  const lockSlot = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.095, 0.010), darkSmokedMat);
  lockSlot.position.set(0.705, -0.855, Z_FRONT + 0.003);
  const lockSlider = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.118, 0.012), shellRibMat);
  lockSlider.position.set(0.865, -0.855, Z_FRONT + 0.004);
  shellGroup.add(lockSlot, lockSlider);

  cartridge.add(shellGroup);

  // Sliding Brushed Stainless Steel Shutter Assembly (3-notch profile)
  const shutterGroup = new THREE.Group();
  const shutterMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: shutterTex,
    roughness: 0.27,
    metalness: 0.82,
    clearcoat: 0.48,
    clearcoatRoughness: 0.22,
    envMapIntensity: 1.35
  });

  const shShape = new THREE.Shape();
  shShape.moveTo(-1.006, -0.331);
  shShape.lineTo(-0.922, -0.331);
  shShape.lineTo(-0.922, -0.285);
  shShape.lineTo(-0.968, -0.285);
  shShape.lineTo(-0.968, -0.258);
  shShape.lineTo(-0.758, -0.258);
  shShape.quadraticCurveTo(-0.716, -0.258, -0.716, -0.212);
  shShape.lineTo(-0.716, 0.232);
  shShape.quadraticCurveTo(-0.716, 0.279, -0.758, 0.279);
  shShape.lineTo(-0.885, 0.279);
  shShape.quadraticCurveTo(-0.918, 0.279, -0.918, 0.315);
  shShape.lineTo(-0.918, 0.352);
  shShape.lineTo(-0.968, 0.352);
  shShape.lineTo(-0.968, 0.376);
  shShape.lineTo(-0.918, 0.376);
  shShape.lineTo(-0.918, 0.428);
  shShape.lineTo(-0.968, 0.428);
  shShape.lineTo(-0.968, 0.452);
  shShape.lineTo(-0.918, 0.452);
  shShape.lineTo(-0.918, 0.498);
  shShape.quadraticCurveTo(-0.918, 0.533, -0.955, 0.533);
  shShape.lineTo(-1.006, 0.533);
  shShape.closePath();

  const shutterGeo = new THREE.ExtrudeGeometry(shShape, {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 3
  });

  const shutterFront = new THREE.Mesh(shutterGeo, shutterMat);
  shutterFront.position.z = Z_FRONT + 0.004;
  const shutterBack = new THREE.Mesh(shutterGeo, shutterMat);
  shutterBack.position.z = -Z_FRONT - 0.016;
  const shutterSpine = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.872, 0.186), shutterMat);
  shutterSpine.position.set(-1.004, 0.101, 0);

  shutterGroup.add(shutterFront, shutterBack, shutterSpine);
  cartridge.add(shutterGroup);

  // Internal Rotating Silver Optical Platter & Sculpted Concentric Hub (Never detached)
  const discGroup = new THREE.Group();
  discGroup.position.set(DISC_CX, DISC_CY, 0.010);
  cartridge.add(discGroup);

  const platterMat = new THREE.ShaderMaterial({
    uniforms: { uSpinAngle: { value: 0.0 } },
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vLocalPos;
      varying mat3 vNormalMatrixWorld;
      void main() {
        vLocalPos = position;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vNormalMatrixWorld = mat3(modelMatrix);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uSpinAngle;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vLocalPos;
      varying mat3 vNormalMatrixWorld;

      float hash(float n) { return fract(sin(n) * 43758.5453123); }
      float noise1D(float x) {
        float i = floor(x);
        float f = fract(x);
        float u = f * f * (3.0 - 2.0 * f);
        return mix(hash(i), hash(i + 1.0), u);
      }

      float wardAniso(vec3 L, vec3 V, vec3 N, vec3 T, vec3 B, float alphaT, float alphaB) {
        vec3 H = normalize(L + V);
        float NdotL = max(dot(N, L), 0.001);
        float NdotV = max(dot(N, V), 0.001);
        float NdotH = max(dot(N, H), 0.0001);
        float HdotT = dot(H, T);
        float HdotB = dot(H, B);
        float exponent = -2.0 * (
          (HdotT * HdotT) / (alphaT * alphaT) +
          (HdotB * HdotB) / (alphaB * alphaB)
        ) / (1.0 + NdotH);
        return exp(exponent) * sqrt(NdotL * NdotV);
      }

      void main() {
        vec3 N = normalize(vWorldNormal);
        if (!gl_FrontFacing) N = -N;
        vec3 V = normalize(cameraPosition - vWorldPos);

        float r = length(vLocalPos.xy);
        float rNorm = clamp((r - 0.432) / (0.836 - 0.432), 0.0, 1.0);
        float theta = atan(vLocalPos.y, vLocalPos.x);

        vec3 B = normalize(vNormalMatrixWorld * normalize(vec3(vLocalPos.xy, 0.0)));
        vec3 T = normalize(vNormalMatrixWorld * normalize(vec3(-vLocalPos.y, vLocalPos.x, 0.0)));

        float angleDeg = (theta + 3.14159265) * 57.29578;
        float radialSilk = (noise1D(angleDeg * 0.45) - 0.5) * 0.028 + (noise1D(angleDeg * 1.6 + 11.3) - 0.5) * 0.015;
        float microRing = sin(rNorm * 95.0) * 0.004;

        float bandFalloff = mix(1.08, 0.78, smoothstep(0.0, 1.0, rNorm));
        float innerEdge = smoothstep(0.0, 0.025, rNorm);
        float outerEdge = 1.0 - smoothstep(0.955, 1.0, rNorm) * 0.25;

        float alphaT = 0.22 + radialSilk * 0.14;
        float alphaB = 0.90;

        vec3 L1 = normalize(vNormalMatrixWorld * vec3( 0.46,  0.94, 1.05));
        vec3 L2 = normalize(vNormalMatrixWorld * vec3(-0.46,  0.94, 1.05));
        vec3 L3 = normalize(vNormalMatrixWorld * vec3( 0.38, -0.95, 1.05));
        vec3 L4 = normalize(vNormalMatrixWorld * vec3(-0.38, -0.95, 1.05));

        float spec = 0.0;
        spec += 0.48 * wardAniso(L1, V, N, T, B, alphaT, alphaB);
        spec += 0.48 * wardAniso(L2, V, N, T, B, alphaT, alphaB);
        spec += 0.46 * wardAniso(L3, V, N, T, B, alphaT, alphaB);
        spec += 0.46 * wardAniso(L4, V, N, T, B, alphaT, alphaB);

        float NdotV = max(dot(N, V), 0.0);
        float baseTone = 0.14 + 0.03 * NdotV;
        float lum = (baseTone + spec * 0.78) * bandFalloff * innerEdge * outerEdge;
        lum += radialSilk * (0.30 + spec * 0.58) + microRing;
        float fresnel = pow(1.0 - NdotV, 2.8) * 0.22;
        lum = clamp(lum + fresnel, 0.14, 0.92);

        gl_FragColor = vec4(vec3(lum), 1.0);
      }
    `
  });

  const platterGeo = new THREE.RingGeometry(0.432, 0.836, 144, 8);
  const platterFront = new THREE.Mesh(platterGeo, platterMat);
  platterFront.position.z = 0.014;
  const platterBack = new THREE.Mesh(platterGeo, platterMat);
  platterBack.rotation.y = Math.PI;
  platterBack.position.z = -0.014;
  discGroup.add(platterFront, platterBack);

  const outerRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.842, 0.013, 14, 96),
    new THREE.MeshPhysicalMaterial({ color: 0xececec, roughness: 0.20, metalness: 0.12, clearcoat: 0.58 })
  );
  outerRim.scale.set(1, 1, 0.6);
  outerRim.position.z = 0.018;
  discGroup.add(outerRim);

  const innerHalo = new THREE.Mesh(
    new THREE.TorusGeometry(0.418, 0.024, 18, 96),
    new THREE.MeshPhysicalMaterial({ color: 0xe0e0e0, roughness: 0.26, metalness: 0.08, clearcoat: 0.44 })
  );
  innerHalo.scale.set(1, 1, 0.42);
  innerHalo.position.z = 0.020;
  discGroup.add(innerHalo);

  // Multi-tier concentric hub
  const hubPoints = [
    new THREE.Vector2(0.398, -0.016),
    new THREE.Vector2(0.398,  0.004),
    new THREE.Vector2(0.368,  0.004),
    new THREE.Vector2(0.354,  0.026),
    new THREE.Vector2(0.322,  0.028),
    new THREE.Vector2(0.304,  0.002),
    new THREE.Vector2(0.204,  0.002),
    new THREE.Vector2(0.184,  0.030),
    new THREE.Vector2(0.156,  0.032),
    new THREE.Vector2(0.136,  0.020),
    new THREE.Vector2(0.044,  0.022),
    new THREE.Vector2(0.036,  0.018),
    new THREE.Vector2(0.036, -0.016)
  ];
  const hubGeo = new THREE.LatheGeometry(hubPoints, 96);
  hubGeo.rotateX(Math.PI / 2);
  const hubMat = new THREE.MeshPhysicalMaterial({
    color: 0x161618,
    roughness: 0.26,
    metalness: 0.45,
    clearcoat: 0.72
  });
  const hubMesh = new THREE.Mesh(hubGeo, hubMat);
  hubMesh.position.z = 0.006;
  discGroup.add(hubMesh);

  const spindleBore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.050, 36),
    pitchBlackMat
  );
  spindleBore.rotation.x = Math.PI / 2;
  spindleBore.position.z = 0.006;
  discGroup.add(spindleBore);

  return { cartridge, shutterGroup, discGroup, platterMat, shutterMat };
}

function createMonochromeStudioEnv(renderer: THREE.WebGLRenderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x090909);

  const addSoftbox = (w: number, h: number, lum: number, pos: [number, number, number]) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(lum, lum, lum), side: THREE.DoubleSide })
    );
    mesh.position.set(...pos);
    mesh.lookAt(0, 0, 0);
    envScene.add(mesh);
  };

  addSoftbox(10, 7.5, 0.72, [0, 0.4, 15.0]);
  addSoftbox(11, 3.2, 2.5, [0, 9.2, 6.0]);
  addSoftbox(10, 3.0, 1.9, [0, -9.2, 6.0]);
  addSoftbox(1.4, 13.0, 2.4, [-12.0, 0, 2.2]);
  addSoftbox(1.4, 13.0, 2.1, [12.0, 0, 2.2]);
  addSoftbox(10, 8.0, 0.85, [0, 0, -15.0]);

  const envRT = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  return envRT.texture;
}

// ============================================================================
// COMPONENT 1: CONTINUOUS HERO -> RELOAD -> FULL-SCREEN 3D TUNNEL STAGE
// ============================================================================

const HeroAndTunnelExperience: React.FC = () => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dotCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [heroSide, setHeroSide] = useState<'left' | 'center' | 'right'>('center');
  const heroSideRef = useRef<'left' | 'center' | 'right'>('center');
  const featherDesktopRef = useRef<HTMLDivElement | null>(null);
  const featherMobileRef = useRef<HTMLDivElement | null>(null);
  const featherTargetRef = useRef(50);
  const featherCurrentRef = useRef(50);

  useEffect(() => {
    let raf = 0;
    const animateSeam = () => {
      const current = featherCurrentRef.current;
      const target = featherTargetRef.current;
      const next = current + (target - current) * 0.14;
      featherCurrentRef.current = Math.abs(target - next) < 0.015 ? target : next;
      const value = `${featherCurrentRef.current.toFixed(3)}%`;
      featherDesktopRef.current?.style.setProperty('--hero-split', value);
      raf = requestAnimationFrame(animateSeam);
    };
    raf = requestAnimationFrame(animateSeam);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const canvas = dotCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    type Dot = { x: number; y: number; homeX: number; homeY: number; vx: number; vy: number; intensity: number };
    let dots: Dot[] = [];
    let width = 0;
    let height = 0;
    let dpr = 1;
    let pointerX = -10000;
    let pointerY = -10000;
    let pointerActive = false;
    let raf = 0;
    let visible = true;
    const spacing = 25;
    const radius = 178;
    const radiusSq = radius * radius;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;
      const ox = (width - (cols - 1) * spacing) / 2;
      const oy = (height - (rows - 1) * spacing) / 2;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const x = ox + col * spacing;
          const y = oy + row * spacing;
          dots.push({ x, y, homeX: x, homeY: y, vx: 0, vy: 0, intensity: 0 });
        }
      }
    };
    const onMove = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      pointerActive = true;
    };
    const onLeave = () => { pointerActive = false; };
    const onVisibility = () => { visible = !document.hidden; };
    const render = () => {
      raf = requestAnimationFrame(render);
      if (!visible) return;
      ctx.clearRect(0, 0, width, height);
      const split = width * 0.5;
      for (const dot of dots) {
        let tx = dot.homeX;
        let ty = dot.homeY;
        let influence = 0;
        if (pointerActive) {
          const dx = dot.homeX - pointerX;
          const dy = dot.homeY - pointerY;
          const distSq = dx * dx + dy * dy;
          if (distSq < radiusSq) {
            const dist = Math.sqrt(distSq);
            const falloff = 1 - dist / radius;
            influence = falloff * falloff * (3 - 2 * falloff);
            const push = (0.22 + influence * 0.36) * radius * 0.34;
            if (dist > 0.001) {
              tx += (dx / dist) * push * influence;
              ty += (dy / dist) * push * influence;
            }
          }
        }
        dot.vx = (dot.vx + (tx - dot.x) * 0.085) * 0.78;
        dot.vy = (dot.vy + (ty - dot.y) * 0.085) * 0.78;
        dot.x += dot.vx;
        dot.y += dot.vy;
        dot.intensity += (influence - dot.intensity) * 0.18;
        const isBrandSide = dot.homeX >= split;
        const base = isBrandSide ? [145, 145, 153, 0.24] : [205, 205, 211, 0.28];
        const active = isBrandSide ? [35, 35, 43] : [244, 244, 248];
        const t = dot.intensity;
        const r = Math.round(base[0] + (active[0] - base[0]) * t);
        const g = Math.round(base[1] + (active[1] - base[1]) * t);
        const b = Math.round(base[2] + (active[2] - base[2]) * t);
        const alpha = base[3] + (0.78 - base[3]) * t;
        const size = 1.05 + t * 1.65;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
        ctx.fill();
      }
    };
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerleave', onLeave);
    document.addEventListener('visibilitychange', onVisibility);
    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // UI HUD State synced via RAF without triggering heavy React trees
  const [stagePhase, setStagePhase] = useState<'hero' | 'reload' | 'tunnel' | 'exit'>('hero');
  const [tunnelProgress, setTunnelProgress] = useState(0);
  const [heroOpacity, setHeroOpacity] = useState(1);
  const [reloadCaptionOpacity, setReloadCaptionOpacity] = useState(0);
  const [tunnelCaption, setTunnelCaption] = useState({ sector: '01', title: 'Ingress', sub: 'Connecting internal operations to customer experience.' });
  const [whiteoutOpacity, setWhiteoutOpacity] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const trackEl = trackRef.current;
    if (!canvas || !trackEl) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;

    const scene = new THREE.Scene();
    const bgDark = new THREE.Color(0x000000);
    const bgMaroon = new THREE.Color(0x2a0711);
    const bgBright = new THREE.Color(0xffffff);
    scene.background = null;
    const fog = new THREE.FogExp2(0x000000, 0.0082);
    let heroThemeBlend = 0.5;
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 260);
    const envTex = createMonochromeStudioEnv(renderer);
    scene.environment = envTex;

    // Studio & Tunnel Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.55);
    dirLight.position.set(10, 20, 16);
    scene.add(dirLight);

    // Protagonist Rig + Intact MD-01 Cartridge
    const protagonistRig = new THREE.Group();
    scene.add(protagonistRig);

    const { cartridge, shutterGroup, discGroup, platterMat, shutterMat } = buildProceduralCartridge(renderer);
    let lastShutterAccent = '';
    protagonistRig.add(cartridge);

    const heroKey = new THREE.PointLight(0xffffff, 2.8, 16, 1.4);
    heroKey.position.set(1.6, 2.8, 3.8);
    protagonistRig.add(heroKey);

    const heroRim = new THREE.PointLight(0xffffff, 2.2, 14, 1.4);
    heroRim.position.set(-2.6, 1.6, -1.8);
    protagonistRig.add(heroRim);

    // Build Curved 3D Roller-Coaster Tunnel Environment
    const tunnelGroup = new THREE.Group();
    scene.add(tunnelGroup);

    const splinePoints = [
      new THREE.Vector3(0, 0, 14),
      new THREE.Vector3(0, 0, -24),
      new THREE.Vector3(24, 9, -65),
      new THREE.Vector3(32, -12, -108),
      new THREE.Vector3(-22, -16, -155),
      new THREE.Vector3(-38, 14, -205),
      new THREE.Vector3(14, 26, -255),
      new THREE.Vector3(36, -18, -305),
      new THREE.Vector3(-12, -8, -355),
      new THREE.Vector3(0, 0, -408)
    ];
    const spline = new THREE.CatmullRomCurve3(splinePoints, false, 'catmullrom', 0.5);
    const FRAME_SEGMENTS = 420;

    // Compute parallel-transport banked frames along spline
    const tangents: THREE.Vector3[] = [];
    const normals: THREE.Vector3[] = [];
    const binormals: THREE.Vector3[] = [];

    for (let i = 0; i <= FRAME_SEGMENTS; i++) {
      tangents.push(spline.getTangentAt(i / FRAME_SEGMENTS).normalize());
    }

    const worldUp = new THREE.Vector3(0, 1, 0);
    const b0 = new THREE.Vector3().crossVectors(tangents[0], worldUp).normalize();
    const n0 = new THREE.Vector3().crossVectors(b0, tangents[0]).normalize();
    normals.push(n0);
    binormals.push(b0);

    const axis = new THREE.Vector3();
    const rotMat = new THREE.Matrix4();

    for (let i = 1; i <= FRAME_SEGMENTS; i++) {
      const prevN = normals[i - 1].clone();
      axis.crossVectors(tangents[i - 1], tangents[i]);
      if (axis.lengthSq() > 1e-8) {
        axis.normalize();
        const cosTheta = THREE.MathUtils.clamp(tangents[i - 1].dot(tangents[i]), -1, 1);
        rotMat.makeRotationAxis(axis, Math.acos(cosTheta));
        prevN.applyMatrix4(rotMat);
      }
      const lateralCurvature = new THREE.Vector3().subVectors(tangents[i], tangents[i - 1]);
      const bankBias = worldUp.clone().addScaledVector(lateralCurvature, 8.8).normalize();
      prevN.lerp(bankBias, 0.14).normalize();

      const bi = new THREE.Vector3().crossVectors(tangents[i], prevN).normalize();
      const ni = new THREE.Vector3().crossVectors(bi, tangents[i]).normalize();
      normals.push(ni);
      binormals.push(bi);
    }

    function sampleFrame(u: number) {
      const cu = THREE.MathUtils.clamp(u, 0, 1);
      const idx = Math.min(Math.round(cu * FRAME_SEGMENTS), FRAME_SEGMENTS);
      return {
        pos: spline.getPointAt(cu),
        T: tangents[idx],
        N: normals[idx],
        B: binormals[idx]
      };
    }

    // Generate 10 Monochrome Editorial Textures for Tunnel Wall Gallery
    const plateTextures: THREE.CanvasTexture[] = [];
    for (let i = 0; i < 10; i++) {
      const c = generateEditorialPlateCanvas(i, 'SYSTEM');
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      plateTextures.push(tex);
    }

    const halfW = 6.4;
    const halfH = 4.6;
    const ringCount = 72;
    const stepT = 0.95 / ringCount;
    const segmentLen = (spline.getLength() * 0.95) / ringCount;

    const panelW = segmentLen * 0.93;
    const leftRightH = halfH * 2 * 0.44;
    const topBottomW = halfW * 2 * 0.44;

    const sideGeo = new THREE.PlaneGeometry(panelW, leftRightH);
    const horizGeo = new THREE.PlaneGeometry(topBottomW, panelW);

    const ribPoints = [
      new THREE.Vector3(-halfW, -halfH, 0),
      new THREE.Vector3(halfW, -halfH, 0),
      new THREE.Vector3(halfW, halfH, 0),
      new THREE.Vector3(-halfW, halfH, 0),
      new THREE.Vector3(-halfW, -halfH, 0)
    ];
    const ribGeo = new THREE.BufferGeometry().setFromPoints(ribPoints);
    const ribMat = new THREE.LineBasicMaterial({
      color: 0x525252,
      transparent: true,
      opacity: 0.55
    });

    const panelMaterials: THREE.MeshLambertMaterial[] = plateTextures.map(
      (tex) => new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide })
    );

    const basisMat = new THREE.Matrix4();
    const ringQuat = new THREE.Quaternion();
    const localQuat = new THREE.Quaternion();

    for (let i = 2; i < ringCount; i++) {
      const t = i * stepT;
      const f = sampleFrame(t);
      basisMat.makeBasis(f.B, f.N, f.T.clone().negate());
      ringQuat.setFromRotationMatrix(basisMat);

      if (i % 2 === 0) {
        const rib = new THREE.Line(ribGeo, ribMat);
        rib.position.copy(f.pos);
        rib.quaternion.copy(ringQuat);
        tunnelGroup.add(rib);
      }

      const slots = [
        { offset: new THREE.Vector3(-halfW, halfH * 0.48, 0), rx: 0, ry: Math.PI / 2, geo: sideGeo },
        { offset: new THREE.Vector3(-halfW, -halfH * 0.48, 0), rx: 0, ry: Math.PI / 2, geo: sideGeo },
        { offset: new THREE.Vector3(halfW, halfH * 0.48, 0), rx: 0, ry: -Math.PI / 2, geo: sideGeo },
        { offset: new THREE.Vector3(halfW, -halfH * 0.48, 0), rx: 0, ry: -Math.PI / 2, geo: sideGeo },
        { offset: new THREE.Vector3(-halfW * 0.48, halfH, 0), rx: Math.PI / 2, ry: 0, geo: horizGeo },
        { offset: new THREE.Vector3(halfW * 0.48, halfH, 0), rx: Math.PI / 2, ry: 0, geo: horizGeo },
        { offset: new THREE.Vector3(-halfW * 0.48, -halfH, 0), rx: -Math.PI / 2, ry: 0, geo: horizGeo },
        { offset: new THREE.Vector3(halfW * 0.48, -halfH, 0), rx: -Math.PI / 2, ry: 0, geo: horizGeo }
      ];

      slots.forEach((slot, sIdx) => {
        const mat = panelMaterials[(i * 3 + sIdx * 2) % panelMaterials.length];
        const mesh = new THREE.Mesh(slot.geo, mat);
        mesh.position.copy(f.pos).add(slot.offset.clone().applyQuaternion(ringQuat));
        localQuat.setFromEuler(new THREE.Euler(slot.rx, slot.ry, 0, 'YXZ'));
        mesh.quaternion.copy(ringQuat).multiply(localQuat);
        tunnelGroup.add(mesh);
      });
    }

    // Continuous Scroll State
    let targetProgress = 0;
    let currentProgress = 0;
    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let isPageVisible = true;
    let rafId = 0;
    let lastPhase = 'hero';
    let lastSector = '01';

    const onScroll = () => {
      const rect = trackEl.getBoundingClientRect();
      const totalScrollable = Math.max(rect.height - window.innerHeight, 1);
      const scrolled = THREE.MathUtils.clamp(-rect.top, 0, totalScrollable);
      targetProgress = scrolled / totalScrollable;
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    const onVisibility = () => {
      isPageVisible = !document.hidden;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibility);
    onScroll();

    let prevTime = performance.now();

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!isPageVisible) {
        prevTime = now;
        return;
      }

      const dt = Math.min((now - prevTime) / 1000, 0.05);
      prevTime = now;

      const damp = prefersReducedMotion ? 0.25 : 0.085;
      currentProgress += (targetProgress - currentProgress) * damp;
      smoothX += (pointerX - smoothX) * 0.07;
      smoothY += (pointerY - smoothY) * 0.07;

      // Continuous platter spin inside the intact casing
      const spinSpeed = prefersReducedMotion ? 0.35 : 1.15 + currentProgress * 1.8;
      discGroup.rotation.z -= dt * spinSpeed;
      platterMat.uniforms.uSpinAngle.value = discGroup.rotation.z;
      const currentAccent = getComputedStyle(document.documentElement).getPropertyValue('--sd-accent').trim();
      if (currentAccent && currentAccent !== lastShutterAccent) {
        shutterMat.color.set(currentAccent);
        lastShutterAccent = currentAccent;
      }

      // Choreography Breakdown:
      // [0.00 -> 0.14] Hero Stage: Cartridge framed on right, hero editorial copy prominent on left
      // [0.14 -> 0.38] Mechanical Reload + eased chase-camera hand-off into the tunnel
      // [0.38 -> 0.90] Full-Screen 3D Curved Tunnel: Chase camera follows cartridge down the curved gallery spline
      // [0.90 -> 1.00] Bright High-Contrast Exit into Work Section

      const isMobile = window.innerWidth < 1024;
      const startFrame = sampleFrame(0.02);
      const startBasis = new THREE.Matrix4().makeBasis(startFrame.B, startFrame.N, startFrame.T.clone().negate());
      const startQuat = new THREE.Quaternion().setFromRotationMatrix(startBasis);

      // Compute Hero Pose (offset to the right on desktop, lower-center on mobile)
      const heroBlendTarget = heroSideRef.current === 'left' ? 0 : heroSideRef.current === 'right' ? 1 : 0.5;
      heroThemeBlend += (heroBlendTarget - heroThemeBlend) * 0.105;
      const heroDiskOffset = window.innerWidth < 768 ? 0 : THREE.MathUtils.lerp(2.15, -2.15, heroThemeBlend);
      const heroRigPos = startFrame.pos.clone()
        .addScaledVector(startFrame.B, heroDiskOffset)
        .addScaledVector(startFrame.N, isMobile ? -0.62 : 0.04);

      const heroCamPos = startFrame.pos.clone()
        .addScaledVector(startFrame.T, -4.8)
        .addScaledVector(startFrame.N, 0.25);

      const heroLookAt = startFrame.pos.clone()
        .addScaledVector(startFrame.B, isMobile ? 0 : 0.35);

      // Compute Center Reload Pose
      const reloadRigPos = startFrame.pos.clone()
        .addScaledVector(startFrame.N, -0.35);

      const reloadCamPos = startFrame.pos.clone()
        .addScaledVector(startFrame.T, -4.2)
        .addScaledVector(startFrame.N, 0.72);

      if (currentProgress < 0.38) {
        // Phase 1 & 2: Hero -> Mechanical Reload
        const reloadNorm = THREE.MathUtils.smoothstep(currentProgress, 0.10, 0.26);

        // Shutter retracts cleanly between 0.11 and 0.18, then snaps shut between 0.18 and 0.24
        let shutterLift = 0;
        if (currentProgress > 0.11 && currentProgress < 0.25) {
          const pulse = Math.sin(((currentProgress - 0.11) / 0.14) * Math.PI);
          shutterLift = Math.pow(Math.max(0, pulse), 0.75) * 0.36;
        }
        shutterGroup.position.y = shutterLift;

        // Tunnel begins dark/subtle at hero and expands seamlessly as reload completes
        const tunnelReveal = THREE.MathUtils.smoothstep(currentProgress, 0.18, 0.38);
        tunnelGroup.visible = tunnelReveal > 0.01;
        tunnelGroup.scale.setScalar(0.75 + tunnelReveal * 0.25);
        fog.density = THREE.MathUtils.lerp(0.032, 0.0085, tunnelReveal);

        protagonistRig.position.lerpVectors(heroRigPos, reloadRigPos, reloadNorm);
        protagonistRig.quaternion.copy(startQuat);

        // Cartridge straightens from angled 3/4 pose into aligned forward travel attitude
        cartridge.scale.setScalar(THREE.MathUtils.lerp(isMobile ? 1.05 : 1.32, 1.24, reloadNorm));
        cartridge.rotation.x = THREE.MathUtils.lerp(-0.18, -0.34, reloadNorm) + smoothY * 0.08;
        cartridge.rotation.y = THREE.MathUtils.lerp(-0.42, 0.0, reloadNorm) + smoothX * 0.14;
        cartridge.rotation.z = THREE.MathUtils.lerp(0.06, 0.0, reloadNorm) - smoothX * 0.08;

        camera.position.lerpVectors(heroCamPos, reloadCamPos, reloadNorm);
        camera.position.x += smoothX * 0.28;
        camera.position.y -= smoothY * 0.20;
        camera.up.copy(startFrame.N);
        const lookTarget = heroLookAt.clone().lerp(protagonistRig.position, reloadNorm);
        camera.lookAt(lookTarget);

        // Ease the reload pose into the live tunnel chase pose instead of swapping
        // camera frames at a single scroll threshold. The final blended pose uses
        // the exact same path sample and chase-camera equations as the tunnel phase.
        const handoff = THREE.MathUtils.smoothstep(currentProgress, 0.24, 0.38);
        if (handoff > 0) {
          const tunnelNorm = THREE.MathUtils.clamp((currentProgress - 0.28) / 0.72, 0, 1);
          const discU = 0.02 + tunnelNorm * 0.94;
          const totalLen = spline.getLength();
          const chaseU = THREE.MathUtils.clamp(discU - 4.2 / totalLen, 0.005, 0.95);
          const aheadU = THREE.MathUtils.clamp(discU + 0.045, 0.02, 0.995);

          const discFrame = sampleFrame(discU);
          const camFrame = sampleFrame(chaseU);
          const aheadFrame = sampleFrame(aheadU);
          const hoverY = prefersReducedMotion ? 0 : Math.sin(now * 0.003) * 0.05;

          const tunnelRigPos = discFrame.pos.clone()
            .addScaledVector(discFrame.N, -0.56 + hoverY);
          const tunnelBasis = new THREE.Matrix4().makeBasis(
            discFrame.B, discFrame.N, discFrame.T.clone().negate()
          );
          const tunnelRigQuat = new THREE.Quaternion().setFromRotationMatrix(tunnelBasis);

          const tunnelCamPos = camFrame.pos.clone()
            .addScaledVector(camFrame.N, 0.90 - smoothY * 0.45)
            .addScaledVector(camFrame.B, smoothX * 1.05);
          const tunnelLookTarget = tunnelRigPos.clone()
            .lerp(aheadFrame.pos, 0.42)
            .addScaledVector(discFrame.N, 0.20)
            .addScaledVector(discFrame.B, smoothX * 0.75);

          protagonistRig.position.lerp(tunnelRigPos, handoff);
          protagonistRig.quaternion.slerp(tunnelRigQuat, handoff);

          cartridge.scale.setScalar(THREE.MathUtils.lerp(
            THREE.MathUtils.lerp(isMobile ? 1.05 : 1.32, 1.24, reloadNorm),
            1.24,
            handoff
          ));
          cartridge.rotation.x = THREE.MathUtils.lerp(
            THREE.MathUtils.lerp(-0.18, -0.34, reloadNorm) + smoothY * 0.08,
            -0.34 + smoothY * 0.12,
            handoff
          );
          cartridge.rotation.y = THREE.MathUtils.lerp(
            THREE.MathUtils.lerp(-0.42, 0.0, reloadNorm) + smoothX * 0.14,
            smoothX * 0.22,
            handoff
          );
          cartridge.rotation.z = THREE.MathUtils.lerp(
            THREE.MathUtils.lerp(0.06, 0.0, reloadNorm) - smoothX * 0.08,
            -smoothX * 0.14,
            handoff
          );

          camera.position.lerp(tunnelCamPos, handoff);
          const tunnelUp = camFrame.N;
          camera.up.copy(startFrame.N).lerp(tunnelUp, handoff).normalize();
          const blendedLookTarget = lookTarget.clone().lerp(tunnelLookTarget, handoff);
          camera.lookAt(blendedLookTarget);

          // Fade the mechanical shutter and reveal the corridor in step with the
          // physical camera hand-off. At handoff=1 these match the tunnel phase.
          shutterGroup.position.y *= 1 - handoff;
          const tunnelReveal = THREE.MathUtils.smoothstep(currentProgress, 0.18, 0.38);
          tunnelGroup.visible = tunnelReveal > 0.01;
          tunnelGroup.scale.setScalar(0.75 + tunnelReveal * 0.25);
          fog.density = THREE.MathUtils.lerp(
            THREE.MathUtils.lerp(0.032, 0.0085, THREE.MathUtils.smoothstep(currentProgress, 0.18, 0.28)),
            0.0085,
            handoff
          );
        }

        scene.background = null;
        fog.color.copy(bgDark).lerp(bgMaroon, heroThemeBlend).lerp(
          bgDark,
          THREE.MathUtils.smoothstep(currentProgress, 0.24, 0.38)
        );
      } else {
        // Phase 3 & 4: Full-Viewport Curved 3D Tunnel + Bright Exit Transition
        shutterGroup.position.y = 0;
        tunnelGroup.visible = true;
        tunnelGroup.scale.setScalar(1);

        const tunnelNorm = THREE.MathUtils.clamp((currentProgress - 0.28) / 0.72, 0, 1);
        const discU = 0.02 + tunnelNorm * 0.94;
        const totalLen = spline.getLength();
        const chaseU = THREE.MathUtils.clamp(discU - 4.2 / totalLen, 0.005, 0.95);
        const aheadU = THREE.MathUtils.clamp(discU + 0.045, 0.02, 0.995);

        const discFrame = sampleFrame(discU);
        const camFrame = sampleFrame(chaseU);
        const aheadFrame = sampleFrame(aheadU);

        const hoverY = prefersReducedMotion ? 0 : Math.sin(now * 0.003) * 0.05;
        protagonistRig.position.copy(discFrame.pos).addScaledVector(discFrame.N, -0.56 + hoverY);
        basisMat.makeBasis(discFrame.B, discFrame.N, discFrame.T.clone().negate());
        protagonistRig.quaternion.setFromRotationMatrix(basisMat);

        cartridge.scale.setScalar(1.24);
        cartridge.rotation.x = -0.34 + smoothY * 0.12;
        cartridge.rotation.y = smoothX * 0.22;
        cartridge.rotation.z = -smoothX * 0.14;

        const tppCamPos = camFrame.pos.clone()
          .addScaledVector(camFrame.N, 0.90 - smoothY * 0.45)
          .addScaledVector(camFrame.B, smoothX * 1.05);

        const tppLookTarget = protagonistRig.position.clone()
          .lerp(aheadFrame.pos, 0.42)
          .addScaledVector(discFrame.N, 0.20)
          .addScaledVector(discFrame.B, smoothX * 0.75);

        camera.up.copy(camFrame.N);
        camera.position.copy(tppCamPos);
        camera.lookAt(tppLookTarget);

        // Bright transition at end of tunnel (0.88 -> 1.00)
        const brightBlend = THREE.MathUtils.smoothstep(currentProgress, 0.88, 1.0);
        scene.background = null;
        fog.color.copy(bgDark).lerp(bgBright, brightBlend);
        fog.density = THREE.MathUtils.lerp(0.0085, 0.024, brightBlend);
      }

      renderer.render(scene, camera);

      // Update React HUD states cleanly when thresholds cross
      const hOp = THREE.MathUtils.clamp(1 - currentProgress / 0.14, 0, 1);
      setHeroOpacity(Number(hOp.toFixed(2)));

      const rOp = currentProgress > 0.12 && currentProgress < 0.28
        ? Math.sin(((currentProgress - 0.12) / 0.16) * Math.PI)
        : 0;
      setReloadCaptionOpacity(Number(rOp.toFixed(2)));

      const tProg = THREE.MathUtils.clamp((currentProgress - 0.28) / 0.72, 0, 1);
      setTunnelProgress(tProg);

      const wOp = THREE.MathUtils.smoothstep(currentProgress, 0.90, 0.99);
      setWhiteoutOpacity(Number(wOp.toFixed(2)));

      const nextPhase = currentProgress < 0.13 ? 'hero' : currentProgress < 0.38 ? 'reload' : currentProgress < 0.92 ? 'tunnel' : 'exit';
      if (nextPhase !== lastPhase) {
        lastPhase = nextPhase;
        setStagePhase(nextPhase);
      }

      const sectorIdx = tProg < 0.25 ? '01' : tProg < 0.5 ? '02' : tProg < 0.75 ? '03' : '04';
      if (sectorIdx !== lastSector) {
        lastSector = sectorIdx;
        const captions: Record<string, { sector: string; title: string; sub: string }> = {
          '01': { sector: '01', title: 'Ingress', sub: 'Connecting internal operations to customer experience.' },
          '02': { sector: '02', title: 'Banked Sweep', sub: 'Eliminating manual hand-offs and follow-up delays.' },
          '03': { sector: '03', title: 'System Corridor', sub: 'Order behind the scenes. Clarity on the surface.' },
          '04': { sector: '04', title: 'Emergence', sub: 'Entering the workflow archive.' }
        };
        setTunnelCaption(captions[sectorIdx]);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      envTex.dispose();
      plateTextures.forEach((t) => t.dispose());
      panelMaterials.forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, []);

  const handleStepTunnel = (delta: number) => {
    const trackEl = trackRef.current;
    if (!trackEl) return;
    const totalScrollable = trackEl.offsetHeight - window.innerHeight;
    window.scrollBy({ top: totalScrollable * delta, behavior: 'smooth' });
  };

  return (
    <section
      id="top"
      ref={trackRef}
      className="relative h-[380vh] w-full bg-black text-white md:h-[460vh]"
      aria-label="Silver Disc 3D Introduction and Tunnel"
    >
      {/* Sticky Full-Viewport Stage */}
      <div
        className="sticky top-0 h-screen h-[100svh] w-full overflow-hidden bg-black transition-colors duration-700"
        onPointerMove={(event) => {
          if (stagePhase !== 'hero' || window.innerWidth < 1280 || event.pointerType === 'touch' || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
          const x = THREE.MathUtils.clamp(event.clientX / window.innerWidth, 0, 1);
          // Left half becomes a full black field, right half a full white field.
          // The narrow split is reserved for the centered composition.
          const nextSide: 'left' | 'center' | 'right' = x < 0.44 ? 'left' : x > 0.56 ? 'right' : 'center';
          featherTargetRef.current = nextSide === 'left' ? 100 : nextSide === 'right' ? 0 : 50;
          if (heroSideRef.current !== nextSide) {
            heroSideRef.current = nextSide;
            setHeroSide(nextSide);
          }
        }}
        onPointerLeave={() => {
          featherTargetRef.current = 50;
          if (heroSideRef.current !== 'center') {
            heroSideRef.current = 'center';
            setHeroSide('center');
          }
        }}
      >
        {/* Feathered two-tone hero atmosphere, kept behind the transparent 3D canvas */}
        <div className="pointer-events-none absolute inset-0 z-0" style={{ opacity: Math.max(0, 1 - tunnelProgress / 0.18), transition: 'opacity 180ms linear' }}>
          {/* Desktop split: full-bleed black and white fields with a narrow, continuously animated seam. */}
          <div
            ref={featherDesktopRef}
            className="absolute inset-0 hidden xl:block"
            style={{
              backgroundColor: '#FFFFFF',
              backgroundImage: 'linear-gradient(90deg, #050505 0%, #050505 calc(var(--hero-split, 50%) - 0.7%), #8A8A8A var(--hero-split, 50%), #FFFFFF calc(var(--hero-split, 50%) + 0.7%), #FFFFFF 100%)',
              backgroundSize: '100% 100%',
              backgroundRepeat: 'no-repeat'
            }}
          />
          {/* Mobile keeps the same full-bleed split, rotated vertically. */}
          <div
            ref={featherMobileRef}
            className="absolute inset-0 xl:hidden"
            style={{
              backgroundColor: '#FFFFFF',
              backgroundImage: 'linear-gradient(180deg, #050505 0%, #050505 49.3%, #8A8A8A 50%, #FFFFFF 50.7%, #FFFFFF 100%)',
              backgroundSize: '100% 100%',
              backgroundRepeat: 'no-repeat'
            }}
          />
        </div>
        <canvas
          ref={dotCanvasRef}
          className="pointer-events-none absolute inset-0 z-[5] h-full w-full"
          style={{ opacity: heroOpacity }}
          aria-hidden="true"
        />
        {/* Continuous WebGL Canvas */}
        {!webglFailed ? (
          <canvas
            ref={canvasRef}
            className="absolute inset-0 z-10 h-full w-full block"
            aria-label="Interactive 3D Silver Disc optical cartridge and curved tunnel"
          />
        ) : (
          /* Clean SVG Architectural Fallback if WebGL cannot initialise */
          <div className="absolute inset-0 flex items-center justify-center bg-black p-8">
            <div className="flex flex-col items-center gap-6 text-center">
              <SilverDiscMark className="h-36 w-36 text-white" />
              <p className="text-xs uppercase tracking-[0.2em] text-[#737373]">
                MD-01 Optical Chassis · Static Schematic Fallback
              </p>
            </div>
          </div>
        )}

        {/* STAGE 1: HERO EDITORIAL OVERLAY */}
        <div
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            opacity: heroOpacity,
            transform: `translateY(${(1 - heroOpacity) * -28}px)`,
            transition: 'opacity 500ms ease, transform 500ms ease'
          }}
        >
          <div
            className={`pointer-events-auto absolute top-1/2 hidden w-[42vw] max-w-[620px] -translate-y-1/2 transition-all duration-[440ms] ease-[cubic-bezier(0.2,0.85,0.25,1)] xl:block ${heroSide === 'right' ? 'left-[-24vw] opacity-0' : 'left-[5vw] opacity-100'}`}
          >

            <h1 className="text-[clamp(3.5rem,8vw,7.5rem)] font-bold leading-[0.91] tracking-[-0.075em] text-white">
              <>
                <span className="block">Run the business.</span>
                <span className="mt-1 block text-[#929292]">Not after it.</span>
              </>
            </h1>

            <p className="mt-7 max-w-2xl text-[clamp(1.35rem,2.5vw,2rem)] font-medium leading-[1.12] tracking-[-0.045em] text-[#E2E2E2] sm:mt-9">
              Systems that keep the business moving.
            </p>

            <div className="mt-12 flex flex-wrap items-start gap-10 sm:mt-14 sm:gap-14">
              <a
                href="#work"
                onClick={(event) => {
                  event.preventDefault();
                  const dial = event.currentTarget.querySelector('[data-dial]') as HTMLElement | null;
                  if (dial) dial.style.transform = 'rotate(34deg)';
                  window.setTimeout(() => { window.location.hash = 'work'; }, 420);
                }}
                className="group flex w-[104px] flex-col items-center gap-4 text-center text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                aria-label="Explore the work"
              >
                <span className="relative flex h-[88px] w-[88px] items-center justify-center rounded-full border-2 border-[#F5F5F5] bg-[radial-gradient(circle_at_32%_25%,#FFFFFF_0%,#D8D8D8_24%,#858585_68%,#424242_100%)] shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),inset_0_-5px_9px_rgba(0,0,0,0.55),0_10px_24px_rgba(0,0,0,0.55)] transition-[filter] duration-200 group-hover:brightness-110">
                  <span className="absolute inset-[5px] rounded-full border border-white/10" />
                  <span className="absolute inset-[9px] rounded-full border border-dashed border-white/15" />
                  <span data-dial className="relative flex h-[58px] w-[58px] items-center justify-center rounded-full border-2 border-[#303030] bg-[conic-gradient(from_20deg,#FAFAFA,#A0A0A0,#F5F5F5,#777777,#FAFAFA)] shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),0_2px_8px_rgba(0,0,0,0.55)] transition-transform duration-[420ms] ease-out">
                    <span className="absolute left-1/2 top-[5px] h-[13px] w-[4px] -translate-x-1/2 rounded-full bg-[#171717] shadow-[0_0_2px_rgba(255,255,255,0.9)]" />
                    <span className="h-2 w-2 rounded-full border border-white/60 bg-[#555]" />
                  </span>
                </span>
                <span className="rounded-sm bg-black/85 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white shadow-lg">Explore work</span>
              </a>

              <a
                href="#contact"
                onClick={(event) => {
                  event.preventDefault();
                  const dial = event.currentTarget.querySelector('[data-dial]') as HTMLElement | null;
                  if (dial) dial.style.transform = 'rotate(-34deg)';
                  window.setTimeout(() => { window.location.hash = 'contact'; }, 420);
                }}
                className="group flex w-[104px] flex-col items-center gap-4 text-center text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                aria-label="Start a conversation"
              >
                <span className="relative flex h-[88px] w-[88px] items-center justify-center rounded-full border-2 border-[#F5F5F5] bg-[radial-gradient(circle_at_32%_25%,#FFFFFF_0%,#D8D8D8_24%,#858585_68%,#424242_100%)] shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),inset_0_-5px_9px_rgba(0,0,0,0.55),0_10px_24px_rgba(0,0,0,0.55)] transition-[filter] duration-200 group-hover:brightness-110">
                  <span className="absolute inset-[5px] rounded-full border border-white/10" />
                  <span className="absolute inset-[9px] rounded-full border border-dashed border-white/15" />
                  <span data-dial className="relative flex h-[58px] w-[58px] items-center justify-center rounded-full border-2 border-[#303030] bg-[conic-gradient(from_20deg,#FAFAFA,#A0A0A0,#F5F5F5,#777777,#FAFAFA)] shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),0_2px_8px_rgba(0,0,0,0.55)] transition-transform duration-[420ms] ease-out">
                    <span className="absolute left-1/2 top-[5px] h-[13px] w-[4px] -translate-x-1/2 rounded-full bg-[#171717] shadow-[0_0_2px_rgba(255,255,255,0.9)]" />
                    <span className="h-2 w-2 rounded-full border border-white/60 bg-[#555]" />
                  </span>
                </span>
                <span className="rounded-sm bg-black/85 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white shadow-lg">Talk to us</span>
              </a>
            </div>
          </div>
          <div
            className={`pointer-events-auto absolute right-[7vw] top-1/2 hidden w-[42vw] max-w-[620px] -translate-y-1/2 text-right transition-all duration-[440ms] ease-[cubic-bezier(0.2,0.85,0.25,1)] xl:block ${heroSide === 'left' ? 'translate-x-[24vw] opacity-0' : 'translate-x-0 opacity-100'}`}
          >
            <h1 className="text-[clamp(3.5rem,8vw,7.5rem)] font-bold leading-[0.91] tracking-[-0.075em] text-[#090909]">
              <span className="block">Build a brand.</span>
              <span className="mt-1 block text-[var(--sd-accent)]">Make it matter.</span>
            </h1>
            <p className="mt-7 text-[clamp(1.35rem,2.5vw,2rem)] font-medium leading-[1.12] tracking-[-0.045em] text-[#333333] sm:mt-9">
              An identity people recognise and remember.
            </p>
            <div className="mt-12 flex flex-wrap justify-end gap-10 sm:mt-14 sm:gap-14">
              <a href="#work" onClick={(event) => { event.preventDefault(); const dial = event.currentTarget.querySelector('[data-brand-dial]') as HTMLElement | null; if (dial) dial.style.transform = 'rotate(38deg)'; window.setTimeout(() => { window.location.hash = 'work'; }, 260); }} className="pointer-events-auto group flex w-[104px] flex-col items-center gap-4 text-center text-white" aria-label="Explore the work">
                <span className="relative flex h-[88px] w-[88px] items-center justify-center rounded-full border-2 border-[#F5F5F5] bg-[radial-gradient(circle_at_32%_25%,#FFFFFF_0%,#D8D8D8_24%,#858585_68%,#424242_100%)] shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),inset_0_-5px_9px_rgba(0,0,0,0.55),0_10px_24px_rgba(0,0,0,0.55)] transition-[filter] duration-200 group-hover:brightness-110">
                  <span data-brand-dial className="relative flex h-[58px] w-[58px] items-center justify-center rounded-full border-2 border-[#303030] bg-[conic-gradient(from_20deg,#FAFAFA,#A0A0A0,#F5F5F5,#777777,#FAFAFA)] shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),0_2px_8px_rgba(0,0,0,0.55)] transition-transform duration-[420ms] ease-out">
                    <span className="absolute inset-[5px] rounded-full border border-white/10" />
                    <span className="absolute inset-[9px] rounded-full border border-dashed border-white/15" />
                    <span className="absolute left-1/2 top-[5px] h-[13px] w-[4px] -translate-x-1/2 rounded-full bg-[#171717] shadow-[0_0_2px_rgba(255,255,255,0.9)]" />
                    <span className="h-2 w-2 rounded-full border border-white/60 bg-[#555]" />
                  </span>
                </span>
                <span className="rounded-sm bg-white/90 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--sd-accent)] shadow-lg">Explore work</span>
              </a>
              <a href="#contact" onClick={(event) => { event.preventDefault(); const dial = event.currentTarget.querySelector('[data-brand-dial]') as HTMLElement | null; if (dial) dial.style.transform = 'rotate(-38deg)'; window.setTimeout(() => { window.location.hash = 'contact'; }, 260); }} className="pointer-events-auto group flex w-[104px] flex-col items-center gap-4 text-center text-[var(--sd-accent)]" aria-label="Start a conversation">
                <span className="relative flex h-[88px] w-[88px] items-center justify-center rounded-full border-2 border-[#F5F5F5] bg-[radial-gradient(circle_at_32%_25%,#FFFFFF_0%,#D8D8D8_24%,#858585_68%,#424242_100%)] shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),inset_0_-5px_9px_rgba(0,0,0,0.55),0_10px_24px_rgba(0,0,0,0.55)] transition-[filter] duration-200 group-hover:brightness-110">
                  <span data-brand-dial className="relative flex h-[58px] w-[58px] items-center justify-center rounded-full border-2 border-[#303030] bg-[conic-gradient(from_20deg,#FAFAFA,#A0A0A0,#F5F5F5,#777777,#FAFAFA)] shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),0_2px_8px_rgba(0,0,0,0.55)] transition-transform duration-[420ms] ease-out">
                    <span className="absolute inset-[5px] rounded-full border border-white/10" />
                    <span className="absolute inset-[9px] rounded-full border border-dashed border-white/15" />
                    <span className="absolute left-1/2 top-[5px] h-[13px] w-[4px] -translate-x-1/2 rounded-full bg-[#171717] shadow-[0_0_2px_rgba(255,255,255,0.9)]" />
                    <span className="h-2 w-2 rounded-full border border-white/60 bg-[#555]" />
                  </span>
                </span>
                <span className="rounded-sm bg-white/90 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--sd-accent)] shadow-lg">Talk to us</span>
              </a>
            </div>
          </div>

          {/* Mobile editorial layout: two clear stacked panels around the 3D object */}
          <div className="pointer-events-auto absolute inset-x-0 top-0 z-30 flex h-full flex-col justify-between px-5 pb-[max(2rem,5svh)] pt-[max(6rem,13svh)] xl:hidden">
            <div className="w-fit max-w-[19rem] rounded-sm border border-white/15 bg-[#080808]/95 p-4 shadow-[0_12px_36px_rgba(0,0,0,0.28)] backdrop-blur-md sm:p-5">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/80">Silver Disc · Core Systems</p>
              <h1 className="text-[clamp(2.25rem,10vw,3.35rem)] font-bold leading-[0.9] tracking-[-0.075em] text-white">
                Run the business.<br /><span className="text-white/75">Not after it.</span>
              </h1>
              <p className="mt-3 max-w-[15rem] text-sm leading-snug text-white/90">Systems that keep the business moving.</p>
              <a href="#work" className="mt-4 inline-flex min-h-10 items-center border border-white/80 px-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-white">
                Explore work <span className="ml-3" aria-hidden="true">↗</span>
              </a>
            </div>

            <div className="ml-auto w-fit max-w-[19rem] rounded-sm border border-black/10 bg-white/[0.97] p-4 text-right shadow-[0_12px_36px_rgba(0,0,0,0.18)] backdrop-blur-md sm:p-5">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#454545]">Meancore · Brand Studio</p>
              <h2 className="text-[clamp(2.1rem,9.2vw,3.15rem)] font-bold leading-[0.9] tracking-[-0.075em] text-black">
                Build a brand.<br /><span className="text-[var(--sd-accent)]">Make it matter.</span>
              </h2>
              <p className="mt-3 ml-auto max-w-[15rem] text-sm leading-snug text-[#303030]">An identity people recognise and remember.</p>
              <a href="#contact" className="mt-4 inline-flex min-h-10 items-center border border-[#333333] px-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#111111]">
                Talk to us <span className="ml-3" aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>

        {/* STAGE 2: MECHANICAL RELOAD CAPTION */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-14 z-10 flex flex-col items-center px-6 text-center"
          style={{ opacity: reloadCaptionOpacity }}
        >
          <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#A3A3A3]">
            Mechanical Reload · Shutter &amp; Platter Lock
          </span>
          <p className="mt-2 text-lg font-medium tracking-[-0.02em] text-white sm:text-xl">
            Order behind the scenes. Clarity on the surface.
          </p>
        </div>

        {/* STAGE 3: FULL-VIEWPORT TUNNEL HUD */}
        {stagePhase === 'tunnel' && (
          <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between px-6 pt-24 pb-8 sm:px-10">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#A3A3A3]">
                  Sector {tunnelCaption.sector} · System Corridor
                </span>
                <h2 className="mt-1 text-2xl font-bold tracking-[-0.03em] text-white sm:text-3xl">
                  {tunnelCaption.title}
                </h2>
                <p className="mt-1 max-w-sm text-sm text-[#B5B5B5]">{tunnelCaption.sub}</p>
              </div>

              <div className="pointer-events-auto flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleStepTunnel(-0.18)}
                  className="border border-white/25 bg-black/70 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:border-white"
                  aria-label="Scroll backward in tunnel"
                >
                  &uarr; Back
                </button>
                <button
                  type="button"
                  onClick={() => handleStepTunnel(0.18)}
                  className="border border-white/25 bg-black/70 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:border-white"
                  aria-label="Scroll forward in tunnel"
                >
                  Advance &darr;
                </button>
              </div>
            </div>

            {/* Minimal Bottom Progress Bar */}
            <div className="mx-auto w-full max-w-md">
              <div className="mb-2 flex justify-between text-[11px] uppercase tracking-[0.18em] text-[#A3A3A3]">
                <span>Tunnel Depth</span>
                <span className="tabular-nums">{Math.round(tunnelProgress * 100)}%</span>
              </div>
              <div className="h-[1px] w-full bg-white/20">
                <div
                  className="h-[2px] bg-white transition-all duration-75"
                  style={{ width: `${Math.round(tunnelProgress * 100)}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* STAGE 4: BRIGHT HIGH-CONTRAST EXIT TRANSITION INTO WORK SECTION */}
        <div
          className="pointer-events-none absolute inset-0 z-20 bg-white"
          style={{ opacity: whiteoutOpacity }}
        />
      </div>
    </section>
  );
};

// ============================================================================
// COMPONENT 2: WORK SECTION & 10-CARD CYLINDRICAL CAROUSEL + ROTATING DISC
// ============================================================================

const CylindricalWorkSection: React.FC = () => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pivotRef = useRef<HTMLDivElement | null>(null);
  const discCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const expandedCardRef = useRef<HTMLElement | null>(null);

  const [activeSlide, setActiveSlide] = useState(0);
  const [selectedStory, setSelectedStory] = useState<WorkflowStory | null>(null);

  // Pre-generate 10 high-contrast monochrome plate data URLs
  const plateDataUrls = useMemo(() => {
    return WORKFLOW_STORIES.map((story) =>
      generateEditorialPlateCanvas(story.plateVariant, 'FIELD NOTE').toDataURL('image/png')
    );
  }, []);

  // Embedded Slowly Rotating 3D Silver Disc Centerpiece inside the Carousel
  useEffect(() => {
    const canvas = discCanvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(320, 320);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
    camera.position.set(0.9, -0.45, 5.1);
    camera.lookAt(0, 0, 0);

    const envTex = createMonochromeStudioEnv(renderer);
    scene.environment = envTex;

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
    keyLight.position.set(2, 4, 6);
    scene.add(keyLight, new THREE.AmbientLight(0xffffff, 0.45));

    const { cartridge, discGroup, platterMat, shutterMat } = buildProceduralCartridge(renderer);
    let lastShutterAccent = '';
    cartridge.scale.setScalar(0.92);
    scene.add(cartridge);

    let rafId = 0;
    let prev = performance.now();
    const animateDisc = (now: number) => {
      rafId = requestAnimationFrame(animateDisc);
      if (document.hidden) {
        prev = now;
        return;
      }
      const dt = Math.min((now - prev) / 1000, 0.05);
      prev = now;
      discGroup.rotation.z -= dt * 0.45;
      platterMat.uniforms.uSpinAngle.value = discGroup.rotation.z;
      const currentAccent = getComputedStyle(document.documentElement).getPropertyValue('--sd-accent').trim();
      if (currentAccent && currentAccent !== lastShutterAccent) {
        shutterMat.color.set(currentAccent);
        lastShutterAccent = currentAccent;
      }
      cartridge.rotation.y = Math.sin(now * 0.0008) * 0.22;
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animateDisc);

    return () => {
      cancelAnimationFrame(rafId);
      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  // 20-Strip Curved Cylindrical Carousel Physics & DOM Choreography
  const stateRef = useRef({
    currentAngle: 0,
    targetAngle: 0,
    isDragging: false,
    dragDistance: 0,
    startX: 0,
    dragStartAngle: 0,
    hoveredIdx: null as number | null,
    isOpen: false
  });

  useEffect(() => {
    stateRef.current.isOpen = Boolean(selectedStory);
  }, [selectedStory]);

  useEffect(() => {
    const stage = stageRef.current;
    const pivot = pivotRef.current;
    if (!stage || !pivot) return;

    const TOTAL_CARDS = WORKFLOW_STORIES.length;
    const SLOT_ANGLE = 360 / TOTAL_CARDS;
    const SLICES_PER_CARD = 20;

    pivot.innerHTML = '';

    interface StripRecord {
      strip: HTMLDivElement;
      inner: HTMLDivElement;
      shade: HTMLDivElement;
      sliceIndex: number;
    }

    interface CardRecord {
      group: HTMLDivElement;
      strips: StripRecord[];
      overlay: HTMLDivElement;
      cardIndex: number;
    }

    const cardNodes: CardRecord[] = WORKFLOW_STORIES.map((story, cardIndex) => {
      const group = document.createElement('div');
      group.style.position = 'absolute';
      group.style.left = '0';
      group.style.top = '0';
      group.style.transformStyle = 'preserve-3d';

      const strips: StripRecord[] = [];
      for (let s = 0; s < SLICES_PER_CARD; s++) {
        const strip = document.createElement('div');
        strip.style.position = 'absolute';
        strip.style.overflow = 'hidden';
        strip.style.backfaceVisibility = 'hidden';
        strip.style.transformStyle = 'preserve-3d';
        strip.style.backgroundColor = '#F4F4F4';
        strip.style.borderTop = '1px solid rgba(0,0,0,0.16)';
        strip.style.borderBottom = '1px solid rgba(0,0,0,0.16)';
        strip.style.pointerEvents = 'none';
        if (s === 0) strip.style.borderLeft = '1px solid rgba(0,0,0,0.16)';
        if (s === SLICES_PER_CARD - 1) strip.style.borderRight = '1px solid rgba(0,0,0,0.16)';

        const inner = document.createElement('div');
        inner.style.position = 'absolute';
        inner.style.top = '0';
        inner.style.height = '100%';
        inner.style.backgroundImage = `url("${plateDataUrls[cardIndex]}")`;
        inner.style.backgroundSize = 'cover';
        inner.style.backgroundPosition = 'center';

        const shade = document.createElement('div');
        shade.style.position = 'absolute';
        shade.style.inset = '0';
        shade.style.backgroundColor = '#000000';
        shade.style.opacity = '0';

        strip.appendChild(inner);
        strip.appendChild(shade);
        group.appendChild(strip);
        strips.push({ strip, inner, shade, sliceIndex: s });
      }

      const overlay = document.createElement('div');
      overlay.dataset.cardIndex = String(cardIndex);
      overlay.style.position = 'absolute';
      overlay.style.transformStyle = 'preserve-3d';
      overlay.style.backfaceVisibility = 'hidden';
      overlay.style.cursor = 'pointer';

      overlay.innerHTML = `
        <div style="position:absolute; top:12px; left:12px; padding:4px 9px; background:#000000; color:#FFFFFF; font-size:11px; font-weight:500; letter-spacing:0.06em;">
          ${story.category}
        </div>
        <div style="position:absolute; left:0; right:0; bottom:-48px; display:flex; justify-content:space-between; align-items:baseline; gap:12px; pointer-events:none;">
          <span style="font-size:16px; font-weight:700; letter-spacing:-0.02em; color:#000000;">${story.title}</span>
          <span style="font-size:12px; color:#525252;">Read note &rarr;</span>
        </div>
      `;

      group.appendChild(overlay);
      pivot.appendChild(group);
      return { group, strips, overlay, cardIndex };
    });

    let radius = 640;
    let cardWidth = 420;
    let cardHeight = 262;
    const cardArcAngle = SLOT_ANGLE * 0.88;

    const updateGeometry = () => {
      const vw = stage.clientWidth || window.innerWidth;
      const vh = stage.clientHeight || 560;
      radius = Math.max(310, vw * 0.46);
      const arcRad = (cardArcAngle * Math.PI) / 180;
      cardWidth = Math.min(radius * arcRad, vw * 0.68);
      cardHeight = Math.min(cardWidth * 0.625, vh * 0.56);

      const sliceArcRad = arcRad / SLICES_PER_CARD;
      const sliceWidth = radius * sliceArcRad + 0.9;

      cardNodes.forEach(({ strips, overlay }) => {
        strips.forEach(({ strip, inner, sliceIndex }) => {
          strip.style.width = `${sliceWidth}px`;
          strip.style.height = `${cardHeight}px`;
          strip.style.marginLeft = `${-sliceWidth / 2}px`;
          strip.style.marginTop = `${-cardHeight / 2}px`;

          inner.style.width = `${cardWidth}px`;
          inner.style.left = `${-sliceIndex * (cardWidth / SLICES_PER_CARD)}px`;
        });

        overlay.style.width = `${cardWidth}px`;
        overlay.style.height = `${cardHeight}px`;
        overlay.style.marginLeft = `${-cardWidth / 2}px`;
        overlay.style.marginTop = `${-cardHeight / 2}px`;
      });
    };

    updateGeometry();
    window.addEventListener('resize', updateGeometry);

    const onPointerDown = (e: PointerEvent) => {
      if (stateRef.current.isOpen) return;
      stateRef.current.isDragging = true;
      stateRef.current.dragDistance = 0;
      stateRef.current.hoveredIdx = null;
      stateRef.current.startX = e.clientX;
      stateRef.current.dragStartAngle = stateRef.current.targetAngle;
      stage.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (stateRef.current.isOpen) return;
      if (stateRef.current.isDragging) {
        const dx = e.clientX - stateRef.current.startX;
        stateRef.current.dragDistance = Math.abs(dx);
        stateRef.current.targetAngle = stateRef.current.dragStartAngle - (dx / Math.max(stage.clientWidth, 320)) * 135;
        return;
      }
      const target = e.target as HTMLElement;
      const cardEl = target.closest('[data-card-index]') as HTMLElement | null;
      stateRef.current.hoveredIdx = cardEl ? Number(cardEl.dataset.cardIndex) : null;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (stateRef.current.isOpen) return;
      const wasClick = stateRef.current.isDragging && stateRef.current.dragDistance < 7;
      const target = e.target as HTMLElement;
      const cardEl = target.closest('[data-card-index]') as HTMLElement | null;

      stateRef.current.isDragging = false;
      stage.style.cursor = 'grab';

      if (wasClick && cardEl) {
        const idx = Number(cardEl.dataset.cardIndex);
        if (WORKFLOW_STORIES[idx]) {
          // Center the clicked card and expand it
          const currentSlot = Math.round(stateRef.current.targetAngle / SLOT_ANGLE);
          const normalizedCurrent = ((currentSlot % TOTAL_CARDS) + TOTAL_CARDS) % TOTAL_CARDS;
          let diff = idx - normalizedCurrent;
          if (diff > TOTAL_CARDS / 2) diff -= TOTAL_CARDS;
          if (diff < -TOTAL_CARDS / 2) diff += TOTAL_CARDS;
          stateRef.current.targetAngle = (currentSlot + diff) * SLOT_ANGLE;
          setSelectedStory(WORKFLOW_STORIES[idx]);
        }
      }
      stateRef.current.dragDistance = 0;
    };

    const onWheel = (e: WheelEvent) => {
      if (stateRef.current.isOpen) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
        e.preventDefault();
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        stateRef.current.targetAngle += delta * 0.05;
      }
    };

    stage.addEventListener('pointerdown', onPointerDown);
    stage.addEventListener('pointermove', onPointerMove);
    stage.addEventListener('pointerup', onPointerUp);
    stage.addEventListener('pointercancel', onPointerUp);
    stage.addEventListener('wheel', onWheel, { passive: false });

    const normalizeAngle = (deg: number) => ((((deg + 180) % 360) + 360) % 360) - 180;
    let rafId = 0;
    let lastReportedIdx = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const st = stateRef.current;
      st.currentAngle += (st.targetAngle - st.currentAngle) * 0.09;

      pivot.style.transform = `translateZ(${-radius * 0.88}px)`;

      const activeIdx = (((Math.round(st.currentAngle / SLOT_ANGLE) % TOTAL_CARDS) + TOTAL_CARDS) % TOTAL_CARDS);
      if (activeIdx !== lastReportedIdx) {
        lastReportedIdx = activeIdx;
        setActiveSlide(activeIdx);
      }

      const sliceStepDeg = cardArcAngle / SLICES_PER_CARD;

      cardNodes.forEach(({ group, strips, overlay, cardIndex }) => {
        const cardCenterAngle = normalizeAngle(cardIndex * SLOT_ANGLE - st.currentAngle);

        // Keep 3 primary cards prominent (center + curved left/right neighbors)
        if (Math.abs(cardCenterAngle) > 84) {
          group.style.display = 'none';
          return;
        }
        group.style.display = 'block';

        const isHovered = st.hoveredIdx === cardIndex && !st.isDragging;
        const radialOffset = isHovered ? radius + 22 : radius;

        overlay.style.transform = `rotateY(${cardCenterAngle}deg) translateZ(${radialOffset + 2}px)`;
        const fade = Math.max(0, 1 - Math.pow(Math.abs(cardCenterAngle) / 78, 2.2));
        overlay.style.opacity = String(fade);

        strips.forEach(({ strip, shade, sliceIndex }) => {
          const offsetFromCenter = (sliceIndex - (SLICES_PER_CARD - 1) / 2) * sliceStepDeg;
          const theta = cardCenterAngle + offsetFromCenter;
          const absTheta = Math.abs(theta);

          if (absTheta > 82) {
            strip.style.visibility = 'hidden';
          } else {
            strip.style.visibility = 'visible';
            strip.style.transform = `rotateY(${theta}deg) translateZ(${radialOffset}px)`;
            const edgeRatio = Math.min(1, absTheta / 80);
            shade.style.opacity = String(Math.pow(edgeRatio, 1.8) * 0.42);
          }
        });
      });
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateGeometry);
      stage.removeEventListener('pointerdown', onPointerDown);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerup', onPointerUp);
      stage.removeEventListener('pointercancel', onPointerUp);
      stage.removeEventListener('wheel', onWheel);
    };
  }, [plateDataUrls]);

  // Animate Expanded Story Unbending Open
  useEffect(() => {
    if (selectedStory && expandedCardRef.current) {
      expandedCardRef.current.animate(
        [
          { transform: 'perspective(1100px) rotateY(-14deg) scaleX(0.76) scaleY(1.06)', opacity: 0.2 },
          { transform: 'perspective(1100px) rotateY(4deg) scaleX(1.03) scaleY(0.99)', opacity: 1, offset: 0.6 },
          { transform: 'perspective(1100px) rotateY(0deg) scaleX(1) scaleY(1)', opacity: 1 }
        ],
        {
          duration: 460,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'forwards'
        }
      );
    }
  }, [selectedStory]);

  const handleCloseStory = useCallback(() => {
    if (!expandedCardRef.current) {
      setSelectedStory(null);
      return;
    }
    const anim = expandedCardRef.current.animate(
      [
        { transform: 'perspective(1100px) scaleX(1) scaleY(1)', opacity: 1 },
        { transform: 'perspective(1100px) scaleX(0.78) scaleY(1.04)', opacity: 0 }
      ],
      {
        duration: 240,
        easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
        fill: 'forwards'
      }
    );
    anim.onfinish = () => setSelectedStory(null);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedStory) {
        handleCloseStory();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedStory, handleCloseStory]);

  const stepCarousel = (dir: number) => {
    const slotAngle = 360 / WORKFLOW_STORIES.length;
    const currentSlot = Math.round(stateRef.current.targetAngle / slotAngle);
    stateRef.current.targetAngle = (currentSlot + dir) * slotAngle;
  };

  return (
    <section id="work" className="border-b border-black/15 bg-white py-24 text-black sm:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        <div className="grid grid-cols-1 gap-8 border-b border-black/15 pb-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-[#525252]">
              Work &amp; Workflow Scenarios
            </p>
            <h2 className="text-[36px] font-bold leading-[1.06] tracking-[-0.03em] text-black sm:text-[52px]">
              What do we do at Silver Disc?
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-[16px] leading-[1.65] text-[#525252] sm:text-[18px]">
              We help good businesses run better, follow up properly and give their people more room to do the work that matters. Better systems behind the scenes. Better experiences for the people on the other end.
            </p>
          </div>
        </div>

        {/* Carousel Controls & Position Counter */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="tabular-nums text-sm font-bold tracking-[0.06em] text-black">
              {String(activeSlide + 1).padStart(2, '0')} / {String(WORKFLOW_STORIES.length).padStart(2, '0')}
            </span>
            <span className="text-xs text-[#525252]">
              — {WORKFLOW_STORIES[activeSlide]?.title}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => stepCarousel(-1)}
              className="border border-black/25 bg-white px-4 py-2 text-xs font-bold text-black transition-colors hover:bg-black hover:text-white"
              aria-label="Previous workflow story"
            >
              &larr; Prev
            </button>
            <button
              type="button"
              onClick={() => stepCarousel(1)}
              className="border border-black/25 bg-white px-4 py-2 text-xs font-bold text-black transition-colors hover:bg-black hover:text-white"
              aria-label="Next workflow story"
            >
              Next &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* Full-Viewport Width Curved 3D Cylindrical Stage */}
      <div
        ref={stageRef}
        className="relative mt-6 h-[470px] w-full overflow-hidden border-t border-b border-black/15 bg-[#F4F4F4] sm:h-[560px]"
        style={{ perspective: '1150px', perspectiveOrigin: '50% 50%', cursor: 'grab', touchAction: 'pan-y' }}
      >
        {/* Slowly Rotating Hard Drive Visual Centrepiece Inside the Cylinder Axis */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-20">
          <canvas ref={discCanvasRef} width={320} height={320} className="h-72 w-72 sm:h-80 sm:w-80" />
        </div>

        {/* 3D Pivot for the 20-Strip Curved Cards */}
        <div
          ref={pivotRef}
          className="absolute left-1/2 top-[45%] h-0 w-0"
          style={{ transformStyle: 'preserve-3d' }}
        />

        {/* Subtle Lateral Fade Framing */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: 'radial-gradient(ellipse 72% 84% at 50% 50%, transparent 58%, #F4F4F4 100%)'
          }}
        />
      </div>

      <div className="mx-auto mt-4 flex max-w-7xl flex-wrap items-center justify-between gap-2 px-6 text-xs text-[#525252] sm:px-10">
        <span>Drag horizontally to rotate cylinder · Click any card to unbend and inspect the full field note</span>
        <span>Illustrative workflow scenarios</span>
      </div>

      {/* Expanded Workflow Story Panel */}
      {selectedStory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-labelledby="story-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleCloseStory();
          }}
        >
          <article
            ref={expandedCardRef}
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-black bg-white p-7 text-black sm:p-10"
          >
            <div className="flex items-start justify-between gap-4 border-b border-black/15 pb-5">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#525252]">
                  {selectedStory.category}
                </p>
                <h3
                  id="story-modal-title"
                  className="mt-2 text-2xl font-bold tracking-[-0.03em] text-black sm:text-4xl"
                >
                  {selectedStory.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={handleCloseStory}
                className="border border-black px-3.5 py-1.5 text-xs font-bold text-black transition-colors hover:bg-black hover:text-white"
              >
                Close (Esc)
              </button>
            </div>

            <p className="mt-6 text-[17px] font-medium leading-[1.6] text-black">
              {selectedStory.summary}
            </p>

            <div className="mt-8 grid grid-cols-1 gap-6 border-t border-black/15 pt-6 sm:grid-cols-3">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[#525252]">
                  Where it started
                </h4>
                <p className="mt-2.5 text-sm leading-[1.65] text-black">
                  {selectedStory.whereItStarted}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[#525252]">
                  What was put in place
                </h4>
                <p className="mt-2.5 text-sm leading-[1.65] text-black">
                  {selectedStory.whatWasPutInPlace}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[#525252]">
                  The human difference
                </h4>
                <p className="mt-2.5 text-sm leading-[1.65] text-black">
                  {selectedStory.humanDifference}
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-black/15 pt-5">
              <div className="flex flex-wrap gap-2">
                {selectedStory.tags.map((tag) => (
                  <span
                    key={tag}
                    className="border border-black/20 bg-[#F4F4F4] px-3 py-1 text-xs font-medium text-black"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <a
                href="#contact"
                onClick={handleCloseStory}
                className="bg-black px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#525252]"
              >
                Discuss a similar workflow &rarr;
              </a>
            </div>
          </article>
        </div>
      )}
    </section>
  );
};

// ============================================================================
// COMPONENT 3: SERVICES & INTERACTIVE THREE-PILLAR EXPLORER
// ============================================================================

const ServicesExplorerSection: React.FC = () => {
  const [activePillarId, setActivePillarId] = useState<'revenue' | 'operations' | 'brand'>('revenue');
  const [expandedDeliverable, setExpandedDeliverable] = useState<string | null>(null);

  const activePillar = useMemo(
    () => SERVICE_PILLARS.find((p) => p.id === activePillarId) || SERVICE_PILLARS[0],
    [activePillarId]
  );

  const handleSelectPillar = (id: 'revenue' | 'operations' | 'brand') => {
    setActivePillarId(id);
    setExpandedDeliverable(null);
  };

  return (
    <section id="what-we-do" className="border-b border-white/15 bg-black py-24 text-white sm:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        {/* Header */}
        <div className="grid grid-cols-1 gap-8 border-b border-white/15 pb-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-[#A3A3A3]">
              What We Do
            </p>
            <h2 className="text-[38px] font-bold leading-[1.05] tracking-[-0.03em] text-white sm:text-[56px]">
              Less chasing.<br />
              More good days.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-[18px] font-medium leading-[1.5] text-white">
              We sell business outcomes, not software tools.
            </p>
            <p className="mt-2 text-[15px] leading-[1.6] text-[#A3A3A3]">
              Three connected pillars uniting internal revenue operations with external brand clarity.
            </p>
          </div>
        </div>

        {/* Selectable Pillar Tabs */}
        <div
          className="mt-10 grid grid-cols-1 border border-white/20 md:grid-cols-3"
          role="tablist"
          aria-label="Service Pillars"
        >
          {SERVICE_PILLARS.map((pillar, idx) => {
            const isActive = pillar.id === activePillarId;
            return (
              <button
                key={pillar.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectPillar(pillar.id)}
                className={`flex flex-col items-start justify-between p-6 text-left transition-colors sm:p-7 ${
                  idx > 0 ? 'border-t border-white/20 md:border-t-0 md:border-l' : ''
                } ${
                  isActive
                    ? 'bg-white text-black'
                    : 'bg-black text-white hover:bg-white/5'
                }`}
              >
                <span
                  className={`text-[11px] font-medium uppercase tracking-[0.18em] ${
                    isActive ? 'text-[#525252]' : 'text-[#8E8E8E]'
                  }`}
                >
                  {pillar.code} · {pillar.division}
                </span>
                <span className="mt-3 text-xl font-bold tracking-[-0.02em]">
                  {pillar.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Pillar Detail Explorer */}
        <div className="mt-8 grid grid-cols-1 gap-10 border border-white/15 bg-[#0A0A0A] p-7 sm:p-10 lg:grid-cols-12">
          {/* Left Column: Heading, Description, Outcome & Architectural Index */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#A3A3A3]">
                {activePillar.division}
              </p>
              <h3 className="mt-2 text-2xl font-bold tracking-[-0.03em] text-white sm:text-3xl">
                {activePillar.title}
              </h3>
              <p className="mt-4 text-[15px] leading-[1.65] text-[#C4C4C4]">
                {activePillar.description}
              </p>

              <div className="mt-7 border-l-2 border-white pl-4">
                <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8E8E8E]">
                  Central Outcome
                </span>
                <p className="mt-1 text-[16px] font-bold leading-[1.45] text-white">
                  {activePillar.outcome}
                </p>
              </div>
            </div>

            {/* Supporting Visual Architectural Index */}
            <div className="mt-10 border-t border-white/15 pt-6">
              <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8E8E8E]">
                System Sequence
              </span>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {activePillar.architectureNodes.map((node) => (
                  <div key={node.step} className="border border-white/15 bg-black p-3.5">
                    <span className="tabular-nums text-[11px] font-bold text-[#8E8E8E]">
                      {node.step}
                    </span>
                    <div className="mt-1 text-sm font-bold text-white">{node.label}</div>
                    <div className="mt-0.5 text-xs text-[#9E9E9E]">{node.note}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Expandable Deliverables List */}
          <div className="lg:col-span-7">
            <div className="mb-4 flex items-center justify-between border-b border-white/15 pb-3">
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-[#A3A3A3]">
                Deliverables &amp; Capabilities
              </span>
              <span className="text-xs text-[#8E8E8E]">Select any item for detail</span>
            </div>

            <div className="divide-y divide-white/15 border-b border-white/15">
              {activePillar.deliverables.map((item) => {
                const isOpen = expandedDeliverable === item.name;
                return (
                  <div key={item.name} className="py-3.5">
                    <button
                      type="button"
                      onClick={() => setExpandedDeliverable(isOpen ? null : item.name)}
                      className="flex w-full items-center justify-between gap-4 text-left"
                      aria-expanded={isOpen}
                    >
                      <span className="text-[15px] font-medium text-white sm:text-[16px]">
                        {item.name}
                      </span>
                      <span className="tabular-nums text-sm font-bold text-[#A3A3A3]">
                        {isOpen ? '−' : '+'}
                      </span>
                    </button>
                    {isOpen && (
                      <p className="mt-2.5 max-w-2xl text-sm leading-[1.6] text-[#A3A3A3]">
                        {item.detail}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Three Starting Points (Zero Public Pricing) */}
        <div className="mt-16">
          <div className="flex flex-col justify-between gap-3 border-b border-white/15 pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#A3A3A3]">
                Starting Points
              </p>
              <h3 className="mt-1 text-2xl font-bold tracking-[-0.02em] text-white">
                Three ways engagements commonly begin.
              </h3>
            </div>
            <p className="text-xs text-[#A3A3A3]">
              Scope is determined around the business and agreed before work begins.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {STARTING_POINTS.map((pkg) => (
              <div
                key={pkg.code}
                className="flex flex-col justify-between border border-white/15 bg-[#0A0A0A] p-7"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="tabular-nums text-xs font-bold uppercase tracking-[0.18em] text-[#8E8E8E]">
                      Option {pkg.code}
                    </span>
                    <span className="text-xs text-[#A3A3A3]">{pkg.division}</span>
                  </div>
                  <h4 className="mt-3 text-xl font-bold tracking-[-0.02em] text-white">
                    {pkg.title}
                  </h4>
                  <p className="mt-3 text-sm leading-[1.65] text-[#B5B5B5]">
                    {pkg.summary}
                  </p>
                </div>

                <div className="mt-7 border-t border-white/10 pt-4">
                  <a
                    href="#contact"
                    className="text-xs font-bold text-white underline underline-offset-4 hover:text-[#B5B5B5]"
                  >
                    Scope this starting point &rarr;
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

// ============================================================================
// COMPONENT 4: HOW WE WORK (6-STAGE EDITORIAL CADENCE)
// ============================================================================

const HowWeWorkSection: React.FC = () => {
  return (
    <section id="how-we-work" className="border-b border-black/15 bg-[#F4F4F4] py-24 text-black sm:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        <div className="grid grid-cols-1 gap-8 border-b border-black/15 pb-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-[#525252]">
              How We Work
            </p>
            <h2 className="text-[36px] font-bold leading-[1.06] tracking-[-0.03em] text-black sm:text-[52px]">
              Good systems don&apos;t happen by accident.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-[16px] leading-[1.65] text-[#525252]">
              A calm, six-stage operating sequence. We inspect how your business actually runs before recommending tools, writing copy, or configuring automation.
            </p>
          </div>
        </div>

        <div className="mt-12 divide-y divide-black/15 border-t border-b border-black/15">
          {PROCESS_STAGES.map((stage) => (
            <div
              key={stage.number}
              className="grid grid-cols-1 items-baseline gap-4 py-7 sm:grid-cols-12 sm:gap-8"
            >
              <div className="tabular-nums text-sm font-bold text-[#525252] sm:col-span-2">
                Stage {stage.number}
              </div>
              <div className="text-xl font-bold tracking-[-0.02em] text-black sm:col-span-3 sm:text-2xl">
                {stage.title}
              </div>
              <div className="text-[15px] leading-[1.6] text-black sm:col-span-5">
                {stage.description}
              </div>
              <div className="text-xs font-medium text-[#525252] sm:col-span-2 sm:text-right">
                {stage.artifact}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ============================================================================
// COMPONENT 5: INTERACTIVE DESIGN TRANSFORMATION ("NEXORA" -> SILVER DISC)
// ============================================================================

const DesignTransformationDemo: React.FC = () => {
  const [phase, setPhase] = useState<'bloated' | 'swarming' | 'refined'>('bloated');
  const [swarmStep, setSwarmStep] = useState(0);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const triggerTransformation = () => {
    if (phase !== 'bloated') return;
    clearTimers();
    setPhase('swarming');
    setSwarmStep(1);

    timersRef.current.push(
      window.setTimeout(() => setSwarmStep(2), 650),
      window.setTimeout(() => setSwarmStep(3), 1300),
      window.setTimeout(() => {
        setPhase('refined');
        setSwarmStep(0);
      }, 2050)
    );
  };

  const handleReplay = () => {
    clearTimers();
    setPhase('bloated');
    setSwarmStep(0);
  };

  const cursors = [
    { id: 'c1', label: 'Hierarchy', x1: '18%', y1: '24%', x2: '28%', y2: '38%', x3: '24%', y3: '48%' },
    { id: 'c2', label: 'Clarity', x1: '68%', y1: '22%', x2: '52%', y2: '44%', x3: '34%', y3: '56%' },
    { id: 'c3', label: 'Restraint', x1: '82%', y1: '68%', x2: '76%', y2: '46%', x3: '80%', y3: '36%' },
    { id: 'c4', label: 'Direction', x1: '42%', y1: '78%', x2: '30%', y2: '66%', x3: '26%', y3: '72%' },
    { id: 'c5', label: 'Mobile UX', x1: '86%', y1: '32%', x2: '84%', y2: '54%', x3: '82%', y3: '64%' }
  ];

  const isRefined = phase === 'refined';

  return (
    <section className="border-b border-black/15 bg-white py-24 text-black sm:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        {/* Header & Action Trigger */}
        <div className="flex flex-col justify-between gap-8 border-b border-black/15 pb-12 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-[#525252]">
              Meancore by Silver Disc · Judgment in Practice
            </p>
            <h2 className="text-[36px] font-bold leading-[1.06] tracking-[-0.03em] text-black sm:text-[52px]">
              We know a template when we see one.
            </h2>
            <p className="mt-4 text-[16px] leading-[1.6] text-[#525252]">
              Good design is not visual decoration. It is the application of judgment to communication, hierarchy, and the next step a customer takes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {phase === 'bloated' ? (
              <button
                type="button"
                onClick={triggerTransformation}
                className="inline-flex items-center gap-3 border border-black bg-black px-6 py-4 text-xs font-bold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#525252]"
              >
                <SilverDiscMark className="h-4 w-4 text-white" />
                <span>INSERT THE SILVER DISC</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex items-center gap-2 border border-black bg-white px-5 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-black transition-colors hover:bg-black hover:text-white"
              >
                <span>&circlearrowleft; Replay Demonstration</span>
              </button>
            )}
          </div>
        </div>

        {/* Dual Mockup Stage: Laptop + Mobile Phone */}
        <div className="relative mt-12 grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          {/* Animated Cursor Swarm Layer */}
          {phase === 'swarming' && (
            <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden" aria-hidden="true">
              {cursors.map((c) => {
                const left = swarmStep === 1 ? c.x1 : swarmStep === 2 ? c.x2 : c.x3;
                const top = swarmStep === 1 ? c.y1 : swarmStep === 2 ? c.y2 : c.y3;
                return (
                  <div
                    key={c.id}
                    className="absolute transition-all duration-500 ease-out"
                    style={{ left, top }}
                  >
                    <svg className="h-5 w-5 text-black drop-shadow-sm" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M4 2L20 10.5L12.5 13L9.5 20.5L4 2Z" stroke="#FFFFFF" strokeWidth="1.5" />
                    </svg>
                    <span className="mt-1 inline-block bg-black px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      {c.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* LAPTOP MOCKUP (8 Columns) */}
          <div className="lg:col-span-8">
            <div className="overflow-hidden border-2 border-black bg-white">
              {/* Browser Window Top Bar */}
              <div className="flex items-center justify-between border-b border-black/15 bg-[#F4F4F4] px-4 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-black/30" />
                  <span className="h-2.5 w-2.5 rounded-full bg-black/30" />
                  <span className="h-2.5 w-2.5 rounded-full bg-black/30" />
                </div>
                <span className="text-[11px] font-medium text-[#525252]">
                  {isRefined ? 'silverdisc.studio — Considered Interface' : 'nexora-ai-synergy.io — Generic SaaS Template'}
                </span>
                <span className="text-[10px] uppercase tracking-wider text-[#525252]">Desktop</span>
              </div>

              {/* Screen Content */}
              {!isRefined ? (
                /* BEFORE: Intentionally Bloated Fictional NEXORA Site */
                <div
                  className="min-h-[380px] p-6 transition-all duration-500 sm:p-8"
                  style={{
                    background: 'linear-gradient(135deg, #1E1B4B 0%, #581C87 48%, #BE185D 100%)',
                    color: '#FFFFFF',
                    opacity: phase === 'swarming' ? 0.65 : 1
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/20 pb-4">
                    <span className="text-lg font-black tracking-widest uppercase">
                      &#9889; NEXORA.AI
                    </span>
                    <div className="flex flex-wrap gap-2 text-[11px] font-bold">
                      <span className="rounded-full bg-white/20 px-2.5 py-0.5">10X AI</span>
                      <span className="rounded-full bg-white/20 px-2.5 py-0.5">Synergy</span>
                      <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-black">FREE TRIAL!!</span>
                    </div>
                  </div>

                  <div className="mt-6">
                    <span className="inline-block rounded-full bg-pink-500/40 px-3 py-1 text-[10px] font-bold uppercase tracking-widest">
                      &#128640; NEXT-GEN HYPER-SCALE DISRUPTION
                    </span>
                    <h3 className="mt-3 text-2xl font-black leading-tight sm:text-4xl">
                      Supercharge Your Paradigm With Autonomous Synergy Cloud 4.0!
                    </h3>
                    <p className="mt-2.5 text-xs leading-relaxed text-pink-100 sm:text-sm">
                      Leverage world-class, best-in-class holistic omnichannel pipelines to 10x your north-star KPIs effortlessly today!
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      <span className="rounded-lg bg-gradient-to-r from-amber-400 to-pink-500 px-4 py-2 text-xs font-black text-black">
                        GET STARTED FREE NOW &rarr;
                      </span>
                      <span className="rounded-lg border border-white/40 bg-white/10 px-3 py-2 text-xs font-bold">
                        WATCH 45-MIN WEBINAR
                      </span>
                      <span className="rounded-lg border border-white/40 bg-white/10 px-3 py-2 text-xs font-bold">
                        BOOK DEMO
                      </span>
                    </div>

                    {/* Arbitrary Made-Up Stats */}
                    <div className="mt-6 grid grid-cols-3 gap-2 rounded-xl bg-black/35 p-3 text-center">
                      <div>
                        <div className="text-base font-black text-amber-300">999%</div>
                        <div className="text-[10px] uppercase text-white/75">Synergy Boost</div>
                      </div>
                      <div>
                        <div className="text-base font-black text-cyan-300">42,000+</div>
                        <div className="text-[10px] uppercase text-white/75">Happy Unicorns</div>
                      </div>
                      <div>
                        <div className="text-base font-black text-pink-300">#1</div>
                        <div className="text-[10px] uppercase text-white/75">Disruptor</div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* AFTER: Refined, Considered Silver Disc + Meancore Interface */
                <div className="flex min-h-[380px] flex-col justify-between bg-white p-7 text-black transition-all duration-500 sm:p-10">
                  <div>
                    <div className="flex items-center justify-between border-b border-black/15 pb-4">
                      <div className="flex items-center gap-2">
                        <SilverDiscMark className="h-5 w-5 text-black" />
                        <span className="text-sm font-bold tracking-[-0.02em]">Silver Disc</span>
                      </div>
                      <span className="text-xs text-[#525252]">Connected Operations</span>
                    </div>

                    <div className="mt-8 max-w-lg">
                      <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#525252]">
                        Clear Direction
                      </p>
                      <h3 className="mt-2 text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-black sm:text-4xl">
                        Make the next step obvious.
                      </h3>
                      <p className="mt-4 text-sm leading-[1.65] text-[#525252] sm:text-[15px]">
                        Every enquiry routed to the right owner. Plain language that explains what you do and how to start.
                      </p>

                      <div className="mt-7 flex items-center gap-4">
                        <span className="inline-block bg-black px-5 py-3 text-xs font-bold text-white">
                          Start a conversation &rarr;
                        </span>
                        <span className="text-xs font-medium text-[#525252]">
                          Direct reply within one business day
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 grid grid-cols-3 gap-4 border-t border-black/15 pt-4 text-xs">
                    <div>
                      <span className="font-bold text-black">01 Intake</span>
                      <p className="mt-0.5 text-[#525252]">One clear path to enquire</p>
                    </div>
                    <div>
                      <span className="font-bold text-black">02 Ownership</span>
                      <p className="mt-0.5 text-[#525252]">Assigned immediately</p>
                    </div>
                    <div>
                      <span className="font-bold text-black">03 Follow-up</span>
                      <p className="mt-0.5 text-[#525252]">Nothing left in limbo</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
            {/* Laptop Base Lip */}
            <div className="mx-auto h-3 w-[104%] -translate-x-[2%] border-2 border-t-0 border-black bg-[#F4F4F4]" />
          </div>

          {/* MOBILE PHONE MOCKUP (4 Columns) */}
          <div className="mx-auto w-full max-w-[290px] lg:col-span-4">
            <div className="overflow-hidden rounded-[26px] border-2 border-black bg-white">
              <div className="flex items-center justify-between border-b border-black/15 bg-[#F4F4F4] px-4 py-2">
                <span className="tabular-nums text-[10px] font-bold text-black">09:41</span>
                <span className="h-1.5 w-10 rounded-full bg-black/25" />
                <span className="text-[10px] text-[#525252]">Mobile</span>
              </div>

              {!isRefined ? (
                <div
                  className="min-h-[340px] p-5 text-white"
                  style={{
                    background: 'linear-gradient(180deg, #4C1D95 0%, #DB2777 100%)',
                    opacity: phase === 'swarming' ? 0.65 : 1
                  }}
                >
                  <div className="text-xs font-black uppercase tracking-wider">&#9889; NEXORA MOBILE</div>
                  <div className="mt-3 rounded bg-amber-300 px-2 py-1 text-[10px] font-black text-black">
                    LIMITED OFFER: 500% MORE ROI!
                  </div>
                  <h4 className="mt-3 text-lg font-black leading-snug">
                    All-In-One Hyper-Growth AI Suite
                  </h4>
                  <p className="mt-2 text-[11px] leading-relaxed text-pink-100">
                    Unlock synergistic paradigm shifts on the go with our revolutionary cloud platform.
                  </p>
                  <div className="mt-4 space-y-2">
                    <div className="rounded bg-white py-2 text-center text-[11px] font-black text-black">
                      CLAIM FREE TRIAL
                    </div>
                    <div className="rounded border border-white/40 py-1.5 text-center text-[10px] font-bold">
                      DOWNLOAD WHITEPAPER
                    </div>
                    <div className="rounded border border-white/40 py-1.5 text-center text-[10px] font-bold">
                      TALK TO BOT
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex min-h-[340px] flex-col justify-between bg-white p-6 text-black">
                  <div>
                    <div className="flex items-center gap-2 border-b border-black/15 pb-3">
                      <SilverDiscMark className="h-4 w-4 text-black" />
                      <span className="text-xs font-bold">Silver Disc</span>
                    </div>
                    <h4 className="mt-6 text-2xl font-bold leading-[1.1] tracking-[-0.03em] text-black">
                      Make the next step obvious.
                    </h4>
                    <p className="mt-3 text-xs leading-[1.6] text-[#525252]">
                      Clear hierarchy, legible type, and one immediate action on small screens.
                    </p>
                  </div>

                  <div className="pt-4">
                    <div className="bg-black py-3 text-center text-xs font-bold text-white">
                      Start a conversation
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// ============================================================================
// COMPONENT 6: CONTACT SECTION (NETLIFY FORMS) & FOOTER
// ============================================================================

const ContactAndFooter: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('Revenue and Sales Systems');
  const [situation, setSituation] = useState('');
  const [botField, setBotField] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage('');

    // Client-side validation
    if (!name.trim() || !email.trim() || !situation.trim()) {
      setStatus('error');
      setErrorMessage('Please complete your name, email address, and a brief note about your situation.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setStatus('error');
      setErrorMessage('Please enter a valid email address so we can reply directly.');
      return;
    }

    setStatus('submitting');

    try {
      const formData = new URLSearchParams();
      formData.append('form-name', 'contact');
      formData.append('bot-field', botField);
      formData.append('name', name.trim());
      formData.append('email', email.trim());
      formData.append('category', category);
      formData.append('situation', situation.trim());

      const response = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formData.toString()
      });

      if (!response.ok && window.location.hostname !== 'localhost' && window.location.protocol !== 'file:' && !window.location.hostname.includes('usercontent')) {
        throw new Error(`Submission returned status ${response.status}`);
      }

      setStatus('success');
      setName('');
      setEmail('');
      setSituation('');
    } catch {
      setStatus('error');
      setErrorMessage(
        'We could not transmit the form automatically from this environment. Please email hello@silverdisk.studio directly and we will respond promptly.'
      );
    }
  };

  return (
    <>
      <section id="contact" className="bg-black py-24 text-white sm:py-32">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Left Column: Direct Copy & Metadata */}
            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-[#A3A3A3]">
                  Start a Conversation
                </p>
                <h2 className="text-[38px] font-bold leading-[1.05] tracking-[-0.03em] text-white sm:text-[54px]">
                  Let&apos;s make it make sense.
                </h2>
                <p className="mt-5 text-[16px] leading-[1.65] text-[#C4C4C4] sm:text-[18px]">
                  Tell us what feels clunky, what keeps falling through the cracks, or what you&apos;re trying to build. We&apos;ll start with the problem, not a sales pitch.
                </p>
              </div>

              <div className="mt-12 space-y-5 border-t border-white/15 pt-8 text-sm">
                <div>
                  <span className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#8E8E8E]">
                    Direct Email
                  </span>
                  <a
                    href="mailto:hello@silverdisk.studio"
                    className="mt-1 inline-block text-base font-bold text-white underline underline-offset-4 hover:text-[#B5B5B5]"
                  >
                    hello@silverdisk.studio
                  </a>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div>
                    <span className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#8E8E8E]">
                      Location
                    </span>
                    <span className="mt-1 block font-medium text-white">Kampala, Uganda</span>
                  </div>
                  <div>
                    <span className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#8E8E8E]">
                      Working
                    </span>
                    <span className="mt-1 block font-medium text-white">Everywhere.</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Netlify Enquiry Form */}
            <div className="border border-white/20 bg-[#0A0A0A] p-7 sm:p-10 lg:col-span-7">
              <form
                name="contact"
                method="POST"
                data-netlify="true"
                netlify-honeypot="bot-field"
                data-netlify-recaptcha="true"
                onSubmit={handleSubmit}
                noValidate
                className="space-y-6"
              >
                {/* Netlify Required Metadata & Honeypot */}
                <input type="hidden" name="form-name" value="contact" />
                <p className="hidden" aria-hidden="true">
                  <label>
                    Don&apos;t fill this out if you&apos;re human:{' '}
                    <input
                      name="bot-field"
                      value={botField}
                      onChange={(e) => setBotField(e.target.value)}
                    />
                  </label>
                </p>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-medium uppercase tracking-[0.14em] text-[#A3A3A3]">
                      Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="mt-2 w-full border border-white/25 bg-black px-4 py-3 text-sm text-white placeholder-[#666666] focus:border-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-medium uppercase tracking-[0.14em] text-[#A3A3A3]">
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="mt-2 w-full border border-white/25 bg-black px-4 py-3 text-sm text-white placeholder-[#666666] focus:border-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-category" className="block text-xs font-medium uppercase tracking-[0.14em] text-[#A3A3A3]">
                    Starting Project Category
                  </label>
                  <select
                    id="contact-category"
                    name="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-2 w-full border border-white/25 bg-black px-4 py-3 text-sm text-white focus:border-white focus:outline-none"
                  >
                    <option value="Revenue and Sales Systems">Revenue and Sales Systems (Lead &amp; CRM Kickstart)</option>
                    <option value="Operations and AI Automation">Operations and AI Automation</option>
                    <option value="Brand and Digital Experience (Meancore)">Brand and Digital Experience (Meancore Sprint)</option>
                    <option value="Full Brand-to-Revenue System">Full Brand-to-Revenue System</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-situation" className="block text-xs font-medium uppercase tracking-[0.14em] text-[#A3A3A3]">
                    Description of the Situation
                  </label>
                  <textarea
                    id="contact-situation"
                    name="situation"
                    rows={4}
                    required
                    value={situation}
                    onChange={(e) => setSituation(e.target.value)}
                    placeholder="What feels clunky right now, or what are you preparing to launch?"
                    className="mt-2 w-full border border-white/25 bg-black px-4 py-3 text-sm text-white placeholder-[#666666] focus:border-white focus:outline-none"
                  />
                </div>

                {/* Netlify reCAPTCHA Mount */}
                <div data-netlify-recaptcha="true" />

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <span className="text-xs text-[#8E8E8E]">
                    No automated sales sequences. A principal replies directly.
                  </span>
                  <button
                    type="submit"
                    disabled={status === 'submitting'}
                    className="border border-white bg-white px-7 py-3.5 text-sm font-bold text-black transition-colors hover:bg-[#F4F4F4] disabled:opacity-50"
                  >
                    {status === 'submitting' ? 'Sending...' : 'Send message'}
                  </button>
                </div>

                {/* Clear Success State */}
                {status === 'success' && (
                  <div
                    role="status"
                    className="border border-white bg-white p-4 text-sm text-black"
                  >
                    <strong className="font-bold">Message received.</strong> Thank you for reaching out—we will review your note and reply from <span className="underline">hello@silverdisk.studio</span> shortly.
                  </div>
                )}

                {/* Clear Error State (Never silently discarded) */}
                {status === 'error' && (
                  <div
                    role="alert"
                    className="border border-white/60 bg-black p-4 text-sm text-white"
                  >
                    <strong className="font-bold">Submission notice:</strong> {errorMessage}
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/15 bg-black py-14 text-white">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <div className="flex flex-col justify-between gap-10 border-b border-white/15 pb-10 md:flex-row md:items-start">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <SilverDiscMark className="h-6 w-6 text-white" />
                <span className="text-base font-bold tracking-[-0.02em] text-white">
                  Silver Disc
                </span>
              </div>
              <p className="text-sm text-[#A3A3A3]">
                Connected systems. Considered experiences.
              </p>
              <p className="text-sm font-medium text-white">
                meancore <span className="font-normal text-[#8E8E8E]">by Silver Disc</span>
              </p>
            </div>

            <div className="flex flex-wrap gap-8 text-sm">
              <a href="#work" className="text-[#A3A3A3] transition-colors hover:text-white">
                Work
              </a>
              <a href="#what-we-do" className="text-[#A3A3A3] transition-colors hover:text-white">
                What We Do
              </a>
              <a href="#how-we-work" className="text-[#A3A3A3] transition-colors hover:text-white">
                How We Work
              </a>
              <a href="#contact" className="text-[#A3A3A3] transition-colors hover:text-white">
                Start a Conversation
              </a>
            </div>
          </div>

          <div className="mt-8 flex flex-col justify-between gap-4 text-xs text-[#8E8E8E] sm:flex-row sm:items-center">
            <div className="flex flex-wrap gap-6 font-medium text-[#A3A3A3]">
              <span>Taste Is a Discipline.</span>
              <span>Clarity Wins.</span>
            </div>
            <div className="tabular-nums">
              &copy; {new Date().getFullYear()} Silver Disc. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};

// ============================================================================
// MAIN APPLICATION ROOT
// ============================================================================

const DEFAULT_ACCENT = '#2C4F91';

function normalizeAccentColor(raw: string): string | null {
  const value = raw.trim();
  const hexMatch = value.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hexMatch) {
    const hex = hexMatch[1].length === 3
      ? hexMatch[1].split('').map((part) => part + part).join('')
      : hexMatch[1];
    return `#${hex.toUpperCase()}`;
  }

  const rgbMatch = value.match(/^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i);
  if (rgbMatch) {
    const channels = rgbMatch.slice(1).map(Number);
    if (channels.every((channel) => channel >= 0 && channel <= 255)) {
      return `#${channels.map((channel) => channel.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
    }
  }

  return null;
}

export function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accentColor, setAccentColor] = useState(() => {
    if (typeof window === 'undefined') return DEFAULT_ACCENT;
    return normalizeAccentColor(window.localStorage.getItem('silver-disc-accent') || '') || DEFAULT_ACCENT;
  });
  const [accentInput, setAccentInput] = useState(accentColor);
  const [accentError, setAccentError] = useState('');
  const [accentDialogOpen, setAccentDialogOpen] = useState(false);
  const accentTriggerRef = useRef<HTMLButtonElement>(null);
  const accentInputRef = useRef<HTMLInputElement>(null);
  const accentDialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.style.setProperty('--sd-accent', accentColor);
    document.documentElement.style.setProperty('--sd-accent-hover', accentColor);
    window.localStorage.setItem('silver-disc-accent', accentColor);
  }, [accentColor]);

  useEffect(() => {
    if (!accentDialogOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const focusTimer = window.requestAnimationFrame(() => accentInputRef.current?.focus());
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setAccentDialogOpen(false);
    };
    window.addEventListener('keydown', handleEscape);
    return () => {
      window.cancelAnimationFrame(focusTimer);
      window.removeEventListener('keydown', handleEscape);
      if (previouslyFocused && previouslyFocused !== document.body) previouslyFocused.focus();
    };
  }, [accentDialogOpen]);

  const handleAccentInput = (value: string) => {
    setAccentInput(value);
    const normalized = normalizeAccentColor(value);
    if (normalized) {
      setAccentColor(normalized);
      setAccentError('');
    } else {
      setAccentError('');
    }
  };

  const resetAccent = () => {
    setAccentColor(DEFAULT_ACCENT);
    setAccentInput(DEFAULT_ACCENT);
    setAccentError('');
  };

  // Inject Satoshi Fontshare stylesheet & enforce base monochrome styles
  useEffect(() => {
    const linkId = 'satoshi-fontshare-link';
    if (!document.getElementById(linkId)) {
      const link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      link.href = 'https://api.fontshare.com/v2/css?f[]=satoshi@300,400,500,700,900&display=swap';
      document.head.appendChild(link);
    }
    document.body.style.fontFamily = "'Satoshi', -apple-system, BlinkMacSystemFont, sans-serif";
    document.body.style.backgroundColor = '#000000';
    document.body.style.color = '#FFFFFF';
    document.body.style.margin = '0';
  }, []);

  const navItems = [
    { label: 'Work', href: '#work' },
    { label: 'What We Do', href: '#what-we-do' },
    { label: 'How We Work', href: '#how-we-work' }
  ];

  return (
    <div className="min-h-screen bg-black text-white antialiased selection:bg-[var(--sd-accent)] selection:text-white">
      {/* Persistent Minimal Header */}
      <header className="fixed top-0 left-0 right-0 z-40 border-b border-white/10 bg-[#080808]/95 text-white shadow-[0_4px_24px_rgba(0,0,0,0.35)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 sm:px-10">
          <a
            href="#top"
            className="flex items-center gap-3 text-white focus:outline-none"
            aria-label="Silver Disc Home"
          >
            <SilverDiscMark className="h-7 w-7 text-white" />
            <span className="text-[17px] font-bold tracking-[-0.025em]">Silver Disc</span>
          </a>

          {/* Desktop Nav */}
          <nav className="hidden items-center gap-8 xl:flex" aria-label="Primary Navigation">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-[14px] font-semibold text-[#F0F0F0] transition-colors hover:text-white"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#contact"
              className="border border-white bg-white px-4 py-2 text-[13px] font-bold text-black transition-colors hover:bg-[#F4F4F4]"
            >
              Start a Conversation
            </a>
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="border border-white/30 px-3.5 py-2 text-xs font-bold uppercase tracking-[0.14em] text-white xl:hidden"
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? 'Close' : 'Menu'}
          </button>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-white/15 bg-black px-6 py-6 xl:hidden">
            <nav className="flex flex-col space-y-4" aria-label="Mobile Navigation">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-lg font-medium text-white"
                >
                  {item.label}
                </a>
              ))}
              <a
                href="#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-2 inline-block border border-white bg-white px-5 py-3 text-center text-sm font-bold text-black"
              >
                Start a Conversation
              </a>
            </nav>
          </div>
        )}
      </header>

      <main>
        {/* 1 & 2. Hero + Mechanical Reload + Full-Screen 3D Curved Tunnel */}
        <HeroAndTunnelExperience />

        {/* 3. Work Section & 10-Card Cylindrical Carousel */}
        <CylindricalWorkSection />

        {/* 4. Services & Three-Pillar Explorer */}
        <ServicesExplorerSection />

        {/* 5. How We Work (6 Stages) */}
        <HowWeWorkSection />

        {/* 6. Interactive Design Transformation ("NEXORA" -> "Make the next step obvious.") */}
        <DesignTransformationDemo />

        {/* 7 & 8. Contact (Netlify Forms) & Footer */}
        <ContactAndFooter />
      </main>

      <button
        ref={accentTriggerRef}
        type="button"
        onClick={() => setAccentDialogOpen(true)}
        className="fixed bottom-5 right-5 z-[60] inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-[#101010]/95 px-4 py-3 text-xs font-semibold tracking-wide text-white shadow-2xl backdrop-blur-xl transition-colors hover:border-[var(--sd-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sd-accent)]"
        aria-haspopup="dialog"
        aria-expanded={accentDialogOpen}
        aria-label="Open accent color lab"
      >
        <span className="h-3 w-3 rounded-full border border-white/30" style={{ backgroundColor: accentColor }} aria-hidden="true" />
        Accent lab
      </button>

      {accentDialogOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 px-4 py-6 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setAccentDialogOpen(false);
          }}
        >
          <div
            ref={accentDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="accent-lab-title"
            aria-describedby="accent-lab-description"
            onKeyDown={(event) => {
              if (event.key !== 'Tab') return;
              const focusable = accentDialogRef.current?.querySelectorAll<HTMLElement>('input:not([disabled]), button:not([disabled])');
              if (!focusable?.length) return;
              const first = focusable[0];
              const last = focusable[focusable.length - 1];
              if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
              } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
              }
            }}
            className="w-full max-w-md rounded-2xl border border-white/15 bg-[#101010] p-6 text-white shadow-[0_24px_100px_rgba(0,0,0,0.7)] sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/45">Live theme control</p>
                <h2 id="accent-lab-title" className="mt-2 text-2xl font-semibold tracking-tight">Accent lab</h2>
                <p id="accent-lab-description" className="mt-2 text-sm leading-relaxed text-white/60">
                  Try a HEX code or an RGB value. Valid colors update the entire page instantly.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAccentDialogOpen(false)}
                className="rounded-full border border-white/15 px-3 py-2 text-xs text-white/70 transition-colors hover:border-white/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sd-accent)]"
                aria-label="Close accent color lab"
              >
                Close
              </button>
            </div>

            <label htmlFor="accent-color-input" className="mt-6 block text-xs font-semibold uppercase tracking-[0.14em] text-white/75">
              HEX or RGB value
            </label>
            <input
              ref={accentInputRef}
              id="accent-color-input"
              type="text"
              value={accentInput}
              onChange={(event) => handleAccentInput(event.target.value)}
              onBlur={() => {
                if (accentInput.trim() && !normalizeAccentColor(accentInput)) {
                  setAccentError('Use a HEX value like #2C4F91 or RGB like rgb(44, 79, 145).');
                }
              }}
              onFocus={() => setAccentError('')}
              placeholder="#2C4F91 or rgb(44, 79, 145)"
              autoComplete="off"
              spellCheck={false}
              aria-invalid={Boolean(accentError)}
              aria-describedby={accentError ? 'accent-color-error' : 'accent-color-hint'}
              className="mt-2 w-full rounded-lg border border-white/15 bg-white/[0.04] px-4 py-3 font-mono text-sm text-white outline-none transition-colors placeholder:text-white/30 focus:border-[var(--sd-accent)] focus:ring-2 focus:ring-[var(--sd-accent)]/30"
            />
            {accentError ? (
              <p id="accent-color-error" className="mt-2 text-xs text-red-300" role="alert">{accentError}</p>
            ) : (
              <p id="accent-color-hint" className="mt-2 text-xs text-white/40">Changes apply as soon as the value is valid.</p>
            )}

            <div className="mt-5 flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <span className="h-12 w-12 shrink-0 rounded-lg border border-white/15 shadow-inner" style={{ backgroundColor: accentColor }} aria-label={`Current accent color ${accentColor}`} />
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45">Current accent</p>
                <p className="mt-1 font-mono text-sm text-white">{accentColor}</p>
              </div>
              <span className="ml-auto rounded-md px-3 py-2 text-xs font-semibold text-white" style={{ backgroundColor: accentColor }}>Preview</span>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={resetAccent}
                className="rounded-lg border border-white/20 px-4 py-2.5 text-xs font-semibold text-white/75 transition-colors hover:border-white/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sd-accent)]"
              >
                Reset to #2C4F91
              </button>
              <p className="text-[10px] text-white/35">Saved on this device</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;