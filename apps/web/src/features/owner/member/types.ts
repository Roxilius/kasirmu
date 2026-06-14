
export interface MemberTypeFormValues {
  name: string;
  canCredit: boolean;
  tenorDays: number;
  description?: string;
}

export interface MemberFormValues {
  name: string;
  phone: string;
  email?: string;
  address?: string;
  memberTypeId: string;
  status: "active" | "inactive";
}
