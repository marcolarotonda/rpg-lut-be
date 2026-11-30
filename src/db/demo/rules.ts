// Demo data (invented): characteristics, races and classes.
// The characteristic names are kept: the code looks some of them up by name
// (e.g. 'Coraggio' for the initiative).
export const CHARACTERISTICS = [
    'Agilità',
    'Coraggio',
    'Forza',
    'Intelligenza',
    'Magia',
    'Manualità',
    'Percezione',
    'Socialità',
] as const;
export type CharacteristicName = (typeof CHARACTERISTICS)[number];

export const RACES: {
    name: string;
    health: number;
    mana: number;
    modifiers: Partial<Record<CharacteristicName, number>>;
    abilities: { name: string; description: string }[];
}[] = [
    {
        name: 'Valligiano',
        health: 8,
        mana: 0,
        modifiers: { Socialità: 1, Magia: -1 },
        abilities: [
            {
                name: 'Parlata delle Valli',
                description:
                    'Conosce la lingua comune dei mercati e delle strade di valle.',
            },
            {
                name: 'Testardaggine',
                description:
                    'Una volta per sessione può ripetere una prova di Coraggio fallita.',
            },
        ],
    },
    {
        name: 'Silvano',
        health: 6,
        mana: 2,
        modifiers: {
            Agilità: 1,
            Percezione: 1,
            Magia: 1,
            Forza: -1,
            Socialità: -1,
        },
        abilities: [
            {
                name: 'Passo Leggero',
                description:
                    'Nei boschi non lascia tracce e si muove senza fare rumore.',
            },
            {
                name: 'Vista Notturna',
                description:
                    'Vede alla luce delle stelle come in pieno giorno.',
            },
            {
                name: 'Linguaggio delle Fronde',
                description:
                    'Capisce i richiami degli animali e può farsi capire da loro.',
            },
        ],
    },
    {
        name: 'Rocciatore',
        health: 11,
        mana: 0,
        modifiers: {
            Forza: 1,
            Coraggio: 1,
            Manualità: 1,
            Agilità: -1,
            Magia: -1,
            Socialità: -1,
        },
        abilities: [
            {
                name: 'Pelle di Pietra',
                description: 'Riduce di 1 i danni subiti da armi contundenti.',
            },
            {
                name: 'Fiuto per i Metalli',
                description:
                    'Riconosce a colpo d’occhio la qualità di metalli e gemme.',
            },
        ],
    },
];

export const CLASSES: {
    name: string;
    healthModifier: number;
    manaModifier: number;
    doubleDices: CharacteristicName[];
    abilities: { name: string; tag: string | null; description: string }[];
}[] = [
    {
        name: 'Spadaccino',
        healthModifier: 3,
        manaModifier: 0,
        doubleDices: ['Agilità', 'Coraggio', 'Forza'],
        abilities: [
            {
                name: 'Affondo',
                tag: null,
                description:
                    'Il primo attacco di ogni combattimento infligge 1 danno in più.',
            },
            {
                name: 'Guardia Alta',
                tag: null,
                description:
                    'Una volta per round può parare un attacco in mischia.',
            },
            {
                name: 'Lama Rapida',
                tag: null,
                description:
                    'Con armi leggere può attaccare due volte, ma con -1 a entrambi i tiri.',
            },
            {
                name: 'Sguardo di Sfida',
                tag: null,
                description:
                    'Costringe un avversario a combattere solo contro di lui.',
            },
            {
                name: 'Tempra',
                tag: null,
                description: 'Ottiene +2 alla Salute massima.',
            },
        ],
    },
    {
        name: 'Erborista',
        healthModifier: 1,
        manaModifier: 2,
        doubleDices: ['Intelligenza', 'Magia', 'Percezione'],
        abilities: [
            {
                name: 'Impiastro',
                tag: 'Rimedio',
                description:
                    'Spendendo 1 Mana cura 2 Salute a un alleato fuori dal combattimento.',
            },
            {
                name: 'Fumo Soporifero',
                tag: 'Rimedio',
                description:
                    'Spendendo 2 Mana addormenta per un round le creature vicine che falliscono una prova di Coraggio.',
            },
            {
                name: 'Conoscere le Erbe',
                tag: null,
                description:
                    'Riconosce piante, veleni e antidoti senza bisogno di prove.',
            },
            {
                name: 'Spine Pungenti',
                tag: 'Rimedio',
                description:
                    'Spendendo 1 Mana fa crescere rovi che rallentano i nemici in un piccolo spazio.',
            },
            {
                name: 'Tisana Corroborante',
                tag: 'Rimedio',
                description:
                    'Spendendo 1 Mana dà +1 alla prossima prova di un alleato.',
            },
        ],
    },
    {
        name: 'Cantastorie',
        healthModifier: 2,
        manaModifier: 1,
        doubleDices: ['Manualità', 'Socialità', 'Agilità'],
        abilities: [
            {
                name: 'Ballata Incoraggiante',
                tag: 'Canto',
                description:
                    'Spendendo 1 Mana dà +1 Coraggio agli alleati fino a fine scena.',
            },
            {
                name: 'Lingua Svelta',
                tag: null,
                description:
                    'Può ripetere una prova di Socialità per convincere o mentire.',
            },
            {
                name: 'Mani di Fata',
                tag: null,
                description:
                    'Apre serrature semplici e borseggia senza bisogno di attrezzi.',
            },
            {
                name: 'Nenia',
                tag: 'Canto',
                description:
                    'Spendendo 2 Mana calma una creatura ostile per qualche minuto.',
            },
            {
                name: 'Voci di Taverna',
                tag: null,
                description:
                    'In ogni centro abitato conosce una voce utile sul luogo.',
            },
        ],
    },
];
