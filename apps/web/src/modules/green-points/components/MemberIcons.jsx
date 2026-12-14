import PropTypes from 'prop-types';
import { CalendarCheck, CalendarDots } from '@phosphor-icons/react';

export function CheckInCalendar({ signed }) {
  const Calendar = signed ? CalendarCheck : CalendarDots;
  return <Calendar weight="duotone" aria-hidden="true" />;
}
CheckInCalendar.propTypes = { signed: PropTypes.bool.isRequired };

export function MemberAvatar() {
  return <svg viewBox="0 0 52 52" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="24" cy="21" r="7.5" fill="currentColor" fillOpacity=".16" />
    <path d="M11 38a14.5 14.5 0 0 1 18-8.6" />
    <path d="M31 36c-1-6 3-10 11-10 0 8-4 12-11 10Z" fill="currentColor" fillOpacity=".2" />
    <path d="m29 39 7-7" />
  </svg>;
}

export function CompletedOrder() {
  return <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 5H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
    <rect x="9" y="3" width="10" height="5" rx="1.75" fill="currentColor" fillOpacity=".2" />
    <path d="m10 16 2.7 2.7 5.5-5.5" />
  </svg>;
}

export function CheckInIllustration() {
  return <svg className="gp-checkin-art" viewBox="0 0 96 96" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <g transform="rotate(-7 48 48)">
      <rect x="14" y="18" width="66" height="62" rx="9" fill="var(--gp-accent-soft)" />
      <path d="M14 36v-9a9 9 0 0 1 9-9h48a9 9 0 0 1 9 9v9Z" fill="currentColor" fillOpacity=".14" />
      <path d="M31 12v12m32-12v12" strokeWidth="3.5" />
      <path d="M28 49h2m12 0h2m12 0h2m-30 13h2m12 0h2" strokeWidth="5" opacity=".45" />
    </g>
    <circle cx="71" cy="67" r="16" fill="var(--gp-accent-soft)" />
    <circle cx="71" cy="67" r="16" fill="currentColor" fillOpacity=".1" stroke="none" />
    <path d="m64 67 4.5 4.5L78 62" strokeWidth="3" />
  </svg>;
}
