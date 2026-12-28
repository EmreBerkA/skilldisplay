// the circle of one scene becomes the circle of the next
const ERA_BG = ['#3f9f9a', '#ec9a86', '#a9d9c6', '#d9a441', '#8c7ad8', '#141c40', '#3f9f9a'];
function pieceCam(era, t) { return null; }
const O = (x, y, r, c) => () => ({ P: ellipsePts(x, y, r, r, 0, 72), c }), d = 0.34;
const CK = [960, 560, 250], YK = [905, 520, 120], WH = [1200, 800, 165], CF = [960, 555, 205], DR = [960, 580, 225], MN = [1330, 330, 150];
const BRIDGES = [
  { tc: T[1], d, A: O(...CK, '#fbf6ea'), B: O(...YK, '#f6b53a') }, { tc: T[2], d, A: O(...YK, '#f6b53a'), B: O(...WH, '#2f2a33') },
  { tc: T[3], d, A: O(...WH, '#2f2a33'), B: O(...CF, '#7a4524') }, { tc: T[4], d, A: O(...CF, '#7a4524'), B: O(...DR, '#4c6fb5') },
  { tc: T[5], d, A: O(...DR, '#4c6fb5'), B: O(...MN, '#f6ecc8') }, { tc: T[6], d, A: O(...MN, '#f6ecc8'), B: O(...CK, '#fbf6ea') } ];
