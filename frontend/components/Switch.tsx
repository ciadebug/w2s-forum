"use client";

export function Switch({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 border transition-colors ${
        checked
          ? "border-border-strong bg-bg-elev"
          : "border-border bg-bg-input"
      }`}
    >
      <span
        className={`absolute top-[3px] size-4 transition-all ${
          checked ? "left-[23px] bg-text" : "left-[3px] bg-text-faint"
        }`}
      />
    </button>
  );
}
