import { useCourses, useCreateCourse, useDeleteCourse } from "@/hooks/use-courses";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Plus, Trash2, BookOpen } from "lucide-react";
import { useState } from "react";

export default function Courses() {
  const { data: courses } = useCourses();
  const createMutation = useCreateCourse();
  const deleteMutation = useDeleteCourse();

  const [newName, setNewName] = useState("");
  const [newCode, setNewCode] = useState("");

  const handleAdd = () => {
    if (!newName) return;
    createMutation.mutate({
      name: newName,
      code: newCode,
      color: "#" + Math.floor(Math.random()*16777215).toString(16)
    });
    setNewName("");
    setNewCode("");
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <header>
        <h1 className="text-3xl font-display font-bold">Courses</h1>
        <p className="text-muted-foreground">Manage your current semester courses.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card className="md:col-span-1 h-fit">
          <CardHeader>
            <CardTitle>Add New Course</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Course Name</label>
              <Input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Intro to Psych" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Course Code</label>
              <Input value={newCode} onChange={(e) => setNewCode(e.target.value)} placeholder="e.g. PSY101" />
            </div>
            <Button className="w-full" onClick={handleAdd} disabled={createMutation.isPending}>
              <Plus className="w-4 h-4 mr-2" />
              Add Course
            </Button>
          </CardContent>
        </Card>

        <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {courses?.map(course => (
            <Card key={course.id} className="overflow-hidden hover-elevate transition-all">
              <div className="h-2" style={{ backgroundColor: course.color }} />
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{course.code}</p>
                    <h3 className="font-bold text-lg">{course.name}</h3>
                  </div>
                  <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive" onClick={() => deleteMutation.mutate(course.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                  <BookOpen className="w-4 h-4" />
                  <span>3 Credits</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
