'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Lock, LockOpen } from 'lucide-react'
import { toast } from 'sonner'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { setAdminUnlocked, useIsAdmin } from '@/lib/admin-store'

export function AdminLogin() {
  const isAdmin = useIsAdmin()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setPending(true)
    setError('')
    try {
      const res = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      })
      const data = await res.json()
      if (!data.ok) {
        setError(data.error ?? 'PIN 唔啱')
        return
      }
      setAdminUnlocked(true)
      setOpen(false)
      setPin('')
      toast.success('已登入店主控制台')
      router.push('/live')
    } catch {
      setError('網絡錯誤，請再試')
    } finally {
      setPending(false)
    }
  }

  if (isAdmin) {
    return (
      <button
        type="button"
        onClick={() => {
          setAdminUnlocked(false)
          toast('已登出店主模式')
        }}
        className="flex items-center gap-1 hover:text-foreground"
      >
        <LockOpen className="size-3" aria-hidden="true" />
        店主登出
      </button>
    )
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="flex items-center gap-1 hover:text-foreground">
        <Lock className="size-3" aria-hidden="true" />
        店主登入
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>店主登入</DialogTitle>
            <DialogDescription>輸入店主 PIN 解鎖即時抽池控制台。</DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="admin-pin">PIN</Label>
              <Input
                id="admin-pin"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                maxLength={12}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'admin-pin-error' : undefined}
                className="h-11 text-center text-lg tracking-[0.5em]"
              />
              {error && (
                <p id="admin-pin-error" role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}
            </div>
            <Button type="submit" disabled={pending || pin.length < 4} className="h-10 rounded-full">
              {pending ? '驗證中…' : '解鎖'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
