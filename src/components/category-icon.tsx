type CategoryIconName = "fashion" | "electronics" | "bags" | "shoes" | "home" | "beauty" | "sports" | "other";

const paths: Record<CategoryIconName, React.ReactNode> = {
  fashion: <><path d="m8 5 4 2 4-2 4 4-3 3-2-2v9H9v-9l-2 2-3-3 4-4Z"/><path d="M9 18h6"/></>,
  electronics: <><rect x="7" y="3" width="10" height="18" rx="2"/><path d="M10 6h4M11 18h2"/></>,
  bags: <><path d="M4 9h16l-1 11H5L4 9Z"/><path d="M9 9V7a3 3 0 0 1 6 0v2"/></>,
  shoes: <><path d="M3 15c3.2 0 5.4-1.5 7-5l2.4 2.6c1.2 1.3 3.1 2 5 2H21v4H3v-3.6Z"/><path d="M13 14h1M16 15h1"/></>,
  home: <><path d="m3 11 9-7 9 7"/><path d="M5.5 10v10h13V10M9.5 20v-6h5v6"/></>,
  beauty: <><path d="M9 3h6l1 4H8l1-4Z"/><path d="M8 7h8l1 14H7L8 7Z"/><path d="M10 11h4"/></>,
  sports: <><circle cx="12" cy="12" r="9"/><path d="m12 3 2.5 4.5L12 12 7 13l-3.5-3M12 12l4.5 2 2.5 5M7 13l1 6"/></>,
  other: <><circle cx="5" cy="5" r="1.2"/><circle cx="12" cy="5" r="1.2"/><circle cx="19" cy="5" r="1.2"/><circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/><circle cx="5" cy="19" r="1.2"/><circle cx="12" cy="19" r="1.2"/><circle cx="19" cy="19" r="1.2"/></>,
};

export default function CategoryIcon({ name }: { name: CategoryIconName }) {
  return <svg className={`category-icon-glyph category-icon-glyph-${name}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
