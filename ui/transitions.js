const reducedMotion=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export function animatePage(element,direction='forward'){
 if(!element)return;
 for(const animation of element.getAnimations())animation.cancel();
 if(reducedMotion()||!element.animate)return;
 const offset=direction==='back'?-12:12;
 element.animate([{opacity:0,transform:`translate(${offset}px, 4px)`},{opacity:1,transform:'translate(0, 0)'}],{duration:220,easing:'cubic-bezier(.2,.7,.2,1)'});
}
export function animateDisclosure(details){
 if(!details.open||reducedMotion())return;
 for(const element of details.children){
  if(element.tagName==='SUMMARY'||!element.animate)continue;
  for(const animation of element.getAnimations())animation.cancel();
  element.animate([{opacity:0,transform:'translateY(-5px)'},{opacity:1,transform:'translateY(0)'}],{duration:180,easing:'ease-out'});
 }
}
