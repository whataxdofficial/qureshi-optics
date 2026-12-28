import { describe, it, expect } from 'vitest';
import { prescriptionSchema, prescriptionMessage } from '@/lib/prescription';
const data = (sphere: string, cylinder = '', axis = '') => ({ right: { sphere, cylinder, axis }, left: { sphere: '+1', cylinder: '', axis: '' } });
describe('Prescription entry', () => {
  it('accepts the requested negative and positive endpoints', () => { for (const value of ['-20', '-1', '+1', '+20']) expect(prescriptionSchema.safeParse(data(value)).success).toBe(true); });
  it('rejects power outside the requested ranges', () => { for (const value of ['-20.25', '+20.25', '0', '-0.75', '+0.75', 'abc']) expect(prescriptionSchema.safeParse(data(value)).success).toBe(false); });
  it('supports quarter steps but not arbitrary fractions', () => { expect(prescriptionSchema.safeParse(data('-1.25')).success).toBe(true); expect(prescriptionSchema.safeParse(data('-1.33')).success).toBe(false); });
  it('requires axis for non-zero cylinder and validates angle', () => { expect(prescriptionSchema.safeParse(data('-2', '-1', '')).success).toBe(false); expect(prescriptionSchema.safeParse(data('-2', '-1', '180')).success).toBe(true); expect(prescriptionSchema.safeParse(data('-2', '-1', '181')).success).toBe(false); });
  it('keeps both eyes and the product in the submission', () => { const parsed = prescriptionSchema.parse(data('-2.25', '-1.5', '90')); const text = prescriptionMessage('The Everyday Classic', parsed); expect(text).toContain('The Everyday Classic'); expect(text).toContain('Right eye (OD): SPH -2.25, CYL -1.50, AXIS 90°'); expect(text).toContain('Left eye (OS): SPH +1.00'); });
  it('includes the single selected lens in the WhatsApp enquiry', () => { const parsed = prescriptionSchema.parse(data('-2.25', '-1.5', '90')); const text = prescriptionMessage('Cobalt', parsed, ['Blue Cut']); expect(text).toContain('Lens options: Blue Cut\n'); });
  it('rejects two lens options in an enquiry', () => { const parsed = prescriptionSchema.parse(data('-2')); expect(() => prescriptionMessage('Cobalt', parsed, ['Blue Cut', 'Photo Gray'])).toThrow(); });
  it('marks lens options as not selected when none are chosen', () => { const parsed = prescriptionSchema.parse(data('-1')); expect(prescriptionMessage('Cobalt', parsed)).toContain('Lens options: Not selected'); });
  it('keeps distance and near numbers separate for the same eye', () => {
    const parsed = prescriptionSchema.parse({ ...data('-2', '-1', '90'), rightNear: { sphere: '+1.5', cylinder: '-0.5', axis: '80' }, leftNear: { sphere: '+2.25', cylinder: '', axis: '' } });
    const text = prescriptionMessage('Cobalt', parsed);
    expect(text).toContain('Distance (Duur)');
    expect(text).toContain('Right eye (OD): SPH -2.00, CYL -1.00, AXIS 90°');
    expect(text).toContain('Right eye (OD) — Near (Nazdeek): SPH +1.50, CYL -0.50, AXIS 80°');
    expect(text).toContain('Left eye (OS) — Near (Nazdeek): SPH +2.25');
  });
  it('allows a separate near prescription for only one eye', () => {
    const parsed = prescriptionSchema.parse({ ...data('-2'), leftNear: { sphere: '+1', cylinder: '', axis: '' } });
    expect(prescriptionMessage('Cobalt', parsed)).toContain('Left eye (OS) — Near (Nazdeek): SPH +1.00');
    expect(prescriptionMessage('Cobalt', parsed)).not.toContain('Right eye (OD) — Near');
  });
  it('validates supplied near numbers and requires their own axis for cylinder', () => {
    for (const near of [{ sphere: '', cylinder: '', axis: '' }, { sphere: '+20.25', cylinder: '', axis: '' }, { sphere: '+1.33', cylinder: '', axis: '' }, { sphere: '+2', cylinder: '-1', axis: '' }]) {
      expect(prescriptionSchema.safeParse({ ...data('-2'), rightNear: near }).success).toBe(false);
    }
  });
});
