import { MongoClient, ObjectId } from 'mongodb';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load backend .env
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../backend/.env') });

const DB_URL = process.env.DB_URL || 'mongodb+srv://milanmodak2005_db_user:Milan@port1.64rx0zm.mongodb.net/?appName=Port1';
const DB_NAME = process.env.DB_NAME || 'vibe';

async function seed() {
  console.log('🌱 Connecting to MongoDB database:', DB_NAME);
  const client = new MongoClient(DB_URL);
  await client.connect();
  const db = client.db(DB_NAME);

  const usersCol = db.collection('users');
  const coursesCol = db.collection('courses');
  const versionsCol = db.collection('courseVersions');
  const cohortsCol = db.collection('cohorts');
  const enrollmentsCol = db.collection('enrollments');
  const itemsGroupCol = db.collection('itemsGroup');
  const itemsCol = db.collection('items');

  // 1. Ensure users exist
  let users = await usersCol.find({}).toArray();
  if (users.length === 0) {
    console.log('👤 No existing users found. Inserting default admin and student users...');
    const defaultAdmin = {
      _id: new ObjectId(),
      firebaseUID: 'admin_dev_uid_001',
      email: 'admin@vibe.local',
      firstName: 'Admin',
      lastName: 'Instructor',
      roles: 'admin',
      createdAt: new Date(),
    };
    const defaultStudent = {
      _id: new ObjectId(),
      firebaseUID: 'student_dev_uid_001',
      email: 'student@vibe.local',
      firstName: 'Demo',
      lastName: 'Student',
      roles: 'user',
      createdAt: new Date(),
    };
    await usersCol.insertMany([defaultAdmin, defaultStudent]);
    users = [defaultAdmin, defaultStudent];
  }
  console.log(`✅ Found ${users.length} user(s) in database.`);

  const adminUser = users.find((u: any) => u.roles === 'admin') || users[0];

  // 2. Define Sample Courses
  const sampleCoursesData = [
    {
      name: 'Full-Stack Web Development Bootcamp',
      description: 'Master modern frontend & backend development using HTML5, CSS3, JavaScript, React, Node.js, Express, and MongoDB.',
      versionName: 'v1.0 2026',
      versionDescription: 'Comprehensive curriculum covering full-stack web architectures.',
      modules: [
        {
          name: 'Module 1: Modern Frontend Development',
          description: 'Learn UI design systems, responsive web development, and React components.',
          sections: [
            {
              name: 'Section 1.1: Core HTML, CSS & Layouts',
              description: 'HTML5 semantic elements, Flexbox, CSS Grid, and responsive design principles.',
              items: [
                {
                  name: 'Introduction to Responsive Web Design',
                  description: 'Video overview of modern CSS Grid & Flexbox layout techniques.',
                  type: 'VIDEO',
                  url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                },
                {
                  name: 'Mastering Modern CSS & Layout Architecture',
                  description: 'Comprehensive guide to building maintainable design systems.',
                  type: 'BLOG',
                  content: 'Modern CSS has evolved significantly with CSS Grid, Custom Properties, and Container Queries...',
                },
              ],
            },
            {
              name: 'Section 1.2: React & Component Architecture',
              description: 'Hooks, state management, and modern component design patterns.',
              items: [
                {
                  name: 'React 19 & State Management Fundamentals',
                  description: 'Learn useState, useEffect, and custom hooks.',
                  type: 'VIDEO',
                  url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                },
              ],
            },
          ],
        },
        {
          name: 'Module 2: Node.js & Database Architecture',
          description: 'Build robust REST APIs with Node.js, Express, TypeScript, and MongoDB.',
          sections: [
            {
              name: 'Section 2.1: REST API Development',
              description: 'Design patterns, middleware, validation, and error handling.',
              items: [
                {
                  name: 'Building Production-Grade REST APIs with Express',
                  description: 'Detailed tutorial on scalable API architecture.',
                  type: 'BLOG',
                  content: 'REST API design relies on consistent resource naming, appropriate HTTP verbs, and structured JSON responses...',
                },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'Data Structures & Algorithms Mastery',
      description: 'Deep dive into fundamental algorithms, data structures, complexity analysis, and problem-solving techniques.',
      versionName: 'v1.0 DSA',
      versionDescription: 'Problem solving for coding interviews and high-performance computing.',
      modules: [
        {
          name: 'Module 1: Core Data Structures',
          description: 'Arrays, Hash Tables, Linked Lists, Stacks, and Queues.',
          sections: [
            {
              name: 'Section 1.1: Hash Maps & Two-Pointer Techniques',
              description: 'Optimizing search and lookup from O(N^2) to O(N).',
              items: [
                {
                  name: 'Two Pointers & Sliding Window Algorithms',
                  description: 'Video lecture on essential array manipulation patterns.',
                  type: 'VIDEO',
                  url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                },
              ],
            },
          ],
        },
        {
          name: 'Module 2: Advanced Graph Algorithms & Dynamic Programming',
          description: 'BFS, DFS, Dijkstra, Topo Sort, and Memoization.',
          sections: [
            {
              name: 'Section 2.1: Dynamic Programming Foundations',
              description: 'Breaking complex problems into overlapping subproblems.',
              items: [
                {
                  name: 'Dynamic Programming Patterns Demystified',
                  description: 'Comprehensive study guide for 1D and 2D DP problems.',
                  type: 'BLOG',
                  content: 'Dynamic Programming optimizes recursive solutions by storing intermediate results...',
                },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'Generative AI & Machine Learning Foundations',
      description: 'Explore artificial intelligence, neural networks, transformers, and LLM application development.',
      versionName: 'v1.0 GenAI',
      versionDescription: 'Introductory to intermediate machine learning and LLM engineering.',
      modules: [
        {
          name: 'Module 1: Machine Learning Core',
          description: 'Supervised, unsupervised learning, and feature engineering.',
          sections: [
            {
              name: 'Section 1.1: Supervised Learning Algorithms',
              description: 'Regression, Decision Trees, and Random Forests.',
              items: [
                {
                  name: 'Introduction to Supervised Machine Learning',
                  description: 'Overview of predictive modeling concepts.',
                  type: 'VIDEO',
                  url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                },
              ],
            },
          ],
        },
      ],
    },
  ];

  for (const cData of sampleCoursesData) {
    // Check if course already exists by name
    const existingCourse = await coursesCol.findOne({ name: cData.name });
    if (existingCourse) {
      console.log(`ℹ️ Course "${cData.name}" already exists (ID: ${existingCourse._id}). Skipping creation.`);
      continue;
    }

    const courseId = new ObjectId();
    const versionId = new ObjectId();
    const cohortId = new ObjectId();

    // Create Cohort
    const cohortDoc = {
      _id: cohortId,
      name: 'Default Cohort',
      courseId: courseId,
      courseVersionId: versionId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    await cohortsCol.insertOne(cohortDoc);

    // Build Modules and Sections
    const builtModules = cData.modules.map((m, mIndex) => {
      const moduleId = new ObjectId();
      const builtSections = m.sections.map((s, sIndex) => {
        const sectionId = new ObjectId();
        const itemsGroupId = new ObjectId();

        // Create ItemGroup
        const itemsGroupDoc = {
          _id: itemsGroupId,
          courseVersionId: versionId,
          moduleId: moduleId,
          moduleName: m.name,
          sectionId: sectionId,
          sectionName: s.name,
          items: s.items.map((item, iIndex) => ({
            itemId: new ObjectId().toString(),
            order: `${iIndex + 1}`,
            isLast: iIndex === s.items.length - 1,
            name: item.name,
            description: item.description,
            type: item.type,
            itemDetails: item.type === 'VIDEO' ? { URL: item.url, source: 'YOUTUBE' } : { title: item.name, content: item.content, estimatedReadTimeInMinutes: 5, tags: ['tutorial'] },
          })),
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        itemsGroupCol.insertOne(itemsGroupDoc);

        return {
          sectionId: sectionId,
          name: s.name,
          description: s.description,
          order: `${sIndex + 1}`,
          isHidden: false,
          itemsGroupId: itemsGroupId,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
      });

      return {
        moduleId: moduleId,
        name: m.name,
        description: m.description,
        order: `${mIndex + 1}`,
        isHidden: false,
        sections: builtSections,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    });

    // Create CourseVersion
    const versionDoc = {
      _id: versionId,
      courseId: courseId,
      version: cData.versionName,
      description: cData.versionDescription,
      versionStatus: 'active',
      cohorts: [cohortId],
      modules: builtModules,
      totalItems: 5,
      itemCounts: { VIDEO: 3, QUIZ: 1, BLOG: 1 },
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    await versionsCol.insertOne(versionDoc);

    // Create Course
    const courseDoc = {
      _id: courseId,
      name: cData.name,
      description: cData.description,
      versions: [versionId],
      instructors: [adminUser._id],
      createdAt: new Date(),
      updatedAt: new Date(),
      isDeleted: false,
    };
    await coursesCol.insertOne(courseDoc);

    console.log(`✨ Created course: "${cData.name}" (ID: ${courseId})`);

    // Enroll all users into this course
    for (const u of users) {
      const uId = u._id;
      const role = u.roles === 'admin' ? 'INSTRUCTOR' : 'STUDENT';
      const existingEnrollment = await enrollmentsCol.findOne({
        userId: uId,
        courseId: courseId,
        courseVersionId: versionId,
      });

      if (!existingEnrollment) {
        await enrollmentsCol.insertOne({
          _id: new ObjectId(),
          userId: uId,
          courseId: courseId,
          courseVersionId: versionId,
          role: role,
          status: 'ACTIVE',
          cohortId: cohortId,
          enrollmentDate: new Date(),
          percentCompleted: 0,
          completedItemsCount: 0,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
        console.log(`  └─ Enrolled user ${u.email} (${role})`);
      }
    }
  }

  console.log('🎉 Course seeding completed successfully!');
  await client.close();
}

seed().catch((err) => {
  console.error('❌ Error seeding courses:', err);
  process.exit(1);
});
