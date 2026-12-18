import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import { Checkbox } from 'open-design-ui/checkbox';
import { Form, FormItem } from 'open-design-ui/form';
import { RiEyeLine, RiEyeOffLine } from 'open-design-ui/icons';
import { Input } from 'open-design-ui/input';

const item = { required: true, labelClassName: 'text-text-0', errorClassName: '-mb-6 text-step-12 leading-6' };

export function LoginForm() {
  const [visible, setVisible] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  return (
    <Form
      aria-label="登录表单"
      autoComplete="off"
      layout="horizontal"
      labelWidth={92}
      className="max-w-[500px] gap-x-2 gap-y-6 leading-[22px] font-medium"
      onChange={() => setSubmitted(false)}
      onFormSubmit={() => {
        setVisible(false);
        setSubmitted(true);
      }}
    >
      <FormItem {...item} name="username" label="Username:" errorMessage="请输入用户名">
        <Input pattern=".*\S.*" inputClassName="pl-2 pr-0.5" />
      </FormItem>

      <FormItem {...item} name="password" label="Password:" errorMessage="请输入密码">
        <Input
          type={visible ? 'text' : 'password'}
          inputClassName="pl-2"
          className="[&_[data-slot=input-suffix]]:pr-0.5"
          suffix={
            <Button
              type="button"
              variant="plain"
              aria-label={visible ? '隐藏密码' : '显示密码'}
              className="grid size-8 cursor-pointer place-items-center rounded-(--r2) bg-transparent text-text-0 hover:bg-hover"
              onClick={() => setVisible(!visible)}
            >
              {visible ? <RiEyeLine className="size-4" /> : <RiEyeOffLine className="size-4" />}
            </Button>
          }
        />
      </FormItem>

      <Checkbox defaultChecked className="h-8 justify-self-start sm:col-start-2">
        Remember me
      </Checkbox>

      <div className="flex items-center gap-3 sm:col-start-2">
        <Button
          type="submit"
          variant="plain"
          className="h-8 cursor-pointer rounded-[26px] bg-(--od-neutral-n0) px-2 text-(--od-neutral-n11) transition-colors hover:bg-(--od-neutral-n2) active:bg-(--od-neutral-n3)"
        >
          Submit
        </Button>
        <span role="status" className="text-step-13 text-success">{submitted && '表单校验通过'}</span>
      </div>
    </Form>
  );
}
