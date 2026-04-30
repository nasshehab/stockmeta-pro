// components/ThemeScript.tsx
// Injected into <head> to set dark/light before first paint, preventing FOUC.
export function ThemeScript() {
  const script = `
(function(){
  try {
    var s = localStorage.getItem('stockmeta-pro-store');
    var theme = s ? JSON.parse(s)?.state?.theme : null;
    if (!theme) theme = window.matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light';
    if (theme === 'dark') document.documentElement.classList.add('dark');
  } catch(e) {}
})();
  `.trim();

  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
