'use client';

import React from 'react';

import { FaSun, FaMoon } from 'react-icons/fa';
import { useTheme } from '../context/ThemeContext';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme() as any;


  return (
    <button
      onClick={toggleTheme}
      className="btn-secondary w-10 h-10 rounded-full flex items-center justify-center ml-4 transition-transform hover:scale-110"
      title="Змінити тему"
    >
      {theme === 'dark' ? (
        <FaSun className="text-amber-500 text-xl" />
      ) : (
        <FaMoon className="text-purple-600 text-xl" />
      )}
    </button>
  );
}

