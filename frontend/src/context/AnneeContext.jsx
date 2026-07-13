import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { anneesApi } from '../api/resources.js';

const AnneeContext = createContext(null);
const STORAGE_KEY = 'epcci-annee';

/**
 * Contexte global de l'annee academique.
 * Fournit la liste des annees, l'annee selectionnee (persistee) et un setter.
 * Toute l'application (dashboard, stats, campagnes) se lit au prisme de cette annee.
 */
export const AnneeProvider = ({ children }) => {
  const [annees, setAnnees] = useState([]);
  const [anneeId, setAnneeId] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await anneesApi.list({ limit: 100 });
      const list = (res.data || []).slice().sort((a, b) => (b.libelle || '').localeCompare(a.libelle || ''));
      setAnnees(list);

      const saved = (() => { try { return localStorage.getItem(STORAGE_KEY); } catch { return null; } })();
      const exists = list.find((a) => a._id === saved);
      const active = list.find((a) => a.active);
      const chosen = exists?._id || active?._id || list[0]?._id || null;
      setAnneeId(chosen);
    } catch {
      /* l'utilisateur verra les erreurs sur les pages qui consomment les stats */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const setAnnee = useCallback((id) => {
    setAnneeId(id);
    try { localStorage.setItem(STORAGE_KEY, id); } catch { /* ignore */ }
  }, []);

  const value = useMemo(() => ({
    annees,
    anneeId,
    annee: annees.find((a) => a._id === anneeId) || null,
    activeAnnee: annees.find((a) => a.active) || null,
    setAnnee,
    loading,
    refresh: load,
  }), [annees, anneeId, setAnnee, loading, load]);

  return <AnneeContext.Provider value={value}>{children}</AnneeContext.Provider>;
};

export const useAnnee = () => {
  const ctx = useContext(AnneeContext);
  if (!ctx) throw new Error('useAnnee doit etre utilise dans AnneeProvider');
  return ctx;
};
