import { FormEvent, useState } from 'react';
import { api } from '../lib/api';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';

export function AccountDeletionPage() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'request' | 'confirm' | 'done'>('request');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function requestCode(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const { data } = await api.post('/auth/account-deletion/request', { email: email.trim() });
      setNotice(data?.message || 'Si existe una cuenta asociada, enviamos un código de confirmación.');
      setStep('confirm');
    } catch (requestError: any) {
      setError(requestError?.response?.data?.error || 'No pudimos procesar la solicitud. Intentá nuevamente.');
    } finally { setBusy(false); }
  }

  async function confirmDeletion(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setError(''); setNotice('');
    try {
      await api.post('/auth/account-deletion/confirm', { email: email.trim(), code: code.trim() });
      setCode(''); setStep('done');
    } catch (requestError: any) {
      setError(requestError?.response?.data?.error || 'No pudimos confirmar la solicitud. Revisá el código e intentá nuevamente.');
    } finally { setBusy(false); }
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-[600px] items-center px-4 py-8">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Eliminar cuenta · Albiero Video Portero</CardTitle>
          <CardDescription>Solicitá desde la web la eliminación de tu cuenta y los datos asociados.</CardDescription>
        </CardHeader>
        <CardContent>
          {step === 'done' ? (
            <div className="space-y-3 text-sm text-zinc-700" role="status">
              <p>La cuenta y los datos personales asociados fueron eliminados o anonimizados según corresponda. El código QR quedó invalidado.</p>
              <p>Si necesitás información sobre los datos operativos que deban conservarse, consultá la política de privacidad o contactá a Albiero.</p>
            </div>
          ) : step === 'request' ? (
            <form className="space-y-4" onSubmit={requestCode}>
              <p className="text-sm text-zinc-600">Te enviaremos un código al correo de la cuenta para verificar que sos su titular. Si la dirección no corresponde a una cuenta, el mensaje no revela ese resultado.</p>
              <label className="block space-y-1 text-sm font-medium" htmlFor="deletion-email">Correo de la cuenta</label>
              <input id="deletion-email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-xl border border-zinc-300 px-3 py-3 text-base" />
              {notice ? <p className="text-sm text-zinc-600" role="status">{notice}</p> : null}
              {error ? <p className="text-sm text-red-700" role="alert">{error}</p> : null}
              <Button type="submit" className="w-full" disabled={busy}>{busy ? 'Enviando…' : 'Enviar código'}</Button>
            </form>
          ) : (
            <form className="space-y-4" onSubmit={confirmDeletion}>
              <p className="text-sm text-zinc-600">Ingresá el código de un solo uso que enviamos al correo. Al confirmar, el proceso no se puede deshacer.</p>
              <label className="block space-y-1 text-sm font-medium" htmlFor="deletion-code">Código de confirmación</label>
              <input id="deletion-code" inputMode="numeric" autoComplete="one-time-code" required minLength={6} maxLength={6} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} className="w-full rounded-xl border border-zinc-300 px-3 py-3 text-base tracking-[0.3em]" />
              {notice ? <p className="text-sm text-zinc-600" role="status">{notice}</p> : null}
              {error ? <p className="text-sm text-red-700" role="alert">{error}</p> : null}
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button type="submit" className="w-full" disabled={busy || code.length !== 6}>{busy ? 'Procesando…' : 'Confirmar eliminación'}</Button>
                <Button type="button" variant="secondary" className="w-full" disabled={busy} onClick={() => { setStep('request'); setCode(''); setError(''); setNotice(''); }}>Cambiar correo</Button>
              </div>
            </form>
          )}
          <nav className="mt-6 flex gap-4 text-sm">
            <a className="underline" href="https://www.albiero.com.ar/politica-privacidad">Política de privacidad</a>
            <a className="underline" href="https://www.albiero.com.ar/terminos-y-condiciones">Términos y condiciones</a>
          </nav>
        </CardContent>
      </Card>
    </main>
  );
}
