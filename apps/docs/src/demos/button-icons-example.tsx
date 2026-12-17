import { useState, useRef, useEffect } from 'react';
import { Button } from 'open-design-ui/button';
import { RiAddLine, RiArrowDownSLine, RiLoader4Line, RiHome5Line } from 'open-design-ui/icons';
import { Dropdown, DropdownTrigger, DropdownContent, DropdownItem } from 'open-design-ui/dropdown';

export function ButtonIconsExample() {
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState('点击按钮、下拉菜单或加载按钮体验交互。');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  const triggerLoading = () => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    setLoading(true);
    setFeedback('正在加载…');
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setLoading(false);
      setFeedback('加载完成（演示）。');
    }, 900);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button
          type="button"
          variant="outline"
          className="h-9 gap-1 px-(--Spacing-7)"
          icon={<RiAddLine size={16} />}
          onClick={() => setFeedback('已点击「新建项目」。')}
        >
          新建项目
        </Button>

        <Dropdown>
          <DropdownTrigger
            render={
              <Button
                type="button"
                variant="outline"
                className="h-[38px] md:h-[38px] gap-1 px-(--Spacing-7) [&>svg]:transition-transform data-[popup-open]:[&>svg]:rotate-180"
              />
            }
          >
            <span>新建选项</span>
            <RiArrowDownSLine size={16} />
          </DropdownTrigger>
          <DropdownContent placement="bottom-start">
            <DropdownItem onClick={() => setFeedback('已选择「空白项目」。')}>空白项目</DropdownItem>
            <DropdownItem onClick={() => setFeedback('已选择「从模板创建」。')}>从模板创建</DropdownItem>
          </DropdownContent>
        </Dropdown>

        <Button
          type="button"
          variant="outline"
          className="h-9 gap-1 px-(--Spacing-7)"
          loading={loading}
          icon={<RiLoader4Line size={16} />}
          onClick={triggerLoading}
        >
          {loading ? '加载中…' : '加载按钮'}
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="lg"
          aria-label="首页"
          icon={<RiHome5Line size={18} />}
          onClick={() => setFeedback('已点击「首页」。')}
        />

        <Button
          type="button"
          variant="outline"
          aria-label="添加"
          icon={<RiAddLine size={16} />}
          onClick={() => setFeedback('已点击「添加」。')}
        />
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {feedback}
      </p>
    </div>
  );
}
