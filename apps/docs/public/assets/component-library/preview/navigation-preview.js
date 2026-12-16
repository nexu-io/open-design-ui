import {paths} from './navigation-icon-paths.js';
const nav=document.querySelector('.primary-navigation-rail');
const glyphs={
  'entry-nav-home':['home-5-line','home-5-fill'],
  'entry-nav-community':['planet-line','planet-fill'],
  'entry-nav-design-systems':['palette-line','palette-fill'],
  'entry-nav-plugins':['puzzle-line','puzzle-fill'],
  'entry-settings-button':['settings-3-line','settings-3-line']
};
const buttons=[...nav.querySelectorAll('.entry-nav-rail__btn')];
const notify=message=>parent.postMessage({type:'od-component-preview',message},location.origin);
function select(button){
  for(const item of buttons){
    const active=item===button;
    item.classList.toggle('is-active',active);
    if(active)item.setAttribute('aria-current','page');else item.removeAttribute('aria-current');
    item.querySelector('svg path').setAttribute('d',paths[glyphs[item.dataset.testid][active?1:0]]);
  }
}
nav.addEventListener('click',event=>{
  const button=event.target.closest('.entry-nav-rail__btn');
  if(button){select(button);notify('已选中「'+button.getAttribute('aria-label')+'」导航。');}
  else if(event.target.closest('[data-testid="entry-nav-account"]')){
    notify('账户入口演示；当前导航选择保持不变。');
  }
});
select(buttons.find(button=>button.getAttribute('aria-current')==='page')||buttons[0]);
