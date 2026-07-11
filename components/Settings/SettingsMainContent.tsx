'use client';
import React from 'react';
import { SettingsCategory } from './SettingsSidebar';
import { useTheme } from '@/lib/theme-context';

interface SettingsMainContentProps {
  category: SettingsCategory;
}

export default function SettingsMainContent({ category }: SettingsMainContentProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="flex-1 flex flex-col h-full bg-background overflow-y-auto">
      <div className="p-8 max-w-3xl mx-auto w-full">
        <h2 className="text-2xl font-semibold text-foreground mb-8">{category}</h2>

        {category === 'Appearance' ? (
          <div className="space-y-8">
            <div>
              <h3 className="text-foreground font-medium mb-4">Theme</h3>
              <p className="text-secondary text-sm mb-4">Choose the theme for Signal.</p>
              
              <div className="flex items-center space-x-6">
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="radio"
                    name="theme"
                    value="light"
                    checked={theme === 'light'}
                    onChange={toggleTheme}
                    className="w-4 h-4 text-accent bg-background border-divider focus:ring-accent"
                  />
                  <span className="text-foreground">Light</span>
                </label>
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="radio"
                    name="theme"
                    value="dark"
                    checked={theme === 'dark'}
                    onChange={toggleTheme}
                    className="w-4 h-4 text-accent bg-background border-divider focus:ring-accent"
                  />
                  <span className="text-foreground">Dark</span>
                </label>
              </div>
            </div>
            <hr className="border-divider" />
            <div>
               <h3 className="text-foreground font-medium mb-4">Chat color & wallpaper</h3>
               <p className="text-secondary text-sm mb-4">Coming soon...</p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <div className="w-16 h-16 rounded-full bg-hover flex items-center justify-center mb-4">
              <span className="text-2xl">🚧</span>
            </div>
            <h3 className="text-foreground font-medium text-lg mb-2">{category} Settings</h3>
            <p className="text-secondary">This section is currently under development.</p>
          </div>
        )}
      </div>
    </div>
  );
}
