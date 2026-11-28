import React from 'react';

/**
 * Lightweight, safe, zero-dependency Markdown renderer for clinical messages
 */
export function FormattedMessage({ content }) {
  if (!content) return null;

  const lines = content.split('\n');
  const elements = [];

  lines.forEach((line, index) => {
    const trimmed = line.trim();

    if (!trimmed) {
      elements.push(<div key={`empty-${index}`} className="h-1.5" />);
      return;
    }

    if (trimmed === '---') {
      elements.push(<hr key={`hr-${index}`} className="my-2 border-slate-200/80" />);
      return;
    }

    // Headings
    if (trimmed.startsWith('### ')) {
      elements.push(
        <h4 key={`h3-${index}`} className="font-bold text-xs sm:text-[13px] text-slate-900 mt-2 mb-1">
          {formatInline(trimmed.substring(4))}
        </h4>
      );
      return;
    }

    if (trimmed.startsWith('## ') || trimmed.startsWith('# ')) {
      const headingText = trimmed.replace(/^#+\s*/, '');
      elements.push(
        <h3 key={`h2-${index}`} className="font-black text-sm text-slate-950 mt-2.5 mb-1">
          {formatInline(headingText)}
        </h3>
      );
      return;
    }

    // Bullet points
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      elements.push(
        <div key={`bullet-${index}`} className="flex items-start gap-1.5 pl-1 my-0.5">
          <span className="text-teal-600 font-bold select-none">•</span>
          <span className="flex-1">{formatInline(trimmed.substring(2))}</span>
        </div>
      );
      return;
    }

    // Numbered lists
    const matchNum = trimmed.match(/^(\d+)\.\s+(.*)/);
    if (matchNum) {
      elements.push(
        <div key={`num-${index}`} className="flex items-start gap-1.5 pl-1 my-0.5">
          <span className="text-teal-700 font-bold select-none min-w-[14px]">{matchNum[1]}.</span>
          <span className="flex-1">{formatInline(matchNum[2])}</span>
        </div>
      );
      return;
    }

    // Regular line
    elements.push(
      <p key={`p-${index}`} className="my-0.5 leading-relaxed">
        {formatInline(trimmed)}
      </p>
    );
  });

  return <div className="space-y-0.5">{elements}</div>;
}

function formatInline(text) {
  if (!text) return '';
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="font-bold text-slate-950">{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}
