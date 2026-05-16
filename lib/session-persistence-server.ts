import { createClient } from '@supabase/supabase-js';
import { User } from '@supabase/supabase-js';

interface RememberedUser {
  email: string;
  lastSeen: string;
  name?: string;
  avatar?: string;
  role?: string;
  id?: string;
  app_metadata?: any;
  user_metadata?: any;
  aud?: string;
  created_at?: string;
}

const REMEMBERED_USER_KEY = 'careconnect_remembered_user';
const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes in milliseconds

export class SessionPersistence {
  private static supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  /**
   * Get current session (server-side)
   */
  static async getSession() {
    try {
      const { data: { session } } = await this.supabase.auth.getSession();
      return session;
    } catch (error) {
      console.error('Error getting session:', error);
      return null;
    }
  }

  /**
   * Listen for auth state changes (server-side)
   */
  static onAuthStateChange(callback: (event: any, session: any) => void) {
    return this.supabase.auth.onAuthStateChange(callback);
  }

  /**
   * Handle sign out (server-side)
   */
  static async signOut() {
    try {
      const { error } = await this.supabase.auth.signOut();
      if (error) {
        console.error('Error signing out:', error);
      }
    } catch (error) {
      console.error('Error signing out:', error);
    }
  }

  /**
   * Sign in with password (server-side)
   */
  static async signInWithPassword(email: string, password: string) {
    try {
      const { data, error } = await this.supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error signing in:', error);
      throw error;
    }
  }

  /**
   * Get user profile (server-side)
   */
  static async getUserProfile(userId: string) {
    try {
      const { data, error } = await this.supabase
        .from('profiles')
        .select('*, organizations(name, slug)')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Error fetching profile:', error);
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error getting user profile:', error);
      throw error;
    }
  }

  /**
   * Save user information for future sessions (server-side)
   */
  static async saveRememberedUser(user: User, profile?: any) {
    if (!user.email) return;

    const rememberedUser: RememberedUser = {
      email: user.email,
      lastSeen: new Date().toISOString(),
      name: profile?.first_name || user.user_metadata?.first_name,
      avatar: profile?.avatar_url,
      role: profile?.role || user.user_metadata?.role,
      id: user.id,
      app_metadata: user.app_metadata,
      user_metadata: user.user_metadata,
      aud: user.aud,
      created_at: user.created_at
    };

    try {
      // Use server-side storage (you might want to use Redis or DB for production)
      const { error } = await this.supabase
        .from('session_persistence')
        .upsert({
          key: REMEMBERED_USER_KEY,
          value: JSON.stringify(rememberedUser)
        });

      if (error) {
        console.error('Failed to save remembered user:', error);
      }
    } catch (error) {
      console.error('Error saving remembered user:', error);
    }
  }

  /**
   * Get remembered user information (server-side)
   */
  static async getRememberedUser(): Promise<RememberedUser | null> {
    try {
      const { data, error } = await this.supabase
        .from('session_persistence')
        .select('value')
        .eq('key', REMEMBERED_USER_KEY)
        .single();

      if (error) {
        console.error('Failed to get remembered user:', error);
        return null;
      }

      if (!data?.value) {
        return null;
      }

      return JSON.parse(data.value) as RememberedUser;
    } catch (error) {
      console.error('Error getting remembered user:', error);
      return null;
    }
  }

  /**
   * Clear remembered user (server-side)
   */
  static async clearRememberedUser(): Promise<void> {
    try {
      const { error } = await this.supabase
        .from('session_persistence')
        .delete()
        .eq('key', REMEMBERED_USER_KEY);

      if (error) {
        console.error('Failed to clear remembered user:', error);
      }
    } catch (error) {
      console.error('Error clearing remembered user:', error);
    }
  }

  /**
   * Update last seen timestamp (server-side)
   */
  static async updateLastSeen(email?: string): Promise<void> {
    try {
      const rememberedUser = await this.getRememberedUser();
      if (rememberedUser && (!email || rememberedUser.email === email)) {
        rememberedUser.lastSeen = new Date().toISOString();
        await this.saveRememberedUser({ ...rememberedUser } as User);
      }
    } catch (error) {
      console.error('Error updating last seen:', error);
    }
  }

  /**
   * Handle successful sign in (server-side)
   */
  static async handleSuccessfulSignIn(user: User, profile?: any): Promise<void> {
    try {
      await this.saveRememberedUser(user, profile);
      await this.updateLastSeen(user.email);
    } catch (error) {
      console.error('Error handling successful sign in:', error);
    }
  }

  /**
   * Handle sign out (server-side)
   */
  static async handleSignOut(): Promise<void> {
    try {
      await this.clearRememberedUser();
      await this.signOut();
    } catch (error) {
      console.error('Error handling sign out:', error);
    }
  }
}
