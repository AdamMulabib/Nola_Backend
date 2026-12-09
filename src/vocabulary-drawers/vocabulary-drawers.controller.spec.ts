import { Test, TestingModule } from '@nestjs/testing';
import { VocabularyDrawersController } from './vocabulary-drawers.controller.js';

describe('VocabularyDrawersController', () => {
  let controller: VocabularyDrawersController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [VocabularyDrawersController],
    }).compile();

    controller = module.get<VocabularyDrawersController>(VocabularyDrawersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
