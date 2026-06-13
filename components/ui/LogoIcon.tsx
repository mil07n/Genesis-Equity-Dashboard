export default function LogoIcon({ size = 24, className = '' }: { size?: number, className?: string }) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path 
        d="M 45 90 A 40 40 0 1 1 90 35" 
        stroke="currentColor" 
        strokeWidth="10" 
        strokeLinecap="butt" 
      />
      <rect x="23" y="55" width="14" height="35" fill="currentColor" />
      <rect x="47" y="40" width="14" height="50" fill="currentColor" />
      <rect x="71" y="25" width="14" height="65" fill="currentColor" />
    </svg>
  )
}
