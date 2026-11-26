import { useState } from 'react';

// Type a value and press Enter or comma to add it as a removable chip
export default function TagInput({ value = [], onChange, placeholder = 'Add and press Enter' }) {
  const [text, setText] = useState('');

  const add = () => {
    const v = text.trim().replace(/,$/, '');
    if (v && !value.some((x) => x.toLowerCase() === v.toLowerCase())) onChange([...value, v]);
    setText('');
  };

  return (
    <div className="tags-box">
      {value.map((tag) => (
        <span className="chip" key={tag}>
          {tag}
          <button type="button" onClick={() => onChange(value.filter((t) => t !== tag))} aria-label={`Remove ${tag}`}>×</button>
        </span>
      ))}
      <input
        value={text}
        placeholder={placeholder}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            add();
          } else if (e.key === 'Backspace' && !text && value.length) {
            onChange(value.slice(0, -1));
          }
        }}
        onBlur={add}
      />
    </div>
  );
}
