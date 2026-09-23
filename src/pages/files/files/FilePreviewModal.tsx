import { Image, Modal } from "antd";
import type { FileListItem } from "../../../service/file/model";

interface FilePreviewModalProps {
  file: FileListItem | null;
  onClose: () => void;
}

function FilePreviewModal({ file, onClose }: FilePreviewModalProps) {
  const isImage = file?.mimeType.startsWith("image/");

  return (
    <Modal open={!!file} onCancel={onClose} footer={null} title={file?.originalFileName} width={800}>
      {file &&
        (isImage ? (
          <Image key={file.id} src={file.viewUrl} alt={file.originalFileName} style={{ width: "100%" }} />
        ) : (
          <object key={file.id} data={file.viewUrl} type={file.mimeType} width="100%" height={600}>
            <p>
              Tidak dapat menampilkan pratinjau.{" "}
              <a href={file.viewUrl} target="_blank" rel="noopener noreferrer">
                Buka di tab baru
              </a>
            </p>
          </object>
        ))}
    </Modal>
  );
}

export default FilePreviewModal;
