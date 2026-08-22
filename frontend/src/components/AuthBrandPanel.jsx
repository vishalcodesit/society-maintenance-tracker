import { IconBuilding, IconClipboard, IconBell, IconChart } from "./Icons";

export default function AuthBrandPanel() {
  return (
    <div className="relative hidden lg:flex flex-col justify-between w-1/2 bg-brand-gradient bg-brand-radial text-white p-12 overflow-hidden border-r border-slate-800">
      <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-white/10" />
      <div className="absolute top-1/3 -left-16 h-48 w-48 rounded-full bg-white/10" />

      <div className="relative flex items-center gap-2 font-display font-extrabold text-xl">
        <span className="h-10 w-10 rounded-xl bg-white/15 flex items-center justify-center">
          <IconBuilding width={20} height={20} />
        </span>
        Society Tracker
      </div>

      <div className="relative">
        <h2 className="font-display text-3xl font-extrabold leading-tight mb-3">
          Every complaint tracked.
          <br />Nothing falls through.
        </h2>
        <p className="text-brand-100/90 text-sm max-w-sm">
          Raise issues with photos, watch status update in real time, and never wonder
          what happened to a maintenance request again.
        </p>

        <div className="mt-8 space-y-3">
          {[
            [IconClipboard, "Full status history on every complaint"],
            [IconChart, "Live overdue detection & priority triage"],
            [IconBell, "Instant email alerts on important updates"],
          ].map(([Icon, text]) => (
            <div key={text} className="flex items-center gap-3 text-sm text-white/90">
              <span className="h-8 w-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                <Icon width={16} height={16} />
              </span>
              {text}
            </div>
          ))}
        </div>
      </div>

      <p className="relative text-xs text-white/50">© {new Date().getFullYear()} Society Maintenance Tracker</p>
    </div>
  );
}
