import React from 'react';

export default function SearchBar() {
  return (
    <div className="p-4 border-b border-divider">
      <div className="bg-hover rounded-full px-4 py-2 flex items-center border border-transparent">
        <svg className="w-5 h-5 text-secondary mr-2 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input 
          type="text" 
          placeholder="Search" 
          className="bg-transparent border-none outline-none text-foreground w-full text-sm"
        />
      </div>
    </div>
  );
}
