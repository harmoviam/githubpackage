const sql = require('../config/database');

async function testConnection() {
  try {
    console.log('Testing database connection...');
    console.log('DATABASE_URL:', process.env.DATABASE_URL ? 'Set' : 'Not set');
    
    // Test basic connection
    const result = await sql`
      SELECT NOW() as current_time, version() as pg_version
    `;
    
    console.log('✅ Database connection successful!');
    console.log('Current time:', result[0].current_time);
    console.log('PostgreSQL version:', result[0].pg_version.split(',')[0]);
    
    // Test if database exists and check tables
    const tablesResult = await sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `;
    
    if (tablesResult.length > 0) {
      console.log('\n✅ Found tables in database:');
      tablesResult.forEach(row => {
        console.log(`   - ${row.table_name}`);
      });
    } else {
      console.log('\n⚠️  No tables found. Run "npm run db:init" to create schema.');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Database connection failed!');
    console.error('Error:', error.message);
    console.error('\nTroubleshooting:');
    console.error('1. Check if PostgreSQL is running');
    console.error('2. Verify DATABASE_URL in .env file');
    console.error('3. Ensure database connection string is correct');
    console.error('4. Check username and password are correct');
    console.error('5. Special characters in password must be URL-encoded (@ = %40)');
    process.exit(1);
  }
}

testConnection();

