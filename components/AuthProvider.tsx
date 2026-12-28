"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getMonCompte, seConnecter } from "@/lib/api";
import type { Utilisateur } from "@/lib/types";

const CLE_SESSION = "allopro.session";

interface Session {
  utilisateur: Utilisateur | null;
  pret: boolean; // false tant qu'on n'a pas fini de relire la session au chargement
}

interface AuthContextValue extends Session {
  connecter: (email: string) => Promise<Utilisateur | null>;
  deconnecter: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function lireIdSession(): string | null {
  try {
    return window.localStorage.getItem(CLE_SESSION);
  } catch {
    return null;
  }
}

function ecrireIdSession(id: string | null) {
  try {
    if (id) window.localStorage.setItem(CLE_SESSION, id);
    else window.localStorage.removeItem(CLE_SESSION);
  } catch {
    // Stockage indisponible (navigation privée stricte, par exemple) : la session
    // fonctionnera mais ne sera pas conservée après un rechargement.
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session>({ utilisateur: null, pret: false });

  // Au chargement : on relit l'identifiant mémorisé, puis on récupère le compte.
  useEffect(() => {
    let annule = false;
    async function restaurer() {
      const id = lireIdSession();
      const utilisateur = id ? await getMonCompte(id) : null;
      if (!annule) setSession({ utilisateur, pret: true });
    }
    void restaurer();
    return () => {
      annule = true;
    };
  }, []);

  const connecter = useCallback(async (email: string) => {
    const utilisateur = await seConnecter(email);
    if (utilisateur) {
      ecrireIdSession(utilisateur.id);
      setSession({ utilisateur, pret: true });
    }
    return utilisateur;
  }, []);

  const deconnecter = useCallback(() => {
    ecrireIdSession(null);
    setSession({ utilisateur: null, pret: true });
  }, []);

  const valeur = useMemo(
    () => ({ ...session, connecter, deconnecter }),
    [session, connecter, deconnecter],
  );

  return <AuthContext.Provider value={valeur}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const contexte = useContext(AuthContext);
  if (!contexte) {
    throw new Error("useAuth doit être utilisé à l'intérieur de <AuthProvider>.");
  }
  return contexte;
}