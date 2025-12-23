import { useGetStaff } from "@/components/ApiCall/Api";
import { useMemo } from "react";

export const useEmployeeList = () => {
  const { data, refetch: refetchEmployeeList } = useGetStaff();

  const employeeList = useMemo(() => {
    return (data?.data || []).map((emp) => ({
      value: Number(emp.id),
      label: `${emp.firstName}-${emp.lastName}`,
    }));
  }, [data]);

  return { employeeList, refetchEmployeeList };
};
