import { InboxOutlined } from "@ant-design/icons";
import { Upload } from "antd";
import { useForm } from "./useForm";

const { Dragger } = Upload;

function UploadPage() {
  const { uploadProps } = useForm();

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Upload</h1>

      <Dragger {...uploadProps}>
        <p className="ant-upload-drag-icon">
          <InboxOutlined />
        </p>
        <p className="ant-upload-text">Klik atau seret file ke sini untuk upload</p>
      </Dragger>
    </div>
  );
}

export default UploadPage;
