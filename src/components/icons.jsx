// One shared outline-icon set — same stroke width/linecap/linejoin on every
// icon in the app, matching walink's icon style, so nothing looks mismatched
// next to anything else. Pass size/className through as needed.
const base = (size) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
});

export const IconSearch = ({ size = 16 }) => (
  <svg {...base(size)}><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
);

export const IconUser = ({ size = 16 }) => (
  <svg {...base(size)}><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
);

export const IconChevronDown = ({ size = 12 }) => (
  <svg {...base(size)} strokeWidth={2.5}><polyline points="6 9 12 15 18 9" /></svg>
);

export const IconSettings = ({ size = 16 }) => (
  <svg {...base(size)}>
    <path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

export const IconBilling = ({ size = 16 }) => (
  <svg {...base(size)}><path d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
);

export const IconDocs = ({ size = 16 }) => (
  <svg {...base(size)}>
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
  </svg>
);

export const IconCompass = ({ size = 16 }) => (
  <svg {...base(size)}>
    <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
    <line x1="4" x2="4" y1="22" y2="15" />
  </svg>
);

export const IconHelp = ({ size = 16 }) => (
  <svg {...base(size)}>
    <circle cx="12" cy="12" r="10" />
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

export const IconLogout = ({ size = 16 }) => (
  <svg {...base(size)}><path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
);

export const IconExternal = ({ size = 13 }) => (
  <svg {...base(size)}>
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

export const IconChat = ({ size = 16 }) => (
  <svg {...base(size)}><path d="M10 13a5 5 0 007.07 0l1.93-1.93a5 5 0 00-7.07-7.07L10.5 5.5M14 11a5 5 0 00-7.07 0L5 12.93a5 5 0 007.07 7.07L13.5 18.5" /></svg>
);

export const IconCheck = ({ size = 16 }) => (
  <svg {...base(size)} strokeWidth={2.5}><path d="M20 6L9 17l-5-5" /></svg>
);

export const IconQr = ({ size = 16 }) => (
  <svg {...base(size)}>
    <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" /><path d="M14 14h3v3h-3zM19 14h2v2M14 19h2v2M19 19h2v2" />
  </svg>
);

export const IconGlobe = ({ size = 16 }) => (
  <svg {...base(size)}>
    <circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 000 20 14.5 14.5 0 000-20" /><path d="M2 12h20" />
  </svg>
);

export const IconDevice = ({ size = 16 }) => (
  <svg {...base(size)}><rect x="5" y="2" width="14" height="20" rx="2" /><line x1="11" y1="18" x2="13" y2="18" /></svg>
);

export const IconCopy = ({ size = 14 }) => (
  <svg {...base(size)}><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" /></svg>
);

export const IconLink = ({ size = 16 }) => (
  <svg {...base(size)}><path d="M9 17H7A5 5 0 017 7h2M15 7h2a5 5 0 010 10h-2M8 12h8" /></svg>
);

export const IconUsers = ({ size = 16 }) => (
  <svg {...base(size)}>
    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
  </svg>
);

export const IconForm = ({ size = 16 }) => (
  <svg {...base(size)}>
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="8" y1="13" x2="16" y2="13" /><line x1="8" y1="17" x2="16" y2="17" />
  </svg>
);

export const IconShop = ({ size = 16 }) => (
  <svg {...base(size)}>
    <path d="M3 9l1.5-5h15L21 9" /><path d="M3 9h18v10a2 2 0 01-2 2H5a2 2 0 01-2-2z" /><line x1="9" y1="13" x2="15" y2="13" />
  </svg>
);

export const IconClock = ({ size = 16 }) => (
  <svg {...base(size)}><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15 15" /></svg>
);

export const IconGrid = ({ size = 16 }) => (
  <svg {...base(size)}>
    <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
    <rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
  </svg>
);

export const IconCheckCircle = ({ size = 14 }) => (
  <svg {...base(size)} strokeWidth={2}>
    <circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" />
  </svg>
);

export const IconAlertCircle = ({ size = 14 }) => (
  <svg {...base(size)} strokeWidth={2}>
    <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12.5" /><line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

export const IconXCircle = ({ size = 14 }) => (
  <svg {...base(size)} strokeWidth={2}>
    <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
  </svg>
);

export const IconSpinner = ({ size = 14 }) => (
  <svg {...base(size)} strokeWidth={2.5}>
    <path d="M12 2a10 10 0 1 0 10 10" />
  </svg>
);

export const IconBarChart = ({ size = 16 }) => (
  <svg {...base(size)}>
    <path d="M3 3v18h18" /><path d="M18 17V9" /><path d="M13 17V5" /><path d="M8 17v-3" />
  </svg>
);

export const IconChainLink = ({ size = 16 }) => (
  <svg {...base(size)}>
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
);

export const IconArchiveBox = ({ size = 16 }) => (
  <svg {...base(size)}>
    <rect width="20" height="5" x="2" y="3" rx="1" />
    <path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" />
    <path d="M10 12h4" />
  </svg>
);

export const IconCode = ({ size = 16 }) => (
  <svg {...base(size)}><polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" /></svg>
);

export const IconPlus = ({ size = 16 }) => (
  <svg {...base(size)} strokeWidth={2.5}><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
);

// The real filled WhatsApp glyph (not a generic chat bubble) — extracted
// verbatim from walink's own markup. Unlike every other icon here, this one
// is filled (viewBox 0 0 16 16, fill: currentColor), not stroked.
export const IconWhatsApp = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path d="M13.601 2.326A7.85 7.85 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.9 7.9 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.9 7.9 0 0 0 13.6 2.326zM7.994 14.521a6.6 6.6 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.56 6.56 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592m3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.73.73 0 0 0-.529.247c-.182.198-.691.677-.691 1.654s.71 1.916.81 2.049c.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232" />
  </svg>
);

export const IconRefresh = ({ size = 14 }) => (
  <svg {...base(size)} strokeWidth={2.5}>
    <path d="M21 12a9 9 0 1 1-2.64-6.36" /><path d="M21 3v5h-5" />
  </svg>
);

export const IconChevronLeft = ({ size = 14 }) => (
  <svg {...base(size)} strokeWidth={2.5}><polyline points="15 18 9 12 15 6" /></svg>
);

export const IconChevronRight = ({ size = 14 }) => (
  <svg {...base(size)} strokeWidth={2.5}><polyline points="9 18 15 12 9 6" /></svg>
);

export const IconGift = ({ size = 18 }) => (
  <svg {...base(size)}>
    <polyline points="20 12 20 22 4 22 4 12" />
    <rect x="2" y="7" width="20" height="5" rx="1" />
    <line x1="12" y1="22" x2="12" y2="7" />
    <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
    <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
  </svg>
);

export const IconCrown = ({ size = 14 }) => (
  <svg {...base(size)} strokeWidth={1.75} fill="currentColor" stroke="none">
    <path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z" />
    <path d="M5 21h14" stroke="currentColor" strokeWidth="1.75" fill="none" />
  </svg>
);

export const IconViewGrid = ({ size = 16 }) => (
  <svg {...base(size)} strokeWidth={2.2}>
    <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
    <rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
  </svg>
);

export const IconViewTable = ({ size = 16 }) => (
  <svg {...base(size)} strokeWidth={2.2}>
    <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" />
    <line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" />
  </svg>
);

export const IconMoreVertical = ({ size = 18 }) => (
  <svg {...base(size)} strokeWidth={2.2}>
    <circle cx="12" cy="12" r="1" /><circle cx="12" cy="5" r="1" /><circle cx="12" cy="19" r="1" />
  </svg>
);

export const IconPhone = ({ size = 22 }) => (
  <svg {...base(size)}><rect x="5" y="2" width="14" height="20" rx="2" ry="2" /><line x1="12" y1="18" x2="12.01" y2="18" /></svg>
);

export const IconCatalog = ({ size = 22 }) => (
  <svg {...base(size)}>
    <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" />
    <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
    <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" />
    <path d="M2 7h20" />
    <path d="M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7" />
  </svg>
);

export const IconChannel = ({ size = 22 }) => (
  <svg {...base(size)}><path d="m3 11 18-5v12L3 14v-3z" /><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" /></svg>
);

export const IconUsername = ({ size = 13 }) => (
  <svg {...base(size)} strokeWidth={2.25}>
    <circle cx="12" cy="12" r="4" /><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" />
  </svg>
);

export const IconLock = ({ size = 14 }) => (
  <svg {...base(size)} strokeWidth={2.25}><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
);

export const IconDownload = ({ size = 15 }) => (
  <svg {...base(size)} strokeWidth={2.2}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

export const IconPalette = ({ size = 15 }) => (
  <svg {...base(size)}>
    <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" /><circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
    <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" /><circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
    <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
  </svg>
);

export const IconTrash = ({ size = 15 }) => (
  <svg {...base(size)} strokeWidth={1.75}>
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    <line x1="10" y1="11" x2="10" y2="17" /><line x1="14" y1="11" x2="14" y2="17" />
  </svg>
);

export const IconCalendar = ({ size = 15 }) => (
  <svg {...base(size)}><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
);

export const IconDuplicate = ({ size = 15 }) => (
  <svg {...base(size)}><rect width="14" height="14" x="8" y="8" rx="2" ry="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" /></svg>
);

export const IconOpenNewTab = ({ size = 14 }) => (
  <svg {...base(size)}>
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

export const IconImage = ({ size = 18 }) => (
  <svg {...base(size)} strokeWidth={1.75}>
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" />
  </svg>
);

export const IconUpload = ({ size = 12 }) => (
  <svg {...base(size)} strokeWidth={2.2}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);

export const IconInfoCircle = ({ size = 14 }) => (
  <svg {...base(size)}><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
);

export const IconPencil = ({ size = 15 }) => (
  <svg {...base(size)} strokeWidth={2}>
    <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
  </svg>
);

export const IconKey = ({ size = 15 }) => (
  <svg {...base(size)} strokeWidth={2}>
    <circle cx="7.5" cy="15.5" r="5.5" /><path d="m21 2-9.6 9.6" /><path d="m15.5 7.5 3 3L22 7l-3-3" />
  </svg>
);

export const IconPower = ({ size = 15 }) => (
  <svg {...base(size)} strokeWidth={2}>
    <path d="M12 2v10" /><path d="M18.4 6.6a9 9 0 1 1-12.8 0" />
  </svg>
);

export const IconShield = ({ size = 15 }) => (
  <svg {...base(size)} strokeWidth={2}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
  </svg>
);

export const IconClose = ({ size = 14 }) => (
  <svg {...base(size)} strokeWidth={2}><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
);

export const IconInstagram = ({ size = 15 }) => (
  <svg {...base(size)} strokeWidth={2}>
    <rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
);

export const IconFacebook = ({ size = 15 }) => (
  <svg {...base(size)} strokeWidth={2}><path d="M15 3h-2.5A4.5 4.5 0 0 0 8 7.5V10H6v4h2v7h4v-7h2.5l.5-4H12V7.5a1 1 0 0 1 1-1H15V3z" /></svg>
);

export const IconTwitter = ({ size = 15 }) => (
  <svg {...base(size)} strokeWidth={2}><path d="M22 4.5c-.8.35-1.6.6-2.5.7.9-.55 1.6-1.4 1.9-2.4-.85.5-1.8.85-2.8 1.05A4.3 4.3 0 0 0 11.2 7.7c0 .35.04.68.1 1A12.2 12.2 0 0 1 2.4 3.9a4.3 4.3 0 0 0 1.33 5.75c-.7-.02-1.37-.22-1.95-.54v.05a4.3 4.3 0 0 0 3.45 4.22c-.63.17-1.3.2-1.95.08a4.3 4.3 0 0 0 4.02 3A8.63 8.63 0 0 1 2 18.08 12.17 12.17 0 0 0 8.6 20c7.9 0 12.2-6.55 12.2-12.23 0-.19 0-.37-.01-.55A8.7 8.7 0 0 0 22 4.5z" /></svg>
);

export const IconMonitor = ({ size = 16 }) => (
  <svg {...base(size)}><rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /></svg>
);

export const IconSmartphone = ({ size = 16 }) => (
  <svg {...base(size)}><rect x="6" y="2" width="12" height="20" rx="2" /><line x1="11" y1="18" x2="13" y2="18" /></svg>
);

export const IconTabletDevice = ({ size = 16 }) => (
  <svg {...base(size)}><rect x="4" y="2" width="16" height="20" rx="2" /><line x1="11" y1="18.5" x2="13" y2="18.5" /></svg>
);

export const IconFlag = ({ size = 14 }) => (
  <svg {...base(size)}><path d="M4 22V4" /><path d="M4 4h12l-2 4 2 4H4" /></svg>
);

export const IconSmartLink = ({ size = 20 }) => (
  <svg {...base(size)}>
    <path d="M3 12h3" /><path d="M6 12c5 0 4-6 9-6h6" /><path d="M6 12c5 0 4 6 9 6h6" />
    <path d="m18 3 3 3-3 3" /><path d="m18 15 3 3-3 3" />
  </svg>
);

export const IconEye = ({ size = 16 }) => (
  <svg {...base(size)}>
    <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

export const IconEyeOff = ({ size = 16 }) => (
  <svg {...base(size)}>
    <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
    <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
    <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
    <line x1="2" y1="2" x2="22" y2="22" />
  </svg>
);

export const IconClock2 = ({ size = 14 }) => (
  <svg {...base(size)}><circle cx="12" cy="12" r="9" /><path d="M2 12h20" /><path d="M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20" /></svg>
);

export const IconMultilink = ({ size = 20 }) => (
  <svg {...base(size)}>
    <rect x="9" y="2" width="6" height="6" rx="1" /><rect x="16" y="16" width="6" height="6" rx="1" /><rect x="2" y="16" width="6" height="6" rx="1" />
    <path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3" /><path d="M12 12V8" />
  </svg>
);
