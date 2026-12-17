import { useState } from 'react';
import { Field } from '@base-ui/react/field';
import { Form } from '@base-ui/react/form';
import { Button } from 'open-design-ui/button';
import { Checkbox } from 'open-design-ui/checkbox';
import { RiEyeLine, RiEyeOffLine } from 'open-design-ui/icons';

const field = 'grid gap-y-1 sm:col-span-2 sm:grid-cols-subgrid';
const label = 'self-center sm:pr-2 sm:text-right';
const input = 'block h-8 w-full rounded-(--r3) border border-outline-border bg-(--od-bg) pl-2 text-step-13 leading-tight font-normal text-text-0 outline-none ring-outline-border focus:ring-1 data-invalid:border-(color:--Error) data-invalid:ring-(color:--Error)';
const error = 'absolute top-full left-0 text-step-12 leading-6 text-(color:--Error)';

export function LoginForm() {
  const [visible, setVisible] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  return (
    <Form
      aria-label="登录表单"
      autoComplete="off"
      className="grid w-full max-w-[500px] grid-cols-1 gap-y-6 font-sans text-step-14 leading-[22px] font-medium text-text-0 sm:grid-cols-[100px_minmax(0,1fr)]"
      onChange={() => setSubmitted(false)}
      onFormSubmit={() => {
        setVisible(false);
        setSubmitted(true);
      }}
    >
      <Field.Root className={field}>
        <Field.Label className={label}>
          <span aria-hidden="true" className="text-(color:--Error)">* </span>Username:
        </Field.Label>
        <div className="relative">
          <Field.Control required pattern=".*\S.*" className={`${input} pr-0.5`} />
          <Field.Error className={error}>请输入用户名</Field.Error>
        </div>
      </Field.Root>

      <Field.Root className={field}>
        <Field.Label className={label}>
          <span aria-hidden="true" className="text-(color:--Error)">* </span>Password:
        </Field.Label>
        <div className="relative">
          <Field.Control required type={visible ? 'text' : 'password'} className={`${input} pr-[34px]`} />
          <Button
            type="button"
            variant="plain"
            aria-label={visible ? '隐藏密码' : '显示密码'}
            className="absolute top-1/2 right-[3px] grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-(--r2) bg-transparent text-(color:--N10) hover:bg-hover"
            onClick={() => setVisible(!visible)}
          >
            {visible ? <RiEyeLine className="size-4" /> : <RiEyeOffLine className="size-4" />}
          </Button>
          <Field.Error className={error}>请输入密码</Field.Error>
        </div>
      </Field.Root>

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
