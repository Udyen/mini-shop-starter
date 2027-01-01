import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { signOut } from '../data/authActions'
import type { SignedInUser } from '../data/useAuth'

type AccountScreenProps = {
  user: SignedInUser
  onSignedOut: () => void
}

export function AccountScreen({ user, onSignedOut }: AccountScreenProps) {
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  async function leave() {
    setBusy(true)
    const result = await signOut()
    setBusy(false)
    setProblem(result)
    if (!result) onSignedOut()
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6">
      <h1 className="text-2xl font-semibold">Your account</h1>
      <p className="wrap-anywhere">Signed in as {user.email}</p>
      {problem && (
        <p role="alert" className="text-destructive">
          {problem}
        </p>
      )}
      <Button variant="outline" disabled={busy} onClick={leave}>
        Sign out
      </Button>
    </div>
  )
}
