import { apiService } from "@/api";
import { toast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import type { AxiosError, AxiosResponse, AxiosRequestConfig } from "axios";

interface SuccessResponse<T = any> {
  message: string;
  data?: T;
}

type ResponseMode = "json" | "blob" | "arraybuffer";

interface UseApiMutationOptions {
  params?: Record<string, any>;
  responseType?: ResponseMode;
  successMessage?: string;
  showSuccessToast?: boolean;
}
/**
 * Return type:
 * - AxiosResponse<any> because we may return SuccessResponse<TJsonData> or Blob or ArrayBuffer
 * - AxiosError for errors
 * - TData is the request body type
 */
export function useApiMutation<TBody = any, TJsonData = any, TPathVars = any>(
  method: "post" | "put" | "delete",
  endpoint: string | ((pathVars?: TPathVars) => string),
  options?: UseApiMutationOptions
) {
  const { params, responseType = "json" } = options ?? {};

  const buildConfig = (): AxiosRequestConfig => {
    if (responseType === "blob" || responseType === "arraybuffer") {
      return { params, responseType: responseType as "blob" | "arraybuffer" };
    }
    return { params };
  };

  return useMutation<
    AxiosResponse<any>,
    AxiosError,
    TBody & { pathVars?: TPathVars }
  >({
    mutationKey: [method, endpoint, params, responseType],
    mutationFn: (data) => {
      const cfg = buildConfig();
      const url =
        typeof endpoint === "function" ? endpoint(data?.pathVars) : endpoint;

      switch (method) {
        case "post":
          return apiService.post(url, data, cfg);
        case "put":
          return apiService.put(url, data, cfg);
        case "delete":
          if ((data as any)?.id) {
            return apiService.delete(`${url}/${(data as any).id}`, cfg);
          }
          return apiService.delete(url, cfg);
        default:
          throw new Error("Unsupported method");
      }
    },
    onSuccess: (response) => {
      if (responseType === "json" && options?.showSuccessToast !== false) {
        const res = response.data as SuccessResponse<TJsonData> | undefined;
        toast({
          variant:"success",
          title: "Success",
          description:
            options?.successMessage ?? res?.message ?? "Operation successful",
        });
      }
    },
    onError: (error) => {
      const msg =
        (error?.response?.data as any)?.message ??
        error.message ??
        "Something went wrong";
      toast({
        variant: "destructive",
        title: "Error",
        description: msg,
      });
    },
  });
}
