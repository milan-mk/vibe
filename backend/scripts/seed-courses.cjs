const { MongoClient, ObjectId } = require('mongodb');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const DB_URL = process.env.DB_URL || 'mongodb+srv://milanmodak2005_db_user:Milan@port1.64rx0zm.mongodb.net/?appName=Port1';
const DB_NAME = process.env.DB_NAME || 'vibe';

async function seed() {
  console.log('🌱 Connecting to MongoDB database:', DB_NAME);
  const client = new MongoClient(DB_URL);
  await client.connect();
  const db = client.db(DB_NAME);

  const usersCol = db.collection('users');
  const coursesCol = db.collection('newCourse');
  const versionsCol = db.collection('newCourseVersion');
  const cohortsCol = db.collection('cohorts');
  const enrollmentsCol = db.collection('enrollment');
  const itemsGroupCol = db.collection('itemsGroup');
  const settingsCol = db.collection('courseSettings');
  const progressCol = db.collection('progress');
  const watchTimeCol = db.collection('watchTime');

  // Clear existing course & progress data for clean re-seed
  console.log('🧹 Clearing previous courses, enrollments, and progress...');
  await coursesCol.deleteMany({});
  await versionsCol.deleteMany({});
  await cohortsCol.deleteMany({});
  await enrollmentsCol.deleteMany({});
  await itemsGroupCol.deleteMany({});
  await settingsCol.deleteMany({});
  await progressCol.deleteMany({});
  await watchTimeCol.deleteMany({});

  // 1. Ensure all users have distinct full names & roles
  let users = await usersCol.find({}).toArray();
  const sampleUsersMeta = [
    { email: 'admin@vibe.local', firstName: 'Admin', lastName: 'Instructor', roles: 'admin' },
    { email: 'abhi@gmail.com', firstName: 'Abhi', lastName: 'Modak', roles: 'user' },
    { email: 'abhishek@gmail.com', firstName: 'Abhishek', lastName: 'Kumar', roles: 'user' },
    { email: 'akash@gmail.com', firstName: 'Akash', lastName: 'Singh', roles: 'user' },
    { email: 'naveen@gmail.com', firstName: 'Naveen', lastName: 'Sharma', roles: 'user' },
    { email: 'jeet@gmail.com', firstName: 'Jeet', lastName: 'Patel', roles: 'user' },
    { email: 'example@gmail.com', firstName: 'Example', lastName: 'Learner', roles: 'user' },
    { email: 'not@gmail.com', firstName: 'Nathan', lastName: 'Otis', roles: 'user' },
    { email: 'hell@gmail.com', firstName: 'Helena', lastName: 'Lee', roles: 'user' },
    { email: 'thor@gmail.com', firstName: 'Thor', lastName: 'Odinson', roles: 'user' },
    { email: 'iron@gmail.com', firstName: 'Tony', lastName: 'Stark', roles: 'user' },
  ];

  if (users.length === 0) {
    console.log('👤 No existing users found. Inserting default users...');
    const defaultUsers = sampleUsersMeta.map((meta, i) => ({
      _id: new ObjectId(),
      firebaseUID: `dev_uid_${i}`,
      email: meta.email,
      firstName: meta.firstName,
      lastName: meta.lastName,
      roles: meta.roles,
      createdAt: new Date(),
    }));
    await usersCol.insertMany(defaultUsers);
    users = defaultUsers;
  } else {
    // Update firstName/lastName for all existing users to ensure clean names
    for (const u of users) {
      const meta = sampleUsersMeta.find((m) => m.email === u.email);
      const firstName = meta ? meta.firstName : (u.firstName || u.email.split('@')[0]);
      const lastName = meta ? meta.lastName : (u.lastName || 'Learner');

      await usersCol.updateOne(
        { _id: u._id },
        { $set: { firstName, lastName, updatedAt: new Date() } }
      );
      u.firstName = firstName;
      u.lastName = lastName;
    }
  }
  console.log(`✅ Updated ${users.length} user(s) with distinct full names for Leaderboard.`);

  const adminUser = users.find((u) => u.roles === 'admin') || users[0];

  // 2. Define Sample Courses (Each containing 5 lessons)
  const sampleCoursesData = [
    {
      name: 'Full-Stack Web Development Bootcamp',
      description: 'Master modern frontend & backend development using HTML5, CSS3, JavaScript, React, Node.js, Express, and MongoDB.',
      versionName: 'v1.0 2026',
      versionDescription: 'Comprehensive 5-lesson curriculum covering full-stack web architectures.',
      modules: [
        {
          name: 'Module 1: Modern Frontend Foundations',
          description: 'Learn HTML5, CSS Grid, Modern ES6+ JavaScript, and React components.',
          sections: [
            {
              name: 'Section 1.1: Core HTML, CSS & Responsive Design',
              description: 'HTML5 semantic elements, Flexbox, CSS Grid, and responsive layout patterns.',
              items: [
                {
                  name: 'Lesson 1: Getting Started with HTML5 & Semantic Web',
                  description: 'Comprehensive video introduction to modern HTML5 tags and semantic layout design.',
                  type: 'VIDEO',
                  url: 'https://www.youtube.com/watch?v=kUMe1FH4CHE',
                },
                {
                  name: 'Lesson 2: Mastering CSS Grid and Flexbox Layout Architecture',
                  description: 'Interactive article guide on building flexible, responsive web user interfaces.',
                  type: 'BLOG',
                  content: '# Modern CSS Layout Systems\n\nCSS Grid and Flexbox have revolutionized web design. Flexbox handles 1D layouts while CSS Grid manages 2D grids with ease.\n\n### Key Concepts:\n- **Flex Container**: `display: flex` for direction & alignment.\n- **CSS Grid**: `grid-template-columns: repeat(auto-fit, minmax(300px, 1fr))` for fluid responsive grids.',
                },
              ],
            },
            {
              name: 'Section 1.2: JavaScript ES6+ & React Components',
              description: 'Modern JavaScript features, async programming, and React component state.',
              items: [
                {
                  name: 'Lesson 3: Modern JavaScript (ES6+), Async/Await & Promises',
                  description: 'Deep dive into arrow functions, destructuring, modules, and asynchronous API calls.',
                  type: 'VIDEO',
                  url: 'https://www.youtube.com/watch?v=hdI2bqOjy3c',
                },
                {
                  name: 'Lesson 4: Building Interactive React Components with Hooks',
                  description: 'Learn React component lifecycle, useState, useEffect, and custom hooks.',
                  type: 'VIDEO',
                  url: 'https://www.youtube.com/watch?v=w7ejDZ8SWv8',
                },
              ],
            },
          ],
        },
        {
          name: 'Module 2: Node.js & Database Architecture',
          description: 'Build production REST APIs with Express, TypeScript, and MongoDB.',
          sections: [
            {
              name: 'Section 2.1: Production REST API Design',
              description: 'Design patterns, middleware, MongoDB integration, and authentication.',
              items: [
                {
                  name: 'Lesson 5: Designing Scalable REST APIs with Node.js, Express & MongoDB',
                  description: 'Production best practices for API endpoint routing, controllers, and MongoDB models.',
                  type: 'BLOG',
                  content: '# Production REST API Architecture\n\nBuilding enterprise REST APIs requires modular controller routing, request validation schemas, error-handling middleware, and MongoDB database query optimization.\n\n### Recommended Layers:\n1. **Controllers**: Request & Response handlers\n2. **Services**: Business logic\n3. **Repositories**: Database access layer',
                },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'Data Structures & Algorithms Mastery',
      description: 'Deep dive into core algorithms, data structures, complexity analysis, dynamic programming, and problem solving.',
      versionName: 'v1.0 DSA',
      versionDescription: 'Comprehensive 5-lesson course on data structures and algorithmic complexity.',
      modules: [
        {
          name: 'Module 1: Complexity & Linear Data Structures',
          description: 'Big-O notation, Two Pointers, Sliding Window, Stacks, and Queues.',
          sections: [
            {
              name: 'Section 1.1: Complexity Analysis & Array Patterns',
              description: 'Time and space complexity tradeoffs, two-pointer search, and sliding window.',
              items: [
                {
                  name: 'Lesson 1: Asymptotic Analysis & Big-O Notation Fundamentals',
                  description: 'Video lecture explaining O(1), O(N), O(N log N), and O(N^2) complexity.',
                  type: 'VIDEO',
                  url: 'https://www.youtube.com/watch?v=g2o22C3CRfU',
                },
                {
                  name: 'Lesson 2: Two-Pointer and Sliding Window Algorithm Patterns',
                  description: 'In-depth guide to solving array and substring search problems efficiently.',
                  type: 'BLOG',
                  content: '# Algorithmic Problem Solving: Sliding Window & Two Pointers\n\nOptimizing nested loops from O(N^2) to linear O(N) is essential for coding interview mastery.\n\n### Common Patterns:\n- **Fast & Slow Pointers**: Detecting cycles in linked lists.\n- **Sliding Window**: Finding maximum sum subarrays or unique substrings.',
                },
              ],
            },
            {
              name: 'Section 1.2: Stacks, Queues & Linked Lists',
              description: 'Implementing and applying linear data structures.',
              items: [
                {
                  name: 'Lesson 3: Linked Lists, Stacks & Queues in Practice',
                  description: 'Understanding node pointers, LIFO stack operations, and FIFO queue buffering.',
                  type: 'VIDEO',
                  url: 'https://www.youtube.com/watch?v=F8AbOfQwl1c',
                },
              ],
            },
          ],
        },
        {
          name: 'Module 2: Trees, Graphs & Dynamic Programming',
          description: 'Binary trees, graph traversals, and dynamic programming optimization.',
          sections: [
            {
              name: 'Section 2.1: Tree & Graph Algorithms',
              description: 'Binary search trees, Depth-First Search (DFS), and Breadth-First Search (BFS).',
              items: [
                {
                  name: 'Lesson 4: Binary Trees & Graph Traversal (BFS & DFS)',
                  description: 'Video walkthrough of graph representations, adjacency lists, BFS, and DFS.',
                  type: 'VIDEO',
                  url: 'https://www.youtube.com/watch?v=pcKY4hjDrxk',
                },
                {
                  name: 'Lesson 5: Dynamic Programming: Overlapping Subproblems & Memoization',
                  description: 'Mastering top-down memoization and bottom-up tabular DP solutions.',
                  type: 'BLOG',
                  content: '# Dynamic Programming Strategy Guide\n\nDynamic Programming breaks complex combinatorial problems into overlapping subproblems.\n\n### Key Steps:\n1. Define the state function `dp(i)`\n2. Formulate the state transition recurrence relation\n3. Establish base cases and memoize computed values',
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
      versionDescription: 'Comprehensive 5-lesson guide to Machine Learning, Neural Nets, and LLMs.',
      modules: [
        {
          name: 'Module 1: Machine Learning & Supervised Models',
          description: 'Supervised learning, classification, regression, and model evaluation metrics.',
          sections: [
            {
              name: 'Section 1.1: Supervised Learning Core',
              description: 'Linear regression, decision trees, and classification algorithms.',
              items: [
                {
                  name: 'Lesson 1: Introduction to Artificial Intelligence & Supervised Learning',
                  description: 'Video overview of machine learning paradigms, training data, and loss functions.',
                  type: 'VIDEO',
                  url: 'https://www.youtube.com/watch?v=aircAruvnKk',
                },
                {
                  name: 'Lesson 2: Linear Regression, Decision Trees & Model Evaluation',
                  description: 'Guide to feature scaling, training/test splits, overfitting, and precision/recall metrics.',
                  type: 'BLOG',
                  content: '# Machine Learning Fundamentals\n\nMachine Learning algorithms discover patterns in training data to make predictions on unseen test samples.\n\n### Key Metrics:\n- **MSE / RMSE**: Regression error metrics\n- **Accuracy & F1-Score**: Classification evaluation metrics',
                },
              ],
            },
          ],
        },
        {
          name: 'Module 2: Deep Learning, Transformers & LLM Engineering',
          description: 'Neural networks, transformer attention mechanisms, and RAG applications.',
          sections: [
            {
              name: 'Section 2.1: Neural Networks & Large Language Models',
              description: 'Artificial neural networks, transformer architectures, and Generative AI.',
              items: [
                {
                  name: 'Lesson 3: Deep Learning & Artificial Neural Networks Explained',
                  description: 'Video breakdown of forward propagation, backpropagation, and activation functions.',
                  type: 'VIDEO',
                  url: 'https://www.youtube.com/watch?v=IHZwWFHWa-w',
                },
                {
                  name: 'Lesson 4: Transformer Architecture & Attention Mechanisms',
                  description: 'Understanding self-attention, positional encodings, and GPT-style generative decoders.',
                  type: 'VIDEO',
                  url: 'https://www.youtube.com/watch?v=SZorAJ4I-sA',
                },
                {
                  name: 'Lesson 5: Building LLM Applications with Prompt Engineering & RAG',
                  description: 'Guide to Retrieval-Augmented Generation, vector embeddings, and LLM orchestration.',
                  type: 'BLOG',
                  content: '# LLM Application Engineering & RAG\n\nRetrieval-Augmented Generation (RAG) connects Large Language Models to internal enterprise knowledge bases.\n\n### Pipeline Architecture:\n1. Document Chunking & Embedding Generation\n2. Vector Database Indexing (Cosine Similarity)\n3. Contextual Prompt Assembly & LLM Generation',
                },
              ],
            },
          ],
        },
      ],
    },
  ];

  // Distribution of completion percentages for realistic Leaderboard ranking
  const studentProgressTiers = [
    { completedCount: 5, percentage: 100, isFinisher: true, watchSeconds: 7200 }, // #1 Finisher
    { completedCount: 5, percentage: 100, isFinisher: true, watchSeconds: 6800 }, // #2 Finisher
    { completedCount: 4, percentage: 80, isFinisher: false, watchSeconds: 5400 },  // Active #1
    { completedCount: 3, percentage: 60, isFinisher: false, watchSeconds: 4100 },  // Active #2
    { completedCount: 3, percentage: 60, isFinisher: false, watchSeconds: 3800 },  // Active #3
    { completedCount: 2, percentage: 40, isFinisher: false, watchSeconds: 2600 },  // Active #4
    { completedCount: 2, percentage: 40, isFinisher: false, watchSeconds: 2200 },  // Active #5
    { completedCount: 1, percentage: 20, isFinisher: false, watchSeconds: 1200 },  // Active #6
    { completedCount: 1, percentage: 20, isFinisher: false, watchSeconds: 900 },   // Active #7
    { completedCount: 0, percentage: 0, isFinisher: false, watchSeconds: 0 },      // Active #8
  ];

  for (const cData of sampleCoursesData) {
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
    const builtModules = [];
    const allItemsList = [];
    let lessonCount = 0;

    for (let mIndex = 0; mIndex < cData.modules.length; mIndex++) {
      const m = cData.modules[mIndex];
      const moduleId = new ObjectId();
      const builtSections = [];

      for (let sIndex = 0; sIndex < m.sections.length; sIndex++) {
        const s = m.sections[sIndex];
        const sectionId = new ObjectId();
        const itemsGroupId = new ObjectId();

        const sectionItems = s.items.map((item, iIndex) => {
          lessonCount++;
          const itemIdStr = new ObjectId().toString();
          const itemObj = {
            itemId: itemIdStr,
            moduleId: moduleId,
            sectionId: sectionId,
            order: `${iIndex + 1}`,
            isLast: iIndex === s.items.length - 1,
            name: item.name,
            description: item.description,
            type: item.type,
            itemDetails: item.type === 'VIDEO' ? { URL: item.url, source: 'YOUTUBE' } : { title: item.name, content: item.content, estimatedReadTimeInMinutes: 7, tags: ['tutorial'] },
          };
          allItemsList.push(itemObj);
          return itemObj;
        });

        const itemsGroupDoc = {
          _id: itemsGroupId,
          courseVersionId: versionId,
          moduleId: moduleId,
          moduleName: m.name,
          sectionId: sectionId,
          sectionName: s.name,
          items: sectionItems,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        await itemsGroupCol.insertOne(itemsGroupDoc);

        builtSections.push({
          sectionId: sectionId,
          name: s.name,
          description: s.description,
          order: `${sIndex + 1}`,
          isHidden: false,
          itemsGroupId: itemsGroupId,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }

      builtModules.push({
        moduleId: moduleId,
        name: m.name,
        description: m.description,
        order: `${mIndex + 1}`,
        isHidden: false,
        sections: builtSections,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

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
      itemCounts: { VIDEO: 3, QUIZ: 0, BLOG: 2 },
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

    // Create CourseSettings (isPublic = true)
    await settingsCol.insertOne({
      _id: new ObjectId(),
      courseId: courseId,
      courseVersionId: versionId,
      settings: {
        isPublic: true,
        linearProgressionEnabled: false,
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    console.log(`✨ Created course "${cData.name}" with ${lessonCount} lessons (ID: ${courseId})`);

    // 3. Populate Leaderboard & Student Progress
    for (let uIndex = 0; uIndex < users.length; uIndex++) {
      const u = users[uIndex];
      const uId = new ObjectId(u._id);
      const role = u.roles === 'admin' ? 'INSTRUCTOR' : 'STUDENT';
      const tier = studentProgressTiers[uIndex % studentProgressTiers.length];

      const currentItemIndex = Math.min(tier.completedCount, allItemsList.length - 1);
      const activeItem = allItemsList[currentItemIndex];

      // Create Progress record for Leaderboard
      const isCompleted = tier.percentage >= 100;
      const completedAt = isCompleted ? new Date(Date.now() - (uIndex * 3600000)) : null;

      await progressCol.insertOne({
        _id: new ObjectId(),
        userId: uId,
        courseId: courseId,
        courseVersionId: versionId,
        cohortId: cohortId,
        cohort: cohortId.toString(),
        currentModule: activeItem ? activeItem.moduleId : builtModules[0].moduleId,
        currentSection: activeItem ? activeItem.sectionId : builtModules[0].sections[0].sectionId,
        currentItem: activeItem ? activeItem.itemId : allItemsList[0].itemId,
        completed: isCompleted,
        completedAt: completedAt,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Create WatchTime record
      if (tier.watchSeconds > 0 && activeItem) {
        await watchTimeCol.insertOne({
          _id: new ObjectId(),
          userId: uId,
          courseId: courseId,
          courseVersionId: versionId,
          itemId: activeItem.itemId,
          watchTime: tier.watchSeconds,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }

      // Create Enrollment with percentage
      await enrollmentsCol.insertOne({
        _id: new ObjectId(),
        userId: uId,
        courseId: courseId,
        courseVersionId: versionId,
        role: role,
        status: 'ACTIVE',
        cohortId: cohortId,
        enrollmentDate: new Date(Date.now() - (10 - uIndex) * 86400000),
        percentCompleted: tier.percentage,
        completionPercentage: tier.percentage,
        completedItemsCount: tier.completedCount,
        hpPoints: tier.completedCount * 100,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      console.log(`  └─ User ${u.firstName} ${u.lastName} (${u.email}): ${tier.percentage}% completed (${tier.completedCount}/5 items) ${tier.isFinisher ? '🏆 Finisher' : '⚡ Active'}`);
    }
  }

  console.log('🎉 Course seeding with completion percentages & leaderboard rankings completed successfully!');
  await client.close();
}

seed().catch((err) => {
  console.error('❌ Error seeding courses:', err);
  process.exit(1);
});
