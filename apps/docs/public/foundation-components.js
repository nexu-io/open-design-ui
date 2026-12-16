export const foundationComponents = [
  {
    "id": "dark-mode",
    "label": "深色模式",
    "name": "DarkMode",
    "desc": "切换浅色、深色或跟随系统，查看页面背景、卡片和文字如何随主题变化。",
    "isNew": true,
    "tag": "基础组件",
    "views": [
      [
        "dark-mode",
        "切换外观",
        420
      ]
    ]
  },
  {
    "id": "avatar",
    "label": "头像",
    "name": "Avatar",
    "desc": "展示默认头像、文字和自定义图片，支持不同尺寸、头像组与交互按钮。",
    "isNew": true,
    "tag": "基础组件",
    "inlinePreview": "<div id=\"preview-avatar\" class=\"avatar-examples example-cards\">\n  <section class=\"sample\" id=\"catalog-avatar-basic\" aria-labelledby=\"catalog-avatar-basic-heading\">\n  <h2 id=\"catalog-avatar-basic-heading\">基础用法</h2>\n  <p class=\"sample-description\">展示默认头像、文字头像和自定义图片头像。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n  <section class=\"sample\" id=\"catalog-avatar-size\" aria-labelledby=\"catalog-avatar-size-heading\">\n  <h2 id=\"catalog-avatar-size-heading\">大小和形状</h2>\n  <p class=\"sample-description\">对比圆形和圆角方形的三种尺寸，默认尺寸为 40 px。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n  <section class=\"sample\" id=\"catalog-avatar-group\" aria-labelledby=\"catalog-avatar-group-heading\">\n  <h2 id=\"catalog-avatar-group-heading\">头像组</h2>\n  <p class=\"sample-description\">成员头像可叠放，点击数量查看其余成员。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n  <section class=\"sample\" id=\"catalog-avatar-trigger\" aria-labelledby=\"catalog-avatar-trigger-heading\">\n  <h2 id=\"catalog-avatar-trigger-heading\">交互按钮</h2>\n  <p class=\"sample-description\">点击角标或遮罩，切换图片和默认头像。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n  <section class=\"sample\" id=\"catalog-avatar-fit\" aria-labelledby=\"catalog-avatar-fit-heading\">\n  <h2 id=\"catalog-avatar-fit-heading\">自动调整文字大小</h2>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n</div>",
    "views": [
      [
        "avatar",
        "Avatar · 头像",
        420
      ]
    ]
  },
  {
    "id": "badge",
    "label": "徽标",
    "name": "Badge",
    "desc": "使用数字徽标和提示圆点标记未读状态。未读数大于 99 时显示 99+，为 0 时隐藏。",
    "isNew": true,
    "tag": "基础组件",
    "views": [
      [
        "badge",
        "数字徽标和提示圆点",
        420
      ]
    ]
  },
  {
    "id": "divider",
    "label": "分割线",
    "name": "Divider",
    "desc": "使用水平、垂直或带文字的分割线组织内容，支持实线与虚线切换。",
    "isNew": true,
    "tag": "基础组件",
    "inlinePreview": "<form id=\"preview-divider\" class=\"divider-examples example-cards\" aria-label=\"分割线预览\">\n  <section class=\"sample\" id=\"catalog-divider-usage\" aria-labelledby=\"catalog-divider-usage-heading\">\n    <h2 id=\"catalog-divider-usage-heading\">何时使用</h2>\n    <ul class=\"sample-description\">\n      <li>对不同章节的文本段落进行分割。</li>\n      <li>对行内文字/链接进行分割，例如表格的操作列。</li>\n    </ul>\n  </section>\n  <div class=\"divider-toolbar\">\n    <label><input type=\"checkbox\" data-divider-dashed=\"\">虚线</label>\n    <button type=\"reset\" class=\"divider-reset\">重置</button>\n  </div>\n  <section class=\"sample\" id=\"catalog-divider-horizontal\" aria-labelledby=\"catalog-divider-horizontal-heading\">\n  <h2 id=\"catalog-divider-horizontal-heading\">水平分割线</h2>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-divider-labeled\" aria-labelledby=\"catalog-divider-labeled-heading\">\n  <h2 id=\"catalog-divider-labeled-heading\">带文字的分割线</h2>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-divider-vertical\" aria-labelledby=\"catalog-divider-vertical-heading\">\n  <h2 id=\"catalog-divider-vertical-heading\">垂直分割线</h2>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n</form>",
    "views": [
      [
        "divider",
        "Divider · 分割线",
        420
      ]
    ]
  },
  {
    "id": "flex",
    "label": "弹性布局",
    "name": "Flex",
    "desc": "在水平或垂直方向排列元素，控制两轴对齐、间距与换行。",
    "isNew": true,
    "tag": "基础组件",
    "inlinePreview": "<form id=\"preview-flex\" class=\"flex-examples example-cards\" aria-label=\"弹性布局预览\">\n  <section class=\"sample flex-usage\" id=\"catalog-flex-usage\" aria-labelledby=\"catalog-flex-usage-heading\">\n    <h2 id=\"catalog-flex-usage-heading\">何时使用</h2>\n    <ul class=\"sample-description\">\n      <li>为同一组元素设置间距，并在容器变窄时控制换行。</li>\n      <li>沿水平或垂直方向排列内容，分别设置两轴的对齐方式。</li>\n    </ul>\n    <h3>与 Space 的区别</h3>\n    <p class=\"sample-description\">Space 适合给一组内容统一间距。Flex 直接排列容器的子元素，还可以控制对齐与剩余空间的分配。</p>\n  </section>\n  <div class=\"flex-toolbar\"><button type=\"reset\" class=\"flex-reset\">重置</button></div>\n  <section class=\"sample\" id=\"catalog-flex-direction\" aria-labelledby=\"catalog-flex-direction-heading\">\n  <h2 id=\"catalog-flex-direction-heading\">基本布局</h2>\n  <p class=\"sample-description\">切换主轴方向，观察同一组元素横排和竖排的效果。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-flex-align\" aria-labelledby=\"catalog-flex-align-heading\">\n  <h2 id=\"catalog-flex-align-heading\">对齐方式</h2>\n  <p class=\"sample-description\">分别调整主轴分布与交叉轴对齐。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-flex-gap\" aria-labelledby=\"catalog-flex-gap-heading\">\n  <h2 id=\"catalog-flex-gap-heading\">设置间隙</h2>\n  <p class=\"sample-description\">拖动滑块，在设计基础的间距档位间切换。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-flex-wrap\" aria-labelledby=\"catalog-flex-wrap-heading\">\n  <h2 id=\"catalog-flex-wrap-heading\">自动换行</h2>\n  <p class=\"sample-description\">对比可用宽度不足时的换行与单行排列。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-flex-composition\" aria-labelledby=\"catalog-flex-composition-heading\">\n  <h2 id=\"catalog-flex-composition-heading\">组合使用</h2>\n  <p class=\"sample-description\">在横向布局中嵌套纵向信息和横向标签。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n</form>",
    "views": [
      [
        "flex",
        "Flex · 弹性布局",
        420
      ]
    ]
  },
  {
    "id": "typography",
    "label": "排版",
    "name": "Typography",
    "desc": "排版组件用于展示标题、段落、文本内容，这里展示了排版的组合使用",
    "isNew": true,
    "tag": "基础组件",
    "inlinePreview": "<div id=\"preview-typography\" class=\"typography-examples example-cards\"><section class=\"sample\" id=\"catalog-typography-composition\" aria-labelledby=\"catalog-typography-composition-heading\">\n  <h2 id=\"catalog-typography-composition-heading\">何时使用</h2>\n  <ul class=\"sample-description\"><li>当需要展示标题、段落、列表内容时使用，如文章/博客/日志的文本样式。</li><li>当需要一列基于文本的基础操作时，如拷贝/省略/可编辑。</li></ul>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-typography-text\" aria-labelledby=\"catalog-typography-text-heading\">\n  <h2 id=\"catalog-typography-text-heading\">文本</h2>\n  <p class=\"sample-description\">不同样式的文本以及超链接组件。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-typography-paragraph\" aria-labelledby=\"catalog-typography-paragraph-heading\">\n  <h2 id=\"catalog-typography-paragraph-heading\">段落</h2>\n  <p class=\"sample-description\">文本段落样式。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-typography-ellipsis\" aria-labelledby=\"catalog-typography-ellipsis-heading\">\n  <h2 id=\"catalog-typography-ellipsis-heading\">文本省略 · 操控按钮</h2>\n  <p class=\"sample-description\">使用箭头展开或收起长段落。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section></div>",
    "views": [
      [
        "typography",
        "Typography · 排版",
        420
      ]
    ]
  },
  {
    "id": "blur",
    "label": "模糊效果",
    "name": "Blur",
    "desc": "通过渐进式模糊与背景模糊，让图像自然过渡到清晰的文字信息。",
    "usage": [
      "在图片底部渐进模糊背景，突出文字信息，或为浮层提供背景模糊效果。"
    ],
    "isNew": true,
    "tag": "基础组件",
    "views": [
      [
        "blur",
        "渐进式模糊",
        420
      ],
      [
        "blur-backdrop",
        "背景模糊",
        420,
        {
          "description": "背景随强度变化，前景文字保持清晰。"
        }
      ]
    ]
  },
  {
    "id": "cascader",
    "label": "级联选择",
    "name": "Cascader",
    "desc": "可直接输入文字，也可在带下拉箭头的输入框中选择建议。",
    "isNew": true,
    "tag": "基础组件",
    "views": [
      [
        "cascader",
        "基础面板",
        420
      ],
      [
        "cascader-select",
        "级联选择",
        420,
        {
          "description": "点击选项，或用上下方向键切换、按回车确认。"
        }
      ],
      [
        "cascader-search",
        "带搜索按钮",
        420,
        {
          "description": "左侧搜索框始终显示。点击右侧放大镜展开搜索框，按 Esc 收起。"
        }
      ],
      [
        "cascader-clear",
        "可清空",
        420,
        {
          "description": "点击右侧清除按钮，清空输入并收起建议。"
        }
      ]
    ]
  },
  {
    "id": "checkbox",
    "label": "多选框",
    "name": "Checkbox",
    "desc": "可同时选择多种水果。点击方框或名称即可选中或取消选择。",
    "isNew": true,
    "tag": "基础组件",
    "views": [
      [
        "checkbox",
        "多选框组",
        128
      ]
    ]
  },
  {
    "id": "color-picker",
    "label": "颜色选择器",
    "name": "ColorPicker",
    "desc": "点击色块可展开或收起颜色选择器，拖动选色区调整饱和度与明度，或输入色值。点阵区域内的颜色与白色的对比度低于 4.5:1（按完全不透明计算）。",
    "isNew": true,
    "tag": "基础组件",
    "views": [
      [
        "color-picker",
        "基础用法",
        120
      ]
    ]
  },
  {
    "id": "date-picker",
    "label": "日期选择框",
    "name": "DatePicker",
    "desc": "从日历中选择单个日期或一段时间。支持按月切换和快捷选择。",
    "usage": [
      "选择预约日期，或指定报表的起止日期。",
      "用方向键移动焦点，按回车确认，按 Esc 收起日历。"
    ],
    "isNew": true,
    "tag": "基础组件",
    "views": [
      [
        "date-picker",
        "选择日期",
        0
      ],
      [
        "date-picker-range",
        "选择日期范围",
        0,
        {
          "description": "依次选择两个日期，也可以直接选取近 7 天、近 30 天或本月。"
        }
      ]
    ]
  },
  {
    "id": "alert",
    "label": "警告提示",
    "name": "Alert",
    "desc": "在页面内展示需要关注的信息，包含信息、成功、警告和错误四种状态。",
    "isNew": true,
    "tag": "基础组件",
    "inlinePreview": "<div id=\"preview-alert\" class=\"alert-examples example-cards\"><section class=\"sample\" id=\"catalog-alert-basic\" aria-labelledby=\"catalog-alert-basic-heading\">\n  <h2 id=\"catalog-alert-basic-heading\">基本用法</h2>\n  <p class=\"sample-description\">在页面内展示需要关注的简短信息。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-alert-types\" aria-labelledby=\"catalog-alert-types-heading\">\n  <h2 id=\"catalog-alert-types-heading\">不同类型</h2>\n  <p class=\"sample-description\">按消息用途区分信息、成功、警告和错误。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-alert-actions\" aria-labelledby=\"catalog-alert-actions-heading\">\n  <h2 id=\"catalog-alert-actions-heading\">操作项</h2>\n  <p class=\"sample-description\">点击右侧的关闭图标可关闭提示。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-alert-no-icon\" aria-labelledby=\"catalog-alert-no-icon-heading\">\n  <h2 id=\"catalog-alert-no-icon-heading\">不含图标</h2>\n  <p class=\"sample-description\">在消息本身已说明状态时，可以省略图标。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-alert-titles\" aria-labelledby=\"catalog-alert-titles-heading\">\n  <h2 id=\"catalog-alert-titles-heading\">含有标题</h2>\n  <p class=\"sample-description\">使用标题概括状态，在下方补充说明。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-alert-dismissible\" aria-labelledby=\"catalog-alert-dismissible-heading\">\n  <h2 id=\"catalog-alert-dismissible-heading\">可关闭</h2>\n  <p class=\"sample-description\">关闭单条提示后，可在当前示例中恢复。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section></div>",
    "views": [
      [
        "alert",
        "Alert · 警告提示",
        420
      ]
    ]
  },
  {
    "id": "grid",
    "label": "栅格",
    "name": "Grid",
    "desc": "展示栅格组成、24 列布局、跨列换行和响应式断点。",
    "usage": [
      "根据视口宽度调整列数，保持沟槽宽度不变。",
      "内容需要按比例伸缩时，用跨列数分配空间。"
    ],
    "isNew": true,
    "tag": "基础组件",
    "inlinePreview": "<div id=\"preview-grid\" class=\"layout-examples example-cards\">\n  <section class=\"sample\" id=\"catalog-grid-anatomy\" aria-labelledby=\"catalog-grid-anatomy-heading\">\n  <h2 id=\"catalog-grid-anatomy-heading\">栅格组成</h2>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n  <section class=\"sample\" id=\"catalog-grid-example\" aria-labelledby=\"catalog-grid-example-heading\">\n  <h2 id=\"catalog-grid-example-heading\">24 列栅格</h2>\n  <p class=\"sample-description\">扣除左右各 32 px 的安全边距，内容宽 1856 px。每列宽 62 px，沟槽宽 16 px。区块宽度包含内部沟槽。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n  <section class=\"sample\" id=\"catalog-grid-wrap\" aria-labelledby=\"catalog-grid-wrap-heading\">\n  <h2 id=\"catalog-grid-wrap-heading\">跨列与换行</h2>\n  <p class=\"sample-description\">每行 24 列。前两个区块各占 8 列，最后一个区块超过 8 列时整块换行。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n  <section class=\"sample\" id=\"catalog-grid-breakpoints\" aria-labelledby=\"catalog-grid-breakpoints-heading\">\n  <h2 id=\"catalog-grid-breakpoints-heading\">断点</h2>\n  <p class=\"sample-description\">拖动滑块模拟视口宽度。每列宽 62 px，沟槽宽为 16 px。空间不足时减少整列，剩余空间均分到两侧，每侧至少留 32 px。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n</div>",
    "views": [
      [
        "grid",
        "Grid · 栅格",
        420
      ]
    ]
  },
  {
    "id": "layout",
    "label": "布局",
    "name": "Layout",
    "desc": "组合页头、侧栏、内容区和页脚，支持折叠、响应式收起和拖动调整侧栏。",
    "isNew": true,
    "tag": "基础组件",
    "inlinePreview": "<form id=\"preview-layout\" class=\"layout-examples example-cards\" aria-label=\"布局预览\">\n  <section class=\"sample layout-usage\" id=\"catalog-layout-usage\" aria-labelledby=\"catalog-layout-usage-heading\">\n    <h2 id=\"catalog-layout-usage-heading\">何时使用</h2>\n    <ul class=\"sample-description\">\n      <li>为页面划分页头、主体内容和页脚。</li>\n      <li>在主体旁放置导航或辅助内容，并按需要调整侧栏宽度。</li>\n    </ul>\n  </section>\n  <div class=\"layout-example-toolbar\">\n    <button type=\"reset\" class=\"layout-example-reset\">重置</button>\n  </div>\n  <section class=\"sample\" id=\"catalog-layout-basic\" aria-labelledby=\"catalog-layout-basic-heading\">\n  <h2 id=\"catalog-layout-basic-heading\">基础用法</h2>\n  <p class=\"sample-description\">组合页头与内容区，按导航的位置加入侧栏。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-layout-icon\" aria-labelledby=\"catalog-layout-icon-heading\">\n  <h2 id=\"catalog-layout-icon-heading\">侧栏内的折叠图标</h2>\n  <p class=\"sample-description\">点击侧栏里的图标，在展开与折叠之间切换。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-layout-example\" aria-labelledby=\"catalog-layout-example-heading\">\n  <h2 id=\"catalog-layout-example-heading\">自定义折叠按钮</h2>\n  <p class=\"sample-description\">点击布局外的按钮，在展开和窄侧栏之间切换。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-layout-responsive\" aria-labelledby=\"catalog-layout-responsive-heading\">\n  <h2 id=\"catalog-layout-responsive-heading\">响应式侧栏</h2>\n  <p class=\"sample-description\">预览宽度降至 60% 时，侧栏收窄至 60 px。调回 60% 以上可重新展开。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-layout-resize\" aria-labelledby=\"catalog-layout-resize-heading\">\n  <h2 id=\"catalog-layout-resize-heading\">可伸缩侧栏</h2>\n  <p class=\"sample-description\">拖动侧栏与内容区的交界处调整宽度，聚焦后也可使用左右方向键。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-layout-combined\" aria-labelledby=\"catalog-layout-combined-heading\">\n  <h2 id=\"catalog-layout-combined-heading\">伸缩与折叠组合</h2>\n  <p class=\"sample-description\">拖动两条分隔线分别调整两个侧栏。将第二条分隔线向左拖过第二个侧栏的左边界才会收起。用键盘时，在最小宽度处再按左方向键可收起。点击第一个侧栏顶部的图标恢复上次宽度。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n</form>",
    "views": [
      [
        "layout",
        "Layout · 布局",
        420
      ]
    ]
  },
  {
    "id": "masonry",
    "label": "瀑布流",
    "name": "Masonry",
    "desc": "不同高度的卡片按列排列，支持调整列数与添加内容，窄屏自动减少列数。",
    "isNew": true,
    "tag": "基础组件",
    "inlinePreview": "<form id=\"preview-masonry\" class=\"layout-examples example-cards\" aria-label=\"瀑布流预览\">\n  <section class=\"sample\" id=\"catalog-masonry-example\" aria-labelledby=\"catalog-masonry-example-heading\">\n  <h2 id=\"catalog-masonry-example-heading\">瀑布流排列</h2>\n  <p class=\"sample-description\">不同高度的卡片按列排列，支持调整列数与添加内容，窄屏自动减少列数。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n</form>",
    "views": [
      [
        "masonry",
        "Masonry · 瀑布流",
        420
      ]
    ]
  },
  {
    "id": "space",
    "label": "间距",
    "name": "Space",
    "desc": "统一管理元素之间的留白，支持水平、垂直排列，间距使用设计基础的档位。",
    "isNew": true,
    "tag": "基础组件",
    "views": [
      [
        "space",
        "方向与间距",
        420
      ]
    ]
  },
  {
    "id": "splitter",
    "label": "分隔面板",
    "name": "Splitter",
    "desc": "拖动两块面板之间的分隔条调整宽度。聚焦分隔条后可使用左右方向键调整比例。",
    "isNew": true,
    "tag": "基础组件",
    "views": [
      [
        "splitter",
        "可拖动的分隔面板",
        420
      ]
    ]
  },
  {
    "id": "nav-menu",
    "label": "导航菜单",
    "name": "Menu",
    "desc": "顶部导航与滑动标签，用于切换应用的主要内容。",
    "usage": [
      "在页面顶部横向排列主要导航入口。"
    ],
    "isNew": true,
    "tag": "基础组件",
    "views": [
      [
        "nav-menu",
        "顶部导航菜单",
        420
      ]
    ]
  },
  {
    "id": "breadcrumb",
    "label": "面包屑",
    "name": "Breadcrumb",
    "desc": "展示当前页面在导航层级中的位置。",
    "isNew": true,
    "tag": "基础组件",
    "views": [
      [
        "breadcrumb",
        "基础用法",
        420
      ],
      [
        "breadcrumb-dropdown",
        "带有下拉菜单",
        420,
        {
          "description": "点击 Channel，从菜单切换当前频道。"
        }
      ],
      [
        "breadcrumb-ellipsis",
        "显示省略",
        420,
        {
          "description": "最多显示 4 项。点击省略号可查看收起的中间层级。"
        }
      ]
    ]
  },
  {
    "id": "dropdown",
    "label": "下拉菜单",
    "name": "Dropdown",
    "desc": "从按钮或其他触发元素展开一组相关操作。",
    "usage": [
      "将同一对象的次要操作收进菜单，给常用操作留出空间。",
      "需要让常用操作直接可用时，可搭配组合按钮。"
    ],
    "isNew": true,
    "tag": "基础组件",
    "views": [
      [
        "dropdown",
        "基础用法",
        420
      ],
      [
        "dropdown-trigger-modes",
        "触发方式",
        420,
        {
          "description": "比较点击、鼠标悬停和右键触发。触屏可轻触按钮打开。"
        }
      ],
      [
        "dropdown-placement",
        "弹出位置",
        420,
        {
          "description": "选择菜单相对于触发按钮的位置。"
        }
      ],
      [
        "dropdown-split-button",
        "组合按钮",
        420,
        {
          "description": "直接执行常用操作，或通过右侧图标打开其他操作。"
        }
      ]
    ]
  },
  {
    "id": "popover",
    "label": "气泡卡片",
    "name": "Popover",
    "desc": "在触发元素旁展示补充信息，支持十二个方向的带箭头气泡。",
    "usage": [
      "在不离开当前页面的情况下查看补充信息。",
      "根据触发元素的位置选择合适的气泡方向。"
    ],
    "isNew": true,
    "tag": "基础组件",
    "inlinePreview": "<div id=\"preview-popover\" class=\"popover-examples example-cards\"><section class=\"sample\" id=\"catalog-popover-placement\" aria-labelledby=\"catalog-popover-placement-heading\">\n  <div class=\"sample-heading\"><h2 id=\"catalog-popover-placement-heading\">位置</h2><button type=\"button\" class=\"btn ghost small\" data-popover-reset=\"\">重置</button></div>\n  <p class=\"sample-description\">支持上左、上、上右、下左、下、下右、左上、左、左下、右上、右、右下 12 个方位。悬停或聚焦查看，点击可保持展开，按 Esc 关闭。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n  <section class=\"sample\" id=\"catalog-popover-triggers\" aria-labelledby=\"catalog-popover-triggers-heading\">\n  <h2 id=\"catalog-popover-triggers-heading\">触发元素与尺寸</h2>\n  <p class=\"sample-description\">悬停或聚焦按钮、文本或图标查看提示。两档均使用 12 px 字号和 12 px 水平内边距。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n  <section id=\"catalog-popover-reference\" class=\"sample popover-reference\" aria-labelledby=\"catalog-popover-reference-heading\">\n    <h2 id=\"catalog-popover-reference-heading\">展示内容参考</h2>\n    <p class=\"sample-description\"><a href=\"https://arco.design/docs/spec/popover\" target=\"_blank\" rel=\"noopener noreferrer\">Arco Design 气泡卡片设计规范</a></p>\n  </section>\n</div>",
    "views": [
      [
        "popover",
        "Popover · 气泡卡片",
        420
      ]
    ]
  },
  {
    "id": "pagination",
    "label": "分页",
    "name": "Pagination",
    "desc": "使用页码或左右箭头切换页面，也可以调整每页显示的条数。",
    "isNew": true,
    "tag": "基础组件",
    "views": [
      [
        "pagination",
        "基础分页",
        420
      ],
      [
        "pagination-page-size",
        "每页条数",
        420,
        {
          "description": "选择每页显示的条数，总页数会随之更新。"
        }
      ]
    ]
  },
  {
    "id": "tabs",
    "label": "标签页",
    "name": "Tabs",
    "desc": "按用法拆分展示同级内容的切换方式，每个示例独立操作。",
    "usage": [
      "将同级内容分组，并在同一内容区域中切换展示。"
    ],
    "isNew": true,
    "tag": "基础组件",
    "inlinePreview": "<div id=\"preview-tabs\" class=\"od-tabs-examples example-cards\"><section class=\"sample\" id=\"catalog-tabs-basic\" aria-labelledby=\"catalog-tabs-basic-heading\">\n  <div class=\"sample-heading\"><h2 id=\"catalog-tabs-basic-heading\">基础用法</h2><button type=\"button\" class=\"btn ghost small\" data-tabs-reset=\"tabs-demo-basic\">重置</button></div>\n  <p class=\"sample-description\">点击页签切换内容；禁用项不可选择。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-tabs-icons\" aria-labelledby=\"catalog-tabs-icons-heading\">\n  <div class=\"sample-heading\"><h2 id=\"catalog-tabs-icons-heading\">带图标的页签</h2><button type=\"button\" class=\"btn ghost small\" data-tabs-reset=\"tabs-demo-icons\">重置</button></div>\n  <p class=\"sample-description\">用图标辅助区分页签内容。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-tabs-position\" aria-labelledby=\"catalog-tabs-position-heading\">\n  <div class=\"sample-heading\"><h2 id=\"catalog-tabs-position-heading\">位置</h2><button type=\"button\" class=\"btn ghost small\" data-tabs-reset=\"tabs-demo-position\">重置</button></div>\n  <p class=\"sample-description\">页签可放在内容的上、下、左或右侧。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-tabs-types\" aria-labelledby=\"catalog-tabs-types-heading\">\n  <div class=\"sample-heading\"><h2 id=\"catalog-tabs-types-heading\">不同类型</h2><button type=\"button\" class=\"btn ghost small\" data-tabs-reset=\"tabs-demo-types\">重置</button></div>\n  <p class=\"sample-description\">切换文本、圆角和胶囊三种页签外观。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-tabs-extra\" aria-labelledby=\"catalog-tabs-extra-heading\">\n  <div class=\"sample-heading\"><h2 id=\"catalog-tabs-extra-heading\">附加</h2><button type=\"button\" class=\"btn ghost small\" data-tabs-reset=\"tabs-demo-extra\">重置</button></div>\n  <p class=\"sample-description\">在页签栏末尾放置相关操作。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-tabs-editable\" aria-labelledby=\"catalog-tabs-editable-heading\">\n  <div class=\"sample-heading\"><h2 id=\"catalog-tabs-editable-heading\">动态增减页签</h2><button type=\"button\" class=\"btn ghost small\" data-tabs-reset=\"tabs-demo-editable\">重置</button></div>\n  <p class=\"sample-description\">新增或关闭页签，关闭当前项后切换到相邻项。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-tabs-controlled\" aria-labelledby=\"catalog-tabs-controlled-heading\">\n  <div class=\"sample-heading\"><h2 id=\"catalog-tabs-controlled-heading\">受控模式</h2><button type=\"button\" class=\"btn ghost small\" data-tabs-reset=\"tabs-demo-controlled\">重置</button></div>\n  <p class=\"sample-description\">通过外部控件选择当前页签，状态与页签同步。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-tabs-nested\" aria-labelledby=\"catalog-tabs-nested-heading\">\n  <div class=\"sample-heading\"><h2 id=\"catalog-tabs-nested-heading\">嵌套使用</h2><button type=\"button\" class=\"btn ghost small\" data-tabs-reset=\"tabs-demo-nested\">重置</button></div>\n  <p class=\"sample-description\">外层与内层页签独立切换并保留各自状态。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-tabs-sizes\" aria-labelledby=\"catalog-tabs-sizes-heading\">\n  <div class=\"sample-heading\"><h2 id=\"catalog-tabs-sizes-heading\">不同尺寸</h2><button type=\"button\" class=\"btn ghost small\" data-tabs-reset=\"tabs-demo-sizes\">重置</button></div>\n  <p class=\"sample-description\">对比四种尺寸在不同类型下的效果。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-tabs-header\" aria-labelledby=\"catalog-tabs-header-heading\">\n  <div class=\"sample-heading\"><h2 id=\"catalog-tabs-header-heading\">自定义选项卡头部</h2><button type=\"button\" class=\"btn ghost small\" data-tabs-reset=\"tabs-demo-header\">重置</button></div>\n  <p class=\"sample-description\">页签头部随页面滚动吸顶，内容区域完整展开。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-tabs-draggable\" aria-labelledby=\"catalog-tabs-draggable-heading\">\n  <div class=\"sample-heading\"><h2 id=\"catalog-tabs-draggable-heading\">可拖拽页签</h2><button type=\"button\" class=\"btn ghost small\" data-tabs-reset=\"tabs-demo-draggable\">重置</button></div>\n  <p class=\"sample-description\">拖动页签调整顺序，也可聚焦页签后按 Alt + 左右方向键排序。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-tabs-scroll\" aria-labelledby=\"catalog-tabs-scroll-heading\">\n  <div class=\"sample-heading\"><h2 id=\"catalog-tabs-scroll-heading\">滚动</h2><button type=\"button\" class=\"btn ghost small\" data-tabs-reset=\"tabs-demo-scroll\">重置</button></div>\n  <p class=\"sample-description\">较多页签在页签栏内滚动，内容面板保持展开。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section>\n<section class=\"sample\" id=\"catalog-tabs-scroll-position\" aria-labelledby=\"catalog-tabs-scroll-position-heading\">\n  <div class=\"sample-heading\"><h2 id=\"catalog-tabs-scroll-position-heading\">滚动偏移位置</h2><button type=\"button\" class=\"btn ghost small\" data-tabs-reset=\"tabs-demo-scroll-position\">重置</button></div>\n  <p class=\"sample-description\">选择页签时，将其移动到页签栏的指定位置。</p>\n  <div class=\"sample-card\">\n    <div class=\"sample-stage\"></div>\n    <div class=\"sample-code\"><pre><code></code></pre></div>\n  </div>\n</section></div>",
    "views": [
      [
        "tabs",
        "基本",
        420
      ]
    ]
  }
];
