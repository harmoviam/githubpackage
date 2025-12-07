const { Client } = require('pg');
require('dotenv').config();

async function diagnoseConnection() {
  console.log('🔍 Database Connection Diagnostics\n');
  
  const config = {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    database: 'postgres',
    connectionTimeoutMillis: 5000
  };
  
  console.log('Configuration:');
  console.log(`  Host: ${config.host}`);
  console.log(`  Port: ${config.port}`);
  console.log(`  User: ${config.user}`);
  console.log(`  Password: ${config.password ? '*** (length: ' + config.password.length + ')' : 'NOT SET'}`);
  console.log(`  Database: ${config.database}\n`);
  
  // Test 1: Basic connection
  console.log('Test 1: Testing basic connection...');
  try {
    const client = new Client(config);
    await client.connect();
    console.log('✅ Connection successful!\n');
    
    const version = await client.query('SELECT version()');
    console.log('PostgreSQL Version:', version.rows[0].version.split(',')[0]);
    
    await client.end();
    
    // Test 2: Check if harmoviajobs database exists
    console.log('\nTest 2: Checking for harmoviajobs database...');
    const client2 = new Client(config);
    await client2.connect();
    
    const dbCheck = await client2.query(
      "SELECT 1 FROM pg_database WHERE datname = 'harmoviajobs'"
    );
    
    if (dbCheck.rows.length === 0) {
      console.log('⚠️  Database "harmoviajobs" does not exist');
      console.log('Creating database...');
      await client2.query('CREATE DATABASE harmoviajobs');
      console.log('✅ Database created!\n');
    } else {
      console.log('✅ Database "harmoviajobs" exists\n');
    }
    await client2.end();
    
    // Test 3: Connect to harmoviajobs database
    console.log('Test 3: Connecting to harmoviajobs database...');
    const client3 = new Client({
      ...config,
      database: 'harmoviajobs'
    });
    await client3.connect();
    console.log('✅ Connected to harmoviajobs database!\n');
    
    // Check tables
    const tables = await client3.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);
    
    if (tables.rows.length > 0) {
      console.log(`✅ Found ${tables.rows.length} tables in database`);
    } else {
      console.log('⚠️  No tables found. Run "npm run db:init" to create schema.');
    }
    
    await client3.end();
    
    console.log('\n🎉 All tests passed! Database connection is working.');
    console.log('\nNext steps:');
    console.log('1. Run: npm run db:init  (to create tables)');
    console.log('2. Run: npm start        (to start server)');
    
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ Connection failed!\n');
    console.error('Error Details:');
    console.error(`  Code: ${error.code}`);
    console.error(`  Message: ${error.message}\n`);
    
    if (error.code === '28P01') {
      console.error('🔴 Password Authentication Failed');
      console.error('\nThis means the password is incorrect. Solutions:');
      console.error('1. Verify the password in your .env file matches your PostgreSQL password');
      console.error('2. Try resetting the PostgreSQL password:');
      console.error('   - Open pgAdmin or psql');
      console.error('   - Run: ALTER USER postgres WITH PASSWORD \'your_new_password\';');
      console.error('   - Update .env file with the new password');
      console.error('3. Check if you\'re using the correct username');
      console.error('4. Verify PostgreSQL authentication method in pg_hba.conf');
    } else if (error.code === 'ECONNREFUSED') {
      console.error('🔴 Connection Refused');
      console.error('\nPostgreSQL server is not accessible. Solutions:');
      console.error('1. Check if PostgreSQL service is running');
      console.error('2. Verify the host and port are correct');
      console.error('3. Check firewall settings');
    } else if (error.code === 'ENOTFOUND') {
      console.error('🔴 Host Not Found');
      console.error('\nCannot resolve the hostname. Check DB_HOST in .env');
    } else {
      console.error('🔴 Unknown Error');
      console.error('Full error:', error);
    }
    
    console.error('\n💡 Quick Fix:');
    console.error('1. Open pgAdmin or connect via psql');
    console.error('2. Verify you can connect with the same credentials');
    console.error('3. If successful, copy the exact password to .env file');
    
    process.exit(1);
  }
}

diagnoseConnection();

