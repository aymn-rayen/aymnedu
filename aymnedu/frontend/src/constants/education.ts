export interface CycleDef {
  id: string
  label: string
  description: string
}

export const CYCLES: CycleDef[] = [
  { id: 'primaire', label: 'Primaire', description: 'Du 1AP au 5AP' },
  { id: 'moyen', label: 'Moyen (BEM)', description: 'Du 1AM au 4AM (Prépa BEM)' },
  { id: 'secondaire', label: 'Secondaire (BAC)', description: 'Du 1AS au 3AS (Prépa BAC)' },
  { id: 'langues', label: 'Cours de Langues', description: 'Référentiel CECRL (A1 à C2)' },
  { id: 'particulier', label: 'Cours Particuliers', description: 'Accompagnement individuel' },
]

export const NIVEAUX_PAR_CYCLE: Record<string, string[]> = {
  primaire: ['1AP', '2AP', '3AP', '4AP', '5AP'],
  moyen: ['1AM', '2AM', '3AM', '4AM (BEM)'],
  secondaire: ['1AS', '2AS', '3AS (BAC)'],
  langues: ['A1 (Débutant)', 'A2 (Élémentaire)', 'B1 (Intermédiaire)', 'B2 (Avancé)', 'C1 (Autonome)', 'C2 (Maîtrise)'],
  particulier: ['Primaire', 'Moyen', 'Secondaire', 'Universitaire / Adulte'],
}

export const FILIERES_SECONDAIRE: Record<string, string[]> = {
  '1AS': [
    'Tronc Commun Sciences & Technologies',
    'Tronc Commun Lettres',
  ],
  '2AS': [
    'Sciences Expérimentales',
    'Mathématiques',
    'Technique Mathématiques',
    'Gestion et Économie',
    'Lettres et Philosophie',
    'Langues Étrangères',
  ],
  '3AS (BAC)': [
    'Sciences Expérimentales',
    'Mathématiques',
    'Technique Mathématiques',
    'Gestion et Économie',
    'Lettres et Philosophie',
    'Langues Étrangères',
  ],
}

export const MATIERES_PAR_CYCLE: Record<string, string[]> = {
  primaire: [
    'Arabe',
    'Mathématiques',
    'Français',
    'Anglais',
    'Éveil Scientifique',
  ],
  moyen: [
    'Mathématiques',
    'Physique-Chimie',
    'Sciences Naturelles',
    'Arabe',
    'Français',
    'Anglais',
    'Histoire-Géographie',
    'Islamique',
  ],
  secondaire: [
    'Mathématiques',
    'Physique-Chimie',
    'Sciences Naturelles',
    'Philosophie',
    'Arabe',
    'Français',
    'Anglais',
    'Économie & Gestion',
    'Comptabilité & Finance',
    'Histoire-Géographie',
    'Génie Civil / Mécanique / Électrique',
  ],
  langues: [
    'Anglais Général',
    'Anglais Professionnel / Business',
    'Français Général',
    'Français Communication',
    'Arabe Classique',
    'Allemand',
    'Espagnol',
    'Turc',
    'Italien',
  ],
  particulier: [
    'Mathématiques',
    'Physique-Chimie',
    'Sciences Naturelles',
    'Langues',
    'Informatique / Programmation',
    'Autre matière',
  ],
}

export const TYPES_COURS = [
  { id: 'soutien_scolaire', label: 'Soutien scolaire standard' },
  { id: 'langues', label: 'Formation linguistique (CECRL)' },
  { id: 'preparation_bem', label: 'Préparation intensive BEM' },
  { id: 'preparation_bac', label: 'Préparation intensive BAC' },
  { id: 'cours_particuliers', label: 'Cours particulier (1 à 1)' },
]
