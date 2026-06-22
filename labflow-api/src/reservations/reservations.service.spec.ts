import { BadRequestException } from '@nestjs/common';
import { UserRole } from '../common/enums/user-role.enum';
import { EquipmentStatus } from '../equipment/entities/equipment.entity';
import { Reservation } from './entities/reservation.entity';
import { ReservationsService } from './reservations.service';

describe('ReservationsService', () => {
  const queryBuilder = {
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    getCount: jest.fn(),
  };

  const repository = {
    createQueryBuilder: jest.fn().mockReturnValue(queryBuilder),
    create: jest.fn((value: Partial<Reservation>) => value as Reservation),
    save: jest.fn((value: Reservation) =>
      Promise.resolve({ id: 'reservation-1', ...value }),
    ),
  };

  const membersRepository = {
    findOneBy: jest.fn(),
  };

  const equipmentRepository = {
    findOneBy: jest.fn(),
  };

  const dataSource = {
    transaction: jest.fn(),
  };

  const service = new ReservationsService(
    repository as never,
    membersRepository as never,
    equipmentRepository as never,
    dataSource as never,
  );

  const user = {
    id: 'user-1',
    email: 'user@labflow.tn',
    role: UserRole.USER,
    memberId: 'member-1',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    repository.createQueryBuilder.mockReturnValue(queryBuilder);
    queryBuilder.where.mockReturnThis();
    queryBuilder.andWhere.mockReturnThis();
  });

  it('refuses an equipment that is not available', async () => {
    membersRepository.findOneBy.mockResolvedValue({ id: 'member-1' });
    equipmentRepository.findOneBy.mockResolvedValue({
      id: 'equipment-1',
      status: EquipmentStatus.MAINTENANCE,
      quantity: 1,
    });

    await expect(
      service.create(
        {
          equipmentId: 'equipment-1',
          purpose: 'Présentation de recherche',
          startDate: new Date(Date.now() + 3_600_000).toISOString(),
          endDate: new Date(Date.now() + 7_200_000).toISOString(),
        },
        user,
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('refuses an end date before the start date', async () => {
    membersRepository.findOneBy.mockResolvedValue({ id: 'member-1' });
    equipmentRepository.findOneBy.mockResolvedValue({
      id: 'equipment-1',
      status: EquipmentStatus.AVAILABLE,
      quantity: 1,
    });

    await expect(
      service.create(
        {
          equipmentId: 'equipment-1',
          purpose: 'Présentation de recherche',
          startDate: new Date(Date.now() + 7_200_000).toISOString(),
          endDate: new Date(Date.now() + 3_600_000).toISOString(),
        },
        user,
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('creates a pending reservation when a unit is available', async () => {
    const member = { id: 'member-1' };
    const equipment = {
      id: 'equipment-1',
      status: EquipmentStatus.AVAILABLE,
      quantity: 2,
    };
    membersRepository.findOneBy.mockResolvedValue(member);
    equipmentRepository.findOneBy.mockResolvedValue(equipment);
    queryBuilder.getCount.mockResolvedValue(1);

    const result = await service.create(
      {
        equipmentId: 'equipment-1',
        purpose: 'Présentation de recherche',
        startDate: new Date(Date.now() + 3_600_000).toISOString(),
        endDate: new Date(Date.now() + 7_200_000).toISOString(),
      },
      user,
    );

    expect(result).toMatchObject({
      id: 'reservation-1',
      member,
      equipment,
      purpose: 'Présentation de recherche',
    });
    expect(repository.save).toHaveBeenCalledTimes(1);
  });
});
