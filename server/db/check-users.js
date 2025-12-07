const sql = require('../config/database');
require('dotenv').config();

async function checkUsers() {
  try {
    console.log('🔍 Checking users in database...\n');

    // Check if database connection is available
    if (!sql || typeof sql !== 'function') {
      console.error('❌ Database connection not available');
      console.error('Please set DATABASE_URL in server/.env file');
      process.exit(1);
    }

    // Check if users table exists
    try {
      const tableCheck = await sql`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = 'users'
        );
      `;

      if (!tableCheck[0].exists) {
        console.error('❌ Users table does not exist!');
        console.error('Please run: cd server && npm run db:init');
        process.exit(1);
      }

      // Get all users
      const users = await sql`
        SELECT 
          id,
          full_name,
          email,
          phone,
          role,
          created_at
        FROM users
        ORDER BY created_at DESC
      `;

      console.log(`✅ Found ${users.length} user(s) in database:\n`);

      if (users.length === 0) {
        console.log('   No users found. Database is empty.');
      } else {
        users.forEach((user, index) => {
          console.log(`${index + 1}. ${user.full_name || 'N/A'}`);
          console.log(`   Email: ${user.email}`);
          console.log(`   Phone: ${user.phone || 'N/A'}`);
          console.log(`   Role: ${user.role}`);
          console.log(`   Created: ${user.created_at}`);
          console.log(`   ID: ${user.id}`);
          console.log('');
        });
      }

      // Get employers count
      try {
        const employersCheck = await sql`
          SELECT EXISTS (
            SELECT FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name = 'employers'
          );
        `;

        if (employersCheck[0].exists) {
          const employers = await sql`
            SELECT 
              id,
              company_name,
              email,
              phone,
              role,
              created_at
            FROM employers
            ORDER BY created_at DESC
          `;

          console.log(`\n✅ Found ${employers.length} employer(s) in database:\n`);

          if (employers.length === 0) {
            console.log('   No employers found.');
          } else {
            employers.forEach((employer, index) => {
              console.log(`${index + 1}. ${employer.company_name || 'N/A'}`);
              console.log(`   Email: ${employer.email}`);
              console.log(`   Phone: ${employer.phone || 'N/A'}`);
              console.log(`   Role: ${employer.role}`);
              console.log(`   Created: ${employer.created_at}`);
              console.log(`   ID: ${employer.id}`);
              console.log('');
            });
          }
        }
      } catch (err) {
        console.warn('⚠️  Could not check employers table:', err.message);
      }

      // Summary
      console.log('\n📊 Summary:');
      console.log(`   Total Users: ${users.length}`);
      
      try {
        const employersCount = await sql`SELECT COUNT(*) as count FROM employers`;
        console.log(`   Total Employers: ${employersCount[0].count || 0}`);
      } catch (err) {
        console.log(`   Total Employers: N/A (table may not exist)`);
      }

    } catch (error) {
      console.error('❌ Error querying database:', error.message);
      console.error('Error details:', error);
      process.exit(1);
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  checkUsers()
    .then(() => {
      console.log('\n✅ Check complete!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Check failed:', error);
      process.exit(1);
    });
}

module.exports = checkUsers;

