import { useScheduleItems } from "@/hooks/use-schedule";
import { useCourses } from "@/hooks/use-courses";
import { format, startOfWeek, addDays, getDay } from "date-fns";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export default function Schedule() {
  const { data: scheduleItems, isLoading } = useScheduleItems();
  const { data: courses } = useCourses();
  
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 0 }); // Sunday start
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  // Helper to find course for an item
  const getCourse = (courseId: number) => courses?.find(c => c.id === courseId);

  // Time slots for the calendar grid (8 AM to 10 PM)
  const timeSlots = Array.from({ length: 15 }, (_, i) => i + 8); 

  return (
    <div className="p-6 max-w-7xl mx-auto h-[calc(100vh-2rem)] flex flex-col">
      <div className="mb-6">
        <h1 className="text-3xl font-display font-bold">Weekly Schedule</h1>
        <p className="text-muted-foreground mt-1">
          {format(weekStart, "MMM d")} - {format(addDays(weekStart, 6), "MMM d, yyyy")}
        </p>
      </div>

      <div className="flex-1 bg-card border rounded-xl shadow-sm overflow-hidden flex flex-col">
        {/* Header Row */}
        <div className="grid grid-cols-8 border-b bg-muted/30">
          <div className="p-4 border-r font-medium text-xs text-muted-foreground text-center">TIME</div>
          {weekDays.map((day, i) => (
            <div key={i} className="p-4 border-r last:border-r-0 text-center">
              <div className="text-xs font-semibold uppercase text-muted-foreground">{format(day, "EEE")}</div>
              <div className={cn(
                "text-lg font-bold w-8 h-8 rounded-full flex items-center justify-center mx-auto mt-1",
                format(new Date(), "yyyy-MM-dd") === format(day, "yyyy-MM-dd") && "bg-primary text-primary-foreground"
              )}>
                {format(day, "d")}
              </div>
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="flex-1 overflow-y-auto relative bg-[url('/grid-pattern.svg')]">
          <div className="grid grid-cols-8 min-h-[1200px]">
            {/* Time Column */}
            <div className="border-r bg-muted/10">
              {timeSlots.map((hour) => (
                <div key={hour} className="h-20 border-b text-xs text-muted-foreground p-2 text-right relative">
                  <span className="-top-2.5 absolute right-2 bg-background px-1">
                    {hour === 12 ? '12 PM' : hour > 12 ? `${hour - 12} PM` : `${hour} AM`}
                  </span>
                </div>
              ))}
            </div>

            {/* Days Columns */}
            {[0, 1, 2, 3, 4, 5, 6].map((dayIndex) => {
              // Get items for this day
              const dayItems = scheduleItems?.filter(item => item.dayOfWeek === dayIndex);
              
              return (
                <div key={dayIndex} className="border-r last:border-r-0 relative">
                  {/* Grid lines */}
                  {timeSlots.map((hour) => (
                    <div key={hour} className="h-20 border-b border-dashed border-border/50" />
                  ))}
                  
                  {/* Render items */}
                  {dayItems?.map(item => {
                    const course = getCourse(item.courseId);
                    if (!course) return null;
                    
                    // Parse times "HH:mm" to calculate position and height
                    const [startHour, startMin] = item.startTime.split(':').map(Number);
                    const [endHour, endMin] = item.endTime.split(':').map(Number);
                    
                    const startOffset = (startHour - 8) * 80 + (startMin / 60) * 80;
                    const duration = ((endHour * 60 + endMin) - (startHour * 60 + startMin)) / 60;
                    const height = duration * 80;

                    return (
                      <div
                        key={item.id}
                        className="absolute left-1 right-1 rounded-md p-2 text-xs overflow-hidden border-l-4 shadow-sm hover:brightness-95 transition-all cursor-pointer z-10"
                        style={{
                          top: `${startOffset}px`,
                          height: `${height}px`,
                          backgroundColor: `${course.color}20`, // 20% opacity
                          borderLeftColor: course.color,
                        }}
                      >
                        <div className="font-bold truncate text-foreground">{course.code}</div>
                        <div className="truncate text-muted-foreground">{item.location}</div>
                        <div className="mt-1 text-[10px] opacity-70">
                          {item.startTime} - {item.endTime}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
