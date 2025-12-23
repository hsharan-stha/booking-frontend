import logo from "../assets/loginImage.png";

export const LoadingData = () => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-50/80 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-slate-200 bg-white px-8 py-6 shadow-lg">
        <div className="relative h-16 w-16">
          <div className="absolute inset-0 rounded-full border-2 border-slate-200" />
          <div className="absolute inset-1 rounded-full border-2 border-slate-400/50 border-t-transparent animate-spin" />
          <img
            src={logo}
            alt="Loading"
            className="relative z-10 h-full w-full rounded-full object-contain p-2"
          />
        </div>

        <div className="flex flex-col items-center gap-1">
          <p className="text-sm font-medium text-slate-800">
            Loading your data
          </p>
          <p className="text-xs text-slate-500">
            This will only take a moment…
          </p>
        </div>
      </div>
    </div>
  );
};
