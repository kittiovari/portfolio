// A hóráskönyv saját vonalrajzos ikonjai (currentColor, 24×24)
const S = ({ children, size = 20, ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    {children}
  </svg>
)

// ── A hónap munkája ──
export const Grapes = (p) => (
  <S {...p}>
    <path d="M12 3c0 2-1 3-2.5 3.5M12 3c1.5 0 3.5.5 4.5 2-1.5.5-3 .3-4.5-2" />
    <circle cx="9" cy="9.5" r="2" /><circle cx="13" cy="9.5" r="2" /><circle cx="17" cy="9.5" r="2" />
    <circle cx="11" cy="13.3" r="2" /><circle cx="15" cy="13.3" r="2" />
    <circle cx="13" cy="17.1" r="2" />
  </S>
)
export const Sowing = (p) => (
  <S {...p}>
    <path d="M4 20c4-1.2 11-1.2 16 0" />
    <path d="M6 9.5c1.5-1 3-1 4.2.2l2.3 2.4c.6.6.3 1.6-.5 1.8L7 15" />
    <path d="M6 9.5 4.5 12.8" />
    <circle cx="15" cy="8" r=".6" fill="currentColor" /><circle cx="17.5" cy="11" r=".6" fill="currentColor" />
    <circle cx="16" cy="14.5" r=".6" fill="currentColor" /><circle cx="19" cy="15.5" r=".6" fill="currentColor" />
  </S>
)
export const Acorn = (p) => (
  <S {...p}>
    <path d="M12 3.5v2" />
    <path d="M5.5 10c0-2.6 2.9-4.5 6.5-4.5s6.5 1.9 6.5 4.5H5.5z" />
    <path d="M7 10v1.5c0 4 2.3 7.5 5 9 2.7-1.5 5-5 5-9V10" />
    <path d="M8 7.5l1.2 2.5M12 6.5v3.5M16 7.5 14.8 10" />
  </S>
)
export const Horn = (p) => (
  <S {...p}>
    <path d="M3.5 9.5c5 0 10 2.5 14.5 7.5" />
    <path d="M3.5 12.5c4.5.3 8.5 2.4 11.5 6" />
    <path d="M3.5 9.5v3M15 18.5l3-1.5 1.5 3.5-3.5-.4z" />
    <path d="M6 10c.5-2.5 3-4.5 6-4.5s5.5 2 6 4.5" />
  </S>
)
export const Goblet = (p) => (
  <S {...p}>
    <path d="M7 4h10c0 5-2.2 8-5 8s-5-3-5-8z" />
    <path d="M12 12v6M8.5 20.5h7M9.5 18h5" />
    <path d="M7.4 7.5h9.2" />
  </S>
)
export const LABOR_ICON = { sep: Grapes, oct: Sowing, nov: Acorn, dec: Horn, jan: Goblet }

// ── Elemtípusok ──
export const Frame = (p) => (
  <S {...p}>
    <rect x="3.5" y="4" width="17" height="16" rx="1" />
    <rect x="6.5" y="7" width="11" height="10" />
    <path d="m6.5 15 3.5-3.5 2.5 2.5 1.8-1.8 3.2 3.3" />
  </S>
)
export const Wheat = (p) => (
  <S {...p}>
    <path d="M12 21V6" />
    <path d="M12 6c-1.6-.6-2.4-2-2.2-3.5C11.4 3 12.2 4.4 12 6zm0 0c1.6-.6 2.4-2 2.2-3.5C12.6 3 11.8 4.4 12 6z" />
    <path d="M12 10c-2-.2-3.4-1.6-3.6-3.4 2 .2 3.4 1.6 3.6 3.4zm0 0c2-.2 3.4-1.6 3.6-3.4-2 .2-3.4 1.6-3.6 3.4z" />
    <path d="M12 14c-2-.2-3.4-1.6-3.6-3.4 2 .2 3.4 1.6 3.6 3.4zm0 0c2-.2 3.4-1.6 3.6-3.4-2 .2-3.4 1.6-3.6 3.4z" />
  </S>
)
export const Amphora = (p) => (
  <S {...p}>
    <path d="M9.5 3.5h5M10 3.5v3c-2.8 1.3-4 3.8-4 6.5 0 3.3 2.4 6 6 7.5 3.6-1.5 6-4.2 6-7.5 0-2.7-1.2-5.2-4-6.5v-3" />
    <path d="M10 6.5C7.5 6 6 7.2 6.3 9M14 6.5c2.5-.5 4 .7 3.7 2.5" />
    <path d="M7.5 12.5h9M8 15.5h8" />
  </S>
)
export const Candle = (p) => (
  <S {...p}>
    <path d="M12 3c1.4 1.6 1.8 3 .9 4.2a1.2 1.2 0 0 1-1.8 0C10.2 6 10.6 4.6 12 3z" />
    <rect x="9.5" y="9.5" width="5" height="9.5" rx=".6" />
    <path d="M6 21h12" />
  </S>
)
export const Brush = (p) => (
  <S {...p}>
    <path d="M20 4 11.5 12.5" />
    <path d="M11.5 12.5c-1.5-1.1-3.6-.8-4.6.8-.9 1.4-.3 3-1.6 4.6-.6.8-1.3 1.1-1.8 1.1 2.6 1.6 6 1.2 7.6-.8 1.3-1.7 1.4-4.2.4-5.7z" />
    <path d="m15 9 1.5 1.5" />
  </S>
)
export const Quill = (p) => (
  <S {...p}>
    <path d="M20 3.5C13 4.5 8 9.5 6.5 17" />
    <path d="M20 3.5c.5 4.5-1.5 9-6.5 11.5-2 1-4.5 1.5-7 2" />
    <path d="M10.5 10.5 14 11M8.5 13.5 12 14" />
    <path d="M6.5 17 4 20.5" />
  </S>
)
export const TYPE_ICON = { artwork: Frame, tradition: Wheat, myth: Amphora, feast: Candle, own: Brush, reflection: Quill }

// ── Kezelőelemek ──
export const Search = (p) => (<S {...p}><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5 5" /></S>)
export const Plus = (p) => (<S {...p}><path d="M12 5v14M5 12h14" /></S>)
export const Lock = (p) => (<S {...p}><rect x="5" y="10.5" width="14" height="9.5" rx="2" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></S>)
export const Close = (p) => (<S {...p}><path d="M6 6l12 12M18 6 6 18" /></S>)
export const Pencil = (p) => (<S {...p}><path d="M4 20h4L19 9l-4-4L4 16v4z" /><path d="m13.5 6.5 4 4" /></S>)
export const Trash = (p) => (<S {...p}><path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13" /></S>)
export const ImageIcon = (p) => (<S {...p}><rect x="3.5" y="5" width="17" height="14" rx="2" /><circle cx="9" cy="10" r="1.6" /><path d="m4 17.5 5-4.5 4 3.5 2.5-2 4.5 3.5" /></S>)
export const LinkIcon = (p) => (<S {...p}><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" /><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" /></S>)

// Díszítő indafonat a fejléc alá
export const Vine = ({ className }) => (
  <svg className={className} viewBox="0 0 240 16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" aria-hidden="true">
    <path d="M4 8c20-8 36 8 58 0s38-8 58 0 38 8 58 0 30-6 58 0" />
    <path d="M62 8c-2-5 1-8 5-7-1 4-3 6-5 7zM120 8c2 5-1 8-5 7 1-4 3-6 5-7zM178 8c-2-5 1-8 5-7-1 4-3 6-5 7z" fill="currentColor" stroke="none" />
    <circle cx="120" cy="8" r="2.2" fill="currentColor" stroke="none" />
  </svg>
)
