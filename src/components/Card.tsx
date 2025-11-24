'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  gradient?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, className = '', hover = false, gradient = false }) => {
  const baseStyles = gradient
    ? 'bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-md border border-white/20'
    : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700';

  return (
    <motion.div
      whileHover={hover ? { scale: 1.02, y: -5 } : {}}
      className={`rounded-2xl shadow-lg p-6 transition-all duration-300 ${baseStyles} ${className}`}
    >
      {children}
    </motion.div>
  );
};
