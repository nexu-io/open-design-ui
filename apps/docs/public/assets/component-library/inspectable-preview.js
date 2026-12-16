// Render trusted local demonstrations in the main document so inspection tools can reach every element.
const scopedSelector = selector => selector
  .replace(/:root\b/g, ':scope')
  .replace(/(^|[\s>+~,(])html(?=$|[\s.#:\[>+~),])/g, '$1:scope')
  .replace(/(^|[\s>+~,(])body(?=$|[\s.#:\[>+~),])/g, '$1.od-preview-body')
  .replace(/(^|,)\s*(\[data-theme[=\]])/g, '$1:scope$2');
function scopedStyles(styles, id) {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(styles.join('\n'));
  const rewrite = rules => [...rules].map(rule => {
    if (rule instanceof CSSStyleRule) return `${scopedSelector(rule.selectorText)}{${rule.style.cssText}}`;
    if (rule.cssRules && !(rule instanceof CSSKeyframesRule)) {
      const prefix = rule.cssText.slice(0,rule.cssText.indexOf('{'));
      return `${prefix}{${rewrite(rule.cssRules)}}`;
    }
    return rule.cssText;
  }).join('\n');
  return `@scope (#${CSS.escape(id)}) {${rewrite(sheet.cssRules)}}`;
}
// Keep separator icons outside the interactive label so they stay muted.
function prepareBreadcrumb(trail) {
  const basic = !trail.querySelector('.dropdown-example-menu');
  for (const item of trail.children) {
    if (item.querySelector('.dropdown-example-menu')) continue;
    const current = item.querySelector('[aria-current]');
    if (!basic && current) continue;
    const text = current || item.lastChild;
    const label = document.createElement(basic ? 'button' : 'span');
    label.className = 'breadcrumb-label';
    label.textContent = text.textContent.trim();
    if (current) label.setAttribute('aria-current', 'page');
    if (basic) {
      label.type = 'button';
      label.onclick = () => {
        trail.querySelector('[aria-current]')?.removeAttribute('aria-current');
        label.setAttribute('aria-current', 'page');
      };
    }
    text.replaceWith(label);
  }
}

export async function mountInspectablePreview(host, signal, notify = () => {}) {
  delete host.dataset.previewReady;
  const module = await import('./inspectable/'+host.dataset.previewFile+'.js');
  if (signal.aborted || !host.isConnected) return;
  const {preview} = module;
  const theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  for (const [name,value] of Object.entries(preview.rootAttributes)) {
    if (name === 'style') host.style.cssText += ';' + value;
    else if (!['id','data-theme'].includes(name)) host.setAttribute(name,value);
  }
  host.classList.add('catalog-dom-preview');
  host.dataset.theme = theme;
  const body = document.createElement('div');
  for (const [name,value] of Object.entries(preview.bodyAttributes)) body.setAttribute(name,value);
  body.classList.add('od-preview-body');
  body.innerHTML = preview.html;
  body.querySelectorAll('.breadcrumb-trail').forEach(prepareBreadcrumb);
  const style = document.createElement('style');
  style.textContent = scopedStyles(preview.styles,host.id);
  host.replaceChildren(style,body);
  const disposers = [];
  const listen = (target,type,callback,options) => target.addEventListener(type,callback,{...(typeof options === 'boolean'?{capture:options}:options),signal});
  const timers = new Set(), intervals = new Set(), frames = new Set();
  const env = {
    signal,
    previewRect: element => {const rect=element.getBoundingClientRect(), origin=host.getBoundingClientRect();return {left:rect.left-origin.left,top:rect.top-origin.top,right:rect.right-origin.left,bottom:rect.bottom-origin.top,width:rect.width,height:rect.height};},
    location: new URL('/assets/component-library/preview/'+host.dataset.previewFile+'.html?theme='+theme, location.origin),
    parent: {postMessage: message => {if (!signal.aborted && typeof message?.message === 'string') notify(message.message);}},
    innerWidth: host.clientWidth, innerHeight: host.clientHeight,
    addEventListener: (type,callback,options) => listen(window,type,callback,options),
    removeEventListener: (...args) => window.removeEventListener(...args),
    requestAnimationFrame: callback => {if(signal.aborted)return 0;const id=requestAnimationFrame(time=>{frames.delete(id);if(!signal.aborted)callback(time);});frames.add(id);return id;},
    cancelAnimationFrame: id => {frames.delete(id);cancelAnimationFrame(id);},
    setTimeout: (callback,delay,...args) => {const id=setTimeout(()=>{timers.delete(id);if(!signal.aborted)callback(...args);},delay);timers.add(id);return id;},
    clearTimeout: id => {timers.delete(id);clearTimeout(id);},
    setInterval: (callback,delay,...args) => {const id=setInterval(()=>{if(!signal.aborted)callback(...args);},delay);intervals.add(id);return id;},
    clearInterval: id => {intervals.delete(id);clearInterval(id);},
    matchMedia: query => {const media=matchMedia(query);return new Proxy(media,{get(target,key){if(key==='addEventListener')return (type,callback,options)=>listen(target,type,callback,options);const value=Reflect.get(target,key,target);return typeof value==='function'?value.bind(target):value;}});},
  };
  for (const name of ['ResizeObserver','MutationObserver','IntersectionObserver']) {
    const Native = window[name];
    env[name] = class extends Native {constructor(...args){super(...args);disposers.push(()=>this.disconnect());}};
  }
  const query = selector => scopedSelector(selector);
  env.document = new Proxy(document,{get(target,key){
    if(key==='body')return body;
    if(key==='documentElement')return host;
    if(key==='head')return host;
    if(key==='querySelector')return selector=>host.querySelector(query(selector));
    if(key==='querySelectorAll')return selector=>host.querySelectorAll(query(selector));
    if(key==='getElementById')return id=>host.querySelector('#'+CSS.escape(id));
    if(key==='addEventListener')return (type,callback,options)=>listen(type==='visibilitychange'?target:host,type,callback,options);
    if(key==='removeEventListener')return (type,...args)=>(type==='visibilitychange'?target:host).removeEventListener(type,...args);
    const value=Reflect.get(target,key,target);return typeof value==='function'?value.bind(target):value;
  }});
  const globals = {};
  env.window = new Proxy(window,{get(target,key){
    if(key in globals)return globals[key];
    if(key in env)return env[key];
    const value=Reflect.get(target,key,target);return typeof value==='function' && !/^[A-Z]/.test(String(key))?value.bind(target):value;
  },set(_target,key,value){globals[key]=value;return true;}});
  env.self=env.globalThis=env.window;
  signal.addEventListener('abort',()=>{
    disposers.forEach(dispose=>dispose());
    frames.forEach(cancelAnimationFrame);timers.forEach(clearTimeout);intervals.forEach(clearInterval);
  },{once:true});
  await module.mount(env);
  if (!signal.aborted && host.isConnected && host.dataset.previewFile === 'color-picker') {
    const picker = body.querySelector('.cp-panel');
    const pad = picker.querySelector('[autofocus]');
    // Show the initial selection without moving keyboard focus away from navigation.
    pad?.removeAttribute('autofocus');
    picker.showPopover({source: body.querySelector('.cp-trigger')});
    pad?.setAttribute('autofocus', '');
  }
  if (signal.aborted) disposers.forEach(dispose=>dispose());
  else host.dataset.previewReady = "true";
}
