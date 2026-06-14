
export interface DebtorSummary {
  memberId: string;
  memberName: string;
  memberTypeName: string;
  phone: string;
  totalDebt: number;
  lastActivityAt: string;
}

export interface DebtorStats {
  totalPiutang: number;
  count: number;
}
