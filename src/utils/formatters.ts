import {ItemStatus, MoneyStatus} from '../types/ecomint';

export function formatKes(amount: number): string {
  const rounded = Math.round(amount);
  return `KES ${rounded.toLocaleString('en-US')}`;
}

export function formatWeight(grams: number): string {
  if (grams < 1000) {
    return `${Math.round(grams)} g`;
  }
  const kg = grams / 1000;
  return `${kg.toFixed(1)} kg`;
}

export const ITEM_TIMELINE_STEPS: ItemStatus[] = [
  'Booked',
  'Scheduled',
  'Rider on the way',
  'Arrived',
  'Collected',
  'In transit',
  'Received at hub',
  'Checked',
  'Completed',
];

export const MONEY_TIMELINE_STEPS: MoneyStatus[] = [
  'Awaiting hub check',
  'Ready for approval',
  'Approved',
  'Paid',
];

export function getItemStepIndex(status: ItemStatus): number {
  const idx = ITEM_TIMELINE_STEPS.indexOf(status);
  return idx >= 0 ? idx : -1;
}

export function getMoneyStepIndex(status: MoneyStatus): number {
  const idx = MONEY_TIMELINE_STEPS.indexOf(status);
  return idx >= 0 ? idx : -1;
}

export type SemanticTone = 'mint' | 'gold' | 'info' | 'danger' | 'neutral';

export function getItemTone(status: ItemStatus): SemanticTone {
  switch (status) {
    case 'Completed':
    case 'Checked':
      return 'mint';
    case 'Rider on the way':
    case 'Arrived':
    case 'In transit':
    case 'Received at hub':
      return 'info';
    case 'Collected':
    case 'Scheduled':
    case 'Booked':
      return 'neutral';
    case 'Cancelled':
    case 'Missed':
      return 'danger';
  }
}

export function getMoneyTone(status: MoneyStatus): SemanticTone {
  switch (status) {
    case 'Paid':
    case 'Approved':
      return 'mint';
    case 'Ready for approval':
      return 'gold';
    case 'Awaiting hub check':
      return 'neutral';
    case 'On hold':
      return 'gold';
    case 'Rejected':
    case 'Payout failed':
      return 'danger';
  }
}
