// Local demonstrations only: never call product services from the gallery.
const notify=message=>parent.postMessage({type:'od-component-preview',message},location.origin);
const nav=document.querySelector('.primary-navigation-rail');
if(nav)nav.addEventListener('click',event=>{const button=event.target.closest('button');if(!button)return;nav.querySelectorAll('[aria-current]').forEach(el=>el.removeAttribute('aria-current'));nav.querySelectorAll('.is-active').forEach(el=>el.classList.remove('is-active'));button.classList.add('is-active');button.setAttribute('aria-current','page');notify('已选中「'+button.getAttribute('aria-label')+'」导航。');});
const item=document.querySelector('.entry-nav-rail__recent-item');
if(item&&!document.body.classList.contains('project-state-preview'))item.addEventListener('click',()=>{const selected=item.classList.contains('is-active');if(selected)item.setAttribute('aria-current','page');else item.removeAttribute('aria-current');notify(selected?'项目条目已选中。':'项目条目已取消选中。');});
const disclosure=document.querySelector('.entry-nav-rail__recent-head');
if(disclosure)disclosure.addEventListener('click',()=>notify(disclosure.getAttribute('aria-expanded')==='true'?'分组已展开。':'分组已收起。'));
const menu=document.querySelector('.entry-nav-rail__recent-menu');
if(menu){let armed=false;menu.setAttribute('aria-label','项目操作菜单');menu.addEventListener('click',event=>{const button=event.target.closest('button');if(!button)return;const label=button.textContent.trim();if(label==='删除'&&!armed){armed=true;button.classList.add('is-danger');button.querySelector('span').textContent='确认删除';notify('再次点击确认删除；此处仅演示菜单状态。');return;}if(label==='确认删除'){armed=false;button.classList.remove('is-danger');button.querySelector('span').textContent='删除';notify('删除确认已完成，演示项目仍保留。');return;}notify('已点击「'+label+'」。完整操作可在下方交互演示中体验。');});menu.addEventListener('keydown',event=>{const buttons=[...menu.querySelectorAll('button')],i=buttons.indexOf(document.activeElement);if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();buttons[(i+(event.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length].focus();}});}
const hero=document.querySelector('.home-hero');
if(hero){const editor=document.querySelector('[contenteditable=true]');editor?.setAttribute('aria-label','输入需求');hero.addEventListener('click',event=>{const button=event.target.closest('button');if(!button)return;const name=button.getAttribute('aria-label')||button.textContent.trim();if(name==='清除'){document.querySelector('.home-hero__template-clear')?.closest('.home-hero__template-option')?.remove();}notify(name==='运行'?'已触发运行演示，未提交到真实服务。':'已点击「'+name+'」，业务操作在接入后启用。');});}
document.querySelectorAll('body:not(.project-state-preview) .entry-nav-rail__recent-more').forEach(button=>button.addEventListener('click',()=>notify('更多操作可在「操作菜单」组件中体验。')));

// Complete project node: keep the supplied expand/selection handlers and fit its menu to the preview viewport.
if(document.body.classList.contains('project-state-preview')){
 const folder=document.querySelector('[data-testid="entry-nav-recent-item"]');
 folder.addEventListener('click',()=>{const open=folder.getAttribute('aria-expanded')==='true';parent.postMessage({type:'od-component-preview',message:open?'项目已展开，会话选择已保留。':'项目已收起。',previewHeight:open?560:180},location.origin);});
 document.querySelectorAll('button[class*="RailConversationTree_conversation"]').forEach(button=>button.addEventListener('click',()=>notify('已选中会话「'+button.textContent.trim()+'」。')));
 const more=document.querySelector('.entry-nav-rail__recent-more');
 more.addEventListener('click',()=>{const menu=document.querySelector('[role="menu"]');if(!menu)return;const anchor=more.getBoundingClientRect(),box=menu.getBoundingClientRect();menu.style.transform='none';menu.style.left=Math.max(4,Math.min(innerWidth-box.width-4,anchor.right+8))+'px';menu.style.top=Math.max(4,Math.min(innerHeight-box.height-4,anchor.top))+'px';menu.setAttribute('aria-label','项目操作');
  // Decode escaped text in the supplied menu template without changing its vector artwork.
  menu.querySelectorAll('span').forEach(el=>{el.textContent=el.textContent.replace(/\\u([a-fA-F0-9]{4})/g,(_,value)=>String.fromCharCode(parseInt(value,16)));});
  menu.querySelector('button')?.focus({preventScroll:true});let confirming=false;
  menu.addEventListener('click',event=>{const button=event.target.closest('button');if(!button)return;const label=button.textContent.trim();if(label==='删除'&&!confirming){confirming=true;button.classList.add('is-danger');button.querySelector('span').textContent='确认删除';notify('再次点击确认删除；此处仅演示菜单状态。');return;}notify('已点击「'+label+'」。业务操作在接入后启用。');menu.remove();more.setAttribute('aria-expanded','false');more.focus({preventScroll:true});});
  menu.addEventListener('keydown',event=>{if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return;event.preventDefault();const buttons=[...menu.querySelectorAll('button')],i=buttons.indexOf(document.activeElement);buttons[event.key==='Home'?0:event.key==='End'?buttons.length-1:(i+(event.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length].focus();});
 });
 document.addEventListener('keydown',event=>{if(event.key==='Escape')more.focus({preventScroll:true});});
}
