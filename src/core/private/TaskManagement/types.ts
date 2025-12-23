export type TaskPriority = "HIGH" | "MEDIUM" | "LOW";

export interface TaskRequest {
  title: string;
  description: string;
  assignedTo: number | undefined;
  buildingId: number | null;
  taskStatusId: number | null;
  priority?: TaskPriority;
  file: File[] | null;
}
export interface AttachmentResponse {
  id: number;
  taskId: number;
  title: string;
}

export interface CommentResponse {
  id: number;
  message: string;
  taskId: number;
  messageFrom: number;
  messageFromName?: string;
  messageTo: number;
  parentId: number | null;
  replies?: CommentResponse[];
}

export interface TaskResponse {
  limit: number;
  page: number;
  total: number;
  data: TaskResponseData[];
}

export interface TaskResponseData {
  id: number;
  title: string;
  description: string;
  assignedTo: number | null;
  buildingId: number | null;
  taskStatusId: number | null;
  priority?: TaskPriority;
  createdBy: number;
  assignedEmail: string | null;
  assignedFirstName: string | null;
  assignedMiddleName: string | null;
  assignedLastName: string | null;
  creatorFirstName: string | null;
  creatorMiddleName: string | null;
  creatorLastName: string | null;
  creatorEmail: string | null;
  buildingName: string | null;
  statusName: string | null;
  attachmentResponsePojoList: AttachmentResponse[];
  commentResponsePojoList: CommentResponse[];
}

export interface Comment {
  id?: number;
  message: string;
  taskId: number;
  messageTo: number | null;
  parentId?: number;
}

export interface Column {
  id: number;
  title: string;
  order: number;
}

export interface TaskStatus {
  id: number;
  name: string;
  categoryId?: number | null;
  categoryName?: string | null;
  sortingNumber?: number | null;
}

export interface Board {
  id: number;
  name: string;
  description?: string;
  createdAt?: string;
}

export type TaskFilterForm = {
  search: string;
  assignedTo?: number;
  buildingId?: number;
};
