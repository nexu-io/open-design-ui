const root=document.querySelector('.entry-nav-rail');
let frame;
function resize(){
  cancelAnimationFrame(frame);
  frame=requestAnimationFrame(()=>{
    const groupOpen=document.querySelector('.entry-nav-rail__recent-head').getAttribute('aria-expanded')==='true';
    const projectOpen=document.querySelector('[data-testid="entry-nav-recent-item"]').getAttribute('aria-expanded')==='true';
    parent.postMessage({type:'od-component-preview',message:!groupOpen?'分组已收起，项目与会话状态已保留。':projectOpen?'分组与项目已展开。':'分组已展开，点击项目查看会话。',previewHeight:Math.ceil(root.getBoundingClientRect().height+40)},location.origin);
  });
}
new ResizeObserver(resize).observe(root);
resize();
