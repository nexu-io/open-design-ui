import { Button } from 'open-design-ui/button';
import { Modal } from 'open-design-ui/modal';

export function ModalBasicDemo() {
  return (
    <Modal
      title="Title"
      trigger={<Button type="button" variant="primary">打开对话框</Button>}
    >
      Content of the modal
    </Modal>
  );
}
