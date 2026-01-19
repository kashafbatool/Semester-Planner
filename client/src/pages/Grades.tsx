import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap } from "lucide-react";

export default function Grades() {
  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold">Grades & GPA</h1>
        <p className="text-muted-foreground mt-1">Track your academic performance.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground border-none shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-medium opacity-90">Cumulative GPA</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-5xl font-bold">3.85</div>
            <p className="text-sm opacity-80 mt-2">Top 5% of class</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-dashed border-2">
        <CardContent className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-6">
            <GraduationCap className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-semibold mb-2">Grade Analytics Coming Soon</h3>
          <p className="text-muted-foreground max-w-md">
            We're building advanced analytics to help you visualize your progress and predict your final GPA based on current assignments.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
