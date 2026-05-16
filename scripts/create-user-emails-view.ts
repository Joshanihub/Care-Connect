#!/usr/bin/env ts-node

/**
 * Script to create the user emails view in Supabase
 * This script runs the migration to add the user_emails_view
 */

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { join } from 'path';
import { config } from 'dotenv';

// Load environment variables
config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing required environment variables:');
  console.error('- NEXT_PUBLIC_SUPABASE_URL');
  console.error('- SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

// Create Supabase client with service role key for admin operations
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function createUserEmailsView() {
  try {
    console.log('Creating user emails view...');

    // Read the migration file
    const migrationPath = join(__dirname, '../supabase/migrations/20250512010000_add_user_emails_view.sql');
    const migrationSQL = readFileSync(migrationPath, 'utf8');

    // Execute the migration
    const { error } = await supabase.rpc('exec_sql', { sql: migrationSQL });

    if (error) {
      // If exec_sql doesn't exist, try direct SQL execution
      console.log('Trying direct SQL execution...');
      
      // Split the SQL into individual statements
      const statements = migrationSQL
        .split(';')
        .map(stmt => stmt.trim())
        .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

      for (const statement of statements) {
        console.log('Executing:', statement.substring(0, 100) + '...');
        const { error: stmtError } = await supabase.from('_temp').select('*').limit(1);
        
        // For actual SQL execution, we'd need to use the SQL editor or direct DB connection
        // For now, let's provide instructions
      }

      console.log('\n⚠️  Note: This script needs to be run through Supabase SQL Editor or use the CLI:');
      console.log('Run: npm run db:push');
      console.log('Or manually execute the SQL in Supabase Dashboard > SQL Editor');
      
    } else {
      console.log('✅ User emails view created successfully!');
    }

  } catch (error) {
    console.error('Error creating user emails view:', error);
    process.exit(1);
  }
}

// Alternative approach using Supabase CLI
async function runMigration() {
  console.log('Running migration using Supabase CLI...');
  
  const { spawn } = await import('child_process');
  
  return new Promise((resolve, reject) => {
    const process = spawn('npx', ['supabase', 'db', 'push'], {
      stdio: 'inherit',
      shell: true
    });

    process.on('close', (code) => {
      if (code === 0) {
        console.log('✅ Migration completed successfully!');
        resolve(code);
      } else {
        console.error('❌ Migration failed');
        reject(new Error(`Migration failed with code ${code}`));
      }
    });

    process.on('error', (error) => {
      console.error('Error running migration:', error);
      reject(error);
    });
  });
}

// Main execution
async function main() {
  console.log('🚀 Creating user emails view for CareConnect\n');
  
  try {
    // Try the CLI approach first
    await runMigration();
    
    console.log('\n📧 You can now query the view using:');
    console.log('SELECT * FROM public.user_emails_view;');
    console.log('SELECT * FROM public.user_emails_view WHERE role = "doctor";');
    console.log('SELECT * FROM public.user_emails_view WHERE email_confirmed_at IS NULL;');
    
  } catch (error) {
    console.log('\n📝 Alternative: Manual execution');
    console.log('1. Open Supabase Dashboard');
    console.log('2. Go to SQL Editor');
    console.log('3. Copy and paste the contents of:');
    console.log('   supabase/migrations/20250512010000_add_user_emails_view.sql');
    console.log('4. Run the SQL');
  }
}

main().catch(console.error);
