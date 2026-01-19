import { useTasks, useCreateTask, useUpdateTask, useDeleteTask } from "@/hooks/use-tasks";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Trash2, Plus, Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { type Task } from "@shared/schema";

export default function Tasks() {
  const { data: tasks, isLoading } = useTasks();
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const { toast } = useToast();

  const [newTaskTitle, setNewTaskTitle] = useState("");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    try {
      await createTask.mutateAsync({
        title: newTaskTitle,
        priority: "medium",
      });
      setNewTaskTitle("");
      toast({ title: "Task added" });
    } catch (err) {
      toast({ title: "Failed to add task", variant: "destructive" });
    }
  };

  const handleToggle = async (task: Task) => {
    await updateTask.mutateAsync({
      id: task.id,
      completed: !task.completed
    });
  };

  const handleDelete = async (id: number) => {
    await deleteTask.mutateAsync(id);
  };

  // Sort: Incomplete first, then by creation
  const sortedTasks = tasks?.sort((a, b) => {
    if (a.completed === b.completed) return 0;
    return a.completed ? 1 : -1;
  });

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold">Tasks</h1>
        <p className="text-muted-foreground mt-1">Quick todo list to keep you on track.</p>
      </div>

      <div className="bg-card rounded-2xl shadow-sm border p-6">
        <form onSubmit={handleCreate} className="flex gap-4 mb-8">
          <Input 
            placeholder="Add a new task..." 
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            className="flex-1"
          />
          <Button type="submit" disabled={createTask.isPending}>
            <Plus className="w-4 h-4 mr-2" /> Add Task
          </Button>
        </form>

        <div className="space-y-2">
          {isLoading ? (
            <div className="text-center py-10 text-muted-foreground">Loading tasks...</div>
          ) : sortedTasks?.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <Checkbox className="w-8 h-8 opacity-50" checked />
              </div>
              <p className="text-lg font-medium">All caught up!</p>
              <p className="text-muted-foreground">You have no pending tasks.</p>
            </div>
          ) : (
            sortedTasks?.map((task) => (
              <div 
                key={task.id} 
                className={cn(
                  "group flex items-center gap-4 p-4 rounded-xl border transition-all hover:bg-muted/30",
                  task.completed ? "bg-muted/10 border-transparent opacity-60" : "bg-card border-border"
                )}
              >
                <Checkbox 
                  checked={!!task.completed} 
                  onCheckedChange={() => handleToggle(task)}
                  className="w-5 h-5 rounded-full"
                />
                <div className="flex-1">
                  <p className={cn("font-medium", task.completed && "line-through text-muted-foreground")}>
                    {task.title}
                  </p>
                  {task.dueDate && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                      <CalendarIcon className="w-3 h-3" />
                      {format(new Date(task.dueDate), "MMM d")}
                    </p>
                  )}
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => handleDelete(task.id)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
