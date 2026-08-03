import React from 'react';
import katex from 'katex';

interface MathTexProps {
  tex?: string;
  children?: string;
  inline?: boolean;
  className?: string;
}

/**
 * Single KaTeX math renderer component
 */
export const MathTex: React.FC<MathTexProps> = ({
  tex,
  children,
  inline = true,
  className = '',
}) => {
  const mathString = tex || children || '';

  if (!mathString) return null;

  try {
    const html = katex.renderToString(mathString, {
      displayMode: !inline,
      throwOnError: false,
    });

    if (inline) {
      return (
        <span
          className={`inline-katex font-serif px-0.5 ${className}`}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    }

    return (
      <div
        className={`katex-display my-2 overflow-x-auto py-1 text-center ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  } catch {
    return <code className={`font-mono ${className}`}>{mathString}</code>;
  }
};

interface MathTextProps {
  text: string;
  className?: string;
}

/**
 * Text renderer that parses embedded LaTeX math formatted as $ ... $
 * e.g., "探索单次囚徒困境 $T > R > P > S$ 中的纳什均衡"
 */
export const MathText: React.FC<MathTextProps> = ({ text, className = '' }) => {
  if (!text) return null;

  // Split by $...$ regex
  const parts = text.split(/(\$[^$]+\$)/g);

  return (
    <span className={className}>
      {parts.map((part, i) => {
        if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
          const formula = part.slice(1, -1);
          return <MathTex key={i} tex={formula} inline={true} />;
        }
        return <React.Fragment key={i}>{part}</React.Fragment>;
      })}
    </span>
  );
};
