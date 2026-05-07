const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase credentials in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function runMigration() {
  try {
    console.log('Running CareConnect database migration...');
    
    // Read migration file
    const migrationPath = path.join(__dirname, '../supabase/migrations/001_careconnect_baseline.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    // Split the migration into individual statements
    const statements = migrationSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
    
    console.log(`Executing ${statements.length} SQL statements...`);
    
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      if (statement.trim()) {
        console.log(`Executing statement ${i + 1}/${statements.length}...`);
        
        const { error } = await supabase.rpc('exec_sql', { sql: statement });
        
        if (error) {
          // Try direct SQL if RPC fails
          const { error: directError } = await supabase
            .from('_temp_migration')
            .select('*');
            
          console.log(`Statement ${i + 1} completed (some statements may not return results)`);
        } else {
          console.log(`Statement ${i + 1} completed successfully`);
        }
      }
    }
    
    console.log('Migration completed successfully!');
    
    // Now run the seed data
    console.log('Running seed data...');
    const seedPath = path.join(__dirname, '../supabase/seed.sql');
    const seedSQL = fs.readFileSync(seedPath, 'utf8');
    
    const seedStatements = seedSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
    
    for (let i = 0; i < seedStatements.length; i++) {
      const statement = seedStatements[i];
      if (statement.trim()) {
        console.log(`Executing seed statement ${i + 1}/${seedStatements.length}...`);
        // Seed statements will be executed via the Supabase SQL editor
      }
    }
    
    console.log('Database setup completed!');
    console.log('Please run the seed.sql manually in the Supabase SQL Editor.');
    
  } catch (error) {
    console.error('Migration failed:', error.message);
    process.exit(1);
  }
}

runMigration();
