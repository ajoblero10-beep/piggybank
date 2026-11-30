import { Platform } from 'react-native';

export const C = {
  primary: '#2B2F8F',
  primaryDark: '#1B1E63',
  navy: '#0D1033',
  sky: '#6C72D9',
  soft: '#ECECFA',
  softer: '#F4F4FB',
  bg: '#F7F6FB',
  surface: '#FFFFFF',
  text: '#0D1033',
  muted: '#7A7DA0',
  line: '#ECEBF5',
  gold: '#C8A04A',
  goldDark: '#9C7A28',
  goldSoft: '#F7EFD9',
  green: '#12A150',
  greenSoft: '#E3F6EC',
  red: '#D94545',
  redSoft: '#FDECEC',
};

export const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });

export const shadow = (level = 1) =>
  Platform.select({
    ios: {
      shadowColor: '#0D1033',
      shadowOpacity: level === 2 ? 0.2 : 0.07,
      shadowRadius: level === 2 ? 24 : 12,
      shadowOffset: { width: 0, height: level === 2 ? 12 : 4 },
    },
    android: { elevation: level === 2 ? 8 : 2 },
    default: {},
  });

export const money = (n) => {
  const v = Number(n || 0).toFixed(2);
  return '₱' + v.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

export const INCOME = ['deposit', 'transfer_in', 'loan_disbursement'];

export const typeMeta = {
  deposit: { icon: 'arrow-down', label: 'Deposit' },
  withdrawal: { icon: 'arrow-up', label: 'Withdrawal' },
  bank_transfer: { icon: 'business', label: 'Bank Transfer' },
  transfer_in: { icon: 'swap-horizontal', label: 'Transfer In' },
  transfer_out: { icon: 'paper-plane', label: 'Transfer Out' },
  loan_disbursement: { icon: 'school', label: 'Loan' },
};

export const BANK_PREFIX = 'Bank transfer';
export const isBankTransfer = (tx) =>
  tx.type === 'withdrawal' && (tx.description || '').toLowerCase().startsWith(BANK_PREFIX.toLowerCase());

export const txMeta = (tx) => (isBankTransfer(tx) ? typeMeta.bank_transfer : typeMeta[tx.type] || typeMeta.deposit);

export const txNote = (tx) => {
  const d = tx.description || '';
  return isBankTransfer(tx) ? d.slice(BANK_PREFIX.length).replace(/^\s*·\s*/, '') : d;
};

export const fmtDate = (d) =>
  new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
