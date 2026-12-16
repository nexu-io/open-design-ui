import {collections as originalCollections} from './collections.js';
// 保留上传的原始文件，额外加入用户指定的 full 圆角。
export const collections={...originalCollections,radius:{...originalCollections.radius,default:{...originalCollections.radius.default,full:{$type:'number',$value:9999,$description:'全圆角，用于圆形与胶囊形元素。'}}}};
export const pages=[
{id:'brand-assets',title:'Brand',icon:'ee97',kind:'brand-assets',summary:'标志规范 · 品牌 Logo · 合作伙伴素材 · 3D logo'},
{id:'radius',title:'圆角',icon:'f099',description:'从细微转角到柔和容器，使用统一的圆角梯度定义界面触感。',kind:'number',summary:'10 档圆角 · 4–40 像素与全圆角'},
{id:'text',title:'文本',icon:'ed8d',description:'用清晰的字号层级组织内容，让每一段文字都拥有合适的视觉分量。',kind:'number',summary:'11 档字号 · 12–52 像素'},
{id:'colors',title:'颜色',icon:'efc5',kind:'color',summary:'中性色、功能色与品牌色 · 浅色与深色模式'},
{id:'spacing',title:'间距',icon:'f167',description:'以统一的间距组织信息，让内容关系清晰，让界面节奏自然。',kind:'number',summary:'11 档间距 · 2–40 像素'},
{id:'illustrations',title:'状态插画',icon:'ee97',kind:'illustration',summary:'2 个 SVG 插画'},
{id:'brand-wall',title:'品牌墙',icon:'ee97',kind:'gallery',summary:'品牌图片瀑布流'},
{id:'icons',title:'图标',icon:'ee97',kind:'icons',summary:'Remix Icon · 独立 SVG 图标'},
{id:'components',title:'组件库',icon:'ee97',kind:'components',summary:'OpenDesign 组件、交互预览与源码'},
{id:'chat',title:'chat',icon:'ee97',kind:'chat',summary:'24 个对话组件 · 输入、理解、规划、执行、产出、收尾与边界'},
{id:'shaders',title:'着色器',icon:'ee97',kind:'shaders',summary:'6 种着色器 · ASCII、Halftone、双曲线渐变、网格渐变、光栅海报与液态 Logo'}
];
export const colorGroups=[{id:'neutral',title:'中性色'},{id:'functional',title:'功能色'},{id:'brand',title:'品牌色'}];
export const dividerColorTokens={light:'N3',dark:'N2'};
export const colorLabels={Error:'错误',Link:'链接',Warning:'警告',Success:'成功',Tags1:'标签一',Tags2:'标签二',Tags3:'标签三',Tags4:'标签四'};
export function entries(id,theme='light'){if(id==='colors')return colorGroups.flatMap(group=>entries(group.id,theme));return Object.entries(collections[id]?.[theme]||collections[id]?.default||{}).filter(([k,v])=>!k.startsWith('$')&&v.$type).map(([name,token])=>({name,token,value:token.$value,type:token.$type,label:colorLabels[name]||name}));}
export function cssName(name){return name.replace(/\s+/g,'-');}
export function colorCSS(v){if(v.alpha===1)return v.hex;const rgb=v.hex.slice(1).match(/../g).map(x=>parseInt(x,16));return `rgb(${rgb.join(' ')} / ${Number(v.alpha.toFixed(6))})`;}
export function sourceTokens(theme='light'){return Object.fromEntries(pages.flatMap(p=>entries(p.id,theme).map(e=>[cssName(e.name),e.type==='color'?colorCSS(e.value):`${e.value}px`])));}
export function themeTokens(theme='light'){
 const colors=sourceTokens(theme),dark=theme==='dark',light=sourceTokens('light');
 return {...colors,'asset-canvas':light.N1,'asset-paper':light.N0,'asset-ink':light.N11,'shadow-ink':light.N11,page:'var(--N0)',shell:dark?'var(--N0)':'var(--N2)',container:dark?'var(--N1)':'var(--N0)',card:'var(--N1)',sunken:dark?'var(--N0)':'var(--N3)',modal:dark?'var(--N1)':'var(--N0)',standout:'var(--N11)',foreground:'var(--N11)','foreground-secondary':dark?'var(--N7)':'var(--N8)','foreground-tertiary':dark?'var(--N6)':'var(--N7)','foreground-disabled':'var(--N5)',component:dark?'var(--N2)':'var(--N3)','component-hover':dark?'var(--N3)':'var(--N4)','component-active':dark?'var(--N4)':'var(--N5)','component-on-container':'var(--N0)',border:dark?'var(--N2)':'var(--N4)','border-subtle':dark?'var(--N1)':'var(--N3)','border-hover':dark?'var(--N4)':'var(--N5)','border-selected':'var(--N6)',inverted:'var(--N11)','inverted-hover':'var(--N10)','on-inverted':'var(--N0)',disabled:'var(--N3)','brand-solid':'var(--B5)','brand-subtle':dark?'var(--B10)':'var(--B1)','brand-foreground':dark?'var(--B3)':'var(--B9)','brand-border':dark?'var(--B8)':'var(--B3)',success:'var(--Success)',info:'var(--Link)',danger:'var(--Error)',warning:'var(--Warning)'};
}
export function cssTokens(){const block=o=>Object.entries(o).map(([k,v])=>`  --${k}: ${v};`).join('\n');return `/* 开放设计 · 62 个设计变量（含补充的 full 全圆角）\n * 空格在 CSS 名称中转换为连字符：Spacing 2 → Spacing-2\n * 原始名称及 Figma 扩展信息保存在 JSON 导出中。\n */\n:root {\n${block(sourceTokens('light'))}\n}\n\n[data-theme="dark"] {\n${block(sourceTokens('dark'))}\n}\n`;}
export function jsonTokens(){return {name:'开放设计',collections};}
export function compositeColor(v,bg){const a=v.alpha;const base=bg.slice(1).match(/../g).map(x=>parseInt(x,16));const source=v.hex.slice(1).match(/../g).map(x=>parseInt(x,16));return '#'+source.map((x,i)=>Math.round(x*a+base[i]*(1-a)).toString(16).padStart(2,'0')).join('');}
export function luminance(hex){return hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);}
export function contrast(a,b){return (Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05);}
