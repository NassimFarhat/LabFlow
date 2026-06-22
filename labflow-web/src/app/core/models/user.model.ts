import { Member } from './member.model';
export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER',
}
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  isActive: boolean;
  member?: Member | null;
  createdAt: string;
}
export interface LoginResponse {
  accessToken: string;
  user: User;
}
