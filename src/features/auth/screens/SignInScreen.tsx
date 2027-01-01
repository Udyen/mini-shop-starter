import { useRef, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { supabase } from '@/lib/supabase'
import { signIn, signUp } from '../data/authActions'

type SignInScreenProps = {
  /** Why the buyer needs to sign in. */
  message?: string
  linkExpired?: boolean
}

export function SignInScreen({ message, linkExpired = false }: SignInScreenProps) {
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState(
    linkExpired ? 'That email link no longer works. Sign in, or create the account again for a new link.' : null,
  )
  const [sentTo, setSentTo] = useState<string | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const isSignUp = mode === 'sign-up'

  function switchTo(next: typeof mode) {
    setMode(next)
    setProblem(null)
    setSentTo(null)
    heading.current?.focus()
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email')).trim()
    const password = String(form.get('password'))
    setBusy(true)
    setProblem(null)
    if (isSignUp) {
      const result = await signUp(email, password)
      setProblem(result.problem)
      if (result.checkEmail) setSentTo(email)
    } else {
      setProblem(await signIn(email, password))
    }
    setBusy(false)
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 ref={heading} tabIndex={-1} className="text-2xl font-semibold outline-none">
          {isSignUp ? 'Create your account' : 'Sign in'}
        </h1>
        <p className="text-muted-foreground">{message ?? 'Welcome! Sign in to pay for bags and see your orders.'}</p>
      </div>
      {!supabase ? (
        <p role="status">Accounts are not open yet. You can still look at bags and fill your cart.</p>
      ) : sentTo ? (
        <div className="flex flex-col items-start gap-4 rounded-lg border bg-card p-4">
          <p role="status" className="wrap-anywhere">
            Check your email. If {sentTo} can be used for a new account, we sent a link to confirm it.
          </p>
          <Button variant="outline" onClick={() => switchTo('sign-in')}>
            Go to sign in
          </Button>
        </div>
      ) : (
        <>
          <form onSubmit={submit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" autoComplete="email" required />
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                minLength={isSignUp ? 8 : undefined}
                aria-describedby={isSignUp ? 'password-hint' : undefined}
                required
              />
              {isSignUp && (
                <p id="password-hint" className="text-sm text-muted-foreground">
                  Use at least 8 characters.
                </p>
              )}
            </div>
            {problem && (
              <p role="alert" className="text-destructive">
                {problem}
              </p>
            )}
            <Button type="submit" disabled={busy}>
              {busy ? 'Please wait...' : isSignUp ? 'Create account' : 'Sign in'}
            </Button>
          </form>
          <Button variant="outline" disabled={busy} onClick={() => switchTo(isSignUp ? 'sign-in' : 'sign-up')}>
            {isSignUp ? 'I already have an account' : 'Create a new account'}
          </Button>
        </>
      )}
    </div>
  )
}
