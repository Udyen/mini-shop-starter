import { supabase } from '@/lib/supabase'

/** Null means it worked. Otherwise this is a message to show the buyer. */
type Problem = string | null

const tryLater = 'Something went wrong. Check your internet connection and try again.'

function explain(error: { code?: string; status?: number }): string {
  switch (error.code) {
    case 'invalid_credentials':
      return 'That email and password do not match. Check both and try again.'
    case 'email_not_confirmed':
      return 'Open the link in your confirmation email first, then sign in.'
    case 'weak_password':
      return 'Choose a longer password that is harder to guess.'
    case 'email_address_invalid':
    case 'validation_failed':
      return 'Check that the email address is correct.'
    case 'user_already_exists':
    case 'email_exists':
      return 'We could not create this account. If you have one already, sign in instead.'
  }
  if (error.status === 429) return 'Too many tries. Wait a few minutes and try again.'
  return tryLater
}

export async function signIn(email: string, password: string): Promise<Problem> {
  if (!supabase) return tryLater
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  return error ? explain(error) : null
}

export async function signUp(
  email: string,
  password: string,
): Promise<{ problem: Problem; checkEmail: boolean }> {
  if (!supabase) return { problem: tryLater, checkEmail: false }
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${window.location.origin}/` },
  })
  if (error) return { problem: explain(error), checkEmail: false }
  // Without a session, Supabase is waiting for the email to be confirmed.
  return { problem: null, checkEmail: !data.session }
}

export async function signOut(): Promise<Problem> {
  if (!supabase) return null
  const { error } = await supabase.auth.signOut({ scope: 'local' })
  return error ? tryLater : null
}
