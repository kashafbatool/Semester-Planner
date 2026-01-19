import { Button } from "@/components/ui/button";
import { GraduationCap, ArrowRight } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <nav className="flex items-center justify-between px-6 py-4 border-b">
        <div className="flex items-center gap-2">
          <GraduationCap className="w-8 h-8 text-primary" />
          <span className="font-display font-bold text-2xl">Scholar</span>
        </div>
        <Button onClick={() => window.location.href = "/api/login"}>
          Sign In
        </Button>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 max-w-4xl mx-auto">
        <h1 className="text-5xl md:text-7xl font-display font-extrabold tracking-tight mb-6">
          Your Entire Semester, <span className="text-primary">Mastered.</span>
        </h1>
        <p className="text-xl text-muted-foreground mb-10 max-w-2xl">
          Track classes, assignments, and grades in one beautiful dashboard. 
          Designed for students who want to stay ahead.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Button size="lg" className="h-12 px-8 text-lg" onClick={() => window.location.href = "/api/login"}>
            Start Planning Now
            <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
          <Button size="lg" variant="outline" className="h-12 px-8 text-lg">
            View Features
          </Button>
        </div>
      </main>

      <footer className="py-8 border-t text-center text-muted-foreground text-sm">
        © 2026 Scholar Planner. All rights reserved.
      </footer>
    </div>
  );
}
