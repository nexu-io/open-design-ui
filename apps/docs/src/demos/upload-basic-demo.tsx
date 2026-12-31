import { Upload } from 'open-design-ui/upload';

export function UploadBasicDemo() {
  return (
    <div className="mx-auto flex w-full max-w-[440px] flex-wrap items-start gap-4">
      <Upload variant="button" multiple className="w-auto">
        Click to Upload
      </Upload>
      <Upload
        variant="plus"
        plusShape="circle"
        multiple
        className="w-auto"
        labels={{ plus: '点击加号上传文件' }}
      />
      <Upload
        variant="plus"
        plusShape="card"
        accept="image/*"
        multiple
        className="w-auto"
        labels={{ plus: '上传图片' }}
      >
        上传
      </Upload>
    </div>
  );
}
