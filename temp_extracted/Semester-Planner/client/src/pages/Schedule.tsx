import { useScheduleItems } from "@/hooks/use-schedule";
import { useCourses } from "@/hooks/use-courses";
import { Card, CardContent } from "@/components/ui/card";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const HOURS = Array.from({ length: 13 }, (_, i) => i + 8); // 8am - 8pm

export default function Schedule() {
  const { data: courses } = useCourses();
  const { data: items } = useScheduleItems();

  const getCourse = (id: number) => courses?.find(c => c.id === id);

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <header>
        <h1 className="text-3xl font-display font-bold">Weekly Schedule</h1>
        <p className="text-muted-foreground">Your academic timetable at a glance.</p>
      </header>

      <div className="overflow-x-auto">
        <div className="min-w-[800px] grid grid-cols-6 border rounded-xl overflow-hidden bg-card">
          <div className="border-r bg-muted/30">
            <div className="h-12 border-b"></div>
            {HOURS.map(h => (
              <div key={h} className="h-20 border-b p-2 text-xs text-muted-foreground font-medium text-right">
                {h > 12 ? h - 12 : h}:00 {h >= 12 ? 'PM' : 'AM'}
              </div>
            ))}
          </div>

          {DAYS.map((day, dayIdx) => (
            <div key={day} className="border-r last:border-r-0">
              <div className="h-12 border-b flex items-center justify-center font-semibold bg-muted/10">
                {day}
              </div>
              <div className="relative h-full">
                {HOURS.map(h => (
                  <div key={h} className="h-20 border-b"></div>
                ))}
                
                {items?.filter(item => item.dayOfWeek === dayIdx + 1).map(item => {
                  const course = getCourse(item.courseId);
                  const startHour = parseInt(item.startTime.split(':')[0]);
                  const startMin = parseInt(item.startTime.split(':')[1]);
                  const endHour = parseInt(item.endTime.split(':')[0]);
                  const endMin = parseInt(item.endTime.split(':')[1]);
                  
                  const top = (startHour - 8) * 80 + (startMin / 60) * 80;
                  const height = ((endHour - startHour) * 60 + (endMin - startMin)) / 60 * 80;

                  return (
                    <div 
                      key={item.id}
                      className="absolute left-1 right-1 rounded-md p-2 text-[10px] shadow-sm overflow-hidden border-l-4"
                      style={{ 
                        top: `${top}px`, 
                        height: `${height}px`,
                        backgroundColor: `${course?.color}20`,
                        borderLeftColor: course?.color
                      }}
                    >
                      <p className="font-bold truncate">{course?.name}</p>
                      <p className="opacity-70">{item.startTime} - {item.endTime}</p>
                      <p className="truncate opacity-70">{item.location}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
