const sql = require('./config/database');
require('dotenv').config();

// Popular React tutorial videos from YouTube (educational content)
const REACT_VIDEOS = [
  // Module 1: React Basics
  {
    title: 'Introduction to React',
    video_url: 'https://www.youtube.com/embed/SqcY0GlETPk', // React Tutorial for Beginners
    duration: '15:30'
  },
  {
    title: 'JSX and Components',
    video_url: 'https://www.youtube.com/embed/7fPXI_MnBOY', // React JSX Tutorial
    duration: '12:45'
  },
  {
    title: 'Props and State',
    video_url: 'https://www.youtube.com/embed/IYvD9oBCuJI', // React Props and State
    duration: '18:20'
  },
  
  // Module 2: React Hooks
  {
    title: 'useState Hook',
    video_url: 'https://www.youtube.com/embed/4pO-HcG2igk', // React Hooks useState
    duration: '14:15'
  },
  {
    title: 'useEffect Hook',
    video_url: 'https://www.youtube.com/embed/0ZJgIjI4Yhc', // React useEffect Hook
    duration: '16:30'
  },
  {
    title: 'Custom Hooks',
    video_url: 'https://www.youtube.com/embed/6ThXsUwLWvc', // Custom React Hooks
    duration: '13:45'
  },
  
  // Module 3: React Router
  {
    title: 'React Router Setup',
    video_url: 'https://www.youtube.com/embed/Ul3y1LXxzdU', // React Router Tutorial
    duration: '17:00'
  },
  {
    title: 'Route Parameters',
    video_url: 'https://www.youtube.com/embed/k2Zk5cbiZhg', // React Router Params
    duration: '11:30'
  },
  {
    title: 'Protected Routes',
    video_url: 'https://www.youtube.com/embed/Y0-qdp-XBJg', // Protected Routes in React
    duration: '14:20'
  },
  
  // Module 4: State Management
  {
    title: 'Context API',
    video_url: 'https://www.youtube.com/embed/35lXWvCuM8o', // React Context API
    duration: '19:45'
  },
  {
    title: 'Redux Basics',
    video_url: 'https://www.youtube.com/embed/9boMnm5X9ak', // Redux Tutorial
    duration: '22:10'
  },
  {
    title: 'Redux Toolkit',
    video_url: 'https://www.youtube.com/embed/bbkBuqC1rU4', // Redux Toolkit Tutorial
    duration: '20:30'
  },
  
  // Module 5: Advanced React
  {
    title: 'Performance Optimization',
    video_url: 'https://www.youtube.com/embed/7G3c3-k4oyQ', // React Performance
    duration: '16:45'
  },
  {
    title: 'React Testing',
    video_url: 'https://www.youtube.com/embed/3e1GHCA3GP0', // React Testing Library
    duration: '18:20'
  },
  {
    title: 'Deployment',
    video_url: 'https://www.youtube.com/embed/2SchE1S6h6Q', // Deploy React App
    duration: '15:00'
  }
];

async function addVideosToModules() {
  try {
    console.log('🎬 Adding React videos to course modules...\n');

    // Get all courses
    const courses = await sql`
      SELECT id, title FROM courses
    `;

    if (courses.length === 0) {
      console.log('❌ No courses found. Please create courses first.');
      return;
    }

    console.log(`Found ${courses.length} course(s)\n`);

    for (const course of courses) {
      console.log(`📚 Processing course: ${course.title}`);
      
      // Get all modules for this course
      const modules = await sql`
        SELECT id, title, order_index 
        FROM course_modules 
        WHERE course_id = ${course.id}
        ORDER BY order_index
      `;

      if (modules.length === 0) {
        console.log(`   ⚠️  No modules found for "${course.title}"`);
        continue;
      }

      console.log(`   Found ${modules.length} module(s)`);

      let videoIndex = 0;

      for (const module of modules) {
        console.log(`   📦 Module: ${module.title}`);

        // Get existing lessons for this module
        const existingLessons = await sql`
          SELECT id, title FROM course_lessons 
          WHERE module_id = ${module.id}
          ORDER BY order_index
        `;

        if (existingLessons.length === 0) {
          // Create 2-3 lessons per module with videos
          const lessonsPerModule = Math.min(3, REACT_VIDEOS.length - videoIndex);
          
          for (let i = 0; i < lessonsPerModule && videoIndex < REACT_VIDEOS.length; i++) {
            const video = REACT_VIDEOS[videoIndex];
            
            await sql`
              INSERT INTO course_lessons (module_id, title, duration, video_url, order_index)
              VALUES (${module.id}, ${video.title}, ${video.duration}, ${video.video_url}, ${i + 1})
            `;
            
            console.log(`      ✅ Added lesson: ${video.title}`);
            videoIndex++;
          }
        } else {
          // Update existing lessons with videos if they don't have one
          for (let i = 0; i < existingLessons.length && videoIndex < REACT_VIDEOS.length; i++) {
            const lesson = existingLessons[i];
            const video = REACT_VIDEOS[videoIndex];
            
            // Update lesson with video (replace existing if any)
            await sql`
              UPDATE course_lessons 
              SET video_url = ${video.video_url}, duration = ${video.duration}
              WHERE id = ${lesson.id}
            `;
            
            console.log(`      ✅ Updated lesson: ${lesson.title} with video: ${video.title}`);
            
            videoIndex++;
          }
        }
      }

      console.log(`   ✅ Completed: ${course.title}\n`);
    }

    console.log('🎉 Successfully added React videos to all modules!');
    console.log('\n📋 Summary:');
    console.log(`   - Processed ${courses.length} course(s)`);
    console.log(`   - Added/updated videos from React tutorial playlist`);
    console.log(`   - Videos are embedded YouTube URLs ready for playback\n`);

  } catch (error) {
    console.error('❌ Error adding videos:', error);
    throw error;
  }
}

// Run if called directly
if (require.main === module) {
  addVideosToModules()
    .then(() => {
      console.log('✅ Script completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Script failed:', error);
      process.exit(1);
    });
}

module.exports = addVideosToModules;

