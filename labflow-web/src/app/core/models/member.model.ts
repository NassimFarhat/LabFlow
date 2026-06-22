export enum MemberType {
  STUDENT = 'STUDENT',
  TEACHER = 'TEACHER',
  RESEARCHER = 'RESEARCHER',
}
export enum MemberStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}
export interface Member {
  id: string;
  cin: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  type: MemberType;
  status: MemberStatus;
  createdAt: string;
}
