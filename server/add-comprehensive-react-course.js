const sql = require('./config/database');
require('dotenv').config();

// Comprehensive React course with multiple modules and lessons
const REACT_COURSE_MODULES = [
  {
    title: 'Getting Started with React',
    order_index: 1,
    lessons: [
      {
        title: 'Introduction to React',
        duration: '15:30',
        video_url: 'https://www.youtube.com/embed/SqcY0GlETPk',
        order_index: 1
      },
      {
        title: 'Setting Up React Development Environment',
        duration: '12:45',
        video_url: 'https://www.youtube.com/embed/7fPXI_MnBOY',
        order_index: 2
      },
      {
        title: 'Understanding JSX',
        duration: '14:20',
        video_url: 'https://www.youtube.com/embed/IYvD9oBCuJI',
        order_index: 3
      },
      {
        title: 'Your First React Component',
        duration: '16:10',
        video_url: 'https://www.youtube.com/embed/dGcsHMXbSOA',
        order_index: 4
      }
    ]
  },
  {
    title: 'React Components & Props',
    order_index: 2,
    lessons: [
      {
        title: 'Functional Components',
        duration: '13:25',
        video_url: 'https://www.youtube.com/embed/4pO-HcG2igk',
        order_index: 1
      },
      {
        title: 'Props in React',
        duration: '15:40',
        video_url: 'https://www.youtube.com/embed/0ZJgIjI4Yhc',
        order_index: 2
      },
      {
        title: 'Component Composition',
        duration: '14:15',
        video_url: 'https://www.youtube.com/embed/6ThXsUwLWvc',
        order_index: 3
      },
      {
        title: 'Conditional Rendering',
        duration: '12:30',
        video_url: 'https://www.youtube.com/embed/Ul3y1LXxzdU',
        order_index: 4
      }
    ]
  },
  {
    title: 'React Hooks',
    order_index: 3,
    lessons: [
      {
        title: 'Introduction to Hooks',
        duration: '16:45',
        video_url: 'https://www.youtube.com/embed/k2Zk5cbiZhg',
        order_index: 1
      },
      {
        title: 'useState Hook Deep Dive',
        duration: '18:20',
        video_url: 'https://www.youtube.com/embed/Y0-qdp-XBJg',
        order_index: 2
      },
      {
        title: 'useEffect Hook Explained',
        duration: '19:30',
        video_url: 'https://www.youtube.com/embed/35lXWvCuM8o',
        order_index: 3
      },
      {
        title: 'Custom Hooks',
        duration: '17:15',
        video_url: 'https://www.youtube.com/embed/9boMnm5X9ak',
        order_index: 4
      },
      {
        title: 'useContext and useReducer',
        duration: '20:45',
        video_url: 'https://www.youtube.com/embed/bbkBuqC1rU4',
        order_index: 5
      }
    ]
  },
  {
    title: 'React Router & Navigation',
    order_index: 4,
    lessons: [
      {
        title: 'Setting Up React Router',
        duration: '14:50',
        video_url: 'https://www.youtube.com/embed/7G3c3-k4oyQ',
        order_index: 1
      },
      {
        title: 'Route Parameters',
        duration: '13:20',
        video_url: 'https://www.youtube.com/embed/3e1GHCA3GP0',
        order_index: 2
      },
      {
        title: 'Nested Routes',
        duration: '15:10',
        video_url: 'https://www.youtube.com/embed/2SchE1S6h6Q',
        order_index: 3
      },
      {
        title: 'Protected Routes & Authentication',
        duration: '16:30',
        video_url: 'https://www.youtube.com/embed/6ThXsUwLWvc',
        order_index: 4
      }
    ]
  },
  {
    title: 'State Management',
    order_index: 5,
    lessons: [
      {
        title: 'React Context API',
        duration: '18:40',
        video_url: 'https://www.youtube.com/embed/Ul3y1LXxzdU',
        order_index: 1
      },
      {
        title: 'Introduction to Redux',
        duration: '22:15',
        video_url: 'https://www.youtube.com/embed/k2Zk5cbiZhg',
        order_index: 2
      },
      {
        title: 'Redux Toolkit',
        duration: '21:30',
        video_url: 'https://www.youtube.com/embed/Y0-qdp-XBJg',
        order_index: 3
      },
      {
        title: 'State Management Best Practices',
        duration: '17:45',
        video_url: 'https://www.youtube.com/embed/35lXWvCuM8o',
        order_index: 4
      }
    ]
  },
  {
    title: 'Advanced React Concepts',
    order_index: 6,
    lessons: [
      {
        title: 'Performance Optimization',
        duration: '19:20',
        video_url: 'https://www.youtube.com/embed/9boMnm5X9ak',
        order_index: 1
      },
      {
        title: 'React.memo and useMemo',
        duration: '16:45',
        video_url: 'https://www.youtube.com/embed/bbkBuqC1rU4',
        order_index: 2
      },
      {
        title: 'Code Splitting & Lazy Loading',
        duration: '18:10',
        video_url: 'https://www.youtube.com/embed/7G3c3-k4oyQ',
        order_index: 3
      },
      {
        title: 'Error Boundaries',
        duration: '14:30',
        video_url: 'https://www.youtube.com/embed/3e1GHCA3GP0',
        order_index: 4
      }
    ]
  },
  {
    title: 'Testing & Deployment',
    order_index: 7,
    lessons: [
      {
        title: 'React Testing Library',
        duration: '20:15',
        video_url: 'https://www.youtube.com/embed/2SchE1S6h6Q',
        order_index: 1
      },
      {
        title: 'Writing Unit Tests',
        duration: '17:30',
        video_url: 'https://www.youtube.com/embed/6ThXsUwLWvc',
        order_index: 2
      },
      {
        title: 'Building for Production',
        duration: '15:45',
        video_url: 'https://www.youtube.com/embed/Ul3y1LXxzdU',
        order_index: 3
      },
      {
        title: 'Deploying React Applications',
        duration: '16:20',
        video_url: 'https://www.youtube.com/embed/k2Zk5cbiZhg',
        order_index: 4
      }
    ]
  }
];

async function createComprehensiveReactCourse() {
  try {
    console.log('🚀 Creating comprehensive React course with videos...\n');

    // Check if course already exists
    const existingCourse = await sql`
      SELECT id FROM courses WHERE title = 'Complete React Developer Course'
    `;

    let courseId;
    
    if (existingCourse.length > 0) {
      courseId = existingCourse[0].id;
      console.log(`📚 Using existing course: Complete React Developer Course (ID: ${courseId})`);
      
      // Delete existing modules and lessons to recreate
      await sql`DELETE FROM course_lessons WHERE module_id IN (SELECT id FROM course_modules WHERE course_id = ${courseId})`;
      await sql`DELETE FROM course_modules WHERE course_id = ${courseId}`;
      console.log('   🗑️  Cleared existing modules and lessons\n');
    } else {
      // Create new course
      const courseResult = await sql`
        INSERT INTO courses (
          title, 
          description, 
          instructor, 
          category, 
          duration, 
          price, 
          students_count, 
          rating,
          image_url
        )
        VALUES (
          'Complete React Developer Course',
          'Master React from basics to advanced concepts. Learn hooks, routing, state management, testing, and deployment. Build real-world applications with hands-on projects.',
          'Sarah Johnson',
          'Technology',
          '25 hours',
          99.99,
          0,
          0,
          'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800'
        )
        RETURNING id, title
      `;
      
      courseId = courseResult[0].id;
      console.log(`✅ Created course: ${courseResult[0].title} (ID: ${courseId})\n`);
    }

    let totalLessons = 0;

    // Create modules and lessons
    for (const moduleData of REACT_COURSE_MODULES) {
      // Create module
      const moduleResult = await sql`
        INSERT INTO course_modules (course_id, title, order_index)
        VALUES (${courseId}, ${moduleData.title}, ${moduleData.order_index})
        RETURNING id, title
      `;
      
      const moduleId = moduleResult[0].id;
      console.log(`📦 Module ${moduleData.order_index}: ${moduleData.title}`);

      // Create lessons for this module
      for (const lesson of moduleData.lessons) {
        await sql`
          INSERT INTO course_lessons (module_id, title, duration, video_url, order_index)
          VALUES (${moduleId}, ${lesson.title}, ${lesson.duration}, ${lesson.video_url}, ${lesson.order_index})
        `;
        
        console.log(`   ✅ Lesson ${lesson.order_index}: ${lesson.title} (${lesson.duration})`);
        totalLessons++;
      }
      
      console.log('');
    }

    console.log('🎉 Successfully created comprehensive React course!');
    console.log('\n📊 Course Statistics:');
    console.log(`   - Modules: ${REACT_COURSE_MODULES.length}`);
    console.log(`   - Total Lessons: ${totalLessons}`);
    console.log(`   - All lessons include React tutorial videos`);
    console.log(`\n🌐 View course at: http://localhost:3000/courses/${courseId}`);
    console.log(`\n💡 All videos are embedded YouTube URLs ready for playback\n`);

  } catch (error) {
    console.error('❌ Error creating course:', error);
    throw error;
  }
}

// Run if called directly
if (require.main === module) {
  createComprehensiveReactCourse()
    .then(() => {
      console.log('✅ Script completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Script failed:', error);
      process.exit(1);
    });
}

module.exports = createComprehensiveReactCourse;

