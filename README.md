<p align="center"><img src="docs/logo.png" alt="Logo 221Pro" width="96"></p>
<h1 align="center">221Pro</h1>

**Site en ligne : [221pro.vercel.app](https://221pro.vercel.app)**
<p align="center"><b>Le bon professionnel, près de chez vous.</b><br>Mise en relation et suivi des services locaux au Sénégal.</p>
<p align="center">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-000000">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-087ea4">
  <img alt="TypeScript 5" src="https://img.shields.io/badge/TypeScript-5-3178c6">
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-0284c7">
  <img alt="Statut : prototype front-end" src="https://img.shields.io/badge/Statut-prototype_front--end-b45309">
</p>

![Page d'accueil](docs/img-accueil.jpg)

## Le projet

À Dakar, trouver un artisan fiable passe surtout par le bouche-à-oreille : pas de suivi, pas d'historique, peu de visibilité pour les prestataires.

**221Pro** donne un cadre simple aux deux côtés : le client publie son besoin, un prestataire l'accepte, la mission suit des statuts clairs et se termine par un avis vérifié.

`En attente` → `Acceptée` → `En cours` → `Terminée` → `Avis`

Métiers du périmètre pilote : plomberie, électricité, climatisation, réparation d'appareils.

## Aperçu

### Page d'accueil
![Avant et avec 221Pro](docs/avant-apres.png)

### Espace client
![Nouvelle demande](docs/client-demande.png)

![Recherche des prestataires sur la carte](docs/client-recherche.png)

### Espace prestataire
![Tableau de bord du prestataire](docs/prestataire.png)

### Espace administrateur
![Dakar en direct et activité récente](docs/admin.png)

## Fonctionnalités

| Client | Prestataire | Administrateur |
|---|---|---|
| Publier une demande, urgente ou non | Voir les demandes de son métier, sur une carte | Suivre l'activité en direct |
| Recherche animée, quartier en priorité | Se déclarer disponible ou indisponible | Vérifier les profils |
| Suivre l'avancement et appeler le prestataire | Accepter et démarrer une mission | Traiter les signalements |
| Valider la fin et laisser un avis | Consulter ses missions | Voir les chiffres de la plateforme |

## Essayer la démo

Sur la page **Connexion**, un clic sur un compte de démonstration suffit, sans mot de passe.

| Profil | Compte |
|---|---|
| Client | Fatou Sow |
| Prestataire (plomberie) | Ibrahima Sarr |
| Administrateur | Administration 221Pro |

1. **Fatou** publie une demande de plomberie et regarde la recherche.
2. **Ibrahima** l'accepte depuis son espace.
3. **Ibrahima** démarre l'intervention.
4. **Fatou** valide la fin et laisse un avis.
5. **L'administrateur** retrouve ces actions dans « Activité récente ».

## Installation

Prérequis : Node.js 20.9 ou supérieur.

```bash
git clone https://github.com/somonedev/221pro-frontend.git
cd 221pro-frontend
npm install
npm run dev
```

Ouvrir http://localhost:3000. La carte nécessite une connexion Internet.

| Commande | Rôle |
|---|---|
| `npm run build` | Compilation de production |
| `npm run lint` | Vérification du code |
| `npm run verifier:mocks` | Cohérence des données de démonstration |

## Technologies et structure

Next.js (App Router), React, TypeScript, Tailwind CSS, Motion, Lucide, Leaflet et OpenStreetMap.

```
app/          Pages et styles
components/   Sections de l'accueil, espaces, profil, composants d'interface
lib/          API simulée, règles métier, types et données de démonstration
public/       Photos d'illustration et portraits dessinés
scripts/      Vérification des données
```

## Partage et référencement

Image d'aperçu pour les liens partagés, titres et descriptions par page, plan du site, `robots.txt` et données structurées. Les espaces connectés sont masqués des moteurs de recherche.

Sur Vercel, l'adresse publique est détectée automatiquement. Avec un nom de domaine personnel, la définir dans la variable `NEXT_PUBLIC_SITE_URL`.

## Limites et suite

Ce dépôt est un **prototype front-end** :

- les données sont enregistrées dans le navigateur (`localStorage`) ;
- il n'y a pas encore d'authentification réelle ;
- les prestataires, leurs numéros et leurs positions sont fictifs ou approximatifs.
- les photos sont des images d'illustration libres de droits : elles ne représentent pas de vrais prestataires.

**Prochaines étapes**
- [ ] API REST avec Express.js
- [ ] Base de données MongoDB Atlas
- [ ] Authentification sécurisée

## Auteur

**Souleymane Ba** · https://github.com/somonedev<br>
Projet de fin de formation Full Stack, Xarala.
