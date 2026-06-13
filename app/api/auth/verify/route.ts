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
    // Token was already consumed, but we still want to ensure
    // the Supabase auth user is confirmed and the profile is marked verified.
    const { error: profileError } = await supabase
      .from('profiles')
      .update({ is_verified: true })
      .eq('id', verificationData.user_id);

    if (profileError) {
      console.error('Error updating profile is_verified for already-verified token:', profileError);
    }

    const { error: authConfirmError } = await supabase.auth.admin.updateUserById(
      verificationData.user_id,
      {
        email_confirmed_at: new Date().toISOString(),
      }
    );

    if (authConfirmError) {
      console.error('Error confirming auth account for already-verified token:', authConfirmError);
      return NextResponse.redirect(new URL('/login?error=Failed to confirm email on auth account', request.url));
    }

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

  // 5. Update Supabase Auth confirmation state for native login consistency.
  // This ensures the auth user is allowed to sign in, not just the profile row.
  const { data: updatedUser, error: authConfirmError } = await supabase.auth.admin.updateUserById(
    verificationData.user_id,
    {
      email_confirm: true,
      email_confirmed_at: new Date().toISOString(),
    }
  );

  if (authConfirmError) {
    console.error('Error updating Supabase auth confirmation state:', authConfirmError);
    return NextResponse.redirect(new URL('/login?error=Failed to confirm email on auth account', request.url));
  }

  // Redirect to login with success message
  return NextResponse.redirect(new URL('/login?message=Email verified successfully! You can now sign in.', request.url));
}
