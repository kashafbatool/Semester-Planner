import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MoreVertical, MapPin, User, Clock } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { type Course } from "@shared/schema";

interface CourseCardProps {
  course: Course;
  onEdit: (course: Course) => void;
  onDelete: (id: number) => void;
}

export function CourseCard({ course, onEdit, onDelete }: CourseCardProps) {
  return (
    <Card className="group hover:shadow-lg transition-all duration-300 border-border/60 overflow-hidden relative">
      <div 
        className="absolute top-0 left-0 w-1.5 h-full transition-all group-hover:w-2" 
        style={{ backgroundColor: course.color }} 
      />
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2 pl-6">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {course.code || "NO CODE"}
          </p>
          <CardTitle className="text-xl font-bold leading-tight">
            {course.name}
          </CardTitle>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(course)}>Edit Details</DropdownMenuItem>
            <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => onDelete(course.id)}>
              Delete Course
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className="space-y-3 pl-6">
        {course.instructor && (
          <div className="flex items-center text-sm text-muted-foreground">
            <User className="mr-2 h-4 w-4" />
            {course.instructor}
          </div>
        )}
        {course.location && (
          <div className="flex items-center text-sm text-muted-foreground">
            <MapPin className="mr-2 h-4 w-4" />
            {course.location}
          </div>
        )}
        {course.credits && (
          <div className="flex items-center text-sm text-muted-foreground">
            <div className="w-4 flex justify-center mr-2 font-bold text-xs border rounded px-0.5">C</div>
            {course.credits} Credits
          </div>
        )}
      </CardContent>
    </Card>
  );
}
