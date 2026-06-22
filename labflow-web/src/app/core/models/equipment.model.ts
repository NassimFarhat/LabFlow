import { Category } from './category.model';
export enum EquipmentStatus {
  AVAILABLE = 'AVAILABLE',
  MAINTENANCE = 'MAINTENANCE',
  OUT_OF_SERVICE = 'OUT_OF_SERVICE',
}
export interface Equipment {
  id: string;
  name: string;
  inventoryCode: string;
  description?: string;
  quantity: number;
  availableQuantity: number;
  location: string;
  status: EquipmentStatus;
  category: Category;
  createdAt: string;
}
