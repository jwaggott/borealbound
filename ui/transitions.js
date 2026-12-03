export function animatePage(element,direction='forward'){
 if(!element)return;
 for(const animation of element.getAnimations())animation.cancel();
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches||!element.animate)return;
 const offset=direction==='back'?-10:10;
 element.animate([{opacity:.45,transform:`translateX(${offset}px)`},{opacity:1,transform:'translateX(0)'}],{duration:220,easing:'cubic-bezier(.2,.7,.2,1)'});
}
