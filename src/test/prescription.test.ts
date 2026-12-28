import { describe, it, expect } from 'vitest';
import { prescriptionSchema, prescriptionMessage } from '@/lib/prescription';
const data = (sphere: string, cylinder = '', axis = '') => ({ right: { sphere, cylinder, axis }, left: { sphere: '+1', cylinder: '', axis: '' } });
describe('Prescription entry', () => {
  it('accepts the requested negative and positive endpoints', () => { for (const value of ['-20', '-1', '+1', '+20']) expect(prescriptionSchema.safeParse(data(value)).success).toBe(true); });
  it('rejects power outside the requested ranges', () => { for (const value of ['-20.25', '+20.25', '0', '-0.75', '+0.75', 'abc']) expect(prescriptionSchema.safeParse(data(value)).success).toBe(false); });
  it('supports quarter steps but not arbitrary fractions', () => { expect(prescriptionSchema.safeParse(data('-1.25')).success).toBe(true); expect(prescriptionSchema.safeParse(data('-1.33')).success).toBe(false); });
  it('requires axis for non-zero cylinder and validates angle', () => { expect(prescriptionSchema.safeParse(data('-2', '-1', '')).success).toBe(false); expect(prescriptionSchema.safeParse(data('-2', '-1', '180')).success).toBe(true); expect(prescriptionSchema.safeParse(data('-2', '-1', '181')).success).toBe(false); });
  it('keeps both eyes and the product in the submission', () => { const parsed = prescriptionSchema.parse(data('-2.25', '-1.5', '90')); const text = prescriptionMessage('The Everyday Classic', parsed); expect(text).toContain('The Everyday Classic'); expect(text).toContain('Right eye (OD): SPH -2.25, CYL -1.50, AXIS 90°'); expect(text).toContain('Left eye (OS): SPH +1.00'); });
  it('includes selected lens options in the WhatsApp enquiry', () => { const parsed = prescriptionSchema.parse(data('-2.25', '-1.5', '90')); const text = prescriptionMessage('Blue Rectangular', parsed, ['Blue Cut', 'Photo Gray', 'Simple Plastic']); expect(text).toContain('Lens options: Blue Cut, Photo Gray, Simple Plastic'); });
  it('marks lens options as not selected when none are chosen', () => { const parsed = prescriptionSchema.parse(data('-1')); expect(prescriptionMessage('Blue Rectangular', parsed)).toContain('Lens options: Not selected'); });
});
