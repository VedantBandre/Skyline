import type { ReactNode } from "react";

type Option<Value extends string> = {
  value: Value;
  label: string;
  content: ReactNode;
  lang?: string;
};

type Props<Value extends string> = {
  name: string;
  label: string;
  value: Value;
  options: readonly [Option<Value>, Option<Value>];
  onChange: (value: Value) => void;
};

export default function SlidingToggle<Value extends string>({
  name,
  label,
  value,
  options,
  onChange,
}: Props<Value>) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="sliding-toggle"
      data-second-selected={value === options[1].value}
    >
      <span className="sliding-toggle-thumb" aria-hidden="true" />
      {options.map(option => (
        <label key={option.value} className="relative min-w-0" title={option.label}>
          <input
            className="peer sr-only"
            type="radio"
            name={name}
            value={option.value}
            aria-label={option.label}
            lang={option.lang}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
          <span className="sliding-toggle-option" aria-hidden="true">{option.content}</span>
        </label>
      ))}
    </div>
  );
}
