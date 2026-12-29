"use client";

import "leaflet/dist/leaflet.css";
import type * as Leaflet from "leaflet";
import { useEffect, useRef, useState } from "react";
import { CENTRE_DAKAR, type Position } from "@/lib/quartiers";
import { initiales, type Resultat } from "@/lib/recherche";

interface Props {
  centre: Position | null;
  resultats: Resultat[]; // seulement ceux déjà « trouvés »
  balayage: boolean;
  choisiId: string | null; // prestataire qui a accepté
}

// Plusieurs personnes d'un même quartier : on les répartit en couronne pour qu'elles
// ne se superposent pas.
function ecarter([lat, lon]: Position, rang: number): Position {
  const angle = rang * 2.4; // angle d'or : répartition régulière
  const rayon = 0.0046 + rang * 0.001;
  return [lat + Math.sin(angle) * rayon, lon + Math.cos(angle) * rayon];
}

// On construit des éléments (et non du HTML en texte) : un nom saisi à l'inscription
// ne peut ainsi jamais injecter de code dans la page.
function element(classe: string, texte = ""): HTMLDivElement {
  const div = document.createElement("div");
  div.className = classe;
  div.textContent = texte;
  return div;
}

export default function CarteRecherche({ centre, resultats, balayage, choisiId }: Props) {
  const conteneur = useRef<HTMLDivElement>(null);
  const carte = useRef<{ L: typeof Leaflet; map: Leaflet.Map; marqueurs: Leaflet.LayerGroup } | null>(null);
  const [prete, setPrete] = useState(false);
  const [lat, lon] = centre ?? CENTRE_DAKAR;
  const connu = centre !== null;

  // Création de la carte (Leaflet a besoin du navigateur : on l'importe ici).
  useEffect(() => {
    let annule = false;
    async function creer() {
      const L = await import("leaflet");
      if (annule || !conteneur.current) return;
      const map = L.map(conteneur.current, { scrollWheelZoom: false }).setView([lat, lon], 13);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);
      if (connu) {
        const icone = element("h-full w-full");
        icone.append(element("radar-onde"), element("radar-onde radar-onde-2"), element("radar-point"));
        L.marker([lat, lon], {
          icon: L.divIcon({ html: icone, className: "radar", iconSize: [220, 220] }),
          interactive: false,
          keyboard: false,
        }).addTo(map);
      }
      carte.current = { L, map, marqueurs: L.layerGroup().addTo(map) };
      setPrete(true);
    }
    void creer();
    return () => {
      annule = true;
      carte.current?.map.remove();
      carte.current = null;
      setPrete(false);
    };
  }, [lat, lon, connu]);

  // Le faisceau tournant n'est visible que pendant la recherche.
  useEffect(() => {
    conteneur.current?.classList.toggle("recherche-en-cours", balayage);
  }, [balayage, prete]);

  // Marqueurs des prestataires trouvés ; la vue s'élargit pour tous les montrer.
  useEffect(() => {
    if (!prete || !carte.current) return;
    const { L, map, marqueurs } = carte.current;
    marqueurs.clearLayers();
    const rangs = new Map<string, number>();
    const points: Position[] = [[lat, lon]];

    for (const r of resultats) {
      if (!r.position) continue;
      const rang = (rangs.get(r.prestataire.quartier) ?? 0) + 1;
      rangs.set(r.prestataire.quartier, rang);
      const position = ecarter(r.position, rang);
      points.push(position);

      const classes = [
        "pin",
        r.prestataire.profilVerifie ? "pin-verifie" : "",
        r.memeQuartier ? "pin-proche" : "",
        choisiId === r.prestataire.id ? "pin-choisi" : "",
        choisiId && choisiId !== r.prestataire.id ? "pin-efface" : "",
      ];
      L.marker(position, {
        icon: L.divIcon({
          html: element(classes.join(" "), initiales(r.prestataire.nom)),
          className: "",
          iconSize: [36, 36],
        }),
        zIndexOffset: (choisiId === r.prestataire.id ? 3000 : 0) + (r.prestataire.profilVerifie ? 1000 : 0),
      })
        .bindTooltip(element("", `${r.prestataire.nom} · ${r.prestataire.quartier}`), { direction: "top", offset: [0, -18] })
        .addTo(marqueurs);
    }

    if (points.length > 1) {
      map.flyToBounds(L.latLngBounds(points), { padding: [45, 45], maxZoom: 14, duration: 0.6 });
    }
  }, [prete, resultats, choisiId, lat, lon]);

  return (
    <div
      ref={conteneur}
      role="region"
      aria-label="Carte des prestataires autour du lieu d'intervention"
      className="isolate h-80 w-full bg-mist sm:h-[28rem]"
    />
  );
}
