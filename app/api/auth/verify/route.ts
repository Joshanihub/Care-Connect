import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get('token');

  if (!token) {
    return NextResponse.redirect(new URL('/login?error=Invalid verification token', request.url));
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  // 1. Find the verification record
  const { data: verificationData, error: findError } = await supabase
    .from('email_verifications')
    .select('*')
    .eq('token', token)
    .single();

  if (findError || !verificationData) {
    return NextResponse.redirect(new URL('/login?error=Verification token not found', request.url));
  }

  // 2. Check if expired
  if (new Date(verificationData.expires_at) < new Date()) {
    return NextResponse.redirect(new URL('/login?error=Verification token expired', request.url));
  }

  if (verificationData.verified_at) {
    return NextResponse.redirect(new URL('/login?message=Email already verified', request.url));
  }

  // 3. Mark as verified in email_verifications
  const { error: updateVerifyError } = await supabase
    .from('email_verifications')
    .update({ verified_at: new Date().toISOString() })
    .eq('id', verificationData.id);

  if (updateVerifyError) {
    return NextResponse.redirect(new URL('/login?error=Failed to update verification status', request.url));
  }

  // 4. Update the user profile
  const { data: updatedProfile, error: profileError } = await supabase
    .from('profiles')
    .update({ is_verified: true })
    .eq('id', verificationData.user_id)
    .select()
    .single();

  if (profileError) {
    console.error('Error updating profile is_verified:', profileError);
    return NextResponse.redirect(new URL('/login?error=Failed to update profile status', request.url));
  }

  // 4.1 Send Welcome Email
  try {
    const { sendWelcomeEmail } = await import('@/lib/email');
    await sendWelcomeEmail(updatedProfile.email || verificationData.email, updatedProfile.first_name, updatedProfile.role);
  } catch (welcomeError) {
    console.error('Failed to send welcome email:', welcomeError);
  }

  // 5. Optionally update Supabase Auth's email_confirmed_at if you want native consistency
  // (Note: This requires admin privileges which service role has)
  await supabase.auth.admin.updateUserById(verificationData.user_id, {
    email_confirm: true
  });

  // Redirect to login with success message
  return NextResponse.redirect(new URL('/login?message=Email verified successfully! You can now sign in.', request.url));
}
