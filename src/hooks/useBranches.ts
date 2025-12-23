import { useApiGet } from "@/components/ApiCall/ApiGet";
import { useMemo } from "react";

type BranchOption = { value: number; label: string };
export interface BranchResponse {
  id: number;
  name: string;
  address: string;
}

export interface BranchResponseBody {
  data: BranchResponse[];
  statusCode: number;
  message: string;
}

export const useBranches = (): {
  branches: BranchOption[];
  branchLoading: boolean;
  branchPending: boolean;
} => {
  const {
    data,
    isPending: branchPending,
    isLoading: branchLoading,
  } = useApiGet<{ data: BranchResponse[] }>("api/building/get-all", {
    retry: 1,
  });

  const branches = useMemo(() => {
    return (data?.data || []).map((branch) => ({
      value: Number(branch.id),
      label: `${branch.name}-${branch.address}`,
    }));
  }, [data]);

  return { branches, branchLoading, branchPending };
};
