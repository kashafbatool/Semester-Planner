import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, CheckCircle2, GraduationCap, Layout } from "lucide-react";

export default function LandingPage() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] dark:bg-grid-slate-700/25 dark:[mask-image:linear-gradient(0deg,rgba(255,255,255,0.1),rgba(255,255,255,0.5))]" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-24 text-center">
          <h1 className="text-5xl md:text-7xl font-display font-bold tracking-tight text-foreground mb-8">
            Master your <span className="text-primary">Semester</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            The all-in-one student planner designed to help you organize courses, assignments, and tasks so you can focus on learning.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button size="lg" onClick={handleLogin} className="text-lg px-8 py-6 rounded-2xl shadow-xl shadow-primary/20 hover:shadow-2xl hover:shadow-primary/30 transition-all hover:-translate-y-1">
              Get Started for Free
            </Button>
            <Button variant="outline" size="lg" className="text-lg px-8 py-6 rounded-2xl border-2">
              Learn More
            </Button>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <FeatureCard 
            icon={<Layout className="w-8 h-8 text-blue-500" />}
            title="Dashboard"
            description="Get a bird's eye view of your academic day with a smart dashboard."
          />
          <FeatureCard 
            icon={<Calendar className="w-8 h-8 text-purple-500" />}
            title="Schedule"
            description="Manage your class schedule with a beautiful weekly calendar view."
          />
          <FeatureCard 
            icon={<CheckCircle2 className="w-8 h-8 text-green-500" />}
            title="Assignments"
            description="Track due dates, progress, and submissions all in one place."
          />
          <FeatureCard 
            icon={<GraduationCap className="w-8 h-8 text-amber-500" />}
            title="Grades"
            description="Monitor your academic performance and calculate your GPA automatically."
          />
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <Card className="border-none shadow-lg bg-card/50 hover:bg-card hover:-translate-y-1 transition-all duration-300">
      <CardContent className="pt-8">
        <div className="mb-4 bg-background w-16 h-16 rounded-2xl flex items-center justify-center shadow-sm">
          {icon}
        </div>
        <h3 className="text-xl font-bold mb-2">{title}</h3>
        <p className="text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}
