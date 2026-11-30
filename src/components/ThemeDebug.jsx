import { useEffect, useState } from "react";

export default function ThemeDebug() {
  const [hasDark, setHasDark] = useState(false);

  useEffect(() => {
    const update = () => setHasDark(document.documentElement.classList.contains("dark"));
    update();

    const obs = new MutationObserver(update);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  return (
    <div className="fixed bottom-3 right-3 z-50 rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 shadow dark:border-slate-700 dark:bg-black dark:text-slate-100">
      html.dark: <span className="font-mono">{String(hasDark)}</span>
    </div>
  );
}
