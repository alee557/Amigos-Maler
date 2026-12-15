const icons = {
  invoice: (
    <>
      <path d="M7 3.75h8.5L19 7.25v13H7z" />
      <path d="M15.5 3.75v3.5H19M10 11h6M10 15h4" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.75" y="5.5" width="16.5" height="14.25" rx="2" />
      <path d="M7.75 3.5v4M16.25 3.5v4M3.75 9.5h16.5M8 13h3v3H8z" />
    </>
  ),
  project: (
    <>
      <path d="M3.75 7.25h6l1.75 2h8.75v9.5a1.5 1.5 0 0 1-1.5 1.5H5.25a1.5 1.5 0 0 1-1.5-1.5z" />
      <path d="M3.75 7.25V5.5A1.5 1.5 0 0 1 5.25 4h4l1.75 2h7.75a1.5 1.5 0 0 1 1.5 1.5v1.75" />
    </>
  ),
  subscription: (
    <>
      <path d="M18.75 8.5A7.5 7.5 0 0 0 6 6.1L4 8M5.25 15.5A7.5 7.5 0 0 0 18 17.9l2-1.9" />
      <path d="M4 4.5V8h3.5M20 19.5V16h-3.5" />
    </>
  ),
  documents: (
    <>
      <path d="M8 3.75h7.5L19 7.25v11H8z" />
      <path d="M15.5 3.75v3.5H19M11 11h5M11 14.5h5" />
      <path d="M5 7v13.25h10.5" />
    </>
  )
};

export default function PortalStatIcon({ name }) {
  return (
    <span aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {icons[name] || icons.documents}
      </svg>
    </span>
  );
}
