import { useAssignments, useCreateAssignment, useUpdateAssignment, useDeleteAssignment } from "@/hooks/use-assignments";
import { useCourses } from "@/hooks/use-courses";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, CheckCircle2, Circle } from "lucide-react";
import { useState } from "react";

export default function Assignments() {
  const { data: courses } = useCourses();
  const { data: assignments } = useAssignments();
  const createMutation = useCreateAssignment();
  const updateMutation = useUpdateAssignment();
  const deleteMutation = useDeleteAssignment();

  const [newTitle, setNewTitle] = useState("");
  const [selectedCourse, setSelectedCourse] = useState<string>("");

  const handleAdd = () => {
    if (!newTitle || !selectedCourse) return;
    createMutation.mutate({
      title: newTitle,
      courseId: parseInt(selectedCourse),
      status: "pending",
      priority: "medium",
      type: "assignment"
    });
    setNewTitle("");
  };

  const getCourse = (id: number | null) => courses?.find(c => c.id === id);

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold">Assignments</h1>
          <p className="text-muted-foreground">Manage your coursework and deadlines.</p>
        </div>
      </header>

      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <Input 
              placeholder="Add a new assignment..." 
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="flex-1"
            />
            <Select value={selectedCourse} onValueChange={setSelectedCourse}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Select Course" />
              </SelectTrigger>
              <SelectContent>
                {courses?.map(c => (
                  <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={handleAdd} disabled={createMutation.isPending}>
              <Plus className="w-4 h-4 mr-2" />
              Add
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4">
        {assignments?.map(a => {
          const course = getCourse(a.courseId);
          return (
            <div key={a.id} className="flex items-center gap-4 p-4 border rounded-xl bg-card hover-elevate transition-all">
              <Button 
                variant="ghost" 
                size="icon" 
                className="rounded-full"
                onClick={() => updateMutation.mutate({ 
                  id: a.id, 
                  status: a.status === 'completed' ? 'pending' : 'completed' 
                })}
              >
                {a.status === 'completed' ? (
                  <CheckCircle2 className="w-6 h-6 text-primary" />
                ) : (
                  <Circle className="w-6 h-6 text-muted-foreground" />
                )}
              </Button>
              
              <div className="flex-1">
                <h3 className={`font-semibold ${a.status === 'completed' ? 'line-through text-muted-foreground' : ''}`}>
                  {a.title}
                </h3>
                <div className="flex items-center gap-3 text-xs">
                  <span className="flex items-center gap-1" style={{ color: course?.color }}>
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: course?.color }} />
                    {course?.name}
                  </span>
                  <span className="text-muted-foreground">
                    Due: {a.dueDate ? new Date(a.dueDate).toLocaleDateString() : 'No date'}
                  </span>
                </div>
              </div>

              <Button 
                variant="ghost" 
                size="icon" 
                className="text-muted-foreground hover:text-destructive"
                onClick={() => deleteMutation.mutate(a.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
