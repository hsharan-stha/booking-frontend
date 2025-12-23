import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useEffect, useRef, useState } from "react";
import { useDraggable } from "@dnd-kit/core";
import { useTaskBoardContext } from "@/components/ContextApi/TaskBoardContext";
import {
  AttachmentResponse,
  Comment,
  CommentResponse,
  TaskResponseData,
  TaskPriority,
} from "./types";
import {
  useAddComment,
  useDownloadAttachment,
  useEditComment,
} from "@/components/ApiCall/Api";
import {
  ChevronDown,
  ChevronUp,
  Download,
  Edit2,
  Eye,
  GripVertical,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEmployeeList } from "@/hooks/useEmployeeList";
import { Input } from "@/components/ui/input";
import { downloadBlobResponse } from "@/helper/downloadBlobResponse copy";
import { Badge } from "@/components/ui/badge";
import { fileTypeConfig, getFileType } from "@/utility/fileType";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface CommentTreeProps {
  comments: CommentResponse[];
  onReply: (comment: CommentResponse, replyText: string) => void;
  taskId: number;
}
interface CommentNodeProps {
  comment: CommentResponse;
  onReply: (comment: CommentResponse, replyText: string) => void;
  taskId: number;
}

const CommentTree = ({ comments, onReply, taskId }: CommentTreeProps) => {
  return (
    <div className="space-y-4">
      {comments.map((c) => (
        <CommentNode key={c.id} comment={c} onReply={onReply} taskId={taskId} />
      ))}
    </div>
  );
};

const CommentNode = ({ comment, onReply, taskId }: CommentNodeProps) => {
  const [replyText, setReplyText] = useState("");
  const [editText, setEditText] = useState("");
  const [showReply, setShowReply] = useState(false);
  const [editComment, setEditComment] = useState(false);
  const editInputRef = useRef<HTMLInputElement>(null);
  const replyInputRef = useRef<HTMLTextAreaElement>(null);

  const editCommentMutate = useEditComment(comment.id);
  const { refetchTasks } = useTaskBoardContext();

  useEffect(() => {
    if (editComment && editInputRef.current) editInputRef.current.focus();
  }, [editComment]);

  useEffect(() => {
    if (showReply && replyInputRef.current) replyInputRef.current.focus();
  }, [showReply]);

  const handleEditComment = (comment: CommentResponse, editText: string) => {
    // console.log(comment);
    const body = {
      message: editText,
      taskId: taskId,
      messageFrom: comment.messageFrom,
      messageTo: comment.messageTo,
      parentId: comment.parentId ?? null,
    };

    editCommentMutate.mutate(body, {
      onSuccess: () => {
        refetchTasks();
        setEditComment(false);
      },
    });
  };

  return (
    <div className="border-l pl-3">
      <div className="flex items-start gap-2">
        <Avatar className="h-7 w-7">
          <AvatarFallback>{comment.messageFromName?.[0]}</AvatarFallback>
        </Avatar>

        <div className="bg-gray-100 p-2 rounded-lg w-full">
          <p className="text-xs font-semibold">{comment.messageFromName}</p>
          {!editComment ? (
            <p className="text-sm">{comment.message}</p>
          ) : (
            <Input
              ref={editInputRef}
              value={editText ?? comment.message}
              onChange={(e) => setEditText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleEditComment(comment, editText || comment.message);
                }
                if (e.key === "Escape") {
                  setEditComment(false);
                  setEditText("");
                }
              }}
              className="h-6 text-xs"
            />
          )}

          <div className="mt-1 flex items-center gap-3 text-xs">
            <button
              className="text-blue-600 hover:underline"
              onClick={() => setShowReply(!showReply)}
            >
              Reply
            </button>

            {!editComment ? (
              <button
                className="text-blue-600 hover:underline"
                onClick={() => {
                  setEditText(comment.message);
                  setEditComment(true);
                }}
              >
                Edit
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  className="text-green-600 hover:underline"
                  onClick={() => handleEditComment(comment, editText || comment.message)}
                >
                  Save
                </button>
                <button
                  className="text-gray-500 hover:underline"
                  onClick={() => {
                    setEditComment(false);
                    setEditText("");
                  }}
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          {showReply && (
            <div className="mt-2">
              <Textarea
                ref={replyInputRef}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a reply..."
                className="text-xs"
              />
              <Button
                size="sm"
                className="mt-1 h-6 text-xs"
                onClick={() => {
                  onReply(comment, replyText);
                  setReplyText("");
                  setShowReply(false);
                }}
              >
                Reply
              </Button>
            </div>
          )}
        </div>
      </div>

      {(comment?.replies?.length ?? 0) > 0 && (
        <div className="ml-6 mt-2 space-y-2">
          {(comment?.replies ?? [])?.map((r) => (
            <CommentNode
              key={r.id}
              comment={r}
              onReply={onReply}
              taskId={taskId}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const TaskCard = ({ task }: { task: TaskResponseData }) => {
  const [commentText, setCommentText] = useState<string>("");
  const [comments, setComments] = useState<CommentResponse[]>([]);
  const [downloadFile, setDownloadFile] = useState<string | null>(null);
  const [previewFile, setPreviewFile] = useState<AttachmentResponse | null>(
    null
  );
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showFullDesc, setShowFullDesc] = useState<boolean>(false);

  // Get priority badge styling
  const getPriorityBadgeStyle = (priority?: TaskPriority) => {
    switch (priority) {
      case "HIGH":
        return "bg-red-100 text-red-800 border-red-300 dark:bg-red-900/20 dark:text-red-400";
      case "MEDIUM":
        return "bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900/20 dark:text-yellow-400";
      case "LOW":
        return "bg-green-100 text-green-800 border-green-300 dark:bg-green-900/20 dark:text-green-400";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300 dark:bg-gray-900/20 dark:text-gray-400";
    }
  };

  const getPriorityLabel = (priority?: TaskPriority) => {
    switch (priority) {
      case "HIGH":
        return "High";
      case "MEDIUM":
        return "Medium";
      case "LOW":
        return "Low";
      default:
        return "Medium";
    }
  };

  const { refetchTasks, openEditTask, taskStatuses, handleDragEndApi } = useTaskBoardContext();
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: task.id,
  });
  const { employeeList } = useEmployeeList();
  const addCommentMutate = useAddComment();
  const { data } = useDownloadAttachment(
    task.id,
    downloadFile || previewFile?.title || "",
    !!(downloadFile || previewFile)
  );

  useEffect(() => {
    if (!data) return;

    if (previewFile) {
      const url = URL.createObjectURL(data);
      setPreviewUrl(url);
    }

    if (downloadFile) {
      downloadBlobResponse(data, downloadFile);
      setDownloadFile(null);
    }
  }, [data, previewFile, downloadFile]);

  const handleDownloadAttachment = (file: AttachmentResponse) => {
    const type = getFileType(file.title);
    if (type === "image") {
      setPreviewFile(file);
    } else {
      setDownloadFile(file.title);
    }
  };

  useEffect(() => {
    if (!employeeList.length) return;

    const mappedComments = (list: CommentResponse[]): CommentResponse[] =>
      list.map((c) => ({
        id: c.id,
        message: c.message,
        taskId: c.taskId,
        messageFrom: c.messageFrom,
        messageFromName:
          employeeList.find((e) => e.value === c.messageFrom)?.label ||
          "Unknown",
        messageTo: c.messageTo,
        parentId: c.parentId,
        replies: mappedComments(c.replies || []),
      }));

    setComments(mappedComments(task.commentResponsePojoList || []));
  }, [employeeList, task.commentResponsePojoList]);

  const addComment = () => {
    if (!commentText.trim()) return;
    const newCommentBody: Comment = {
      message: commentText,
      taskId: task.id,
      messageTo: task.assignedTo,
    };
    addCommentMutate.mutate(newCommentBody, {
      onSuccess: () => {
        refetchTasks();
      },
    });
    setCommentText("");
  };

  const addReply = (comment: CommentResponse, replyText: string) => {
    // console.log(comment);
    const replyBody: Comment = {
      message: replyText,
      taskId: task.id,
      messageTo: comment.messageFrom,
      parentId: comment.id,
    };
    addCommentMutate.mutate(replyBody, {
      onSuccess: () => refetchTasks(),
    });
  };

  // Don't apply transform when dragging - let DragOverlay handle it
  const style: React.CSSProperties | undefined = undefined;
  return (
    <>
      <Card
        ref={setNodeRef}
        style={style}
        className={`shadow-sm border rounded-xl bg-gradient-card overflow-hidden transition-opacity duration-200 ${
          isDragging ? "opacity-30" : "opacity-100"
        }`}
      >
        <CardHeader className="px-4 py-2 relative">
          <div className="flex justify-between">
            <GripVertical
              {...attributes}
              {...listeners}
              className="cursor-grab active:cursor-grabbing touch-none"
              size={16}
            />
            <Edit2
              size={14}
              onClick={(e) => {
                e.stopPropagation();
                openEditTask(task);
              }}
              className="cursor-pointer"
            />
          </div>
          <CardTitle className="text-[16px] font-semibold flex justify-between">
            <p>
              {task.id}. {task.title}
            </p>
          </CardTitle>
          <div className="absolute top-1/2 right-4 flex items-center gap-2">
            {task.priority && (
              <Badge
                variant="outline"
                className={`text-xs py-0.5 px-2 shadow-lg border ${getPriorityBadgeStyle(task.priority)}`}
              >
                {getPriorityLabel(task.priority)}
              </Badge>
            )}
            <Badge
              variant="outline"
              className="text-xs py-0.5 px-3 shadow-lg"
            >
              {task.buildingName}
            </Badge>
          </div>

          <div className="flex flex-col justify-center text-gray-600 mt-1">
            {/* Assigned To */}

            <span className="text-xs">
              <strong className="text-sm">To:</strong>{" "}
              {`${task.assignedFirstName} ${task.assignedLastName}` || "—"}
            </span>

            <span className="text-xs">
              <strong className="text-sm">By:</strong>{" "}
              {`${task.creatorFirstName} ${task.creatorLastName}` || "—"}
            </span>

            {/* Task Status */}
            <div className="mt-2">
              <span className="text-xs">
                <strong className="text-sm">Status:</strong>
              </span>
              <Select
                value={task.taskStatusId?.toString() || ""}
                onValueChange={(value) => {
                  const newStatusId = Number(value);
                  if (newStatusId !== task.taskStatusId) {
                    handleDragEndApi(task.id, newStatusId);
                  }
                }}
              >
                <SelectTrigger 
                  className="h-7 text-xs mt-1"
                  onClick={(e) => e.stopPropagation()}
                  onMouseDown={(e) => e.stopPropagation()}
                >
                  <SelectValue placeholder="Select status">
                    {task.statusName || "No status"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent onClick={(e) => e.stopPropagation()}>
                  {taskStatuses.map((status) => (
                    <SelectItem 
                      key={status.id} 
                      value={status.id.toString()}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {status.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent 
          className="px-4 pb-4 text-sm"
          style={{ cursor: "grab" }}
        >
          <div className="mb-4">
            <div
              className={`overflow-hidden transition-[max-height] duration-300 ease-in-out ${
                showFullDesc ? "max-h-[500px]" : "max-h-24"
              }`}
            >
              <p className={`text-sm ${showFullDesc ? "" : "line-clamp-4"}`}>
                {task.description}
              </p>
            </div>

            {task.description?.length > 150 && (
              <Button
                onClick={() => setShowFullDesc((prev) => !prev)}
                variant="link"
                className="h-auto p-0 mt-1 flex items-center gap-1 text-xs"
              >
                {showFullDesc ? "See less" : "See more"}
                {showFullDesc ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </Button>
            )}
          </div>

          <div className="space-y-2 mt-4">
            <h4 className="font-semibold text-sm">Attachments</h4>

            {task.attachmentResponsePojoList.length === 0 ? (
              <p className="text-xs text-muted-foreground">No attachments</p>
            ) : (
              <div className="grid grid-cols-3 gap-3">
                {task.attachmentResponsePojoList.map((attach) => {
                  const type = getFileType(attach.title);
                  const FileIcon = fileTypeConfig[type].icon;

                  return (
                    <div
                      key={attach.id}
                      onClick={() => handleDownloadAttachment(attach)}
                      className="relative cursor-pointer rounded-lg border bg-white p-2 shadow-sm hover:shadow-md transition"
                    >
                      <div className="absolute top-1 right-1 rounded-md bg-white/80 p-1 hover:bg-white">
                        {type === "image" ? (
                          <Eye size={12} />
                        ) : (
                          <Download size={12} />
                        )}
                      </div>
                      <p className="truncate text-[10px] font-medium pr-3">
                        {attach.title}
                      </p>

                      {/* Icon box */}
                      <div className="flex flex-col items-center justify-center rounded-md border bg-gray-50 py-2">
                        <FileIcon
                          className={`h-6 w-6 ${fileTypeConfig[type].color}`}
                        />
                        <span className="mt-1 text-[10px] font-semibold text-gray-600">
                          {fileTypeConfig[type].label}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Comments */}
          <div className="space-y-4 mt-2">
            <h4 className="font-semibold text-sm">Comments</h4>

            {task.commentResponsePojoList.length > 0 && (
              <div className="max-h-72 overflow-y-auto pr-1 py-2 bg-white/80 comment-scrollbar">
                <CommentTree
                  comments={comments}
                  onReply={addReply}
                  taskId={task.id}
                />
              </div>
            )}

            <div>
              <Textarea
                placeholder="Write a comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="text-sm"
              />
              <Button
                size="sm"
                variant="outline"
                className="mt-1 border-slate-300 text-slate-700 hover:bg-slate-50"
                onClick={addComment}
              >
                Post Comment
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog
        open={!!previewFile}
        onOpenChange={() => {
          setPreviewFile(null);
          setPreviewUrl(null);
        }}
      >
        <DialogContent className="max-w-5xl">
          <DialogHeader>
            <DialogTitle className="text-sm">{previewFile?.title}</DialogTitle>
          </DialogHeader>

          {previewUrl ? (
            <img
              src={previewUrl}
              alt={previewFile?.title}
              className="max-h-[85vh] w-full object-contain rounded-md"
            />
          ) : (
            <p className="text-sm text-muted-foreground">Loading preview…</p>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default TaskCard;
