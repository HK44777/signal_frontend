import React from 'react';

interface AvatarProps {
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const colorMap = [
  'bg-red-500/20 text-red-400', 
  'bg-blue-500/20 text-blue-400', 
  'bg-emerald-500/20 text-emerald-400', 
  'bg-amber-500/20 text-amber-400', 
  'bg-purple-500/20 text-purple-400', 
  'bg-pink-500/20 text-pink-400', 
  'bg-indigo-500/20 text-indigo-400', 
  'bg-cyan-500/20 text-cyan-400'
];

export default function Avatar({ name, size = 'md' }: AvatarProps) {
  const sizeClasses = {
    sm: 'w-10 h-10 text-base',
    md: 'w-12 h-12 text-lg',
    lg: 'w-16 h-16 text-2xl',
    xl: 'w-24 h-24 text-5xl'
  };

  const initial = name ? name.charAt(0) : '?';
  
  const charCode = name ? name.charCodeAt(0) : 0;
  const colorClass = colorMap[charCode % colorMap.length];

  return (
    <div className={`${sizeClasses[size]} rounded-full flex items-center justify-center flex-shrink-0 shadow-sm ${colorClass}`}>
      {initial}
    </div>
  );
}
