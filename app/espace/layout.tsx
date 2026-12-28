import EspaceShell from "@/components/espace/EspaceShell";

export default function EspaceLayout({ children }: { children: React.ReactNode }) {
  return <EspaceShell>{children}</EspaceShell>;
}