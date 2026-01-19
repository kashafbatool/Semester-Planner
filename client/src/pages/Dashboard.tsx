import { useAuth } from "@/hooks/use-auth";
import { useAssignments } from "@/hooks/use-assignments";
import { useTasks } from "@/hooks/use-tasks";
import { useCourses } from "@/hooks/use-courses";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { format, isToday, parseISO } from "date-fns";
import { Calendar as CalendarIcon, CheckSquare, BookOpen, AlertCircle } from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: assignments, isLoading: loadingAssignments } = useAssignments({ status: 'pending' });
  const { data: tasks, isLoading: loadingTasks } = useTasks();
  const { data: courses, isLoading: loadingCourses } = useCourses();

  const today = new Date();
  
  // Filter for due soon (next 7 days)
  const upcomingAssignments = assignments?.filter(a => {
    if (!a.dueDate) return false;
    const date = new Date(a.dueDate);
    const diffTime = date.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays >= 0 && diffDays <= 7;
  }).slice(0, 3);

  const pendingTasks = tasks?.filter(t => !t.completed).slice(0, 5);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-display font-bold">
          Welcome back, {user?.firstName || 'Student'}!
        </h1>
        <p className="text-muted-foreground text-lg">
          Here's what's happening in your academic life today.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Quick Stats */}
        <StatCard 
          title="Active Courses" 
          value={loadingCourses ? "..." : courses?.length || 0}
          icon={<BookOpen className="w-5 h-5 text-blue-500" />}
          description="Enrolled this semester"
        />
        <StatCard 
          title="Pending Assignments" 
          value={loadingAssignments ? "..." : assignments?.length || 0}
          icon={<AlertCircle className="w-5 h-5 text-amber-500" />}
          description="To be completed"
        />
        <StatCard 
          title="Open Tasks" 
          value={loadingTasks ? "..." : pendingTasks?.length || 0}
          icon={<CheckSquare className="w-5 h-5 text-green-500" />}
          description="Items on your todo list"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upcoming Assignments */}
        <Card className="border-none shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-primary" />
              Due Soon
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadingAssignments ? (
              <div className="space-y-3">
                <Skeleton className="h-16 w-full rounded-xl" />
                <Skeleton className="h-16 w-full rounded-xl" />
                <Skeleton className="h-16 w-full rounded-xl" />
              </div>
            ) : upcomingAssignments?.length === 0 ? (
              <EmptyState message="No upcoming assignments due this week!" />
            ) : (
              <div className="space-y-4">
                {upcomingAssignments?.map(assignment => (
                  <div key={assignment.id} className="flex items-center justify-between p-4 rounded-xl bg-secondary/30 hover:bg-secondary/50 transition-colors border border-transparent hover:border-border">
                    <div>
                      <h4 className="font-semibold">{assignment.title}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                          {assignment.course?.code || "Course"}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          Due {format(new Date(assignment.dueDate!), "MMM d")}
                        </span>
                      </div>
                    </div>
                    {assignment.priority === 'high' && (
                      <div className="h-2 w-2 rounded-full bg-destructive animate-pulse" title="High Priority" />
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pending Tasks */}
        <Card className="border-none shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-primary" />
              Pending Tasks
            </CardTitle>
          </CardHeader>
          <CardContent>
             {loadingTasks ? (
              <div className="space-y-3">
                <Skeleton className="h-12 w-full rounded-lg" />
                <Skeleton className="h-12 w-full rounded-lg" />
                <Skeleton className="h-12 w-full rounded-lg" />
              </div>
            ) : pendingTasks?.length === 0 ? (
              <EmptyState message="No pending tasks. Great job!" />
            ) : (
              <div className="space-y-3">
                {pendingTasks?.map(task => (
                  <div key={task.id} className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:shadow-sm transition-all">
                    <div className={`w-3 h-3 rounded-full border-2 ${task.priority === 'high' ? 'border-destructive bg-destructive/20' : 'border-muted-foreground'}`} />
                    <span className="flex-1 font-medium text-sm">{task.title}</span>
                    {task.estimatedTime && (
                      <span className="text-xs text-muted-foreground bg-secondary px-2 py-1 rounded">
                        {task.estimatedTime} min
                      </span>
                    )}
                  </div>
                ))}
              </div>
             )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, description }: { title: string, value: string | number, icon: React.ReactNode, description: string }) {
  return (
    <Card className="border-none shadow-sm bg-gradient-to-br from-card to-secondary/20">
      <CardContent className="pt-6">
        <div className="flex items-center justify-between mb-4">
          <div className="p-2 bg-background rounded-lg shadow-sm ring-1 ring-border">{icon}</div>
          <span className="text-3xl font-bold font-display">{value}</span>
        </div>
        <h3 className="font-semibold text-foreground">{title}</h3>
        <p className="text-xs text-muted-foreground mt-1">{description}</p>
      </CardContent>
    </Card>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
      <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center mb-3">
        <CheckSquare className="w-6 h-6 opacity-50" />
      </div>
      <p className="text-sm">{message}</p>
    </div>
  );
}
