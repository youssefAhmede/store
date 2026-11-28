const hx=(h,i)=>parseInt(h.slice(i,i+2),16);
const lum=h=>{const [r,g,b]=[1,3,5].map(i=>hx(h,i)/255).map(c=>c<=.03928?c/12.92:((c+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b};
const mix=(h,t,a)=>'#'+[1,3,5].map(i=>Math.round(hx(h,i)*(1-a)+hx(t,i)*a).toString(16).padStart(2,'0')).join('');
export function applyTheme(s){
 const ok=x=>/^#[0-9a-f]{6}$/i.test(x||'');
 const P=ok(s.color_primary)?s.color_primary:'#f7f8f4',S=ok(s.color_secondary)?s.color_secondary:'#176b50',A=ok(s.color_accent)?s.color_accent:'#d9a441';
 const dark=lum(P)<.4,r=document.documentElement.style,set=(k,v)=>r.setProperty(k,v);
 set('--bg',P);set('--card',dark?mix(P,'#ffffff',.08):'#ffffff');set('--ink',dark?'#f2f5f3':'#17231f');set('--mut',dark?'#aab6af':'#718078');
 set('--line',dark?mix(P,'#ffffff',.16):mix(P,'#000000',.08));
 set('--g',S);set('--g2',mix(S,'#ffffff',.18));set('--btnfg',lum(S)>.55?'#17231f':'#ffffff');
 set('--acc',A);set('--accfg',lum(A)>.5?'#17231f':'#ffffff');
}
