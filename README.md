# AllôPro

> La plateforme qui facilite la mise en relation et le suivi des prestations de services locaux au Sénégal.

![Aperçu de la page d'accueil](docs/img-accueil.jpg)

## Le projet

Aujourd'hui, trouver un technicien/artisan fiable près de chez soi passe surtout par le bouche-à-oreille : pas de suivi, pas d'historique, peu de visibilité pour les prestataires. AllôPro propose un cadre simple et traçable pour les deux côtés du service : un client publie son besoin, un prestataire l'accepte, la mission suit des statuts clairs (En attente, Acceptée, En cours, Terminée) et se conclut par un avis vérifié.

Le périmètre pilote couvre quatre métiers : plomberie, électricité, climatisation et réparation d'appareils.

> **Statut du projet** : projet de fin de formation, en phase de validation de l'idée. Le front-end est en cours de développement ; le back-end viendra ensuite.

## Fonctionnalités

**Disponible**
- [x] Page d'accueil responsive (mobile, tablette, ordinateur) avec animations
- [x] Parcours en six étapes, métiers pilotes, profils concernés et garanties de confiance
- [x] Cas d'usage interactif : suivi d'une fuite d'eau à Dakar, de la demande à l'avis

**À venir**
- [ ] Inscription et connexion (client / prestataire)
- [ ] Espace client : publication et suivi des demandes
- [ ] Espace prestataire : prise en charge et gestion des missions
- [ ] Avis vérifiés après clôture de la mission
- [ ] Espace administrateur : modération et signalements
- [ ] API REST (Express) et base de données (MongoDB Atlas)

## Technologies

- [Next.js](https://nextjs.org) (App Router) et React
- TypeScript
- [Tailwind CSS](https://tailwindcss.com) v4
- [Motion](https://motion.dev) pour les animations
- [Lucide](https://lucide.dev) pour les icônes

## Lancer le projet

Prérequis : [Node.js](https://nodejs.org) 20 ou supérieur.

```bash
git clone https://github.com/somonedev/allopro-frontend.git
cd allopro-frontend
npm install
npm run dev
```

Ouvre ensuite http://localhost:3000.

Autres commandes : `npm run build` (compilation de production) et `npm run lint` (vérification du code).

## Structure du projet

```
app/                  Pages, mise en page globale et styles (App Router)
components/
  sections/           Sections de la page d'accueil (Hero, Trades, UseCase…)
  ui/                 Composants réutilisables (Photo, Reveal, SectionHeading)
  Navbar.tsx          Barre de navigation
  Footer.tsx          Pied de page
public/images/        Photos d'illustration
```

## Remarques

Les photos du site sont des images d'illustration issues de banques d'images libres de droits : elles ne représentent pas de vrais prestataires de la plateforme.

## Auteur

Souleymane Ba · https://github.com/somonedev

Projet réalisé dans le cadre de la formation Full Stack de Xarala.