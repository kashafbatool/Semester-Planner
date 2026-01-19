import { useState } from "react";
import { useCourses, useCreateCourse, useUpdateCourse, useDeleteCourse } from "@/hooks/use-courses";
import { useScheduleItems, useCreateScheduleItem, useDeleteScheduleItem } from "@/hooks/use-schedule";
import { CourseCard } from "@/components/CourseCard";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, Clock } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { insertCourseSchema, type Course } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const DAYS = [
  { value: 0, label: "Sunday" },
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
  { value: 6, label: "Saturday" },
];

const formSchema = insertCourseSchema.pick({
  name: true,
  code: true,
  instructor: true,
  location: true,
  credits: true,
  color: true,
}).extend({
  credits: z.coerce.number().optional(),
  schedule: z.array(z.object({
    id: z.number().optional(),
    dayOfWeek: z.coerce.number(),
    startTime: z.string(),
    endTime: z.string(),
  })).optional(),
});

type FormData = z.infer<typeof formSchema>;

export default function Courses() {
  const { data: courses, isLoading } = useCourses();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  const createMutation = useCreateCourse();
  const updateMutation = useUpdateCourse();
  const deleteMutation = useDeleteCourse();
  
  const createScheduleMutation = useCreateScheduleItem();
  const deleteScheduleMutation = useDeleteScheduleItem();
  
  const { data: allScheduleItems } = useScheduleItems();
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      code: "",
      instructor: "",
      location: "",
      credits: 3,
      color: "#3b82f6",
      schedule: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "schedule",
  });

  const onSubmit = async (data: FormData) => {
    try {
      const { schedule, ...courseData } = data;
      let courseId: number;

      if (editingCourse) {
        courseId = editingCourse.id;
        await updateMutation.mutateAsync({ id: courseId, ...courseData });
        
        // Handle schedule updates: Delete old, add new (simplest for Lite build)
        const oldItems = allScheduleItems?.filter(item => item.courseId === courseId) || [];
        for (const item of oldItems) {
          await deleteScheduleMutation.mutateAsync(item.id);
        }
        
        toast({ title: "Course updated", description: "Your course has been updated successfully." });
      } else {
        const newCourse = await createMutation.mutateAsync(courseData);
        courseId = newCourse.id;
        toast({ title: "Course created", description: "New course added to your semester." });
      }

      // Add new schedule items
      if (schedule && schedule.length > 0) {
        for (const item of schedule) {
          await createScheduleMutation.mutateAsync({
            courseId,
            dayOfWeek: item.dayOfWeek,
            startTime: item.startTime,
            endTime: item.endTime,
            type: "lecture",
          });
        }
      }

      setIsDialogOpen(false);
      setEditingCourse(null);
      form.reset();
    } catch (error) {
      toast({ 
        title: "Error", 
        description: error instanceof Error ? error.message : "Something went wrong", 
        variant: "destructive" 
      });
    }
  };

  const handleEdit = (course: Course) => {
    setEditingCourse(course);
    const courseSchedule = allScheduleItems?.filter(item => item.courseId === course.id) || [];
    
    form.reset({
      name: course.name,
      code: course.code || "",
      instructor: course.instructor || "",
      location: course.location || "",
      credits: course.credits || 0,
      color: course.color,
      schedule: courseSchedule.map(item => ({
        id: item.id,
        dayOfWeek: item.dayOfWeek,
        startTime: item.startTime,
        endTime: item.endTime,
      })),
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this course? All related assignments and schedule items will be deleted.")) {
      await deleteMutation.mutateAsync(id);
      toast({ title: "Course deleted", variant: "destructive" });
    }
  };

  const handleOpenChange = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) {
      setEditingCourse(null);
      form.reset({
        name: "",
        code: "",
        instructor: "",
        location: "",
        credits: 3,
        color: "#3b82f6",
        schedule: [],
      });
    }
  };

  const timeOptions = [];
  for (let h = 8; h <= 22; h++) {
    const hour = h > 12 ? h - 12 : h;
    const ampm = h >= 12 ? "PM" : "AM";
    const label = `${hour}:00 ${ampm}`;
    const value = `${h.toString().padStart(2, '0')}:00`;
    timeOptions.push({ label, value });
    
    if (h < 22) {
      const labelHalf = `${hour}:30 ${ampm}`;
      const valueHalf = `${h.toString().padStart(2, '0')}:30`;
      timeOptions.push({ label: labelHalf, value: valueHalf });
    }
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold">Courses</h1>
          <p className="text-muted-foreground mt-1">Manage your enrolled courses for this semester.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={handleOpenChange}>
          <DialogTrigger asChild>
            <Button className="gap-2 shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4" /> Add Course
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingCourse ? "Edit Course" : "Add New Course"}</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Course Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Introduction to Computer Science" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="code"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Course Code</FormLabel>
                          <FormControl>
                            <Input placeholder="CS101" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="credits"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Credits</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="instructor"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Instructor</FormLabel>
                          <FormControl>
                            <Input placeholder="Dr. Smith" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="location"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Location</FormLabel>
                          <FormControl>
                            <Input placeholder="Building A, Room 304" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="color"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Color Tag</FormLabel>
                        <FormControl>
                          <div className="flex gap-2 items-center">
                            <Input type="color" className="w-12 p-1 h-10" {...field} />
                            <span className="text-xs text-muted-foreground">{field.value}</span>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="space-y-4 pt-4 border-t">
                  <div className="flex items-center justify-between">
                    <Label className="text-base font-semibold">Weekly Schedule</Label>
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm" 
                      onClick={() => append({ dayOfWeek: 1, startTime: "09:00", endTime: "10:30" })}
                      className="gap-2"
                    >
                      <Clock className="w-4 h-4" /> Add Slot
                    </Button>
                  </div>
                  
                  {fields.map((field, index) => (
                    <div key={field.id} className="flex gap-3 items-end bg-muted/30 p-3 rounded-lg border">
                      <FormField
                        control={form.control}
                        name={`schedule.${index}.dayOfWeek`}
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormLabel className="text-xs">Day</Label>
                            <Select onValueChange={field.onChange} defaultValue={field.value.toString()}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {DAYS.map(day => (
                                  <SelectItem key={day.value} value={day.value.toString()}>{day.label}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`schedule.${index}.startTime`}
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormLabel className="text-xs">Start</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {timeOptions.map(opt => (
                                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`schedule.${index}.endTime`}
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormLabel className="text-xs">End</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {timeOptions.map(opt => (
                                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => remove(index)}
                        className="text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                  {fields.length === 0 && (
                    <p className="text-xs text-muted-foreground text-center py-4 italic">
                      No schedule slots added yet. Items will appear on your schedule tab.
                    </p>
                  )}
                </div>

                <DialogFooter>
                  <Button type="submit" className="w-full" disabled={createMutation.isPending || updateMutation.isPending}>
                    {editingCourse ? "Save Changes" : "Create Course"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 rounded-xl bg-muted/50 animate-pulse" />
          ))}
        </div>
      ) : courses?.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed border-border rounded-xl bg-card/50">
          <h3 className="text-lg font-medium">No courses yet</h3>
          <p className="text-muted-foreground mt-1 mb-4">Add your first course to get started.</p>
          <Button variant="outline" onClick={() => setIsDialogOpen(true)}>Add Course</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses?.map((course) => (
            <CourseCard 
              key={course.id} 
              course={course} 
              onEdit={handleEdit} 
              onDelete={handleDelete} 
            />
          ))}
        </div>
      )}
    </div>
  );
}


      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 rounded-xl bg-muted/50 animate-pulse" />
          ))}
        </div>
      ) : courses?.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed border-border rounded-xl bg-card/50">
          <h3 className="text-lg font-medium">No courses yet</h3>
          <p className="text-muted-foreground mt-1 mb-4">Add your first course to get started.</p>
          <Button variant="outline" onClick={() => setIsDialogOpen(true)}>Add Course</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses?.map((course) => (
            <CourseCard 
              key={course.id} 
              course={course} 
              onEdit={handleEdit} 
              onDelete={handleDelete} 
            />
          ))}
        </div>
      )}
    </div>
  );
}
