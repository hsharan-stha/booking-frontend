import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import TaskCard from "./TaskCard";
import { useDroppable } from "@dnd-kit/core";
import { Loader2 } from "lucide-react";
import { useTaskBoardContext } from "@/components/ContextApi/TaskBoardContext";
import { TaskResponseData } from "./types";

interface ColumnProps {
  col: {
    id: number;
    name: string;
    order?: number;
    tasks: TaskResponseData[];
    total?: number;
  };
  tasks: TaskResponseData[];
}

const Column = ({ col, tasks }: ColumnProps) => {
  const {
    loadMoreTasks,
    hasMore,
    isLoadingMore,
  } = useTaskBoardContext();

  const { setNodeRef } = useDroppable({ id: col.id });
  
  const statusId = col.id;
  const statusHasMore = hasMore(statusId);
  const statusIsLoadingMore = isLoadingMore(statusId);

  const handleLoadMore = () => {
    loadMoreTasks(statusId);
  };

  return (
    <Card className="min-w-sm text-sm space-y-3">
      <CardHeader className="relative border-b px-4 py-1">
        <CardTitle className="text-lg flex items-center justify-between">
          <span>{col.name}</span>
          <span className="text-sm font-normal text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
            {col.total ?? tasks.length}
          </span>
        </CardTitle>
      </CardHeader>

      <CardContent 
        ref={setNodeRef}
        className="space-y-6 px-4 h-full max-h-[calc(100vh-250px)] overflow-y-auto relative"
        style={{ isolation: "isolate" }}
      >
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} />
        ))}
        {/* Load More button and loading indicator */}
        <div className="flex flex-col items-center justify-center py-4 gap-2">
          {statusIsLoadingMore && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Loading more tasks...</span>
            </div>
          )}
          {!statusIsLoadingMore && statusHasMore && (
            <Button
              onClick={handleLoadMore}
              variant="outline"
              size="sm"
              className="w-full"
            >
              Load More
            </Button>
          )}
          {!statusIsLoadingMore && !statusHasMore && tasks.length > 0 && (
            <p className="text-xs text-muted-foreground">
              No more data to load
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default Column;
