const { Client } = require('pg');
require('dotenv').config();
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function fixConnection() {
  console.log('🔧 Database Connection Fixer\n');
  console.log('This will help you test and fix your PostgreSQL connection.\n');
  
  // Get current config
  const currentConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    database: 'postgres'
  };
  
  console.log('Current configuration:');
  console.log(`  Host: ${currentConfig.host}`);
  console.log(`  Port: ${currentConfig.port}`);
  console.log(`  User: ${currentConfig.user}`);
  console.log(`  Password: ${currentConfig.password ? '***' : 'not set'}\n`);
  
  // Ask for password
  const password = await question('Enter PostgreSQL password for user "' + currentConfig.user + '": ');
  
  const testConfig = {
    ...currentConfig,
    password: password
  };
  
  try {
    console.log('\nTesting connection...');
    const client = new Client(testConfig);
    await client.connect();
    console.log('✅ Connection successful!\n');
    
    // Check if database exists
    const dbCheck = await client.query(
      "SELECT 1 FROM pg_database WHERE datname = 'harmoviajobs'"
    );
    
    if (dbCheck.rows.length === 0) {
      console.log('Creating database "harmoviajobs"...');
      await client.query('CREATE DATABASE harmoviajobs');
      console.log('✅ Database created!\n');
    } else {
      console.log('✅ Database "harmoviajobs" already exists\n');
    }
    
    await client.end();
    
    // Update .env file
    console.log('Updating .env file with correct password...');
    const fs = require('fs');
    const path = require('path');
    const envPath = path.join(__dirname, '..', '.env');
    
    let envContent = `# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=${testConfig.host}
DB_PORT=${testConfig.port}
DB_NAME=harmoviajobs
DB_USER=${testConfig.user}
DB_PASSWORD=${password}

# JWT Secret
JWT_SECRET=your-secret-key-here-change-in-production
`;
    
    fs.writeFileSync(envPath, envContent);
    console.log('✅ .env file updated!\n');
    
    // Test connection to harmoviajobs
    console.log('Testing connection to harmoviajobs database...');
    const dbClient = new Client({
      ...testConfig,
      database: 'harmoviajobs'
    });
    await dbClient.connect();
    console.log('✅ All connections working!\n');
    await dbClient.end();
    
    console.log('🎉 Setup complete! You can now run:');
    console.log('   npm run db:init  (to create tables)');
    console.log('   npm start        (to start server)');
    
    rl.close();
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ Connection failed!');
    console.error('Error:', error.message);
    console.error('\nPossible solutions:');
    console.error('1. Verify the password is correct');
    console.error('2. Check if PostgreSQL is running');
    console.error('3. Verify the username is correct');
    console.error('4. Check PostgreSQL authentication settings (pg_hba.conf)');
    
    rl.close();
    process.exit(1);
  }
}

fixConnection();

