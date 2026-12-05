/** Medical-themed loading animation: a self-drawing ECG heartbeat trace
 *  inside a pulsing monitoring ring. Use wherever async loading occurs. */
export default function MedicalLoader({ size = 48, label }: { size?: number; label?: string }) {
  const trace = "M4 34 H18 L24 34 L29 20 L35 46 L40 30 L44 34 H60";
  return (
    <div className="inline-flex flex-col items-center gap-3" role="status" aria-live="polite">
      <span className="relative grid place-items-center" style={{ width: size, height: size }} aria-hidden="true">
        <span className="medical-loader-ring absolute inset-0 rounded-full border-2 border-teal-400/70" />
        <svg viewBox="0 0 64 64" width={size} height={size} className="relative">
          <path d={trace} fill="none" stroke="#d3ece7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d={trace} fill="none" stroke="#0fb9a6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" pathLength={100} className="medical-loader-trace" />
        </svg>
      </span>
      {label ? <span className="max-w-[220px] text-center text-[12px] font-bold text-slate-500">{label}</span> : null}
    </div>
  );
}
