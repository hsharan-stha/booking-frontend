import {
  FileText,
  FileImage,
  FileSpreadsheet,
  FileArchive,
  File,
} from "lucide-react";

export type FileType =
  | "pdf"
  | "doc"
  | "excel"
  | "image"
  | "zip"
  | "unknown";

export const getFileType = (filename: string): FileType => {
  const ext = filename.split(".").pop()?.toLowerCase();

  if (!ext) return "unknown";

  if (["png", "jpg", "jpeg", "webp"].includes(ext)) return "image";
  if (ext === "pdf") return "pdf";
  if (["doc", "docx", "dotx"].includes(ext)) return "doc";
  if (["xls", "xlsx"].includes(ext)) return "excel";
  if (["zip", "rar"].includes(ext)) return "zip";

  return "unknown";
};

export const fileTypeConfig: Record<
  FileType,
  {
    icon: React.ElementType;
    label: string;
    color: string;
  }
> = {
  pdf: {
    icon: FileText,
    label: "PDF",
    color: "text-red-500",
  },
  doc: {
    icon: FileText,
    label: "DOC",
    color: "text-blue-500",
  },
  excel: {
    icon: FileSpreadsheet,
    label: "XLS",
    color: "text-green-500",
  },
  image: {
    icon: FileImage,
    label: "IMG",
    color: "text-purple-500",
  },
  zip: {
    icon: FileArchive,
    label: "ZIP",
    color: "text-yellow-500",
  },
  unknown: {
    icon: File,
    label: "FILE",
    color: "text-gray-400",
  },
};
