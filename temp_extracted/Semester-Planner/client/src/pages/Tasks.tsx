import { useTasks, useCreateTask, useUpdateTask, useDeleteTask } from "@/hooks/use-tasks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Trash2, CheckCircle2, Circle } from "lucide-react";
import { useState } from "react";

export default function Tasks() {
  const { data: tasks } = useTasks();
  const createMutation = useCreateTask();
  const updateMutation = useUpdateTask();
  const deleteMutation = useDeleteTask();

  const [newTitle, setNewTitle] = useState("");

  const handleAdd = () => {
    if (!newTitle) return;
    createMutation.mutate({ title: newTitle });
    setNewTitle("");
  };

  return (
    <div className="p-8 space-y-8 max-w-3xl mx-auto">
      <header>
        <h1 className="text-3xl font-display font-bold">Tasks</h1>
        <p className="text-muted-foreground">Daily to-dos and quick reminders.</p>
      </header>

      <div className="flex gap-4">
        <Input 
          placeholder="What needs to be done?" 
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
        />
        <Button onClick={handleAdd} disabled={createMutation.isPending}>
          <Plus className="w-4 h-4 mr-2" />
          Add Task
        </Button>
      </div>

      <div className="space-y-3">
        {tasks?.map(task => (
          <div key={task.id} className="flex items-center gap-4 p-4 border rounded-xl bg-card hover-elevate transition-all">
            <Button 
              variant="ghost" 
              size="icon" 
              className="rounded-full"
              onClick={() => updateMutation.mutate({ id: task.id, completed: !task.completed })}
            >
              {task.completed ? (
                <CheckCircle2 className="w-6 h-6 text-primary" />
              ) : (
                <Circle className="w-6 h-6 text-muted-foreground" />
              )}
            </Button>
            
            <span className={`flex-1 font-medium ${task.completed ? 'line-through text-muted-foreground' : ''}`}>
              {task.title}
            </span>

            <Button 
              variant="ghost" 
              size="icon" 
              className="text-muted-foreground hover:text-destructive"
              onClick={() => deleteMutation.mutate(task.id)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
