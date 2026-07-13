import { regressionLineaire, evaluerDecision } from '../services/analytics.service.js';

describe('regressionLineaire (prévision)', () => {
  it('projette correctement une droite parfaite', () => {
    const r = regressionLineaire([{ x: 0, y: 2 }, { x: 1, y: 2.5 }, { x: 2, y: 3 }]);
    expect(r.pente).toBeCloseTo(0.5, 2);
    expect(r.prevision).toBeCloseTo(3.5, 2); // x=3
    expect(r.r2).toBe(1);
    expect(r.fiable).toBe(true);
  });

  it('borne la prévision sur l’échelle /4', () => {
    const r = regressionLineaire([{ x: 0, y: 3.5 }, { x: 1, y: 4 }]);
    expect(r.prevision).toBeLessThanOrEqual(4);
  });

  it('renvoie non fiable avec moins de 2 points', () => {
    const r = regressionLineaire([{ x: 0, y: 3 }]);
    expect(r.fiable).toBe(false);
  });
});

describe('evaluerDecision (moteur de règles)', () => {
  const base = { participation: 80, nombre: 20 };

  it('classe une excellente moyenne en EXCELLENCE', () => {
    expect(evaluerDecision({ ...base, moyenne: 3.8, pente: 0 }).categorie).toBe('EXCELLENCE');
  });

  it('classe une note faible en ALERTE avec un risque élevé', () => {
    const d = evaluerDecision({ ...base, moyenne: 1.0, pente: -0.3 });
    expect(d.categorie).toBe('ALERTE');
    expect(d.risque).toBeGreaterThan(50);
  });

  it('bascule en SURVEILLANCE si la tendance baisse', () => {
    expect(evaluerDecision({ ...base, moyenne: 3.0, pente: -0.3 }).categorie).toBe('SURVEILLANCE');
    expect(evaluerDecision({ ...base, moyenne: 3.0, pente: 0 }).categorie).toBe('MAINTIEN');
  });

  it('marque non fiable en dessous du seuil d’avis', () => {
    expect(evaluerDecision({ moyenne: 3, pente: 0, participation: 80, nombre: 3 }).fiable).toBe(false);
  });

  it('garde le score de risque dans [0, 100]', () => {
    const d = evaluerDecision({ moyenne: 0, pente: -5, participation: 0, nombre: 1 });
    expect(d.risque).toBeGreaterThanOrEqual(0);
    expect(d.risque).toBeLessThanOrEqual(100);
  });
});
