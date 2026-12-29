"use client";

import "leaflet/dist/leaflet.css";
import type * as Leaflet from "leaflet";
import { useEffect, useRef, useState } from "react";
import { CENTRE_DAKAR, type Position } from "@/lib/quartiers";
import { initiales } from "@/lib/recherche";

export interface PointCarte {
  id: string;
  nom: string;
  photo?: string;
  quartier: string;
  position: Position | null;
  memeQuartier: boolean;
  ton: "verifie" | "neutre" | "urgent" | "attente" | "terminee";
}

interface Props {
  centre: Position | null;
  points: PointCarte[]; // seulement ceux déjà « trouvés »
  balayage: boolean;
  choisiId: string | null; // point mis à l'honneur (acceptation)
  onChoisir?: (id: string) => void; // clic sur un marqueur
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

// Le rond du marqueur : la photo si elle existe, sinon les initiales.
function marqueur(classe: string, nom: string, photo?: string): HTMLDivElement {
  if (!photo) return element(classe, initiales(nom));
  const rond = element(`${classe} pin-photo`);
  const image = document.createElement("img");
  image.src = photo;
  image.alt = "";
  rond.append(image);
  return rond;
}

export default function CarteRecherche({ centre, points, balayage, choisiId, onChoisir }: Props) {
  const conteneur = useRef<HTMLDivElement>(null);
  const carte = useRef<{ L: typeof Leaflet; map: Leaflet.Map; marqueurs: Leaflet.LayerGroup } | null>(null);
  const [prete, setPrete] = useState(false);
  const clic = useRef(onChoisir);
  useEffect(() => {
    clic.current = onChoisir;
  }, [onChoisir]);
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
    const vue: Position[] = [[lat, lon]];

    for (const r of points) {
      if (!r.position) continue;
      const rang = (rangs.get(r.quartier) ?? 0) + 1;
      rangs.set(r.quartier, rang);
      const position = ecarter(r.position, rang);
      vue.push(position);

      const classes = [
        "pin",
        r.ton === "verifie" ? "pin-verifie" : "",
        r.ton === "urgent" ? "pin-urgent" : "",
        r.ton === "attente" ? "pin-attente" : "",
        r.ton === "terminee" ? "pin-terminee" : "",
        r.memeQuartier ? "pin-proche" : "",
        choisiId === r.id ? "pin-choisi" : "",
        choisiId && choisiId !== r.id ? "pin-efface" : "",
      ];
      L.marker(position, {
        icon: L.divIcon({
          html: marqueur(classes.join(" "), r.nom, r.photo),
          className: "",
          iconSize: [36, 36],
        }),
        zIndexOffset: (choisiId === r.id ? 3000 : 0) + (r.ton !== "neutre" ? 1000 : 0),
      })
        .bindTooltip(element("", `${r.nom} · ${r.quartier}`), { direction: "top", offset: [0, -18] })
        .on("click", () => clic.current?.(r.id))
        .addTo(marqueurs);
    }

    if (vue.length > 1) {
      map.flyToBounds(L.latLngBounds(vue), { padding: [45, 45], maxZoom: 14, duration: 0.6 });
    }
  }, [prete, points, choisiId, lat, lon]);

  return (
    <div className="carte-allopro relative isolate">
      <div
        ref={conteneur}
        role="region"
        aria-label="Carte de la recherche"
        className="h-80 w-full bg-mist sm:h-[28rem]"
      />
      <p className="pointer-events-none absolute right-3 top-3 z-[1000] inline-flex items-center gap-2 rounded-full bg-navy/90 px-3 py-1.5 text-xs font-bold text-white shadow-lg">
        <span className="h-2 w-2 rounded-full bg-accent" /> AllôPro · Dakar
      </p>
    </div>
  );
}
