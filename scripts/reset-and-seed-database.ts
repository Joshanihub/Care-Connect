#!/usr/bin/env ts-node

/**
 * Reset database and create fresh test users for all roles
 * This script will:
 * 1. Reset the database to clean state
 * 2. Create test organizations
 * 3. Create test users for all roles (patient, doctor, admin, nurse, pharmacist, lab_technician)
 * 4. Provide credentials for each test user
 */

import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import { readFileSync } from 'fs';
import { join } from 'path';

// Load environment variables
config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing required environment variables');
  process.exit(1);
}

// Create Supabase client with service role key for admin operations
const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Define types for test users
interface BaseUserData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: string;
  phone: string;
}

interface DoctorUserData extends BaseUserData {
  licenseNumber?: string;
  specializations?: string[];
}

type TestUserData = BaseUserData | DoctorUserData;

// Test user credentials
const TEST_USERS: Record<string, TestUserData> = {
  patient: {
    email: 'patient@test.com',
    password: 'TestPatient123!',
    firstName: 'John',
    lastName: 'Patient',
    role: 'patient',
    phone: '+1234567890'
  },
  doctor: {
    email: 'doctor@test.com',
    password: 'TestDoctor123!',
    firstName: 'Sarah',
    lastName: 'Doctor',
    role: 'doctor',
    phone: '+1234567891',
    licenseNumber: 'DOC123456',
    specializations: ['General Practice', 'Family Medicine']
  },
  admin: {
    email: 'admin@test.com',
    password: 'TestAdmin123!',
    firstName: 'Mike',
    lastName: 'Admin',
    role: 'admin',
    phone: '+1234567892'
  },
  nurse: {
    email: 'nurse@test.com',
    password: 'TestNurse123!',
    firstName: 'Emily',
    lastName: 'Nurse',
    role: 'nurse',
    phone: '+1234567893'
  },
  pharmacist: {
    email: 'pharmacist@test.com',
    password: 'TestPharm123!',
    firstName: 'Robert',
    lastName: 'Pharmacist',
    role: 'pharmacist',
    phone: '+1234567894'
  },
  lab_technician: {
    email: 'labtech@test.com',
    password: 'TestLab123!',
    firstName: 'Lisa',
    lastName: 'Technician',
    role: 'lab_technician',
    phone: '+1234567895'
  }
};

async function resetAndSeedDatabase() {
  console.log('🔄 Resetting and seeding database...\n');

  try {
    // 1. Reset database (truncate all tables)
    console.log('📋 Step 1: Resetting database tables...');
    
    const tables = [
      'audit_logs', 'lab_orders', 'payments', 'ai_conversations', 'notifications',
      'reviews', 'vital_signs', 'prescriptions', 'medical_records', 'appointments',
      'patients', 'doctors', 'profiles', 'organizations'
    ];

    for (const table of tables) {
      const { error } = await supabase.from(table).delete().neq('id', '00000000-0000-0000-0000-000000000000');
      if (error) {
        console.warn(`Warning: Could not truncate ${table}:`, error.message);
      } else {
        console.log(`✅ Truncated ${table}`);
      }
    }

    // 2. Create test organizations
    console.log('\n🏥 Step 2: Creating test organizations...');
    
    const { data: orgs, error: orgError } = await supabase
      .from('organizations')
      .insert([
        {
          name: 'Test Medical Center',
          slug: 'test-medical-center',
          type: 'clinic',
          subscription_plan: 'Professional',
          subscription_status: 'active',
          is_active: true
        },
        {
          name: 'City Hospital',
          slug: 'city-hospital', 
          type: 'hospital',
          subscription_plan: 'Enterprise',
          subscription_status: 'active',
          is_active: true
        },
        {
          name: 'Community Pharmacy',
          slug: 'community-pharmacy',
          type: 'pharmacy',
          subscription_plan: 'Starter',
          subscription_status: 'active',
          is_active: true
        }
      ])
      .select();

    if (orgError) {
      console.error('Error creating organizations:', orgError);
      return;
    }

    console.log(`✅ Created ${orgs?.length || 0} organizations`);

    // 3. Create test users
    console.log('\n👥 Step 3: Creating test users...');
    
    const createdUsers = [];
    
    for (const [role, userData] of Object.entries(TEST_USERS)) {
      console.log(`Creating ${role} user: ${userData.email}`);
      
      // Create or update auth user
      let authData: any;
      let authError: any;

      // Try to create user first
      const createResult = await supabase.auth.admin.createUser({
        email: userData.email,
        password: userData.password,
        email_confirm: true,
        user_metadata: {
          first_name: userData.firstName,
          last_name: userData.lastName,
          role: userData.role
        }
      });

      if (createResult.error?.code === 'email_exists') {
        // User already exists, try to get existing user
        const { data: existingUsersData } = await supabase.auth.admin.listUsers();
        
        if (existingUsersData?.users && existingUsersData.users.length > 0) {
          const existingUser = existingUsersData.users.find(u => u.email === userData.email);
          if (existingUser) {
            authData = { user: existingUser };
            authError = null;
            console.log(`✅ Found existing ${role} user: ${userData.email}`);
          } else {
            authError = createResult.error;
          }
        } else {
          authError = createResult.error;
        }
      } else {
        authData = createResult.data;
        authError = createResult.error;
      }

      if (authError && authError.code !== 'email_exists') {
        console.error(`Error creating ${role} auth user:`, authError);
        continue;
      }

      // Determine organization based on role
      let orgId = orgs?.[0]?.id; // Default to first org
      if (role === 'pharmacist') {
        orgId = orgs?.[2]?.id; // Community Pharmacy
      } else if (role === 'lab_technician') {
        orgId = orgs?.[1]?.id; // City Hospital
      }

      // Create profile
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: authData.user.id,
          organization_id: orgId,
          role: userData.role,
          first_name: userData.firstName,
          last_name: userData.lastName,
          phone: userData.phone,
          is_verified: true,
          onboarding_completed: true
        })
        .select()
        .single();

      if (profileError) {
        console.error(`Error creating ${role} profile:`, profileError);
        continue;
      }

      // Create role-specific records
      if (role === 'doctor') {
        const doctorData = userData as DoctorUserData;
        await supabase
          .from('doctors')
          .insert({
            id: authData.user.id,
            organization_id: orgId,
            license_number: doctorData.licenseNumber,
            specializations: doctorData.specializations,
            years_of_experience: 5,
            consultation_fee: 150.00,
            telemedicine_fee: 100.00,
            is_available_telemedicine: true,
            is_accepting_patients: true
          });
      } else if (role === 'patient') {
        await supabase
          .from('patients')
          .insert({
            id: authData.user.id,
            organization_id: orgId,
            medical_record_number: `MRN${Date.now()}`,
            insurance_provider: 'Test Insurance',
            insurance_policy_number: 'POL123456'
          });
      }

      createdUsers.push({
        ...userData,
        userId: authData.user.id,
        profileId: profileData?.id
      });
      
      console.log(`✅ Created ${role} user: ${userData.firstName} ${userData.lastName}`);
    }

    // 4. Display credentials
    console.log('\n📋 Test User Credentials:');
    console.log('=====================================\n');
    
    createdUsers.forEach(user => {
      console.log(`🔑 ${user.role.toUpperCase()}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Password: ${user.password}`);
      console.log(`   Name: ${user.firstName} ${user.lastName}`);
      console.log(`   Phone: ${user.phone}`);
      
      // Type-check for doctor-specific fields
      if (user.role === 'doctor') {
        const doctorData = user as DoctorUserData;
        if (doctorData.licenseNumber) {
          console.log(`   License: ${doctorData.licenseNumber}`);
        }
        if (doctorData.specializations) {
          console.log(`   Specializations: ${doctorData.specializations.join(', ')}`);
        }
      }
      console.log('');
    });

    console.log('🎉 Database reset and seeding completed successfully!');
    console.log('\n📝 Quick Reference:');
    console.log('- Patient Login: patient@test.com / TestPatient123!');
    console.log('- Doctor Login: doctor@test.com / TestDoctor123!');
    console.log('- Admin Login: admin@test.com / TestAdmin123!');
    console.log('- Nurse Login: nurse@test.com / TestNurse123!');
    console.log('- Pharmacist Login: pharmacist@test.com / TestPharm123!');
    console.log('- Lab Tech Login: labtech@test.com / TestLab123!');

  } catch (error) {
    console.error('❌ Error during database reset and seeding:', error);
    process.exit(1);
  }
}

// Run the script
resetAndSeedDatabase();
