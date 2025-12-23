import { ColumnDef } from '@tanstack/react-table';
export type TableProps<T> = {
  getData:
    | ((
        pageIndex: number,
        pageSize: number,
        search?: string
      ) => Promise<{ rows: T[]; total: number }>)
    | (() => Promise<T[]>);
  columns: ColumnDef<T, any>[];
  pageSize: number;
  enablePagination?: boolean;
  search?: boolean;
  height?: string;
  width?: string;
  manualPagination?: boolean;
  selectPageSize?: boolean;
};
export type ExpandedState = true | Record<string, boolean>;
type PageSizeOptionType = {
  label: string;
  value: number;
};
export const PageSizeOptions: PageSizeOptionType[] = [
  { label: '20', value: 20 },
  { label: '100', value: 100 },
  { label: '500', value: 500 },
];
