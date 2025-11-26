import React, { Suspense } from 'react'

// LottieIcon: lazy-loads lottie-react if available; otherwise renders a polished SVG fallback with CSS animation.
export default function LottieIcon({ animationData, size=36, className='' }){
  let Lottie = null
  try{
    // try dynamic require; wrapped so code doesn't crash if package is absent
    Lottie = require('lottie-react').default
  }catch(e){ Lottie = null }

  if(Lottie && animationData){
    return (
      <Suspense fallback={<div style={{width:size,height:size}} className={className}></div>}>
        <Lottie animationData={animationData} loop={true} style={{width:size, height:size}} />
      </Suspense>
    )
  }

  // SVG fallback (polished gradient icon)
  return (
    <div className={className} style={{width:size, height:size, display:'flex', alignItems:'center', justifyContent:'center'}} aria-hidden="true">
      <svg width={size} height={size} viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="lg2" x1="0" x2="1">
            <stop offset="0" stopColor="#2b6cb0" />
            <stop offset="1" stopColor="#1f4f80" />
          </linearGradient>
        </defs>
        <rect width="48" height="48" rx="10" fill="url(#lg2)" />
        <g transform="translate(8,8)" fill="white" opacity="0.98">
          <path d="M8 0 L10.2 4.8 L15 6 L10.2 7.2 L8 12 L5.8 7.2 L1 6 L5.8 4.8 Z" />
        </g>
      </svg>
    </div>
  )
}
