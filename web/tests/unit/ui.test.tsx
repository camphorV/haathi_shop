import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { Accordion, Tabs } from '@/components/ui';

describe('Reusable UI library components', () => {
  test('Tabs switches accessible tab panels on click', () => {
    render(
      <Tabs
        items={[
          { id: 'specs', label: 'Specs', content: <p>Twin 1,550 hp MAN V12</p> },
          { id: 'terms', label: 'Terms', content: <p>5% capped deposit</p> },
        ]}
      />,
    );
    expect(screen.getByText('Twin 1,550 hp MAN V12')).toBeVisible();
    fireEvent.click(screen.getByRole('tab', { name: 'Terms' }));
    expect(screen.getByText('5% capped deposit')).toBeVisible();
  });

  test('Accordion toggles item visibility', () => {
    render(
      <Accordion
        items={[
          { id: 'a', title: 'Escrow Terms', content: <p>Refundable hold</p> },
          { id: 'b', title: 'Dry-Dock Survey', content: <p>48-hour notice</p> },
        ]}
      />,
    );
    expect(screen.getByText('Refundable hold')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Dry-Dock Survey' }));
    expect(screen.getByText('48-hour notice')).toBeVisible();
  });
});
