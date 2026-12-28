import { z } from 'zod';

export const lensOptions = ['Blue Cut', 'Photo Gray', 'Hydrophobic', 'Multi Coat', 'Simple Plastic', 'Simple Glass'] as const;
const lensSelection = z.array(z.enum(lensOptions)).max(1, 'Choose only one lens option.');
const numberText = z.string().trim().max(8).regex(/^[+-]?\d+(\.\d{1,2})?$/, 'Enter a valid number.').transform(Number).refine(Number.isFinite, 'Enter a valid number.');
const quarter = (n: number) => Number.isInteger(n * 4);
const sphere = numberText.refine(n => Math.abs(n) >= 1 && Math.abs(n) <= 20 && quarter(n), 'Power must be -20 to -1 or +1 to +20 in 0.25 steps.');
const cylinder = z.union([z.literal(''), numberText.refine(n => Math.abs(n) <= 20 && quarter(n), 'Cylinder must be between -20 and +20 in 0.25 steps.')]);
const axis = z.union([z.literal(''), numberText.refine(n => Number.isInteger(n) && n >= 0 && n <= 180, 'Axis must be a whole number from 0 to 180.')]);
const eye = z.object({ sphere, cylinder, axis }).superRefine((data, ctx) => {
  if (data.cylinder !== '' && data.cylinder !== 0 && data.axis === '') ctx.addIssue({ code: 'custom', path: ['axis'], message: 'Enter the axis for this cylinder.' });
  if ((data.cylinder === '' || data.cylinder === 0) && data.axis !== '') ctx.addIssue({ code: 'custom', path: ['axis'], message: 'Only enter axis when cylinder is non-zero.' });
});
export const prescriptionSchema = z.object({ right: eye, left: eye, rightNear: eye.optional(), leftNear: eye.optional() });
export type Prescription = z.output<typeof prescriptionSchema>;
export const formatPower = (n: number) => `${n > 0 ? '+' : ''}${n.toFixed(2)}`;
export function prescriptionMessage(product: string, data: Prescription, lenses: string[] = []) {
  const valid = prescriptionSchema.parse(dataToInput(data));
  const selectedLenses = lensSelection.parse(lenses);
  const line = (label: string, eye: Prescription['right']) => `${label}: SPH ${formatPower(eye.sphere)}, CYL ${eye.cylinder === '' ? 'Not supplied' : formatPower(eye.cylinder)}, AXIS ${eye.axis === '' ? 'Not applicable' : `${eye.axis}°`}`;
  const nearLines = [valid.rightNear ? line('Right eye (OD) — Near (Nazdeek)', valid.rightNear) : '', valid.leftNear ? line('Left eye (OS) — Near (Nazdeek)', valid.leftNear) : ''].filter(Boolean);
  return `Hello Qureshi Optics! I am interested in ${z.string().trim().min(1).max(100).parse(product)}.\nLens options: ${selectedLenses.length > 0 ? selectedLenses.join(', ') : 'Not selected'}\nMy prescription — Distance (Duur):\n${line('Right eye (OD)', valid.right)}\n${line('Left eye (OS)', valid.left)}${nearLines.length ? `\nNear (Nazdeek) prescription:\n${nearLines.join('\n')}` : ''}\nPlease confirm lens options, availability, and pricing. This is an enquiry, not a confirmed order.`;
}
function dataToInput(data: Prescription) {
  const convert = (value: Prescription['right']) => ({ sphere: String(value.sphere), cylinder: String(value.cylinder), axis: String(value.axis) });
  return { right: convert(data.right), left: convert(data.left), ...(data.rightNear ? { rightNear: convert(data.rightNear) } : {}), ...(data.leftNear ? { leftNear: convert(data.leftNear) } : {}) };
}
