// Meeus, Astronomical Algorithms ch. 49: true full moon times (JDE)
const R=Math.PI/180;
export function fullMoonJDE(k){ // k = integer + 0.5
  const T=k/1236.85;
  let JDE=2451550.09766+29.530588861*k+0.00015437*T*T-0.000000150*T**3+0.00000000073*T**4;
  const E=1-0.002516*T-0.0000074*T*T;
  const M=(2.5534+29.10535670*k-0.0000014*T*T-0.00000011*T**3)*R;
  const Mp=(201.5643+385.81693528*k+0.0107582*T*T+0.00001238*T**3-0.000000058*T**4)*R;
  const F=(160.7108+390.67050284*k-0.0016118*T*T-0.00000227*T**3+0.000000011*T**4)*R;
  const O=(124.7746-1.56375588*k+0.0020672*T*T+0.00000215*T**3)*R;
  JDE+= -0.40614*Math.sin(Mp)+0.17302*E*Math.sin(M)+0.01614*Math.sin(2*Mp)+0.01043*Math.sin(2*F)
   +0.00734*E*Math.sin(Mp-M)-0.00515*E*Math.sin(Mp+M)+0.00209*E*E*Math.sin(2*M)-0.00111*Math.sin(Mp-2*F)
   -0.00057*Math.sin(Mp+2*F)+0.00056*E*Math.sin(2*Mp+M)-0.00042*Math.sin(3*Mp)+0.00042*E*Math.sin(M+2*F)
   +0.00038*E*Math.sin(M-2*F)-0.00024*E*Math.sin(2*Mp-M)-0.00017*Math.sin(O);
  return JDE;
}
export const jdToDate=jd=>new Date((jd-2440587.5)*864e5);
export function fullMoons(year){
  const out=[];const k0=Math.floor((year-2000)*12.3685)-2;
  for(let k=k0;k<k0+16;k++){const d=jdToDate(fullMoonJDE(k+0.5));if(d.getUTCFullYear()===year)out.push(d);}
  return out;
}

// Meeus ch. 48 (low precision): illuminated fraction and waxing flag at a moment
export function illumination(date){
  const jd=date.getTime()/864e5+2440587.5, T=(jd-2451545)/36525;
  const D=(297.8501921+445267.1114034*T)*R, M=(357.5291092+35999.0502909*T)*R, Mp=(134.9633964+477198.8675055*T)*R;
  const i=180-D/R-6.289*Math.sin(Mp)+2.100*Math.sin(M)-1.274*Math.sin(2*D-Mp)-0.658*Math.sin(2*D)-0.214*Math.sin(2*Mp)-0.110*Math.sin(D);
  const k=(1+Math.cos(i*R))/2;
  const waxing=Math.sin(D)>0;
  return {k,waxing};
}
