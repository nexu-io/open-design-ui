"use client";
import { useState, type KeyboardEvent } from 'react';
import { CanvasDockIndicator } from './CanvasDockIndicator';
import { icons } from './icons';
import './CanvasDock.css';
export type CanvasDockMode = 'zoom'|'screenshot'|'annotate'|'mark'|'comments'|'edit'|'present'|'options';
export interface CanvasDockProps { defaultValue?: CanvasDockMode | null; onValueChange?: (value:CanvasDockMode|null)=>void; }
/** Selection only: no screenshot, editing, comments, zoom, popover or presentation side effects. */
export function CanvasDock({defaultValue=null,onValueChange}:CanvasDockProps) {
 const [selected,setSelected]=useState<CanvasDockMode|null>(defaultValue);
 function select(id:CanvasDockMode|null){setSelected(id);onValueChange?.(id);}
 function keydown(e:KeyboardEvent<HTMLDivElement>){
  const buttons=Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('button'));
  const index=buttons.indexOf(e.target as HTMLButtonElement);
  if(e.key==='Escape'){e.preventDefault();select(null);return;}
  if(index<0||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?buttons.length-1:(index+(e.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;
  buttons[next].focus();buttons[next].click();
 }
 function button(id:CanvasDockMode,label:string,icon:keyof typeof icons,kind='viewer-action viewer-action-icon'){
  return <button type="button" className={kind} data-testid={'dock-'+id} aria-label={label} title={label} aria-pressed={selected===id} onClick={()=>select(selected===id?null:id)}>
   <svg viewBox="0 0 24 24" width={18} height={18} fill="currentColor" aria-hidden="true" focusable="false" style={{display:'inline-block',verticalAlign:'middle',flexShrink:0}}><path d={icons[icon]}/></svg>
   {id==='comments'&&<span className="viewer-comment-count" aria-hidden="true">0</span>}
  </button>;
 }
 return <div className="canvas-dock od-canvas-dock"><div className="canvas-dock-inner" role="toolbar" aria-label="画布工具栏" onKeyDown={keydown}>
 <CanvasDockIndicator target={selected?'dock-'+selected:null}/>
 <div className="canvas-dock-tools">
  {button("zoom","缩放","fullscreen-line")}
  {button("screenshot","截图","camera-line")}
  {button("annotate","注释","chat-new-line")}
  {button("mark","标记","mark-pen-line")}
  {button("comments","评论","message-3-line","viewer-action viewer-comment-count-trigger")}
 </div><div className="viewer-tabs canvas-dock-mode-seg">{button('edit','编辑','edit-2-line','viewer-tab')}</div>
 <div className="viewer-tabs canvas-dock-mode-seg presentation-group">{button('present','演示','slideshow-2-line','viewer-tab')}{button('options','演示选项','arrow-drop-down-line','viewer-tab')}</div>
 </div></div>;
}
