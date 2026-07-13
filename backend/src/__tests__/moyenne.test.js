import { Reponse } from '../models/Reponse.js';

const CID_A = '507f1f77bcf86cd799439011';
const CID_B = '507f1f77bcf86cd799439012';

describe('Reponse.calculerMoyenne (moyenne pondérée)', () => {
  it('calcule une moyenne simple (poids égaux)', () => {
    const rep = new Reponse({ campagne: CID_A, notes: [{ critere: CID_A, valeur: 4 }, { critere: CID_B, valeur: 2 }] });
    rep.calculerMoyenne({ [CID_A]: 1, [CID_B]: 1 });
    expect(rep.moyenneReponse).toBe(3);
  });

  it('pondère selon le poids des critères', () => {
    const rep = new Reponse({ campagne: CID_A, notes: [{ critere: CID_A, valeur: 4 }, { critere: CID_B, valeur: 1 }] });
    rep.calculerMoyenne({ [CID_A]: 2, [CID_B]: 1 }); // (4*2 + 1*1) / 3 = 3
    expect(rep.moyenneReponse).toBe(3);
  });

  it('utilise un poids de 1 par défaut si non fourni', () => {
    const rep = new Reponse({ campagne: CID_A, notes: [{ critere: CID_A, valeur: 3 }, { critere: CID_B, valeur: 3 }] });
    rep.calculerMoyenne({});
    expect(rep.moyenneReponse).toBe(3);
  });
});
