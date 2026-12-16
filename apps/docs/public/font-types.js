export const fontTypes=[
 {name:'Regular',label:'常规',weight:400,file:'AlbertSans-Regular.ttf',use:'正文、说明与长段文字'},
 {name:'Medium',label:'中等',weight:500,file:'AlbertSans-Medium.ttf',use:'按钮、标签与重点信息'},
 {name:'SemiBold',label:'半粗',weight:600,file:'AlbertSans-SemiBold.ttf',use:'标题、列表标题与强调内容'}
];
export const defaultFontSample='Aa Bb Cc 0123456789';
export const fontFamilies={
 product:{label:'产品字体',name:'Albert Sans',sampleClass:'font-product',defaultSample:defaultFontSample,stylesheet:'albert-sans.css',description:'三种字重。西文使用提供的字体文件，中文由系统字体呈现。',types:fontTypes},
 numeric:{label:'数字字体',name:'JetBrains Mono',sampleClass:'font-numeric',defaultSample:'0123456789',stylesheet:'jetbrains-mono.css',description:'中等字重 500。等宽数字适用于金额、统计数据与编号。',types:[{name:'Medium',label:'中等',weight:500,file:'JetBrainsMono-Medium.ttf',use:'金额、统计数据与编号'}]},
 campaign:{label:'活动运营字体',name:'DM Serif Text',sampleClass:'font-campaign',defaultSample:'Make Every Moment Matter.',stylesheet:'dm-serif-text.css',description:'常规字重 400。衬线西文字体，用于活动标题与运营视觉；中文由系统衬线字体呈现。',types:[{name:'Regular',label:'常规',weight:400,file:'DMSerifText-Regular.ttf',use:'活动标题、运营海报与专题视觉'}]}
};
export function fontUsage(weight,familyId='product'){const family=fontFamilies[familyId];return `font-family: "${family.name}", ${familyId==='numeric'?'ui-monospace, monospace':familyId==='campaign'?'Georgia, "Songti SC", serif':'"PingFang SC", "Microsoft YaHei", sans-serif'};\nfont-weight: ${weight};\nfont-style: normal;${familyId==='numeric'?'\nfont-variant-numeric: tabular-nums;':''}`;}
export function fontFaceCSS(familyId='product'){const family=fontFamilies[familyId];return family.types.map(f=>`@font-face {\n  font-family: "${family.name}";\n  src: url("./${f.file}") format("truetype");\n  font-weight: ${f.weight};\n  font-style: normal;\n  font-display: swap;\n}`).join('\n\n')+'\n';}
