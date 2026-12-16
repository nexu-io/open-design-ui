import { useState } from 'react';
import { Cascader, type CascaderOption } from 'open-design-ui/cascader';

const regionOptions: readonly CascaderOption[] = [
  {
    value: 'zhejiang',
    label: '浙江',
    children: [
      { value: 'hangzhou', label: '杭州' },
      { value: 'ningbo', label: '宁波' },
    ],
  },
  {
    value: 'jiangsu',
    label: '江苏',
    children: [
      { value: 'nanjing', label: '南京' },
      { value: 'suzhou', label: '苏州' },
    ],
  },
];

export function CascaderDemo() {
  const [region, setRegion] = useState('');
  const [keyword, setKeyword] = useState('');

  return (
    <div className="flex flex-wrap items-start gap-4">
      <Cascader
        label="选择城市"
        placeholder="多级地区选择"
        options={regionOptions}
        value={region}
        onValueChange={setRegion}
      />
      <Cascader
        label="关键词搜索"
        mode="search"
        placeholder="输入关键词联想"
        value={keyword}
        onValueChange={setKeyword}
      />
    </div>
  );
}
