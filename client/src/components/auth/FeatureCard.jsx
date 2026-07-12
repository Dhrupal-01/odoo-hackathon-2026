export default function FeatureCard({ icon: Icon, title, description }) {
  return (
    <div className="bg-white border border-slate-200/60 rounded-xl p-5 shadow-xs hover:shadow-md hover:-translate-y-0.5 hover:border-slate-300/80 transition-all duration-200 flex gap-4 items-start group">
      {Icon && (
        <div className="h-10 w-10 bg-purple-50 rounded-lg flex items-center justify-center text-purple-600 shrink-0 group-hover:bg-purple-100/80 transition-colors duration-200">
          <Icon className="h-5 w-5" />
        </div>
      )}
      <div className="space-y-1">
        <h3 className="text-sm font-bold text-slate-800 tracking-tight">
          {title}
        </h3>
        <p className="text-xs text-slate-500 leading-normal font-medium">
          {description}
        </p>
      </div>
    </div>
  );
}
