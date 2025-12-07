// Quick test script to check course data
const sql = require('./config/database');

async function testCourse() {
  try {
    console.log('Testing course API...\n');
    
    // Check if courses table exists and has data
    const courses = await sql`SELECT id, title FROM courses LIMIT 5`;
    console.log(`Found ${courses.length} courses:`);
    courses.forEach(c => console.log(`  - ID: ${c.id}, Title: ${c.title}`));
    
    if (courses.length === 0) {
      console.log('\n⚠️  No courses found in database!');
      console.log('You need to add a course first.');
      return;
    }
    
    // Test getting course by ID
    const courseId = courses[0].id;
    console.log(`\nTesting course ID: ${courseId}`);
    
    const course = await sql`SELECT * FROM courses WHERE id = ${courseId}`;
    if (course.length === 0) {
      console.log('❌ Course not found');
      return;
    }
    
    console.log('✅ Course found:', course[0].title);
    
    // Test modules query
    try {
      const modules = await sql`
        SELECT m.*, 
               COALESCE(
                 json_agg(
                   json_build_object(
                     'id', l.id,
                     'title', l.title,
                     'duration', l.duration,
                     'video_url', l.video_url,
                     'order_index', l.order_index
                   ) ORDER BY l.order_index
                 ) FILTER (WHERE l.id IS NOT NULL),
                 '[]'::json
               ) as lessons
        FROM course_modules m
        LEFT JOIN course_lessons l ON m.id = l.module_id
        WHERE m.course_id = ${courseId}
        GROUP BY m.id
        ORDER BY m.order_index
      `;
      console.log(`✅ Found ${modules.length} modules`);
      modules.forEach((m, i) => {
        const lessonCount = m.lessons ? (Array.isArray(m.lessons) ? m.lessons.length : 0) : 0;
        console.log(`   Module ${i + 1}: ${m.title} (${lessonCount} lessons)`);
      });
    } catch (moduleError) {
      console.log('⚠️  Error fetching modules:', moduleError.message);
      console.log('   This might be okay if there are no modules yet.');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.message.includes('does not exist')) {
      console.error('\n💡 Database tables not initialized!');
      console.error('   Run: cd server && npm run db:init');
    }
  } finally {
    process.exit(0);
  }
}

testCourse();

