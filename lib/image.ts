const COTE = 256; // px : largement assez pour un avatar, et léger à enregistrer

// Recadre la photo au carré (au centre), la réduit et la convertit en JPEG.
export async function preparerPhoto(fichier: File): Promise<string> {
  if (!fichier.type.startsWith("image/")) throw new Error("Choisissez une image (JPG, PNG…).");
  if (fichier.size > 15 * 1024 * 1024) throw new Error("Cette image est trop lourde (15 Mo maximum).");
  let image: ImageBitmap;
  try {
    image = await createImageBitmap(fichier);
  } catch {
    throw new Error("Ce format n'est pas lisible ici. Essayez une image JPG ou PNG.");
  }
  const carre = Math.min(image.width, image.height);
  const toile = document.createElement("canvas");
  toile.width = toile.height = COTE;
  const dessin = toile.getContext("2d");
  if (!dessin) throw new Error("Impossible de préparer l'image.");
  dessin.fillStyle = "#fff"; // fond des images transparentes
  dessin.fillRect(0, 0, COTE, COTE);
  dessin.drawImage(image, (image.width - carre) / 2, (image.height - carre) / 2, carre, carre, 0, 0, COTE, COTE);
  image.close();
  return toile.toDataURL("image/jpeg", 0.85);
}
