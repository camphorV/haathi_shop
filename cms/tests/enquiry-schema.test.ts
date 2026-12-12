import { describe, expect, test } from 'vitest';
import { enquiryPayloadSchema } from '../src/utils/enquiry-schema';

describe('enquiry Zod schema', () => {
  test('accepts valid quote enquiry payload', () => {
    const parsed = enquiryPayloadSchema.safeParse({
      name: 'Arjun Rao',
      email: 'arjun@fleetops.example',
      company: 'Coastal Marine Logistics',
      phone: '+91 98450 00000',
      type: 'quote',
      productSlug: '38-m-asd-harbour-tug',
      message: 'Requesting hull inspection dossier and Singapore delivery window.',
    });
    expect(parsed.success).toBe(true);
  });

  test('rejects invalid email and short message', () => {
    const parsed = enquiryPayloadSchema.safeParse({
      name: 'A',
      email: 'not-an-email',
      message: 'short',
    });
    expect(parsed.success).toBe(false);
  });
});
