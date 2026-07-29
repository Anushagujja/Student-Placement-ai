import React from 'react';

const GaugeMeter = ({ value = 0 }) => {
  // value is between 0 and 1
  const percentage = Math.round(value * 100);
  
  // Gauge color based on threshold
  let strokeColor = '#EF4444'; // Red
  let statusText = 'Needs Focus';
  let textColor = 'text-red-500';
  
  if (value >= 0.75) {
    strokeColor = '#22C55E'; // Green
    statusText = 'High Probability';
    textColor = 'text-green-500';
  } else if (value >= 0.5) {
    strokeColor = '#F59E0B'; // Orange/Yellow
    statusText = 'Moderate Probability';
    textColor = 'text-amber-500';
  }
  
  // SVG arc calculation (half-circle/gauge)
  const radius = 50;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius; // ~314
  
  // We want to render a semi-circle (180 degrees)
  // Total path length of semi-circle is 180/360 * circumference = ~157
  const strokeDashoffset = (circumference / 2) * (1 - value);

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className="relative w-44 h-28 flex items-center justify-center overflow-hidden">
        <svg className="w-40 h-40 transform rotate-180" viewBox="0 0 120 120">
          {/* Background circle */}
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth={strokeWidth}
            strokeDasharray={`${circumference / 2} ${circumference}`}
            strokeLinecap="round"
          />
          {/* Progress circle */}
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={`${circumference / 2} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        
        {/* Core details indicator */}
        <div className="absolute bottom-2 flex flex-col items-center">
          <span className="text-3xl font-bold text-slate-800">{percentage}%</span>
          <span className={`text-xs font-semibold ${textColor} mt-1`}>{statusText}</span>
        </div>
      </div>
    </div>
  );
};

export default GaugeMeter;
