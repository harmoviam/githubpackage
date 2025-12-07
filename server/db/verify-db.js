const { Client } = require('pg');
require('dotenv').config();

async function verifyDatabase() {
  console.log('Verifying database setup...\n');
  
  // Test connection to postgres database first
  const testConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    database: 'postgres' // Connect to default postgres database first
  };

  try {
    console.log('Step 1: Testing connection to PostgreSQL server...');
    const testClient = new Client(testConfig);
    await testClient.connect();
    console.log('✅ Connected to PostgreSQL server\n');
    
    // Check if harmoviajobs database exists
    console.log('Step 2: Checking if database exists...');
    const dbCheck = await testClient.query(
      "SELECT 1 FROM pg_database WHERE datname = 'harmoviajobs'"
    );
    
    if (dbCheck.rows.length === 0) {
      console.log('⚠️  Database "harmoviajobs" does not exist');
      console.log('Creating database...');
      await testClient.query('CREATE DATABASE harmoviajobs');
      console.log('✅ Database "harmoviajobs" created\n');
    } else {
      console.log('✅ Database "harmoviajobs" exists\n');
    }
    
    await testClient.end();
    
    // Now test connection to harmoviajobs database
    console.log('Step 3: Testing connection to harmoviajobs database...');
    const dbConfig = {
      ...testConfig,
      database: 'harmoviajobs'
    };
    
    const dbClient = new Client(dbConfig);
    await dbClient.connect();
    console.log('✅ Connected to harmoviajobs database\n');
    
    // Check tables
    console.log('Step 4: Checking tables...');
    const tables = await dbClient.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);
    
    if (tables.rows.length > 0) {
      console.log(`✅ Found ${tables.rows.length} tables:`);
      tables.rows.forEach(row => {
        console.log(`   - ${row.table_name}`);
      });
    } else {
      console.log('⚠️  No tables found. Run "npm run db:init" to create schema.');
    }
    
    await dbClient.end();
    
    console.log('\n✅ All checks passed! Database is ready.');
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ Connection failed!');
    console.error('Error:', error.message);
    console.error('\nPlease check:');
    console.error('1. PostgreSQL is running');
    console.error('2. Username and password in .env are correct');
    console.error('3. Database server is accessible');
    console.error('\nCurrent config:');
    console.error(`   Host: ${testConfig.host}`);
    console.error(`   Port: ${testConfig.port}`);
    console.error(`   User: ${testConfig.user}`);
    console.error(`   Password: ${testConfig.password ? '***' : 'not set'}`);
    process.exit(1);
  }
}

verifyDatabase();

