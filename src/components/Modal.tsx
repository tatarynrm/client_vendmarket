'use client';

import React, { useEffect } from 'react';
import { FaTimes } from 'react-icons/fa';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}

export default function Modal({ isOpen, onClose, title, children, maxWidth = 'max-w-lg' }: ModalProps) {
  // Close on Escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-white/60 dark:bg-black/70 backdrop-blur-md animate-fade-in" 
    >
      <div className={`w-full ${maxWidth} max-h-[90vh] overflow-y-auto overflow-x-hidden glass-panel p-4 md:p-6 shadow-2xl animate-slide-up custom-scrollbar`}>
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{title}</h2>
          <button 
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors" 
            onClick={onClose} 
            aria-label="Закрити"
          >
            <FaTimes size={18} />
          </button>
        </div>
        <div>
          {children}
        </div>
      </div>
    </div>
  );
}

