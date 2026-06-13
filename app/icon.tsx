import { ImageResponse } from 'next/og'

export const size = {
  width: 32,
  height: 32,
}
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'transparent',
        }}
      >
        <svg 
          viewBox="0 0 100 100" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
          style={{ width: '100%', height: '100%' }}
        >
          <path 
            d="M 45 90 A 40 40 0 1 1 90 35" 
            stroke="#00ff87" 
            strokeWidth="10" 
            strokeLinecap="butt" 
          />
          <rect x="23" y="55" width="14" height="35" fill="#00ff87" />
          <rect x="47" y="40" width="14" height="50" fill="#00ff87" />
          <rect x="71" y="25" width="14" height="65" fill="#00ff87" />
        </svg>
      </div>
    ),
    { ...size }
  )
}
