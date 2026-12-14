// AI-assisted - see AI-USAGE.md #16.
// Navigation icons: one 24px grid and one stroke width, coloured by the surrounding text.
const paths = {
  planet: <><circle cx="12" cy="12" r="5.25" /><path d="M16.6 8.9c2.9-.6 5-.4 5.4.6.6 1.6-3.4 4.4-9 6.4s-10.5 2.4-11 .8c-.4-1 1.1-2.6 3.7-4.2" /></>,
  asteroid: <><path d="m9 3.5 6.5 1 4.5 5-1 6.5-5 4.5-6.5-1L3.5 14l1-6.5Z" /><circle cx="10" cy="10" r="1.75" /><path d="M14.5 15h.01" /></>,
  gallery: <><rect x="3.5" y="7.5" width="17" height="13" rx="2" /><path d="M6.5 4h11M4 17.5l4.5-4 3.5 3 3-2.5 5 4" /></>,
  compare: <><circle cx="8.75" cy="12" r="5.25" /><circle cx="15.25" cy="12" r="5.25" /></>,
  heart: <path d="M12 20.2 4.7 13a4.6 4.6 0 0 1 6.5-6.5l.8.8.8-.8a4.6 4.6 0 1 1 6.5 6.5Z" />,
  image: <><rect x="3.5" y="4" width="17" height="16" rx="2" /><path d="M12 8c.4 2.7 1.3 3.6 4 4-2.7.4-3.6 1.3-4 4-.4-2.7-1.3-3.6-4-4 2.7-.4 3.6-1.3 4-4Z" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" /></>,
  calendar: <><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /></>,
  chevron: <path d="m7 10 5 5 5-5" />,
};

export default function NavIcon({ name, className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths[name]}
    </svg>
  );
}
