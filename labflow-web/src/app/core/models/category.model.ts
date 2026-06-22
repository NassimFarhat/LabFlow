import { Equipment } from './equipment.model';
export interface Category {
  id: string;
  name: string;
  description?: string;
  icon: string;
  equipment?: Equipment[];
  createdAt: string;
}
