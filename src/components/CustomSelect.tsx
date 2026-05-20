'use client';

import React, { useState, useRef, useEffect } from 'react';
import { FaChevronDown } from 'react-icons/fa';

interface Option {
  value: string | number;
  label: string;
}

interface CustomSelectProps {
  value: string | number;
  onChange: (e: any) => void;
  options: Option[];
  name?: string;
  placeholder?: string;
  icon?: React.ReactNode;
}

export default function CustomSelect({ value, onChange, options, name, placeholder = 'Оберіть значення', icon }: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => String(opt.value) === String(value));

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (optionValue: string | number) => {
    onChange({
      target: {
        name,
        value: optionValue
      }
    });
    setIsOpen(false);
  };

  return (
    <div className={`relative w-full ${isOpen ? 'z-[100]' : 'z-10'}`} ref={containerRef}>
      {/* Hidden input for form submission */}
      <input type="hidden" name={name} value={value} />

      <div 
        onClick={() => setIsOpen(!isOpen)}
        className={`form-input w-full cursor-pointer flex items-center justify-between transition-all ${isOpen ? 'border-blue-500 ring-2 ring-blue-500/20' : ''}`}
      >
        <div className="flex items-center gap-2 truncate">
          {icon && <span className="text-gray-400 dark:text-gray-500">{icon}</span>}
          <span className={selectedOption ? 'text-gray-900 dark:text-white font-medium truncate' : 'text-gray-400 dark:text-gray-500 truncate'}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </div>
        <FaChevronDown className={`text-gray-400 transition-transform duration-300 shrink-0 ${isOpen ? 'rotate-180 text-blue-500' : ''}`} />
      </div>

      {/* Dropdown menu */}
      {isOpen && (
        <div className="absolute z-50 mt-2 top-full left-0 w-full max-h-[300px] overflow-y-auto bg-white dark:bg-slate-900 border border-gray-200 dark:border-white/10 rounded-2xl shadow-2xl animate-fade-in backdrop-blur-xl custom-scrollbar py-2">
          {options.map((option, idx) => {
            const isSelected = String(option.value) === String(value);
            return (
              <button
                key={`${idx}-${option.value}`}
                type="button"
                onClick={() => handleSelect(option.value)}
                className={`w-full text-left px-4 py-2.5 transition-colors flex items-center justify-between
                  ${isSelected 
                    ? 'bg-blue-50 dark:bg-accent-cyan/10 text-blue-700 dark:text-accent-cyan font-semibold' 
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 font-medium'
                  }
                `}
              >
                <span className="truncate">{option.label}</span>
                {isSelected && (
                  <div className="w-2 h-2 rounded-full bg-blue-500 dark:bg-accent-cyan shrink-0 shadow-[0_0_8px_rgba(59,130,246,0.6)] dark:shadow-[0_0_8px_rgba(0,242,254,0.6)]" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
