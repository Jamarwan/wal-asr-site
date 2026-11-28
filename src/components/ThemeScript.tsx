'use client';

// Applique le thème avant le premier affichage (pas de flash). Auto = système ; clair si le système n'exprime aucune préférence.
const CODE = `(function(){try{var m=localStorage.getItem('walasr-theme');if(m!=='light'&&m!=='dark')m='auto';var d=m==='dark'||(m==='auto'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;r.dataset.theme=d?'dark':'light';r.dataset.mode=m;}catch(e){}})();`;

// Composant client rendu en <script> uniquement pendant le rendu serveur (HTML initial) : le script s'exécute alors avant
// l'affichage. Lors d'un changement de langue, le layout racine est re-rendu dans le navigateur : on ne recrée pas de
// <script> (React 19 le signale), et celui du chargement initial a déjà été exécuté.
export default function ThemeScript() {
  if (typeof window !== 'undefined') return null;
  return <script id="theme-init" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: CODE }} />;
}
