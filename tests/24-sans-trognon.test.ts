// Finitions : les trognons sont un choix. Kaka peut traverser tout le niveau sans en prendre un seul.
import { expect, it } from 'vitest';
import { NIVEAU } from '../src/niveau/niveau';
import { avancerPartie, creerPartie, type Evenement } from '../src/regles/partie';
import { R, TAILLES } from './outils';
import { jouerTout } from './robot';

it('Moyen va jusqu’à Kakette sans manger de trognon', { timeout: 120000 }, () => {
  const joue = jouerTout(TAILLES.moyen, { refuser: (_, e) => e.includes('trognon') });
  const p = creerPartie(NIVEAU, R, TAILLES.moyen);
  const evenements: Evenement[] = [];
  for (const c of joue?.commandes ?? []) evenements.push(...avancerPartie(p, c, R));
  expect(evenements).not.toContain('trognon');
  expect(evenements).not.toContain('retour');
  expect(['entier', 'grain']).toContain(p.fin?.type);
});
