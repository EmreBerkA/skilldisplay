// @ts-nocheck: checked in its own project, see README
// Assumptions, all invented: the brand Bight, the shoe Undo, date, price, sizes, part prices, address, email.
export const site = {
  name: 'Bight', role: 'Undo, a shoe you can take apart', url: 'https://bight.example', email: 'hello@bight.example',
  description: 'Undo is a running shoe in five parts with no glue. Pull the lace and it comes apart. Out Sunday 14 February 2027 at 10:00 CET.',
};
export const drop = { iso: '2027-02-14T10:00:00+01:00', day: '14 February', time: '10:00 CET', pairs: 900, price: 180, placeholder: true };
export const parts = [
  { id: 'lace', name: 'Lace', price: 9, text: 'One flat cord, 105 cm. It is the only thing holding the shoe together, so it comes with a spare.' },
  { id: 'upper', name: 'Upper', price: 64, text: 'Knitted in one piece with open cells over the toes. Washes at 30 degrees once it is off the sole.' },
  { id: 'insole', name: 'Insole', price: 18, text: 'Drops into the foam and keeps the upper from sliding. The first part to wear out, and the cheapest to renew.' },
  { id: 'foam', name: 'Foam', price: 58, text: 'Moulded in one block. The ridges are deep where you land and shallow where you push off.' },
  { id: 'outsole', name: 'Outsole', price: 31, text: 'Rubber with a tread that follows the edge of the foot. It clips round the rim of the foam.' },
] as const;
export const colours = [ { id: 'ember', name: 'Ember', lace: 'ice lace' }, { id: 'moss', name: 'Moss', lace: 'pink lace' }, { id: 'chalk', name: 'Chalk', lace: 'red lace' } ];
export const sizes = Array.from({ length: 12 }, (_, i) => 36 + i);
