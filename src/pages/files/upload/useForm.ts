import type { UploadProps } from "antd";
import { useUploadFile } from "../../../react-query/useFile";

export function useForm() {
  const uploadFile = useUploadFile();

  // customRequest supaya file dikirim lewat fileService.upload (axios) kita sendiri,
  // bukan lewat request bawaan antd yang langsung POST ke `action`.
  const uploadProps: UploadProps = {
    multiple: true,
    showUploadList: { showRemoveIcon: false },
    customRequest: ({ file, onSuccess, onError }) => {
      uploadFile.mutate(file as File, {
        onSuccess: (data) => onSuccess?.(data),
        onError: (error) => onError?.(error as Error),
      });
    },
  };

  return { uploadProps };
}
