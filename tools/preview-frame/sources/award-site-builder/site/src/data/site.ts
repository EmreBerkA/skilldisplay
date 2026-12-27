// @ts-nocheck: checked in its own project, see README
// Assumptions: everything here is invented for a demo. The workshop, the three organs, their places and stop
// lists, the address and the email are placeholders for the owner to replace. The acoustics are real.
export type Division = { name: string; stops: [string, string][] };
export type Organ = {
  slug: string; title: string; kind: string; year: number; summary: string; front: 'towers' | 'wing' | 'house';
  divisions: Division[]; body: { heading: string; text: string }[]; placeholder: true;
};

export const site = {
  name: 'Halm', role: 'Pipe organ workshop', url: 'https://halm.example',
  description: 'Halm is a small workshop that designs, builds and voices pipe organs by hand, from sixteen foot copper to pipes shorter than a finger.',
  email: 'workshop@halm.example', address: 'The Old Sail Loft, Quay Lane, Harrow Quay',
};

export const organs: Organ[] = [
  {
    slug: 'harrow-quay', title: 'Harrow Quay', kind: 'Concert hall', year: 2019, front: 'towers', placeholder: true,
    summary: 'A concert organ for a hall that used to be a rope factory, with three towers and a floor you can feel.',
    divisions: [
      { name: 'Great', stops: [['Principal', '16'], ['Octave', '8'], ['Stopped flute', '8'], ['Octave', '4'], ['Fifteenth', '2'], ['Mixture', 'IV'], ['Trumpet', '8']] },
      { name: 'Swell', stops: [['Salicional', '8'], ['Celeste', '8'], ['Chimney flute', '4'], ['Piccolo', '1'], ['Oboe', '8']] },
      { name: 'Pedal', stops: [['Open wood', '16'], ['Subbass', '16'], ['Octave', '8'], ['Bombarde', '16']] },
    ],
    body: [
      { heading: 'The room', text: 'The hall is long, narrow and built of brick. It keeps low notes and loses high ones, so an organ made for a church would have sounded dull here.' },
      { heading: 'The idea', text: 'We put the largest copper pipes at the front, where they stand on the same floor as the audience, and gave the small pipes the middle tower, high and close to the ceiling.' },
      { heading: 'What we built', text: 'Sixteen stops on two manuals and pedal. The copper was hammered in the workshop and has been left to darken on its own.' },
    ],
  },
  {
    slug: 'odran-chapel', title: 'Odran Chapel', kind: 'Island chapel', year: 2022, front: 'wing', placeholder: true,
    summary: 'One long rising wing of tin along the north wall of a chapel with forty seats.',
    divisions: [
      { name: 'Manual', stops: [['Principal', '8'], ['Stopped flute', '8'], ['Octave', '4'], ['Open flute', '4'], ['Fifteenth', '2'], ['Quint', '1⅓']] },
      { name: 'Pedal', stops: [['Subbass', '16'], ['Principal', '8']] },
    ],
    body: [
      { heading: 'The room', text: 'Forty seats, a slate floor, and one window that throws the evening sun along the north wall for an hour a day.' },
      { heading: 'The idea', text: 'The front follows that light. Pipes stand in a single line from the longest to the shortest, so the sun plays along them before anyone touches a key.' },
      { heading: 'What we built', text: 'Eight stops on one manual and pedal. The front is half tin, half lead: metal that flowers into spots as it cools, and that we leave unpolished.' },
    ],
  },
  {
    slug: 'vane-house', title: 'Vane House', kind: 'Private house', year: 2024, front: 'house', placeholder: true,
    summary: 'An organ for a sitting room, quiet enough to practise on after ten at night.',
    divisions: [
      { name: 'First manual', stops: [['Stopped flute', '8'], ['Principal', '4']] },
      { name: 'Second manual', stops: [['Quintadena', '8'], ['Flute', '2']] },
      { name: 'Pedal', stops: [['Subbass', '16']] },
    ],
    body: [
      { heading: 'The room', text: 'A low room with books on three walls and neighbours on the fourth. The ceiling is at nine feet, so a sixteen foot pipe could never stand upright.' },
      { heading: 'The idea', text: 'Stop the end of a pipe and it sounds an octave lower. Capped wooden pipes gave us sixteen foot notes from eight foot boards.' },
      { heading: 'What we built', text: 'Five stops on low wind. With the shutters closed it is about as loud as a person talking.' },
    ],
  },
];
export const count = (o: Organ) => o.divisions.reduce((n, d) => n + d.stops.length, 0);
