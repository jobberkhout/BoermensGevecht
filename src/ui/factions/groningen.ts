import type { FactionText } from './types.ts';

/**
 * Grunnen: from the beet fields to shaky ground (docs/factions.md, section 9).
 * The Gronings comes from lists made by people from there (sources in that
 * document); someone who lives there has yet to read it.
 */
export const groningen: FactionText = {
  name: 'Grunnen',
  place: 'Stad en Ommeland',
  trait: 'oersterk, geen haast',
  money: 'gasbaten',
  win: { head: 'Grunnen wint!', sub: 'Kon minder.' },
  unmoved: "Kin mie niks verrek'n!",

  names: {
    'gr.1975.light': 'Rooier Reint',
    'gr.1975.ranged': 'Bieten-Trientje',
    'gr.1975.heavy': "'t Peerd van Ome Loeks",
    'gr.1975.shield': 'Karton-Klaas',
    'gr.1975.turret': 'Kovvie mit kouk',
    'gr.1975.special': 'De Bietenlucht',
    'gr.2025.light': 'De Eeuwige Student',
    'gr.2025.ranged': 'Eierbal-Ellen',
    'gr.2025.heavy': 'Vierkant Groen',
    'gr.2025.shield': 'Automatiek-Annie',
    'gr.2025.turret': 'De Eierbalmachine',
    'gr.2025.special': 'Er gaat niets boven Groningen',
    'gr.2050.light': 'Stut-Stiena',
    'gr.2050.ranged': 'De Schade-expert',
    'gr.2050.heavy': 'De Versterkte Boerderij',
    'gr.2050.super': "d'Olle Grieze",
    'gr.2050.turret': 'Het Schadeloket',
    'gr.2050.special': 'De Beving',
  },

  blurbs: {
    'gr.1975.light': 'Klei tot aan de knieën. Wie hem als eerste van dichtbij slaat, staat twee tellen vast.',
    'gr.1975.ranged': 'Smijt suikerbieten, met loof en al. De kist is nooit leeg.',
    'gr.1975.heavy': "'t Peerd is dood, zegt het lied. Versla het, en het staat gewoon nog een keer op.",
    'gr.1975.shield': 'Achter een stapel strokarton. Torens mikken op hem en raken alleen karton.',
    'gr.1975.turret': 'Drie man aan de koffie. Ze gooien met Groninger koek: hard, maar goed bedoeld.',
    'gr.1975.special': 'De suikerfabriek draait. Wij ruiken niks; de vijand slaat zeven tellen half zo hard.',
    'gr.2025.light': 'Negende jaar. Bijna verslagen eet hij eerst een eierbal, en dan kan hij weer.',
    'gr.2025.ranged': 'Gooit eierballen, zo uit het vet. Van binnen nog gloeiend.',
    'gr.2025.heavy': 'Alle fietsers tegelijk groen. Over voorrang is nog niks afgesproken.',
    'gr.2025.shield': 'Duwt de automatiek voor zich uit. Torens mikken op haar en raken alleen de luikjes.',
    'gr.2025.turret': 'Gekocht met subsidie van de provincie. Schiet eieren, en ieder ei is verschillend.',
    'gr.2025.special': 'Letterlijk: acht tellen lang valt alles wat naar je gegooid of geschoten wordt uit de lucht.',
    'gr.2050.light': 'Zet een stut onder de grote eenheid naast haar: die voelt klappen dan even maar half.',
    'gr.2050.ranged': 'Telt elke scheur en gooit je dossier terug. Afgewezen.',
    'gr.2050.heavy': 'Stond jaren op de lijst voor versterking. Nu staat hij op veren, en hij rijdt.',
    'gr.2050.super': 'De toren zelf. Ruim vijfhonderd jaar oud, geen haast. Torens en acties doen hem niks.',
    'gr.2050.turret': 'Twee loketten en een seismograaf. Ze gooien met stempels. Er zijn nog 4312 wachtenden.',
    'gr.2050.special': 'Iedereen op de weg krijgt een dreun, ook je eigen volk. Torens vallen stil, bases scheuren.',
  },

  slinkOff: {
    '1975': ['Kon minder.', 'Ben zat.', 'Kovvie?', 'Dat begroot mie.'],
    '2025': ['Kon minder.', 'Volgend jaar studeer ik af.', "Kin mie niks verrek'n.", 'Moi.'],
    '2050': ['Kon minder.', 'Ik dien een claim in.', 'Nog een scheur erbij.', 'Moi.'],
  },

  battleCry: {
    '1975': ['Moi!', "Kop 'r veur!", "Nait soez'n!", "Kin mie niks verrek'n."],
    '2025': ['Moi eem!', 'Die bal is van ons!', 'Eerst een eierbal.', 'Alle fietsers groen!'],
    '2050': ['Kist mie eem helpen?', 'Voelde jij ook wat?', "Nait soez'n!", 'Moi eem!'],
  },

  rivals: {
    friezen: ['Elf steden? Wij hebben genoeg aan Stad.', 'Moi, buurman.', 'Doe maar rustig aan met die stok.'],
  },
};
