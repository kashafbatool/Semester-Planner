import { useState } from "react";
import { useAssignments, useCreateAssignment, useUpdateAssignment, useDeleteAssignment } from "@/hooks/use-assignments";
import { useCourses } from "@/hooks/use-courses";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { insertAssignmentSchema, type Assignment, type Course } from "@shared/schema";
import { format } from "date-fns";
import { Plus, Search, Calendar as CalendarIcon, Filter, Trash2, Edit2, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";

const formSchema = insertAssignmentSchema.pick({
  title: true,
  description: true,
  courseId: true,
  dueDate: true,
  priority: true,
  type: true,
  weight: true,
}).extend({
  courseId: z.coerce.number().optional(),
  weight: z.coerce.number().optional(),
  dueDate: z.coerce.date().optional(),
});

type FormData = z.infer<typeof formSchema>;

export default function Assignments() {
  const [filter, setFilter] = useState<'pending' | 'completed' | 'all'>('pending');
  const [search, setSearch] = useState("");
  const { data: assignments, isLoading } = useAssignments();
  const { data: courses } = useCourses();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const createMutation = useCreateAssignment();
  const updateMutation = useUpdateAssignment();
  const deleteMutation = useDeleteAssignment();
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      priority: "medium",
      type: "assignment",
    },
  });

  const onSubmit = async (data: FormData) => {
    try {
      if (editingId) {
        await updateMutation.mutateAsync({ id: editingId, ...data });
        toast({ title: "Updated", description: "Assignment updated successfully." });
      } else {
        await createMutation.mutateAsync(data);
        toast({ title: "Created", description: "New assignment added." });
      }
      setIsDialogOpen(false);
      setEditingId(null);
      form.reset();
    } catch (error) {
      toast({ title: "Error", description: "Failed to save assignment.", variant: "destructive" });
    }
  };

  const handleEdit = (assignment: Assignment) => {
    setEditingId(assignment.id);
    form.reset({
      title: assignment.title,
      description: assignment.description || "",
      courseId: assignment.courseId || undefined,
      dueDate: assignment.dueDate ? new Date(assignment.dueDate) : undefined,
      priority: assignment.priority || "medium",
      type: assignment.type || "assignment",
      weight: assignment.weight || undefined,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm("Delete this assignment?")) {
      await deleteMutation.mutateAsync(id);
    }
  };

  const handleToggleStatus = async (assignment: Assignment) => {
    const newStatus = assignment.status === 'completed' ? 'pending' : 'completed';
    await updateMutation.mutateAsync({ 
      id: assignment.id, 
      status: newStatus,
      completedAt: newStatus === 'completed' ? new Date() : null
    });
    toast({ title: newStatus === 'completed' ? "Completed!" : "Reopened", description: `Assignment marked as ${newStatus}` });
  };

  const filteredAssignments = assignments?.filter(a => {
    const matchesSearch = a.title.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' 
      ? true 
      : filter === 'completed' 
        ? a.status === 'completed' 
        : a.status !== 'completed';
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Assignments</h1>
          <p className="text-muted-foreground mt-1">Track your workload and deadlines.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) {
            setEditingId(null);
            form.reset();
          }
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2 shadow-lg shadow-primary/25">
              <Plus className="w-4 h-4" /> New Assignment
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>{editingId ? "Edit Assignment" : "New Assignment"}</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input placeholder="Essay #1" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="courseId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Course</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value?.toString()}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select course" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {courses?.map(c => (
                              <SelectItem key={c.id} value={c.id.toString()}>{c.code} - {c.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="dueDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Due Date</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant={"outline"}
                                className={cn(
                                  "w-full pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? (
                                  format(field.value, "PPP")
                                ) : (
                                  <span>Pick a date</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={(date) =>
                                date < new Date("1900-01-01")
                              }
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="assignment">Assignment</SelectItem>
                            <SelectItem value="exam">Exam</SelectItem>
                            <SelectItem value="project">Project</SelectItem>
                            <SelectItem value="reading">Reading</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="priority"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Priority</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Priority" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="low">Low</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="high">High</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="Additional details..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter>
                  <Button type="submit">Save Assignment</Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search assignments..."
            className="pl-9 bg-card"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Button 
            variant={filter === 'pending' ? "default" : "outline"} 
            onClick={() => setFilter('pending')}
            className="flex-1 sm:flex-none"
          >
            Pending
          </Button>
          <Button 
            variant={filter === 'completed' ? "default" : "outline"} 
            onClick={() => setFilter('completed')}
            className="flex-1 sm:flex-none"
          >
            Completed
          </Button>
          <Button 
            variant={filter === 'all' ? "default" : "outline"} 
            onClick={() => setFilter('all')}
            className="flex-1 sm:flex-none"
          >
            All
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1,2,3].map(i => <div key={i} className="h-24 bg-muted/50 rounded-xl animate-pulse" />)}
        </div>
      ) : filteredAssignments?.length === 0 ? (
        <div className="text-center py-20 bg-card/50 rounded-2xl border-2 border-dashed">
          <p className="text-muted-foreground">No assignments found matching your filters.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredAssignments?.map((assignment) => (
            <AssignmentCard 
              key={assignment.id} 
              assignment={assignment} 
              onEdit={handleEdit} 
              onDelete={handleDelete}
              onToggle={handleToggleStatus}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function AssignmentCard({ assignment, onEdit, onDelete, onToggle }: { 
  assignment: Assignment & { course?: Course }, 
  onEdit: (a: Assignment) => void,
  onDelete: (id: number) => void,
  onToggle: (a: Assignment) => void
}) {
  const isCompleted = assignment.status === 'completed';
  const isHighPriority = assignment.priority === 'high';
  
  return (
    <Card className={cn(
      "transition-all duration-200 hover:shadow-md border-l-4", 
      isCompleted ? "border-l-green-500 opacity-70 bg-secondary/20" : 
      isHighPriority ? "border-l-destructive" : "border-l-primary"
    )}>
      <CardContent className="p-4 flex items-center gap-4">
        <Button 
          variant="ghost" 
          size="icon" 
          className={cn("rounded-full h-8 w-8 flex-shrink-0", isCompleted ? "text-green-500" : "text-muted-foreground")}
          onClick={() => onToggle(assignment)}
        >
          <CheckCircle2 className={cn("w-6 h-6", isCompleted && "fill-current")} />
        </Button>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className={cn("font-semibold truncate", isCompleted && "line-through text-muted-foreground")}>
              {assignment.title}
            </h3>
            {assignment.course && (
              <Badge variant="outline" className="text-[10px] h-5" style={{ borderColor: assignment.course.color, color: assignment.course.color }}>
                {assignment.course.code}
              </Badge>
            )}
            {isHighPriority && !isCompleted && (
              <Badge variant="destructive" className="text-[10px] h-5">High</Badge>
            )}
          </div>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            {assignment.dueDate && (
              <span className="flex items-center gap-1">
                <CalendarIcon className="w-3 h-3" />
                {format(new Date(assignment.dueDate), "MMM d, yyyy")}
              </span>
            )}
            <span className="capitalize">{assignment.type}</span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => onEdit(assignment)}>
            <Edit2 className="w-4 h-4 text-muted-foreground" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => onDelete(assignment.id)}>
            <Trash2 className="w-4 h-4 text-destructive/70 hover:text-destructive" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
