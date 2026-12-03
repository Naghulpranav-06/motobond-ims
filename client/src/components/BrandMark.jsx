export default function BrandMark({ size, className = 'h-6 w-6' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-hidden="true"
      className={className}
    >
      <rect width="64" height="64" rx="14" fill="#0B0F17" />
      <circle cx="30" cy="32" r="18" fill="#FF4D1C" />
      <circle cx="30" cy="32" r="8" fill="#0B0F17" />
      <path d="M30 50h22v-6H30z" fill="#F5F4F0" />
    </svg>
  );
}
