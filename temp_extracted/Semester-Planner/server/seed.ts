import { storage } from "./storage";
import { db } from "./db";
import { users } from "@shared/models/auth";
import { eq } from "drizzle-orm";

async function seed() {
    console.log("Seeding database...");
    
    // Check if we have any users to attach data to
    // In a real scenario, we might create a dummy user or wait for first login.
    // But for "demo" purposes, we can't easily inject data for a user that doesn't exist.
    // However, we can create a demo user if none exists.
    
    // Let's see if there are any users
    const allUsers = await db.select().from(users);
    let userId: string;

    if (allUsers.length === 0) {
        console.log("No users found. Creating demo user.");
        // Create a demo user for testing if one doesn't exist
        // This user won't be able to login via Replit Auth easily unless the ID matches,
        // but it allows us to see data in the DB.
        // BETTER APPROACH: Don't seed user-specific data until a user exists.
        // OR: Just return if no users.
        console.log("Skipping seed until a user logs in. The app will be empty initially.");
        return;
    } else {
        userId = allUsers[0].id;
        console.log(`Seeding data for user ${userId}`);
    }

    // Check if courses exist
    const courses = await storage.getCourses(userId);
    if (courses.length === 0) {
        console.log("Creating courses...");
        const c1 = await storage.createCourse({
            name: "Introduction to Computer Science",
            code: "CS101",
            color: "#3b82f6", // Blue
            location: "Building A, Room 302",
            instructor: "Dr. Smith",
            credits: 3,
            userId
        });

        const c2 = await storage.createCourse({
            name: "Calculus I",
            code: "MATH101",
            color: "#ef4444", // Red
            location: "Building B, Room 105",
            instructor: "Prof. Johnson",
            credits: 4,
            userId
        });

        const c3 = await storage.createCourse({
            name: "History of Art",
            code: "ART101",
            color: "#10b981", // Emerald
            location: "Building C, Room 201",
            instructor: "Ms. Davis",
            credits: 3,
            userId
        });

        // Schedule
        console.log("Creating schedule...");
        // CS101: Mon/Wed 10:00 - 11:30
        await storage.createScheduleItem({ courseId: c1.id, dayOfWeek: 1, startTime: "10:00", endTime: "11:30", type: "lecture" });
        await storage.createScheduleItem({ courseId: c1.id, dayOfWeek: 3, startTime: "10:00", endTime: "11:30", type: "lecture" });
        
        // MATH101: Tue/Thu 09:00 - 10:30
        await storage.createScheduleItem({ courseId: c2.id, dayOfWeek: 2, startTime: "09:00", endTime: "10:30", type: "lecture" });
        await storage.createScheduleItem({ courseId: c2.id, dayOfWeek: 4, startTime: "09:00", endTime: "10:30", type: "lecture" });

        // ART101: Fri 13:00 - 16:00
        await storage.createScheduleItem({ courseId: c3.id, dayOfWeek: 5, startTime: "13:00", endTime: "16:00", type: "lecture" });

        // Assignments
        console.log("Creating assignments...");
        await storage.createAssignment({
            userId,
            courseId: c1.id,
            title: "Programming Assignment 1",
            description: "Build a simple calculator.",
            dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3), // 3 days from now
            status: "pending",
            priority: "high",
            type: "assignment"
        });

        await storage.createAssignment({
            userId,
            courseId: c2.id,
            title: "Midterm Exam",
            description: "Chapters 1-5",
            dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 14), // 2 weeks
            status: "pending",
            priority: "high",
            type: "exam"
        });

        // Tasks
        console.log("Creating tasks...");
        await storage.createTask({
            userId,
            title: "Buy textbooks",
            priority: "medium",
            estimatedTime: 60
        });
        
        console.log("Seeding complete!");
    } else {
        console.log("Data already exists. Skipping seed.");
    }
}

seed().catch(console.error);
