(() => {
 const routes = {"celtics-case-study.html":"/celtics-case-study/","about.html": "/about/", "bruins-freelance.html": "/bruins-freelance/", "cases.html": "/cases/", "celtics-reel.html": "/celtics-reel/", "contact.html": "/contact/", "draftkings-case-study.html": "/draftkings-case-study/", "draftkings.html": "/draftkings/", "geno-smith.html": "/geno-smith/", "hockey.html": "/hockey/", "index.html": "/", "lil-baby-x-jaylen-brown.html": "/lil-baby-x-jaylen-brown/", "marcus-jones.html": "/marcus-jones/", "miami-heat-vs-celtics.html": "/miami-heat-vs-celtics/", "nba-freelance.html": "/nba-freelance/", "neemias-queta.html": "/neemias-queta/", "soflo-case-study.html": "/soflo-case-study/", "vault-entrance.html": "/vault-entrance/", "views.html": "/views/", "xavi-simons.html": "/xavi-simons/"};
 const local = location.protocol === 'file:';
 if (!local) {
   const name = location.pathname.replace(/^\//, '');
   if (routes[name]) location.replace(routes[name] + location.search + location.hash);
 } else {
   const folder = new URL('.', location.href);
   const byPath = Object.fromEntries(Object.entries(routes).map(([file,path]) => [path,file]));
   document.addEventListener('DOMContentLoaded', () => {
     document.querySelectorAll('a[href]').forEach(link => {
       const raw = link.getAttribute('href');
       if (!raw || !raw.startsWith('/')) return;
       const url = new URL(raw, 'https://jackapplegate.com');
       const file = byPath[url.pathname];
       if (file) link.href = new URL(file + url.search + url.hash, folder).href;
     });
   });
 }
})();
