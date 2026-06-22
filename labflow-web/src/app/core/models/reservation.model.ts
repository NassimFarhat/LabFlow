import { Equipment } from './equipment.model';
import { Member } from './member.model';
export enum ReservationStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED',
}
export interface Reservation {
  id: string;
  startDate: string;
  endDate: string;
  purpose: string;
  status: ReservationStatus;
  decisionNote?: string;
  member: Member;
  equipment: Equipment;
  createdAt: string;
}
