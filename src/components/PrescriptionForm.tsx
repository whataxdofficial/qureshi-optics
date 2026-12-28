import { useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { lensOptions, prescriptionSchema, prescriptionMessage } from '@/lib/prescription';

export function PrescriptionForm({ product }: { product: string }) {
  const [values, setValues] = useState({ right: { sphere: '', cylinder: '', axis: '' }, left: { sphere: '', cylinder: '', axis: '' }, rightNear: { sphere: '', cylinder: '', axis: '' }, leftNear: { sphere: '', cylinder: '', axis: '' } });
  const [nearEnabled, setNearEnabled] = useState({ right: false, left: false });
  const [lenses, setLenses] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const toggleLens = (option: string, checked: boolean) => {
    setLenses(previous => checked ? [...previous, option] : previous.filter(value => value !== option));
    setMessage('');
  };
  return <form className="prescription-form" noValidate onSubmit={event => {
    event.preventDefault();
    const result = prescriptionSchema.safeParse({ right: values.right, left: values.left, ...(nearEnabled.right ? { rightNear: values.rightNear } : {}), ...(nearEnabled.left ? { leftNear: values.leftNear } : {}) });
    if (!result.success) { setErrors(Object.fromEntries(result.error.issues.map(issue => [issue.path.join('.'), issue.message]))); setMessage(''); return; }
    setErrors({}); setMessage(prescriptionMessage(product, result.data, lenses));
  }}>
    <p className="prescription-intro">Copy the numbers from your existing prescription. Do not guess your lens power.</p>
    <fieldset className="lens-fieldset"><legend>Lens options</legend><p className="prescription-help">Choose any lens types you want to ask about.</p><div className="lens-choice-grid">{lensOptions.map(option => <label className="lens-choice" key={option} htmlFor={`lens-${option}`}><Checkbox id={`lens-${option}`} checked={lenses.includes(option)} onCheckedChange={checked => toggleLens(option, checked === true)} /><span>{option}</span></label>)}</div></fieldset>
    <p className="prescription-help">Enter your distance (duur) prescription below. If an eye also has a separate near (nazdeek) prescription, enable it for that eye. Copy full near values from your prescription, not an ADD value; we do not calculate them.</p>
    {(['right', 'left'] as const).map(side => {
      const label = side === 'right' ? 'Right' : 'Left';
      const nearKey = side === 'right' ? 'rightNear' : 'leftNear';
      return <fieldset key={side}><legend>{label} eye ({side === 'right' ? 'OD' : 'OS'})</legend>
        {(['distance', 'near'] as const).map(kind => {
          if (kind === 'near' && !nearEnabled[side]) return null;
          const key = kind === 'near' ? nearKey : side;
          return <div key={kind}><p className="prescription-help"><strong>{kind === 'near' ? 'Near (Nazdeek)' : 'Distance (Duur)'}</strong></p><div className="prescription-fields">{(['sphere', 'cylinder', 'axis'] as const).map(field => {
            const id = `${key}-${field}`;
            const error = errors[`${key}.${field}`];
            return <div key={field}><label htmlFor={id}>{field === 'sphere' ? 'Power (SPH)' : field === 'cylinder' ? 'Cylinder (CYL)' : 'Axis (°)'}</label><Input id={id} aria-label={`${label} eye ${kind === 'near' ? 'near ' : ''}${field}`} type="text" inputMode={field === 'axis' ? 'numeric' : 'decimal'} maxLength={8} placeholder={field === 'sphere' ? 'e.g. -2.00' : field === 'cylinder' ? 'Optional' : '0–180'} value={values[key][field]} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} onChange={event => { setValues(prev => ({ ...prev, [key]: { ...prev[key], [field]: event.target.value } })); setMessage(''); setErrors({}); }} />{error && <p className="prescription-error" id={`${id}-error`}>{error}</p>}</div>;
          })}</div></div>;
        })}
        <label className="lens-choice" htmlFor={`${side}-has-near`}><Checkbox id={`${side}-has-near`} checked={nearEnabled[side]} onCheckedChange={checked => { setNearEnabled(prev => ({ ...prev, [side]: checked === true })); setMessage(''); setErrors({}); }} /><span>{label} eye also has a near (nazdeek) number</span></label>
      </fieldset>;
    })}
    <p className="prescription-help">SPH: −20 to −1 or +1 to +20, in 0.25 steps. CYL: optional, −20 to +20. Axis: 0–180°, required for non-zero cylinder.</p>
    <button className="button button-dark" type="submit">Review prescription</button>
    {message && <div className="prescription-review" role="status"><h3>Check your prescription</h3><p>{message}</p><span>Continuing opens WhatsApp with these eye details addressed to Qureshi Optics (0332 4185663). Press Send in WhatsApp to submit. This website does not save your prescription.</span><a className="button button-dark" href={`https://wa.me/923324185663?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer">Continue to WhatsApp</a></div>}
  </form>;
}
