import {libraryIcons} from './icon-data.js';
export {libraryIcons};
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let spritePromise;
function loadSprite() {
  if (!spritePromise) {
    spritePromise = fetch('/assets/remixicon.symbol.svg')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load icon sprite');
        return res.text();
      })
      .then((svgText) => new DOMParser().parseFromString(svgText, 'image/svg+xml'));
  }
  return spritePromise;
}
async function downloadIconSvg(name) {
  const doc = await loadSprite();
  const symbol = doc.getElementById('ri-' + name);
  if (!symbol) return;
  const viewBox = symbol.getAttribute('viewBox') || '0 0 24 24';
  const content = `<!-- Remix Icon v4.9.1 | Copyright RemixIcon.com | Remix Icon License 1.0 -->\n<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="${viewBox}" fill="currentColor">${symbol.innerHTML}</svg>\n`;
  const url = URL.createObjectURL(new Blob([content], { type: 'image/svg+xml;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${name}.svg`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const labels={all:'全部',line:'线性',fill:'面性',other:'其他'};
import {categories} from './icon-categories.js';
import {categoryMenu} from './assets/component-library/category-menu.js';
import {mountDropdownPreview} from './assets/component-library/dropdown-preview.js';
let categoryController;
const categoryEntries=Object.entries(categories);
const keywords={搜索:['search','find'],箭头:['arrow'],返回:['arrow-left','arrow-go-back'],首页:['home'],用户:['user','account'],设置:['settings','equalizer'],删除:['delete','trash'],下载:['download'],上传:['upload'],添加:['add'],关闭:['close'],编辑:['edit','pencil'],复制:['file-copy','clipboard'],文件:['file','document'],文件夹:['folder'],图片:['image','picture'],相机:['camera'],视频:['video','movie','film'],音乐:['music'],声音:['volume','sound'],播放:['play'],暂停:['pause'],时间:['time','timer','clock','history'],日历:['calendar'],通知:['notification','bell'],消息:['message','chat'],邮件:['mail'],电话:['phone'],位置:['map','location'],地图:['map'],链接:['link'],锁:['lock'],密码:['key','lock','password'],安全:['shield','safe'],心形:['heart'],收藏:['star','bookmark','heart'],分享:['share'],更多:['more'],菜单:['menu'],筛选:['filter'],刷新:['refresh','restart'],勾选:['check','checkbox'],成功:['checkbox-circle','check'],警告:['alert','warning','error'],信息:['information'],帮助:['question'],太阳:['sun'],月亮:['moon'],天气:['cloud','rain','sun','snow'],电脑:['computer','mac','window'],手机:['phone','smartphone'],购物:['shopping','store'],钱包:['wallet'],钱:['money','currency','cash'],图表:['chart'],文档:['file','document'],文字:['text','font'],字体:['font','text'],品牌:['brand','logo'],微信:['wechat'],支付宝:['alipay'],微博:['weibo'],抖音:['tiktok'],苹果:['apple'],谷歌:['google'],安卓:['android'],眼睛:['eye'],可见:['eye'],隐藏:['eye-off'],定位:['map-pin','focus'],地球:['earth','global'],火焰:['fire'],礼物:['gift'],工具:['tools','hammer'],代码:['code','terminal'],数据:['database','data'],网络:['wifi','network'],电池:['battery'],蓝牙:['bluetooth'],打印:['printer'],扫描:['scan','qr'],二维码:['qr-code'],排序:['sort'],布局:['layout','grid'],列表:['list'],网格:['grid'],圆形:['circle'],方形:['square']};
let query='',style='all',category='all',scrollObserver,searchTimer;
const records=libraryIcons.map(item=>({...item,search:item.name+' '+item.category.toLowerCase()+' '+categories[item.category]+' '+Object.entries(keywords).filter(([,terms])=>terms.some(term=>item.name.includes(term))).map(([word])=>word).join(' ')}));
export function iconsPage() {
  return `<div class="icons-toolbar">
    <div class="icon-category-control">
      <span>图标分类</span>
      ${categoryMenu}
    </div>
    <label class="icon-search">
      <span>搜索图标</span>
      <input id="icon-library-search" class="input" type="search" placeholder="搜索名称或关键词，如 搜索、箭头、home" value="${esc(query)}" autocomplete="off">
    </label>
    <div class="icon-style-filter" role="group" aria-label="图标样式">
      ${Object.entries(labels).map(([value,label]) => `<button type="button" class="btn outline small" data-icon-style="${value}" aria-pressed="${style===value}">${label}</button>`).join('')}
    </div>
  </div>
  <p id="icon-result-count" class="icon-result-count" aria-live="polite"></p>
  <div id="icon-library-grid" class="icon-library-results"></div>
  <div id="icon-library-sentinel" class="icon-library-sentinel" aria-hidden="true"></div>
  <p class="icon-attribution">图标来自 Remix Icon 4.9.1，保留原始名称与矢量路径。<a href="/remix-icon-LICENSE.txt" download>来源说明</a></p>`;
}

export function unmountIcons() {
  categoryController?.abort();
  scrollObserver?.disconnect();
  clearTimeout(searchTimer);
}

export function mountIcons(root = document) {
  const results = root.querySelector('#icon-library-grid');
  const sentinel = root.querySelector('#icon-library-sentinel');
  const resultCount = root.querySelector('#icon-result-count');
  const search = root.querySelector('#icon-library-search');
  const categorySelect = root.querySelector('#icon-library-category');
  categoryController?.abort();
  categoryController = new AbortController();
  mountDropdownPreview(categorySelect.parentElement,categoryController.signal);
  categorySelect.setChoice(category);
  const styleFilter = root.querySelector('.icon-style-filter');
  let groups = [];
  let total = 0;
  let shown = 0;

  function append() {
    let remaining = 96;
    for (const group of groups) {
      const offset = group.grid?.childElementCount ?? 0;
      const batch = group.items.slice(offset, offset + remaining);
      if (!batch.length) continue;
      if (!group.grid) {
        results.insertAdjacentHTML('beforeend', group.label
          ? `<section class="icon-result-group"><h3>${group.label} <span>${group.items.length}</span></h3><div class="icon-library-grid"></div></section>`
          : '<div class="icon-library-grid"></div>');
        group.grid = group.label ? results.lastElementChild.lastElementChild : results.lastElementChild;
      }
      group.grid.insertAdjacentHTML('beforeend', batch.map(item => `<article class="library-icon-card"><a class="library-icon-download" href="#icon-${item.name}" data-download-icon="${item.name}" aria-label="下载 ${item.name} SVG"><span class="library-glyph" aria-hidden="true">&#x${item.code};</span><span class="library-icon-name">${item.name}</span><span class="library-download-label">下载 SVG ↓</span></a></article>`).join(''));
      shown += batch.length;
      remaining -= batch.length;
      if (!remaining) break;
    }
    sentinel.hidden = shown >= total;
  }

  function update() {
    scrollObserver?.disconnect();
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const matches = records.filter(item => (style==='all' || item.style===style)
      && (category==='all' || item.category===category)
      && terms.every(term => item.search.includes(term)));
    shown = 0;
    total = matches.length;
    results.replaceChildren();
    resultCount.textContent = `${total.toLocaleString('zh-CN')} 个图标${category!=='all'?' · '+categories[category]:''}${terms.length?' · 搜索结果':''}`;
    if (!total) {
      results.innerHTML = '<div class="icon-empty">没有找到匹配的图标<p>试试「搜索」「箭头」或英文名称。</p><button class="btn outline small" data-reset-icon-search>清除筛选</button></div>';
      sentinel.hidden = true;
      return;
    }

    // Browse by category. Keyword searches keep a single list of matches.
    groups = category==='all' && !terms.length
      ? categoryEntries.slice(1).map(([value,label]) => ({label, items:matches.filter(item => item.category===value)}))
      : [{items:matches}];
    append();
    if (sentinel.hidden) return;
    scrollObserver = new IntersectionObserver(events => {
      if (events.some(event => event.isIntersecting) && shown < total) append();
    }, {rootMargin:'600px'});
    scrollObserver.observe(sentinel);
  }

  function setStyle(value) {
    style = value;
    styleFilter.querySelectorAll('[data-icon-style]').forEach(button => {
      button.setAttribute('aria-pressed', button.dataset.iconStyle===style);
    });
  }

  search.addEventListener('input', () => {
    query = search.value;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(update,100);
  });
  categorySelect.addEventListener('dropdown-change', event => {
    category = event.detail;
    clearTimeout(searchTimer);
    update();
  });
  styleFilter.addEventListener('click', event => {
    const button = event.target.closest('[data-icon-style]');
    if (!button) return;
    setStyle(button.dataset.iconStyle);
    clearTimeout(searchTimer);
    update();
  });
  results.addEventListener('click', event => {
    const download = event.target.closest('[data-download-icon]');
    if (download) {
      event.preventDefault();
      void downloadIconSvg(download.dataset.downloadIcon);
      return;
    }
    if (!event.target.closest('[data-reset-icon-search]')) return;
    query = search.value = '';
    category = 'all';
    categorySelect.setChoice(category);
    setStyle('all');
    clearTimeout(searchTimer);
    update();
    search.focus();
  });
  update();
}
