import { Upload, type UploadFile } from 'open-design-ui/upload';

const initialFiles: UploadFile[] = [
  {
    uid: 'brand-guide',
    name: 'brand-guide.pdf',
    percent: 92,
    status: 'uploading',
  },
];

export function UploadDraggerDemo() {
  return (
    <div className="mx-auto w-full max-w-[440px]">
      <Upload
        variant="dragger"
        accept=".png,.jpg,.jpeg,.pdf"
        multiple
        maxSize={10 * 1024 * 1024}
        defaultFileList={initialFiles}
      />
    </div>
  );
}
