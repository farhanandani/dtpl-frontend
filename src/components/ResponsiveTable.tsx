import { isValidElement, useState, type ReactNode } from "react";
import { Empty, Pagination, Spin, Table } from "antd";
import type { TableColumnType, TableProps } from "antd";
import { useIsMobile } from "../hooks/useIsMobile";

// Teks judul kolom, juga saat judulnya dibungkus komponen (mis. <ColumnTitle>Email</ColumnTitle>).
function titleText(title: unknown): string {
  if (typeof title === "string" || typeof title === "number") return String(title);
  if (isValidElement<{ children?: ReactNode }>(title)) return titleText(title.props.children);
  return "";
}

// Kolom aksi dikenali dari judulnya dan ditaruh di kaki kartu.
const isActionColumn = <T,>(column: TableColumnType<T>) => titleText(column.title).toLowerCase() === "aksi";

function cellOf<T>(column: TableColumnType<T>, record: T, index: number): ReactNode {
  const dataIndex = column.dataIndex;
  const value =
    dataIndex === undefined
      ? undefined
      : Array.isArray(dataIndex)
        ? dataIndex.reduce<unknown>((current, key) => (current as Record<string, unknown> | undefined)?.[key as string], record)
        : (record as Record<string, unknown>)[dataIndex as string];
  if (column.render) return column.render(value, record, index) as ReactNode;
  return value as ReactNode;
}

function keyOf<T>(rowKey: TableProps<T>["rowKey"], record: T, index: number): React.Key {
  if (typeof rowKey === "function") return rowKey(record, index);
  if (typeof rowKey === "string") return (record as Record<string, React.Key>)[rowKey];
  return index;
}

// Di HP tiap baris jadi kartu: kolom pertama sebagai judul, kolom lain sebagai pasangan label-nilai,
// dan kolom "Aksi" di kaki kartu. Di layar lebar tetap tabel antd biasa.
export function ResponsiveTable<T extends object>(props: TableProps<T>) {
  const isMobile = useIsMobile();
  const [localPage, setLocalPage] = useState(1);

  if (!isMobile) return <Table<T> {...props} />;

  // `summary` (baris total) tidak ditampilkan di kartu; halaman yang memakainya sudah punya ringkasan sendiri.
  const { columns = [], dataSource = [], rowKey, loading, locale, pagination } = props;
  const leafColumns = columns.filter((column): column is TableColumnType<T> => !("children" in column) && !column.hidden);
  const [titleColumn, ...rest] = leafColumns.filter((column) => !isActionColumn(column));
  const actionColumn = leafColumns.find(isActionColumn);

  // Paginasi server (ada `total`) memakai halaman dari props; selain itu dipotong di sini.
  const paginationConfig = pagination === false ? null : (pagination ?? {});
  const pageSize = paginationConfig?.pageSize ?? 10;
  const serverSide = paginationConfig?.total !== undefined && paginationConfig.current !== undefined;
  const page = serverSide ? paginationConfig!.current! : localPage;
  const rows = paginationConfig && !serverSide ? dataSource.slice((page - 1) * pageSize, page * pageSize) : dataSource;
  const total = serverSide ? paginationConfig!.total! : dataSource.length;
  const offset = paginationConfig && !serverSide ? (page - 1) * pageSize : 0;

  const isLoading = typeof loading === "object" ? loading.spinning : loading;
  const emptyText = typeof locale?.emptyText === "function" ? locale.emptyText() : locale?.emptyText;

  return (
    <Spin spinning={Boolean(isLoading)}>
      {rows.length === 0 ? (
        <div className="rounded-2xl border border-garis bg-white py-6">
          {isValidElement(emptyText) ? emptyText : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={emptyText ?? "Belum ada data"} />}
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {rows.map((record, rowIndex) => {
            const index = offset + rowIndex;
            return (
              <li key={keyOf(rowKey, record, index)} className="rounded-2xl border border-garis bg-white px-4 py-3.5">
                {titleColumn && <div className="font-display text-base font-extrabold text-tinta">{cellOf(titleColumn, record, index)}</div>}
                {rest.length > 0 && (
                  <dl className="mt-2 grid grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-sm">
                    {rest.map((column, columnIndex) => (
                      <div key={String(column.key ?? column.dataIndex ?? columnIndex)} className="contents">
                        <dt className="text-tanah">{titleText(column.title) || (column.title as ReactNode)}</dt>
                        <dd className="min-w-0 break-words text-tinta">{cellOf(column, record, index) ?? "-"}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {actionColumn && (
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-garis pt-3 [&_.ant-space]:flex-wrap">{cellOf(actionColumn, record, index)}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {paginationConfig && total > pageSize && (
        <Pagination
          className="mt-4 flex justify-center"
          simple
          current={page}
          pageSize={pageSize}
          total={total}
          onChange={(next, size) => (serverSide ? paginationConfig.onChange?.(next, size) : setLocalPage(next))}
        />
      )}
    </Spin>
  );
}
