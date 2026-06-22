import { NotFoundException } from '@nestjs/common';
import { MembersService } from './members.service';
import { Member } from './entities/member.entity';
describe('MembersService', () => {
  const repository = {
    findOne: jest.fn(),
    findAndCount: jest.fn(),
    findOneBy: jest.fn(),
    create: jest.fn((value: Partial<Member>) => value as Member),
    save: jest.fn((value: Member) => Promise.resolve(value)),
    remove: jest.fn(),
  };
  const service = new MembersService(repository as never);
  beforeEach(() => jest.clearAllMocks());
  it('throws when a member does not exist', async () => {
    repository.findOne.mockResolvedValue(null);
    await expect(service.findOne('missing')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
  it('returns paginated members', async () => {
    repository.findAndCount.mockResolvedValue([[{ id: '1' }], 1]);
    await expect(
      service.findAll({ page: 1, limit: 10 }),
    ).resolves.toMatchObject({ total: 1, totalPages: 1 });
  });
});
