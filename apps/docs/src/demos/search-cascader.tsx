import { Cascader } from 'open-design-ui/cascader';

export function SearchCascader() {
  return (
    <div className="flex flex-wrap gap-4">
      <Cascader mode="search" label="搜索关键词" placeholder="input here" />
      <Cascader mode="compact" label="紧凑搜索" placeholder="input here" />
    </div>
  );
}
