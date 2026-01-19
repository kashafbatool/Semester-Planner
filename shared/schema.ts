import { pgTable, text, serial, integer, boolean, timestamp, jsonb, varchar } from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { index } from "drizzle-orm/pg-core";

// === AUTH MODELS (Replit Auth) ===
// Session storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)]
);

// User storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;


// === TABLE DEFINITIONS ===

export const courses = pgTable("courses", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(), // Linked to auth.users.id
  name: text("name").notNull(),
  code: text("code"),
  color: text("color").notNull().default("#3b82f6"), // Hex color code
  location: text("location"),
  instructor: text("instructor"),
  credits: integer("credits"),
  syllabusUrl: text("syllabus_url"),
});

export const scheduleItems = pgTable("schedule_items", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id").notNull().references(() => courses.id, { onDelete: 'cascade' }),
  dayOfWeek: integer("day_of_week").notNull(), // 0 = Sunday, 1 = Monday, etc.
  startTime: text("start_time").notNull(), // HH:mm format
  endTime: text("end_time").notNull(), // HH:mm format
  location: text("location"), // Override course location if needed
  type: text("type").default("lecture"), // lecture, lab, tutorial, etc.
});

export const assignments = pgTable("assignments", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  courseId: integer("course_id").references(() => courses.id, { onDelete: 'set null' }),
  title: text("title").notNull(),
  description: text("description"),
  dueDate: timestamp("due_date"),
  status: text("status").default("pending"), // pending, in_progress, completed
  priority: text("priority").default("medium"), // low, medium, high
  type: text("type").default("assignment"), // assignment, exam, project, reading
  completedAt: timestamp("completed_at"),
  grade: text("grade"),
  weight: integer("weight"), // Percentage weight of final grade
});

export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  priority: text("priority").default("medium"),
  estimatedTime: integer("estimated_time"), // in minutes
  dueDate: timestamp("due_date"),
  completed: boolean("completed").default(false),
  assignmentId: integer("assignment_id").references(() => assignments.id, { onDelete: 'set null' }),
  createdAt: timestamp("created_at").defaultNow(),
});

// === RELATIONS ===

export const coursesRelations = relations(courses, ({ many }) => ({
  scheduleItems: many(scheduleItems),
  assignments: many(assignments),
}));

export const scheduleItemsRelations = relations(scheduleItems, ({ one }) => ({
  course: one(courses, {
    fields: [scheduleItems.courseId],
    references: [courses.id],
  }),
}));

export const assignmentsRelations = relations(assignments, ({ one, many }) => ({
  course: one(courses, {
    fields: [assignments.courseId],
    references: [courses.id],
  }),
  tasks: many(tasks),
}));

export const tasksRelations = relations(tasks, ({ one }) => ({
  assignment: one(assignments, {
    fields: [tasks.assignmentId],
    references: [assignments.id],
  }),
}));

// === BASE SCHEMAS ===

export const insertCourseSchema = createInsertSchema(courses).omit({ id: true, userId: true });
export const insertScheduleItemSchema = createInsertSchema(scheduleItems).omit({ id: true });
export const insertAssignmentSchema = createInsertSchema(assignments).omit({ id: true, userId: true, completedAt: true });
export const insertTaskSchema = createInsertSchema(tasks).omit({ id: true, userId: true, createdAt: true });

// === EXPLICIT API CONTRACT TYPES ===

export type Course = typeof courses.$inferSelect;
export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type ScheduleItem = typeof scheduleItems.$inferSelect;
export type InsertScheduleItem = z.infer<typeof insertScheduleItemSchema>;
export type Assignment = typeof assignments.$inferSelect;
export type InsertAssignment = z.infer<typeof insertAssignmentSchema>;
export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;

// Request types
export type CreateCourseRequest = InsertCourse;
export type UpdateCourseRequest = Partial<InsertCourse>;

export type CreateScheduleItemRequest = InsertScheduleItem;
export type UpdateScheduleItemRequest = Partial<InsertScheduleItem>;

export type CreateAssignmentRequest = InsertAssignment;
export type UpdateAssignmentRequest = Partial<InsertAssignment>;

export type CreateTaskRequest = InsertTask;
export type UpdateTaskRequest = Partial<InsertTask>;

// Response types
export type CourseResponse = Course & { scheduleItems?: ScheduleItem[] };
export type AssignmentResponse = Assignment & { course?: Course };
