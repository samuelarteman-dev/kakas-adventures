// Ce qui se lit sur les murs des niveaux 1 et 2, mot pour mot. Les graffitis du festival sont dans dessins/graffitis.ts.
export const MURS_EGOUTS = {
  siphon: ['Marcel, tombé ici en 1987.', 'Ne lève pas les yeux.', 'On est tous passés par là.', 'Dernière lumière avant la rivière.', 'Appuyez fort. Merci.'],
  colonne: ["5e étage : encore un cassoulet.", "4e étage : régime. Ça s'entend.", '3e étage : Kévin. Trop de papier.', '2e étage : silence suspect.', '1er étage : parti en vacances.', 'Sous-sol : toi.'],
  plaques: ['Quai des Odeurs', 'Rue du Bac à graisse', 'Impasse du Bouchon', 'Boulevard du Transit', "Place du Tout-à-l'égout", 'Avenue des Champignons-Élysées'],
  murs: [
    'Ni queue ni maître.', 'Tous les égouts sont dans la nature.', 'Égout et couleurs.', 'Chats dehors.', 'En haut, ils paient un loyer.', 'La surface ment.', 'Biodégradable, mon œil.',
    'Perdu : une alliance. Trouvé : un dentier.', 'Kévin est passé par ici.', 'Libérez le camembert.', 'Cours de natation : voir la lingette.', 'Réseau fermé depuis 1898.', 'Travaux bientôt finis.', "L'écho se bouche le nez.",
  ],
  marche: ['Tout à 1 grain.', "Dentiers d'occasion.", 'Canards : servis une fois.', 'Échange doudou contre gruyère.'],
  club: [
    'CHEZ RAOUL', 'club privé', 'CHEZ RAOUL : tout droit', 'Tenue correcte exigée. Poils compris.', 'Raoul ne sourit pas.', "Raoul t'a déjà vu.", "File d'attente : compter trois nuits.", 'Interdit aux moins de trois kilos.',
  ],
} as const;

export const MURS_STATION = {
  cabine: ['Jour 212. Toujours pas de douche.', 'Gravité : zéro. Dignité : pareil.', "Un petit pot pour l'homme.", 'Règle 1 : on vise. Règle 2 : on aspire.'],
  conduit: ['Sens interdit aux solides.', 'Kévin, lâche ce bouton.', "Si ça sent, c'est tout droit.", 'Poussez. Ne tirez pas.'],
  labo: [
    'Objet non identifié. Odeur identifiée.', 'Houston, on a un étron.', "Qui a mangé l'expérience 12 ?", 'Avis de recherche : deux clandestins.', 'Échantillon perdu. Il court.', 'Microbes au travail.', 'Papa ?',
    "Menu du jour : pâtes. Menu d'hier : toi.",
  ],
  serre: ['Engrais maison. Ne demandez pas.', 'Parlez aux tomates. Elles votent.', 'Ne pas nourrir les fleurs.', 'Elles ont déjà faim.', 'Ici, tout est recyclé. Même le café.'],
  odile: ['ODILE vous aime propre.', 'ODILE ne dort jamais.', 'ODILE a tout vu.', 'Dernier accident : 0 jour.', 'Zone stérile. Enfin, avant.'],
} as const;
