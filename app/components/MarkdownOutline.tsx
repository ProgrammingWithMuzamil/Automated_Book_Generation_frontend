'use client';

import type { ReactNode } from 'react';

function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={`${match.index}-strong`} className="font-semibold text-gray-900">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={`${match.index}-em`} className="italic text-gray-700">
          {token.slice(1, -1)}
        </em>,
      );
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

export default function MarkdownOutline({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);

  return (
    <div className="space-y-3 text-sm leading-relaxed text-gray-700">
      {lines.map((rawLine, index) => {
        const line = rawLine.trimEnd();
        const trimmed = line.trim();

        if (!trimmed) {
          return <div key={`space-${index}`} className="h-1" />;
        }

        if (/^-{3,}$/.test(trimmed)) {
          return <hr key={`hr-${index}`} className="border-gray-200" />;
        }

        if (trimmed.startsWith('#### ')) {
          return (
            <h4 key={`h4-${index}`} className="text-sm font-semibold text-gray-800 pl-2">
              {renderInline(trimmed.slice(5))}
            </h4>
          );
        }

        if (trimmed.startsWith('### ')) {
          return (
            <h3 key={`h3-${index}`} className="text-lg font-semibold text-gray-900 pt-2">
              {renderInline(trimmed.slice(4))}
            </h3>
          );
        }

        if (trimmed.startsWith('## ')) {
          return (
            <h2 key={`h2-${index}`} className="text-xl font-semibold text-gray-900 pt-3">
              {renderInline(trimmed.slice(3))}
            </h2>
          );
        }

        if (trimmed.startsWith('# ')) {
          return (
            <h1 key={`h1-${index}`} className="text-2xl font-bold text-gray-900 pt-4">
              {renderInline(trimmed.slice(2))}
            </h1>
          );
        }

        return (
          <p key={`p-${index}`} className="whitespace-pre-wrap">
            {renderInline(line)}
          </p>
        );
      })}
    </div>
  );
}
