
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { VocabularyDrawersService } from './vocabulary-drawers.service.js';
import { CreateDrawerDto } from './dto/create-drawer.dto.js';
import { UpdateDrawerDto } from './dto/update-drawer.dto.js';
import { AddWordToDrawerDto } from './dto/add-word-to-drawer.dto.js';

@Controller('vocabulary-drawers')
@UseGuards(JwtAuthGuard)
export class VocabularyDrawersController {
  constructor(
    private readonly vocabularyDrawersService: VocabularyDrawersService,
  ) {}

  @Post()
  createDrawer(@Req() req: any, @Body() dto: CreateDrawerDto) {
    return this.vocabularyDrawersService.createDrawer(req.user.id, dto);
  }

  @Get()
  getAllDrawers(@Req() req: any) {
    return this.vocabularyDrawersService.getAllDrawers(req.user.id);
  }

  @Get('favorites')
  getFavorites(@Req() req: any) {
    return this.vocabularyDrawersService.getFavorites(req.user.id);
  }

  @Post('favorites/:vocabularyId')
  toggleFavorite(
    @Req() req: any,
    @Param('vocabularyId') vocabularyId: string,
  ) {
    return this.vocabularyDrawersService.toggleFavorite(
      req.user.id,
      vocabularyId,
    );
  }
  
  @Get(':drawerId')
  getDrawerDetail(
    @Req() req: any,
    @Param('drawerId') drawerId: string,
  ) {
    return this.vocabularyDrawersService.getDrawerDetail(
      req.user.id,
      drawerId,
    );
  }

  @Patch(':drawerId')
  updateDrawer(
    @Req() req: any,
    @Param('drawerId') drawerId: string,
    @Body() dto: UpdateDrawerDto,
  ) {
    return this.vocabularyDrawersService.updateDrawer(
      req.user.id,
      drawerId,
      dto,
    );
  }

  @Delete(':drawerId')
  deleteDrawer(
    @Req() req: any,
    @Param('drawerId') drawerId: string,
  ) {
    return this.vocabularyDrawersService.deleteDrawer(
      req.user.id,
      drawerId,
    );
  }

  @Post(':drawerId/words')
  addWordToDrawer(
    @Req() req: any,
    @Param('drawerId') drawerId: string,
    @Body() dto: AddWordToDrawerDto,
  ) {
    return this.vocabularyDrawersService.addWordToDrawer(
      req.user.id,
      drawerId,
      dto.vocabulary_id,
    );
  }

  @Delete(':drawerId/words/:itemId')
  removeWordFromDrawer(
    @Req() req: any,
    @Param('drawerId') drawerId: string,
    @Param('itemId') itemId: string,
  ) {
    return this.vocabularyDrawersService.removeWordFromDrawer(
      req.user.id,
      drawerId,
      itemId,
    );
  }

  @Patch(':drawerId/words/:itemId/complete')
  completeWord(
    @Req() req: any,
    @Param('drawerId') drawerId: string,
    @Param('itemId') itemId: string,
  ) {
    return this.vocabularyDrawersService.completeWord(
      req.user.id,
      drawerId,
      itemId,
    );
  }

}

