'use client';

import React, { useState, useEffect } from 'react';

interface StreamingTextProps {
  text: string;
  speed?: number; // milliseconds per character
  isStreaming?: boolean;
  className?: string;
}

export const StreamingText: React.FC<StreamingTextProps> = ({
  text,
  speed = 50,
  isStreaming = false,
  className = '',
}) => {
  const [displayText, setDisplayText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!isStreaming) {
      setDisplayText(text);
      setCurrentIndex(text.length);
      return;
    }

    if (currentIndex < text.length) {
      const timeout = setTimeout(() => {
        setDisplayText(text.slice(0, currentIndex + 1));
        setCurrentIndex(currentIndex + 1);
      }, speed);

      return () => clearTimeout(timeout);
    }
  }, [text, currentIndex, speed, isStreaming]);

  // Reset when text changes
  useEffect(() => {
    setCurrentIndex(0);
    setDisplayText('');
  }, [text]);

  return (
    <span className={className}>
      {displayText}
      {isStreaming && currentIndex < text.length && (
        <span className="animate-pulse">|</span>
      )}
    </span>
  );
};
