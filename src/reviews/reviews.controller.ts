import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiSecurity,
} from '@nestjs/swagger';
import { CreateReviewDto } from '../reviews/dtos/create-review.dto';
import { UpdateReviewDto } from '../reviews/dtos/update-review.dto';
import { ReviewsService } from '../reviews/reviews.service';
import { Roles } from '../users/decorators/auth-roles.decorator';
import { CurrentUser } from '../users/decorators/current-user.decorator';
import { AuthRoleGuard } from '../users/guards/auth-roles.guard';
import { UserType } from '../utils/enums';
import { PayloadType } from '../utils/types';

@Controller('api/reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post(':productId')
  @ApiOperation({ summary: 'Create a new review for a product' })
  @ApiResponse({
    status: 201,
    description: 'Review created successfully',
  })
  @UseGuards(AuthRoleGuard)
  @Roles(UserType.ADMIN, UserType.NORMAL_USER)
  @ApiSecurity('bearer')
  public async createReview(
    @Param('productId', ParseIntPipe) productId: number,
    @Body() body: CreateReviewDto,
    @CurrentUser() payload: PayloadType,
  ) {
    return this.reviewsService.createReview(productId, payload.id, body);
  }

  @Get('')
  @ApiOperation({ summary: 'Get all reviews with pagination' })
  @ApiResponse({
    status: 200,
    description: 'Reviews fetched successfully',
  })
  @ApiQuery({
    name: 'pageNumber',
    required: true,
    description: 'The page number for pagination',
  })
  @ApiQuery({
    name: 'reviewsPerPage',
    required: true,
    description: 'The number of reviews to display per page',
  })
  @UseGuards(AuthRoleGuard)
  @Roles(UserType.ADMIN)
  @ApiSecurity('bearer')
  public async getAllReviews(
    @Query('pageNumber', ParseIntPipe) pageNumber: number,
    @Query('reviewsPerPage', ParseIntPipe) reviewsPerPage: number,
  ) {
    return this.reviewsService.getAll(pageNumber, reviewsPerPage);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a review by ID' })
  @ApiResponse({
    status: 200,
    description: 'Review updated successfully',
  })
  @UseGuards(AuthRoleGuard)
  @Roles(UserType.ADMIN, UserType.NORMAL_USER)
  @ApiSecurity('bearer')
  public async updateReview(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateReviewDto,
    @CurrentUser() payload: PayloadType,
  ) {
    return this.reviewsService.update(id, payload.id, body);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a review by ID' })
  @ApiResponse({
    status: 200,
    description: 'Review deleted successfully',
  })
  @UseGuards(AuthRoleGuard)
  @Roles(UserType.ADMIN)
  @ApiSecurity('bearer')
  public async deleteReview(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() payload: PayloadType,
  ) {
    return this.reviewsService.delete(id, payload);
  }
}
