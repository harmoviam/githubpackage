// Script to add sample course data for testing
const sql = require('./config/database');

async function addSampleCourse() {
  try {
    console.log('Adding sample course data...\n');
    
    // Add a sample course (matching actual schema)
    const courseResult = await sql`
      INSERT INTO courses (title, description, instructor, category, duration, price, students_count, rating)
      VALUES (
        'Introduction to React',
        'Learn React from scratch. Build modern web applications with React hooks, components, and best practices.',
        'John Doe',
        'Technology',
        '10 hours',
        49.99,
        1250,
        4.80
      )
      RETURNING id, title
    `;
    
    const course = courseResult[0];
    console.log(`✅ Created course: ${course.title} (ID: ${course.id})`);
    
    // Add a module
    const moduleResult = await sql`
      INSERT INTO course_modules (course_id, title, order_index)
      VALUES (${course.id}, 'Getting Started with React', 1)
      RETURNING id, title
    `;
    
    const module = moduleResult[0];
    console.log(`✅ Created module: ${module.title} (ID: ${module.id})`);
    
    // Add lessons with video URLs
    const lessons = [
      {
        title: 'Welcome to React',
        duration: '5:30',
        video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', // Replace with actual video
        order_index: 1
      },
      {
        title: 'Setting Up Your Environment',
        duration: '8:15',
        video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        order_index: 2
      },
      {
        title: 'Your First React Component',
        duration: '12:00',
        video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        order_index: 3
      }
    ];
    
    for (const lesson of lessons) {
      const lessonResult = await sql`
        INSERT INTO course_lessons (module_id, title, duration, video_url, order_index)
        VALUES (${module.id}, ${lesson.title}, ${lesson.duration}, ${lesson.video_url}, ${lesson.order_index})
        RETURNING id, title
      `;
      console.log(`✅ Created lesson: ${lessonResult[0].title} (ID: ${lessonResult[0].id})`);
    }
    
    // Add another module
    const module2Result = await sql`
      INSERT INTO course_modules (course_id, title, order_index)
      VALUES (${course.id}, 'React Hooks', 2)
      RETURNING id, title
    `;
    
    const module2 = module2Result[0];
    console.log(`✅ Created module: ${module2.title} (ID: ${module2.id})`);
    
    // Add lessons to second module
    const lessons2 = [
      {
        title: 'Introduction to Hooks',
        duration: '15:20',
        video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        order_index: 1
      },
      {
        title: 'useState Hook',
        duration: '18:45',
        video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        order_index: 2
      }
    ];
    
    for (const lesson of lessons2) {
      const lessonResult = await sql`
        INSERT INTO course_lessons (module_id, title, duration, video_url, order_index)
        VALUES (${module2.id}, ${lesson.title}, ${lesson.duration}, ${lesson.video_url}, ${lesson.order_index})
        RETURNING id, title
      `;
      console.log(`✅ Created lesson: ${lessonResult[0].title} (ID: ${lessonResult[0].id})`);
    }
    
    console.log(`\n✅ Sample course created successfully!`);
    console.log(`\n📝 Course ID: ${course.id}`);
    console.log(`🌐 Test it at: http://localhost:3000/courses/${course.id}`);
    console.log(`\n💡 Note: Replace video URLs with actual YouTube/Vimeo URLs for real videos.`);
    
  } catch (error) {
    console.error('❌ Error adding sample course:', error.message);
    if (error.message.includes('does not exist')) {
      console.error('\n💡 Database tables not initialized!');
      console.error('   Run: npm run db:init');
    } else {
      console.error('Full error:', error);
    }
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

addSampleCourse();

