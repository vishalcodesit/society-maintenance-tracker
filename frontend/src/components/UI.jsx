export function Card({ className = "", children }) {
  return (
    <div className={`bg-slate-900 rounded-2xl border border-slate-800 shadow-soft ${className}`}>
      {children}
    </div>
  );
}

export function Button({ variant = "primary", className = "", children, ...props }) {
  const variants = {
    primary: "bg-brand-gradient text-white shadow-lift hover:brightness-110 active:brightness-95",
    secondary: "bg-slate-800 text-slate-200 hover:bg-slate-700",
    danger: "bg-red-500/10 text-red-400 hover:bg-red-500/20",
    ghost: "text-brand-400 hover:bg-slate-800",
  };
  return (
    <button
      className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Input({ label, className = "", ...props }) {
  return (
    <label className="block">
      {label && <span className="block text-sm font-medium text-slate-300 mb-1.5">{label}</span>}
      <input
        className={`w-full rounded-xl border border-slate-700 bg-slate-800/60 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 transition focus:outline-none focus:ring-2 focus:ring-brand-400/50 focus:border-brand-400 focus:bg-slate-800 ${className}`}
        {...props}
      />
    </label>
  );
}

export function Select({ label, className = "", children, ...props }) {
  return (
    <label className="block">
      {label && <span className="block text-sm font-medium text-slate-300 mb-1.5">{label}</span>}
      <select
        className={`w-full rounded-xl border border-slate-700 bg-slate-800/60 px-3.5 py-2.5 text-sm text-slate-100 transition focus:outline-none focus:ring-2 focus:ring-brand-400/50 focus:border-brand-400 focus:bg-slate-800 ${className}`}
        {...props}
      >
        {children}
      </select>
    </label>
  );
}

export function Textarea({ label, className = "", ...props }) {
  return (
    <label className="block">
      {label && <span className="block text-sm font-medium text-slate-300 mb-1.5">{label}</span>}
      <textarea
        className={`w-full rounded-xl border border-slate-700 bg-slate-800/60 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 transition focus:outline-none focus:ring-2 focus:ring-brand-400/50 focus:border-brand-400 focus:bg-slate-800 ${className}`}
        {...props}
      />
    </label>
  );
}

export function ErrorText({ children }) {
  if (!children) return null;
  return (
    <p className="text-sm text-red-300 bg-red-500/10 border border-red-500/20 rounded-xl px-3.5 py-2.5 flex items-start gap-2">
      <span className="mt-0.5">⚠️</span>
      <span>{children}</span>
    </p>
  );
}

export function Spinner() {
  return (
    <div className="flex justify-center py-16">
      <div className="h-9 w-9 border-[3px] border-slate-700 border-t-brand-500 rounded-full animate-spin" />
    </div>
  );
}

export function EmptyState({ icon = "📭", title, subtitle }) {
  return (
    <div className="text-center py-16 px-6 text-slate-400 animate-fade-in-up">
      <div className="mx-auto mb-4 h-16 w-16 rounded-2xl bg-gradient-to-br from-brand-500/15 to-brand-500/5 flex items-center justify-center text-3xl">
        {icon}
      </div>
      <p className="font-semibold text-slate-200">{title}</p>
      {subtitle && <p className="text-sm mt-1 max-w-xs mx-auto">{subtitle}</p>}
    </div>
  );
}

export function PageHeader({ eyebrow, title, subtitle, action }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4 mb-7">
      <div>
        {eyebrow && <p className="text-xs font-semibold uppercase tracking-wider text-brand-400 mb-1">{eyebrow}</p>}
        <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-50">{title}</h1>
        {subtitle && <p className="text-sm text-slate-400 mt-1.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
