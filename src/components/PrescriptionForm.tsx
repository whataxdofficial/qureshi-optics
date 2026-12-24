import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { prescriptionSchema, prescriptionMessage } from '@/lib/prescription';

export function PrescriptionForm({ product }: { product: string }) {
  const [values, setValues] = useState({ right: { sphere: '', cylinder: '', axis: '' }, left: { sphere: '', cylinder: '', axis: '' } });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  return <form className="prescription-form" noValidate onSubmit={event => {
    event.preventDefault();
    const result = prescriptionSchema.safeParse(values);
    if (!result.success) { setErrors(Object.fromEntries(result.error.issues.map(issue => [issue.path.join('.'), issue.message]))); setMessage(''); return; }
    setErrors({}); setMessage(prescriptionMessage(product, result.data));
  }}>
    <p className="prescription-intro">Copy the numbers from your existing prescription. Do not guess your lens power.</p>
    {(['right', 'left'] as const).map(side => <fieldset key={side}><legend>{side === 'right' ? 'Right eye (OD)' : 'Left eye (OS)'}</legend><div className="prescription-fields">{(['sphere', 'cylinder', 'axis'] as const).map(field => {
      const id = `${side}-${field}`;
      const error = errors[`${side}.${field}`];
      return <div key={field}><label htmlFor={id}>{field === 'sphere' ? 'Power (SPH)' : field === 'cylinder' ? 'Cylinder (CYL)' : 'Axis (°)'}</label><Input id={id} aria-label={`${side === 'right' ? 'Right' : 'Left'} eye ${field}`} type="text" inputMode={field === 'axis' ? 'numeric' : 'decimal'} maxLength={8} placeholder={field === 'sphere' ? 'e.g. -2.00' : field === 'cylinder' ? 'Optional' : '0–180'} value={values[side][field]} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} onChange={event => { setValues(prev => ({ ...prev, [side]: { ...prev[side], [field]: event.target.value } })); setMessage(''); setErrors({}); }} />{error && <p className="prescription-error" id={`${id}-error`}>{error}</p>}</div>;
    })}</div></fieldset>)}
    <p className="prescription-help">SPH: −20 to −1 or +1 to +20, in 0.25 steps. CYL: optional, −20 to +20. Axis: 0–180°, required for non-zero cylinder.</p>
    <button className="button button-dark" type="submit">Review prescription</button>
    {message && <div className="prescription-review" role="status"><h3>Check your prescription</h3><p>{message}</p><span>Continuing opens WhatsApp with these eye details addressed to Qureshi Optics (0300 4064039). Press Send in WhatsApp to submit. This website does not save your prescription.</span><a className="button button-dark" href={`https://wa.me/923004064039?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer">Continue to WhatsApp</a></div>}
  </form>;
}
