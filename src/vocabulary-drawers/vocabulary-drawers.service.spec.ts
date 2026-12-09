import { Test, TestingModule } from '@nestjs/testing';
import { VocabularyDrawersService } from './vocabulary-drawers.service.js';

describe('VocabularyDrawersService', () => {
  let service: VocabularyDrawersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [VocabularyDrawersService],
    }).compile();

    service = module.get<VocabularyDrawersService>(VocabularyDrawersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
