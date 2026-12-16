import P from 'prop-types';

const drawings = {
  cpr: <>
    <path d="M24 44C19 40 3 31 3 17A11.8 11.8 0 0 1 24 10A11.8 11.8 0 0 1 45 17C45 31 29 40 24 44Z" />
    <path className="fa-accent" d="M6 25h9l2-2 3 4 4-12 4 17 4-9 2 2h8" />
  </>,
  aed: <>
    <rect x="3" y="11" width="42" height="32" rx="6" />
    <path d="M15 11V8q0-5 5-5h8q5 0 5 5v3" />
    <path className="fa-accent" fill="currentColor" d="M26 17l-8 11h6l-2 9 9-12h-7z" />
  </>,
  choking: <>
    <path d="M17 44v-6q0-3-3-3H8q-2 0-2-3v-5l-3-1 4-8C7 7 14 3 24 3c14 0 20 13 14 25-2 4-3 8-1 15M9 28c10 0 13 0 15 6" />
    <circle className="fa-accent" cx="25" cy="38" r="3.2" fill="currentColor" />
  </>,
  chest: <>
    <path d="M18 4q1 6-6 8C4 14 6 17 2 39m9-12 3 9-1 7m-4-3 2-7M30 4q-1 6 6 8c8 2 6 5 10 27m-9-12-3 9 1 7m4-3-2-7" />
    <path className="fa-accent" d="M14 24h5l2-5 4 11 3-7 2 2h4" />
  </>,
  stroke: <>
    <path d="M32 45q-3-7-9-9-7 2-12-5C0 34-2 19 5 18q0-8 8-8 6-9 14-4 7-2 10 5c12 2 10 17 5 19q0 8-10 5l5 7M12 26q1-6 8-9m-7-7q3 0 4 3m19 14q-1 4-7 4" />
    <path className="fa-accent" d="M20 28c1-6 8-3 11-7q3-5 7-4" />
  </>,
  allergy: <>
    <path d="M30 13 23 3C17 14 7 22 7 31a15 15 0 0 0 30 0q0-3-2-7" />
    <path className="fa-accent" fill="currentColor" d="m39 10 1.6 5.5 5 1.5-5 1.5L39 24l-1.6-5.5-5-1.5 5-1.5z" />
  </>,
};

export default function QuickIcon({ id }) {
  return (
    <svg aria-hidden="true" width="48" height="48" viewBox="0 0 48 48" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {drawings[id]}
    </svg>
  );
}
QuickIcon.propTypes = { id: P.oneOf(Object.keys(drawings)).isRequired };
