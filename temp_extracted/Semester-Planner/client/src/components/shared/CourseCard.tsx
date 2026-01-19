import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Clock, MapPin, User, FileText } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { Course } from "@shared/schema";

interface CourseCardProps {
  course: Course;
  onEdit: (course: Course) => void;
  onDelete: (id: number) => void;
}

export function CourseCard({ course, onEdit, onDelete }: CourseCardProps) {
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 group border-border/50">
      <div className="h-2 w-full" style={{ backgroundColor: course.color }} />
      <CardHeader className="p-5 pb-2">
        <div className="flex justify-between items-start">
          <div>
            <Badge variant="outline" className="mb-2 bg-background font-mono text-xs" style={{ borderColor: course.color, color: course.color }}>
              {course.code}
            </Badge>
            <h3 className="font-display font-bold text-lg leading-tight line-clamp-2">{course.name}</h3>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(course)}>Edit Course</DropdownMenuItem>
              <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => onDelete(course.id)}>Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="p-5 pt-2 space-y-3">
        {course.instructor && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <User className="w-4 h-4" />
            <span>{course.instructor}</span>
          </div>
        )}
        {course.location && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="w-4 h-4" />
            <span>{course.location}</span>
          </div>
        )}
        {course.credits && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <GraduationCapIcon className="w-4 h-4" />
            <span>{course.credits} Credits</span>
          </div>
        )}
      </CardContent>
      {course.syllabusUrl && (
        <CardFooter className="p-5 pt-0">
          <a 
            href={course.syllabusUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-xs font-medium text-primary hover:underline flex items-center gap-1.5"
          >
            <FileText className="w-3.5 h-3.5" />
            View Syllabus
          </a>
        </CardFooter>
      )}
    </Card>
  );
}

function GraduationCapIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
    </svg>
  );
}
