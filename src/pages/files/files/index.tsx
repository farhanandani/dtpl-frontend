import { useState } from "react";
import { DeleteOutlined, DownloadOutlined, EyeOutlined } from "@ant-design/icons";
import { Button, Popconfirm, Tooltip } from "antd";
import type { TableColumnsType } from "antd";
import FilePreviewModal from "./FilePreviewModal";
import { useDeleteFile, useGetFiles } from "../../../react-query/useFile";
import type { FileListItem } from "../../../service/file/model";
import { ResponsiveTable } from "../../../components/ResponsiveTable";

// Backend kirim size dalam bytes (bentuk string), tampilkan dalam format yang enak dibaca.
function formatSize(bytes: string) {
  const size = Number(bytes);
  if (!size) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(size) / Math.log(1024));
  return `${(size / 1024 ** i).toFixed(1)} ${units[i]}`;
}

function FilesPage() {
  const [page, setPage] = useState(1);
  const [previewFile, setPreviewFile] = useState<FileListItem | null>(null);
  const filesQuery = useGetFiles({ page, limit: 10 });
  const deleteFile = useDeleteFile();

  const columns: TableColumnsType<FileListItem> = [
    {
      title: "Nama File",
      dataIndex: "originalFileName",
    },
    {
      title: "Tipe",
      dataIndex: "mimeType",
    },
    {
      title: "Ukuran",
      dataIndex: "size",
      render: formatSize,
    },
    {
      title: "Aksi",
      fixed: "right",
      width: 110,
      render: (_, file) => (
        <div className="flex gap-1">
          <Tooltip title="Lihat">
            <Button size="small" icon={<EyeOutlined />} onClick={() => setPreviewFile(file)} />
          </Tooltip>
          <Tooltip title="Unduh">
            <Button size="small" icon={<DownloadOutlined />} href={file.downloadUrl} target="_blank" rel="noopener noreferrer" />
          </Tooltip>
          <Popconfirm title="Hapus file ini?" onConfirm={() => deleteFile.mutate(file.id)}>
            <Tooltip title="Hapus">
              <Button size="small" danger icon={<DeleteOutlined />} loading={deleteFile.isPending} />
            </Tooltip>
          </Popconfirm>
        </div>
      ),
    },
  ];

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Files</h1>

      <ResponsiveTable
        rowKey="id"
        columns={columns}
        dataSource={filesQuery.data?.items}
        loading={filesQuery.isLoading}
        scroll={{ x: "max-content" }}
        pagination={{
          current: page,
          pageSize: 10,
          total: filesQuery.data?.meta.total,
          onChange: setPage,
        }}
      />

      <FilePreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />
    </div>
  );
}

export default FilesPage;
