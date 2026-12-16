# CanvasDock 画布工具栏

从 Open Design 的 FileViewer 工具栏提取，保持原 SVG、深色胶囊、控件尺寸及 CanvasDockIndicator 的拉伸/回弹时序。

仅本地选中状态：点击切换，再点取消；左右/Home/End 移动并选择，Escape 清空。没有截图、评论、编辑、缩放、弹窗、演示或网络操作。评论计数固定为 0。

React: 将目录中的 CanvasDock.tsx、CanvasDockIndicator.tsx、icons.ts、CanvasDock.css 一起复制，使用 `<CanvasDock />`。可传 defaultValue 和 onValueChange。
字体：宿主加载 Albert Sans（目录附带字体），回退 PingFang SC / Microsoft YaHei。
CanvasDock.html：直接打开即可使用，内含字体、CSS、SVG 和独立交互。

来源：apps/web/src/components/FileViewer.tsx、CanvasDockIndicator.tsx、FileViewerPresentationTools.module.css、remix-icon-paths.ts、styles/viewer/canvas-dock.css、core.css。
