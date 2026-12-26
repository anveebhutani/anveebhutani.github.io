'use client'

import { useActionState, useId } from 'react'
import { subscribe, type SubscribeState } from '@/lib/actions'

export function SubscribeForm() {
  const [state, action, pending] = useActionState<SubscribeState, FormData>(subscribe, { status: 'idle' })
  const id = useId()
  return (
    <section className="subscribe" aria-labelledby={`${id}-title`}>
      <div className="wrap subscribe-inner">
        <div>
          <h2 id={`${id}-title`}>Follow my reporting.</h2>
          <p>Get an email when I publish a new story.</p>
        </div>
        <div>
          {state.status !== 'done' && (
            <form action={action} noValidate>
              <label htmlFor={`${id}-email`}>Email address</label>
              <div className="subscribe-row">
                <input
                  id={`${id}-email`}
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  defaultValue={state.email}
                  aria-invalid={state.status === 'error' || undefined}
                  aria-describedby={`${id}-message`}
                />
                <button type="submit" className="button" disabled={pending}>{pending ? 'Sending' : 'Notify Me'}</button>
              </div>
              <div className="sr-only" aria-hidden="true">
                <label>Leave this empty <input name="website" tabIndex={-1} autoComplete="off" /></label>
              </div>
            </form>
          )}
          <p id={`${id}-message`} role="status" className="subscribe-message">{state.message}</p>
          {state.status !== 'done' && (
            <p className="subscribe-note">You can unsubscribe from any email. <a href="/privacy">How your address is used</a></p>
          )}
        </div>
      </div>
    </section>
  )
}
