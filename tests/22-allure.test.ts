// L'image s'allège toute seule sur un appareil lent, et seulement si ça sert à quelque chose.
import { describe, expect, it } from 'vitest';
import { Allure } from '../src/affichage/allure';

const passer = (allure: Allure, ms: number, images = 90): (number | undefined)[] => Array.from({ length: images }, () => allure.noter(ms)).filter((o) => o !== undefined);

describe('Rythme des images', () => {
  it('à 60 images par seconde, on ne touche à rien', () => expect(passer(new Allure(), 16.7, 900)).toEqual([]));
  it('trop lent : un cran de moins, puis un autre si ça aide mais ne suffit pas', () => {
    const allure = new Allure();
    expect(passer(allure, 60, 25)).toEqual([-2]);
    expect(passer(allure, 28, 60)).toEqual([-1]);
    expect(passer(allure, 17, 900)).toEqual([]);
  });
  it('si baisser ne change rien, on rend le cran et on n’y revient plus', () => {
    const allure = new Allure();
    expect(passer(allure, 33.3, 50)).toEqual([-1]);
    expect(passer(allure, 33.3, 50)).toEqual([1]);
    expect(passer(allure, 33.3, 900)).toEqual([]);
  });
  it('un accroc isolé ou un onglet caché ne comptent pas', () => {
    const allure = new Allure();
    for (let i = 0; i < 900; i++) expect(allure.noter(i % 20 === 0 ? 60 : i % 50 === 1 ? 5000 : 16.7)).toBeUndefined();
  });
});
