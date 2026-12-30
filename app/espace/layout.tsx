import type { Metadata } from "next";
import EspaceShell from "@/components/espace/EspaceShell";

// Pages privées (client, prestataire, admin) : elles ne doivent pas apparaître dans les moteurs.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function EspaceLayout({ children }: { children: React.ReactNode }) {
  return <EspaceShell>{children}</EspaceShell>;
}