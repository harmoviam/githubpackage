const { Pool } = require('pg');
require('dotenv').config();

// Helper function to create a mock sql object that throws helpful errors
function createMockSql() {
  const errorMsg = 'DATABASE_URL not configured. Please set DATABASE_URL in server/.env file. See DATABASE_SETUP.md for instructions.';
  
  // Create a function that can be used as a template tag
  const mockSql = async (strings, ...values) => {
    throw new Error(errorMsg);
  };
  
  // Add unsafe method
  mockSql.unsafe = async () => {
    throw new Error(errorMsg);
  };
  
  return mockSql;
}

// Helper to create pg Pool with template literal support
function createPgSql(pool) {
  // Template literal function
  const sql = async (strings, ...values) => {
    // Build query from template literal
    let query = '';
    for (let i = 0; i < strings.length; i++) {
      query += strings[i];
      if (i < values.length) {
        query += `$${i + 1}`;
      }
    }
    
    const result = await pool.query(query, values);
    return result.rows;
  };
  
  // Add unsafe method for raw SQL (with optional parameters)
  sql.unsafe = async (query, params = []) => {
    const result = await pool.query(query, params);
    return result.rows;
  };
  
  return sql;
}

// Initialize PostgreSQL connection using pg Pool
let sql;
try {
  if (process.env.DATABASE_URL) {
    // Parse connection string to detect Cloud SQL Unix socket
    const isCloudSql = process.env.DATABASE_URL.includes('/cloudsql/');
    
    // Use standard pg Pool for PostgreSQL
    const poolConfig = {
      connectionString: process.env.DATABASE_URL
    };
    
    // Cloud SQL via Unix socket doesn't need SSL
    // Regular connections may need SSL
    if (!isCloudSql) {
      poolConfig.ssl = process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false;
    }
    
    const pool = new Pool(poolConfig);
    sql = createPgSql(pool);
    console.log(`✅ Connected to database using DATABASE_URL (PostgreSQL${isCloudSql ? ' - Cloud SQL' : ''})`);
  } else {
    console.warn('⚠️  Warning: DATABASE_URL not set. Database features will not work.');
    console.warn('   Please set DATABASE_URL in server/.env file');
    sql = createMockSql();
  }
} catch (error) {
  console.error('❌ Error initializing database connection:', error.message);
  sql = createMockSql();
}

module.exports = sql;

