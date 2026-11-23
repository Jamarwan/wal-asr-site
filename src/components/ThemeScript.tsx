// Applique le thème avant le premier affichage (pas de flash). Auto = système ; clair si le système n'exprime aucune préférence.
const CODE = `(function(){try{var m=localStorage.getItem('walasr-theme');if(m!=='light'&&m!=='dark')m='auto';var d=m==='dark'||(m==='auto'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;r.dataset.theme=d?'dark':'light';r.dataset.mode=m;}catch(e){}})();`;

export default function ThemeScript() {
  if (typeof window !== 'undefined') return null;
  return (
    <script
      id="theme-init"
      dangerouslySetInnerHTML={{ __html: CODE }}
      suppressHydrationWarning
    />
  );
}
