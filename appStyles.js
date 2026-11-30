import { StyleSheet } from 'react-native';
import { C, shadow, serif } from './appTheme';

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },

  label: { fontSize: 12.5, fontWeight: '700', color: C.muted, letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 8, marginTop: 6 },
  input: {
    backgroundColor: C.surface, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 15,
    fontSize: 16, marginBottom: 12, color: C.text, borderWidth: 1.5, borderColor: C.line,
  },
  field: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: C.softer, borderRadius: 16,
    paddingHorizontal: 16, marginBottom: 12, borderWidth: 1.5, borderColor: 'transparent',
  },
  fieldInput: { flex: 1, fontSize: 16, color: C.text, paddingVertical: 15, marginLeft: 10 },
  btn: {
    backgroundColor: C.primary, borderRadius: 18, paddingVertical: 17, alignItems: 'center',
    justifyContent: 'center', flexDirection: 'row', ...shadow(1),
  },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700', letterSpacing: 0.3 },
  btnGold: { backgroundColor: C.gold },
  btnGhost: { backgroundColor: C.soft, shadowOpacity: 0, elevation: 0 },
  btnOff: { opacity: 0.45 },
  errorText: { color: C.red, fontSize: 13, marginBottom: 10, marginLeft: 4 },

  chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  pill: {
    paddingHorizontal: 16, paddingVertical: 11, borderRadius: 14, backgroundColor: C.surface,
    borderWidth: 1.5, borderColor: C.line, marginRight: 8, marginBottom: 8,
  },
  pillOn: { backgroundColor: C.primary, borderColor: C.primary },
  pillText: { color: C.text, fontWeight: '600', fontSize: 14 },
  pillTextOn: { color: '#fff', fontWeight: '800' },

  authHero: { flex: 0.44, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  authRing: {
    width: 92, height: 92, borderRadius: 46, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: C.gold, backgroundColor: 'rgba(200,160,74,0.10)',
  },
  brand: { fontSize: 32, color: '#fff', marginTop: 18, letterSpacing: 0.5, fontFamily: serif, fontWeight: '700' },
  sub: { color: 'rgba(255,255,255,0.65)', marginTop: 6, fontSize: 14, letterSpacing: 1.2, textTransform: 'uppercase' },
  authSheet: {
    flex: 0.56, backgroundColor: C.surface, borderTopLeftRadius: 34, borderTopRightRadius: 34,
    marginTop: -30, paddingHorizontal: 26, paddingTop: 30,
  },
  authTitle: { fontSize: 26, fontWeight: '700', color: C.text, marginBottom: 20, fontFamily: serif },

  blobA: { position: 'absolute', width: 240, height: 240, borderRadius: 120, backgroundColor: 'rgba(108,114,217,0.22)', top: -110, right: -70 },
  blobB: { position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(200,160,74,0.12)', bottom: -90, left: -60 },

  avatar: {
    width: 48, height: 48, borderRadius: 24, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: C.gold,
  },
  bell: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', ...shadow(1) },

  balanceCard: { backgroundColor: C.navy, borderRadius: 28, padding: 24, overflow: 'hidden', ...shadow(2) },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 12, fontWeight: '700', letterSpacing: 1.4, textTransform: 'uppercase' },
  balanceAmt: { color: '#fff', fontSize: 40, fontFamily: serif, fontWeight: '700', letterSpacing: -0.5 },
  cardBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 28 },
  chipGlyph: { width: 38, height: 28, borderRadius: 7, backgroundColor: C.gold, opacity: 0.9 },
  eyeBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center', marginLeft: 12 },

  actionRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 24 },
  action: { flex: 1, alignItems: 'center' },
  actionIcon: { width: 64, height: 64, borderRadius: 22, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', ...shadow(1) },
  actionText: { color: C.text, marginTop: 9, fontSize: 12.5, fontWeight: '600' },

  sectionTitle: { fontSize: 21, color: C.text, fontWeight: '700', marginTop: 30, fontFamily: serif },
  pageTitle: { fontSize: 30, color: C.text, fontWeight: '700', fontFamily: serif, marginTop: 6 },
  segment: { flexDirection: 'row', backgroundColor: C.soft, borderRadius: 14, padding: 4, marginTop: 14, marginBottom: 14 },
  segItem: { flex: 1, paddingVertical: 10, borderRadius: 11, alignItems: 'center' },
  segItemOn: { backgroundColor: C.surface, ...shadow(1) },
  listCard: { backgroundColor: C.surface, borderRadius: 24, paddingHorizontal: 16, ...shadow(1) },
  emptyBox: { alignItems: 'center', paddingVertical: 38 },

  txRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  txRowLine: { borderBottomWidth: 1, borderBottomColor: C.line },
  txTitle: { fontSize: 15.5, color: C.text, fontWeight: '700' },
  txSub: { fontSize: 12.5, color: C.muted, marginTop: 3 },
  txAmt: { fontSize: 15.5, fontWeight: '800' },

  tabs: {
    flexDirection: 'row', backgroundColor: C.surface, paddingTop: 10, paddingBottom: 10,
    paddingHorizontal: 8, borderTopLeftRadius: 28, borderTopRightRadius: 28, ...shadow(2),
  },
  tabItem: { flex: 1, alignItems: 'center', paddingVertical: 2 },
  tabDot: { width: 5, height: 5, borderRadius: 3, marginTop: 5 },

  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, paddingVertical: 12 },
  headerBack: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', ...shadow(1) },
  headerTitle: { fontSize: 19, color: C.text, fontWeight: '700', fontFamily: serif },

  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface, borderRadius: 18, paddingHorizontal: 16, paddingVertical: 4, ...shadow(1) },
  recentBox: { backgroundColor: C.surface, borderRadius: 22, padding: 18, marginTop: 18, ...shadow(1) },
  recentChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.soft, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8, marginRight: 8, marginBottom: 8 },

  miniCard: { backgroundColor: C.navy, borderRadius: 22, paddingVertical: 16, paddingHorizontal: 20, overflow: 'hidden', ...shadow(2) },
  toBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface, borderRadius: 18, padding: 12, marginTop: 12, ...shadow(1) },
  amountWrap: { alignItems: 'center', marginTop: 26, marginBottom: 8 },
  amountRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  amountSign: { fontSize: 40, color: C.gold, fontFamily: serif, fontWeight: '700', marginRight: 4 },
  amountInput: { fontSize: 52, color: C.text, fontFamily: serif, fontWeight: '700', minWidth: 120, textAlign: 'center', padding: 0 },
  quickChip: { backgroundColor: C.soft, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 9, marginHorizontal: 4 },
  bottomBar: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 14 },

  loanCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface, borderRadius: 22, padding: 16, marginBottom: 12, ...shadow(1) },
  loanLine: { color: C.muted, fontSize: 12.5, marginTop: 4 },
  rateBadge: { backgroundColor: C.goldSoft, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 10, alignItems: 'center', marginLeft: 10, minWidth: 64 },
  chip: { backgroundColor: C.softer, borderRadius: 10, paddingHorizontal: 9, paddingVertical: 4, marginRight: 6, marginTop: 7 },
  chipText: { color: C.muted, fontSize: 11.5, fontWeight: '600' },
  modalBg: { flex: 1, backgroundColor: 'rgba(13,16,51,0.55)', justifyContent: 'flex-end' },
  modalBox: { backgroundColor: '#fff', borderTopLeftRadius: 32, borderTopRightRadius: 32, paddingHorizontal: 24, paddingTop: 14, maxHeight: '92%' },
  grabber: { width: 44, height: 5, borderRadius: 3, backgroundColor: C.line, alignSelf: 'center', marginBottom: 18 },
  eligBox: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 16, marginBottom: 12 },
  summaryBox: { backgroundColor: C.goldSoft, borderRadius: 18, padding: 16, marginBottom: 14 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 },

  statRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 },
  statBox: { flex: 1, backgroundColor: C.surface, borderRadius: 20, padding: 14, marginHorizontal: 4, alignItems: 'center', ...shadow(1) },
  statNum: { fontSize: 26, fontWeight: '700', color: C.primary, fontFamily: serif },
  statLbl: { fontSize: 11.5, color: C.muted, marginTop: 4, textAlign: 'center' },
  panel: { backgroundColor: C.surface, borderRadius: 24, padding: 18, marginTop: 14, ...shadow(1) },
  sumRow: { flexDirection: 'row', marginTop: 22, marginHorizontal: -5 },
  sumCard: { flex: 1, backgroundColor: C.surface, borderRadius: 22, padding: 14, marginHorizontal: 5, ...shadow(1) },
  sumLbl: { color: C.muted, fontSize: 12.5, fontWeight: '600', marginTop: 12 },
  sumAmt: { color: C.text, fontSize: 19, fontWeight: '700', marginTop: 3, fontFamily: serif },
  filterChip: { backgroundColor: C.soft, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 9, marginRight: 8 },
  accRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 14 },
});

export default s;
