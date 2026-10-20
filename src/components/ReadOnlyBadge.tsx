import { LockOutlined } from "@ant-design/icons";
import { Tag } from "antd";

export function ReadOnlyBadge() {
  return (
    <Tag color="gold" icon={<LockOutlined />} className="m-0">
      Mode baca saja (Kepala Dapur)
    </Tag>
  );
}
