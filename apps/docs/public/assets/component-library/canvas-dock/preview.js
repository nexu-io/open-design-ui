// Same stretch/settle geometry and timing as original CanvasDockIndicator.
const dock=document.querySelector('.canvas-dock-inner'),pill=dock.querySelector('.canvas-dock-indicator'),buttons=[...dock.querySelectorAll('button')],reduced=matchMedia('(prefers-reduced-motion: reduce)');
let selected=null,previous=null,timer;
function measure(el){const outer=dock.getBoundingClientRect(),r=el.getBoundingClientRect(),scale=dock.offsetWidth>0?outer.width/dock.offsetWidth||1:1;return{x:(r.left-outer.left)/scale+dock.scrollLeft,y:(r.top-outer.top)/scale,width:r.width/scale,height:r.height/scale};}
function place(b,phase){pill.dataset.phase=phase;pill.style.transform=`translate(${b.x}px,${b.y}px)`;pill.style.width=b.width+'px';pill.style.height=b.height+'px';}
function select(button){clearTimeout(timer);buttons.forEach(b=>{b.setAttribute('aria-pressed',String(b===button));delete b.dataset.dockSelected;});selected=button;if(!button){pill.hidden=true;return;}
 button.dataset.dockSelected='true';const dest=measure(button);
 if(previous&&previous!==button&&!reduced.matches){const from=pill.hidden?measure(previous):measure(pill);pill.hidden=false;place(from,'idle');void pill.offsetWidth;const left=Math.min(from.x,dest.x),right=Math.max(from.x+from.width,dest.x+dest.width);place({...dest,x:left,width:right-left},'stretch');timer=setTimeout(()=>place(measure(button),'settle'),190);}else place(dest,'idle');
 pill.hidden=false;previous=button;
 if(parent!==window)parent.postMessage({type:'od-component-preview',message:'已切换到「'+button.getAttribute('aria-label')+'」。仅展示选中动效。'},location.origin);
}
buttons.forEach(b=>b.addEventListener('click',()=>select(selected===b?null:b)));
dock.addEventListener('keydown',e=>{const i=buttons.indexOf(e.target);if(e.key==='Escape'){e.preventDefault();select(null);return;}if(i<0||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const n=e.key==='Home'?0:e.key==='End'?buttons.length-1:(i+(e.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;buttons[n].focus();buttons[n].click();});
function sync(){if(selected){clearTimeout(timer);place(measure(selected),'idle');}}
new ResizeObserver(sync).observe(dock);reduced.addEventListener('change',sync);
