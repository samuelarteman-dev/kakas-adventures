// Le festival est validé : plus rien n'y bouge. Ses images se vérifient avec outils/images-festival.cjs, ses sons ici.
import { describe, expect, it } from 'vitest';
import { FESTIVAL } from '../src/niveau/festival';
import { BRUITS_DU_FESTIVAL } from '../src/son/bruitages-festival';
import { CONCERTS, type NomConcert } from '../src/son/concerts';
import { ecouterBruit, ecouterConcert } from './oreille';
import reference from './references/sons-festival.json';

describe('Le festival sonne exactement comme avant', () => {
  it.each(Object.entries(reference.concerts))('musique « %s »', (nom, empreinte) => {
    expect(ecouterConcert(CONCERTS[nom as NomConcert])).toBe(empreinte);
  });
  it.each(Object.entries(reference.bruits))('bruit « %s »', (nom, empreinte) => {
    expect(ecouterBruit(BRUITS_DU_FESTIVAL[nom as keyof typeof BRUITS_DU_FESTIVAL])).toBe(empreinte);
  });
  it('chaque zone garde sa musique', () => {
    expect(FESTIVAL.musiques).toMatchObject(reference.musiques);
    expect([0, 1, 2, 3, 4, 5, 6, 7, 8].map((t) => FESTIVAL.reincarnation!.musique(t) ?? null)).toEqual(reference.reincarnation);
    expect(Object.values(FESTIVAL.fins).map((f) => f.musique(5))).toEqual(reference.fins);
  });
});
