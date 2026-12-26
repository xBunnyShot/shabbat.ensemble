// L'accueil est écrit dans index.html pour les moteurs de recherche. Sur une autre vue, on le masque jusqu'au dessin par app.js.
if (location.hash && location.hash !== '#accueil') document.documentElement.classList.add('app');
