import React from 'react';
import { ChevronDown } from 'lucide-react';

const LANGUAGES = [
  { value: 'javascript', label: 'JavaScript', ext: '.js' },
  { value: 'python',     label: 'Python',     ext: '.py' },
  { value: 'cpp',        label: 'C++',        ext: '.cpp' },
  { value: 'java',       label: 'Java',       ext: '.java' },
  { value: 'typescript', label: 'TypeScript', ext: '.ts' },
  { value: 'rust',       label: 'Rust',       ext: '.rs' },
];

export default function LanguageSelector({ language, setLanguage, disabled = false }) {
  return (
    <div className="language-select-wrap">
      <select
        value={language}
        onChange={e => setLanguage(e.target.value)}
        className="language-selector"
        disabled={disabled}
        id="language-selector"
      >
        {LANGUAGES.map(l => (
          <option key={l.value} value={l.value}>{l.label}</option>
        ))}
      </select>
      <ChevronDown size={12} className="language-select-icon" />
    </div>
  );
}
