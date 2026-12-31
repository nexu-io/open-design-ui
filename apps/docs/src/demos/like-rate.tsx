import { useState } from 'react';
import { Rate } from 'open-design-ui/rate';
import { RiThumbUpFill, RiThumbUpLine } from 'open-design-ui/icons';

export function LikeRate() {
  const [value, setValue] = useState(0);
  const liked = value > 0;

  return (
    <div className="inline-flex items-center gap-2 font-sans">
      <Rate
        count={1}
        value={value}
        onChange={setValue}
        className="[&_[data-state=empty]_svg]:text-text-2"
        character={liked ? <RiThumbUpFill size={24} /> : <RiThumbUpLine size={24} />}
        labels={{ group: '点赞', star: () => (liked ? '取消点赞' : '点赞') }}
      />
      <span className="text-step-13 text-text-1">{liked ? '已点赞' : '点赞'}</span>
    </div>
  );
}
