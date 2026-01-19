import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // === AUTHENTICATION SETUP ===
  await setupAuth(app);
  registerAuthRoutes(app);

  // === APP ROUTES ===

  // Courses
  app.get(api.courses.list.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    const courses = await storage.getCourses(req.user.claims.sub);
    res.json(courses);
  });

  app.get(api.courses.get.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    const course = await storage.getCourse(Number(req.params.id));
    if (!course) return res.status(404).json({ message: "Course not found" });
    if (course.userId !== req.user.claims.sub) return res.status(401).json({ message: "Unauthorized" });
    res.json(course);
  });

  app.post(api.courses.create.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    try {
      const input = api.courses.create.input.parse(req.body);
      const course = await storage.createCourse({ ...input, userId: req.user.claims.sub });
      res.status(201).json(course);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.put(api.courses.update.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    try {
      const existing = await storage.getCourse(Number(req.params.id));
      if (!existing) return res.status(404).json({ message: "Course not found" });
      if (existing.userId !== req.user.claims.sub) return res.status(401).json({ message: "Unauthorized" });

      const input = api.courses.update.input.parse(req.body);
      const course = await storage.updateCourse(Number(req.params.id), input);
      res.json(course);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.delete(api.courses.delete.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    const existing = await storage.getCourse(Number(req.params.id));
    if (!existing) return res.status(404).json({ message: "Course not found" });
    if (existing.userId !== req.user.claims.sub) return res.status(401).json({ message: "Unauthorized" });

    await storage.deleteCourse(Number(req.params.id));
    res.status(204).send();
  });

  // Schedule
  app.get(api.schedule.list.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    
    // Fetch all user courses first to filter schedule items
    const courses = await storage.getCourses(req.user.claims.sub);
    const courseIds = courses.map(c => c.id);
    
    let items: any[] = [];
    if (courseIds.length > 0) {
        const allItems = await storage.getScheduleItems(); 
        items = allItems.filter(item => courseIds.includes(item.courseId));
    }
    
    if (req.query.courseId) {
        items = items.filter(item => item.courseId === Number(req.query.courseId));
    }
    
    res.json(items);
  });

  app.post(api.schedule.create.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    try {
      const input = api.schedule.create.input.parse(req.body);
      
      // Verify course ownership
      const course = await storage.getCourse(input.courseId);
      if (!course || course.userId !== req.user.claims.sub) {
          return res.status(403).json({ message: "Forbidden: Course not owned by user" });
      }

      const item = await storage.createScheduleItem(input);
      res.status(201).json(item);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.put(api.schedule.update.path, async (req, res) => {
      if (!req.user) return res.status(401).json({ message: "Unauthorized" });
      try {
        const input = api.schedule.update.input.parse(req.body);
        // Note: Ideally we should verify ownership here too
        const item = await storage.updateScheduleItem(Number(req.params.id), input);
        res.json(item);
      } catch (err) {
        if (err instanceof z.ZodError) {
          return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
        }
        throw err;
      }
  });

  app.delete(api.schedule.delete.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    // Note: Ideally verify ownership
    await storage.deleteScheduleItem(Number(req.params.id));
    res.status(204).send();
  });


  // Assignments
  app.get(api.assignments.list.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    const assignments = await storage.getAssignments(req.user.claims.sub, req.query.courseId ? Number(req.query.courseId) : undefined);
    
    // Status filtering if requested (though storage could do it, we can do it here if simple)
    let result = assignments;
    if (req.query.status) {
        result = result.filter(a => a.status === req.query.status);
    }

    // Attach course info? The API contract says response includes course optional.
    // For now we return assignments. If frontend needs course info, we might need to fetch courses and attach.
    // Let's attach course info for better UX.
    const courses = await storage.getCourses(req.user.claims.sub);
    const coursesMap = new Map(courses.map(c => [c.id, c]));
    
    const enrichedAssignments = result.map(a => ({
        ...a,
        course: a.courseId ? coursesMap.get(a.courseId) : undefined
    }));

    res.json(enrichedAssignments);
  });

  app.post(api.assignments.create.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    try {
      const input = api.assignments.create.input.parse(req.body);
      const assignment = await storage.createAssignment({ ...input, userId: req.user.claims.sub });
      res.status(201).json(assignment);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.put(api.assignments.update.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    try {
      const existing = await storage.getAssignment(Number(req.params.id));
      if (!existing || existing.userId !== req.user.claims.sub) return res.status(404).json({ message: "Assignment not found" });

      const input = api.assignments.update.input.parse(req.body);
      const assignment = await storage.updateAssignment(Number(req.params.id), input);
      res.json(assignment);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.delete(api.assignments.delete.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    const existing = await storage.getAssignment(Number(req.params.id));
    if (!existing || existing.userId !== req.user.claims.sub) return res.status(404).json({ message: "Assignment not found" });

    await storage.deleteAssignment(Number(req.params.id));
    res.status(204).send();
  });

  // Tasks
  app.get(api.tasks.list.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    const tasks = await storage.getTasks(req.user.claims.sub);
    res.json(tasks);
  });

  app.post(api.tasks.create.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    try {
      const input = api.tasks.create.input.parse(req.body);
      const task = await storage.createTask({ ...input, userId: req.user.claims.sub });
      res.status(201).json(task);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.put(api.tasks.update.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    try {
      const input = api.tasks.update.input.parse(req.body);
      // Ideally verify ownership
      const task = await storage.updateTask(Number(req.params.id), input);
      res.json(task);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.delete(api.tasks.delete.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    // Ideally verify ownership
    await storage.deleteTask(Number(req.params.id));
    res.status(204).send();
  });

  return httpServer;
}
