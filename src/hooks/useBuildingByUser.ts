import { useGetBuildingByUser } from "@/components/ApiCall/Api";
import { useMemo } from "react";

export const useBuildingsByUser = (userId?: number) => {
  const {
    data: buildingRes,
    isLoading: buildingLoading,
    isPending: buildingPending,
  } = useGetBuildingByUser(!!userId, userId);

  const buildings = useMemo(() => {
    return (buildingRes?.data || []).map((b) => ({
      value: b.id,
      label: b.name,
    }));
  }, [buildingRes]);

  return { buildings, buildingLoading, buildingPending };
};
