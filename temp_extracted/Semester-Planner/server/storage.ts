import { 
  courses, scheduleItems, assignments, tasks,
  type Course, type InsertCourse, type UpdateCourseRequest,
  type ScheduleItem, type InsertScheduleItem, type UpdateScheduleItemRequest,
  type Assignment, type InsertAssignment, type UpdateAssignmentRequest,
  type Task, type InsertTask, type UpdateTaskRequest,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte } from "drizzle-orm";

export interface IStorage {
  // Courses
  getCourses(userId: string): Promise<Course[]>;
  getCourse(id: number): Promise<Course | undefined>;
  createCourse(course: InsertCourse): Promise<Course>;
  updateCourse(id: number, course: UpdateCourseRequest): Promise<Course>;
  deleteCourse(id: number): Promise<void>;

  // Schedule
  getScheduleItems(courseId?: number): Promise<ScheduleItem[]>; // Expand later to filter by user if needed via course join
  createScheduleItem(item: InsertScheduleItem): Promise<ScheduleItem>;
  updateScheduleItem(id: number, item: UpdateScheduleItemRequest): Promise<ScheduleItem>;
  deleteScheduleItem(id: number): Promise<void>;

  // Assignments
  getAssignments(userId: string, courseId?: number): Promise<Assignment[]>;
  getAssignment(id: number): Promise<Assignment | undefined>;
  createAssignment(assignment: InsertAssignment): Promise<Assignment>;
  updateAssignment(id: number, assignment: UpdateAssignmentRequest): Promise<Assignment>;
  deleteAssignment(id: number): Promise<void>;

  // Tasks
  getTasks(userId: string): Promise<Task[]>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: number, task: UpdateTaskRequest): Promise<Task>;
  deleteTask(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // Courses
  async getCourses(userId: string): Promise<Course[]> {
    return await db.select().from(courses).where(eq(courses.userId, userId));
  }

  async getCourse(id: number): Promise<Course | undefined> {
    const [course] = await db.select().from(courses).where(eq(courses.id, id));
    return course;
  }

  async createCourse(insertCourse: InsertCourse): Promise<Course> {
    const [course] = await db.insert(courses).values(insertCourse).returning();
    return course;
  }

  async updateCourse(id: number, updates: UpdateCourseRequest): Promise<Course> {
    const [course] = await db.update(courses).set(updates).where(eq(courses.id, id)).returning();
    return course;
  }

  async deleteCourse(id: number): Promise<void> {
    await db.delete(courses).where(eq(courses.id, id));
  }

  // Schedule
  async getScheduleItems(courseId?: number): Promise<ScheduleItem[]> {
    if (courseId) {
      return await db.select().from(scheduleItems).where(eq(scheduleItems.courseId, courseId));
    }
    return await db.select().from(scheduleItems);
  }

  async createScheduleItem(insertItem: InsertScheduleItem): Promise<ScheduleItem> {
    const [item] = await db.insert(scheduleItems).values(insertItem).returning();
    return item;
  }

  async updateScheduleItem(id: number, updates: UpdateScheduleItemRequest): Promise<ScheduleItem> {
    const [item] = await db.update(scheduleItems).set(updates).where(eq(scheduleItems.id, id)).returning();
    return item;
  }

  async deleteScheduleItem(id: number): Promise<void> {
    await db.delete(scheduleItems).where(eq(scheduleItems.id, id));
  }

  // Assignments
  async getAssignments(userId: string, courseId?: number): Promise<Assignment[]> {
    if (courseId) {
      return await db.select().from(assignments).where(and(eq(assignments.userId, userId), eq(assignments.courseId, courseId)));
    }
    return await db.select().from(assignments).where(eq(assignments.userId, userId));
  }

  async getAssignment(id: number): Promise<Assignment | undefined> {
    const [assignment] = await db.select().from(assignments).where(eq(assignments.id, id));
    return assignment;
  }

  async createAssignment(insertAssignment: InsertAssignment): Promise<Assignment> {
    const [assignment] = await db.insert(assignments).values(insertAssignment).returning();
    return assignment;
  }

  async updateAssignment(id: number, updates: UpdateAssignmentRequest): Promise<Assignment> {
    const [assignment] = await db.update(assignments).set(updates).where(eq(assignments.id, id)).returning();
    return assignment;
  }

  async deleteAssignment(id: number): Promise<void> {
    await db.delete(assignments).where(eq(assignments.id, id));
  }

  // Tasks
  async getTasks(userId: string): Promise<Task[]> {
    return await db.select().from(tasks).where(eq(tasks.userId, userId));
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    const [task] = await db.insert(tasks).values(insertTask).returning();
    return task;
  }

  async updateTask(id: number, updates: UpdateTaskRequest): Promise<Task> {
    const [task] = await db.update(tasks).set(updates).where(eq(tasks.id, id)).returning();
    return task;
  }

  async deleteTask(id: number): Promise<void> {
    await db.delete(tasks).where(eq(tasks.id, id));
  }
}

export const storage = new DatabaseStorage();
