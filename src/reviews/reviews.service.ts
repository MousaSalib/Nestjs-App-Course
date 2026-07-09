import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ProductsService } from '../products/products.service';
import { CreateReviewDto } from '../reviews/dtos/create-review.dto';
import { UpdateReviewDto } from '../reviews/dtos/update-review.dto';
import { Review } from '../reviews/review.entity';
import { UsersService } from '../users/users.service';
import { UserType } from '../utils/enums';
import { PayloadType } from '../utils/types';
import { Repository } from 'typeorm';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,
    private readonly usersService: UsersService,
    private readonly productsService: ProductsService,
  ) {}

  /**
   *
   * @param productId
   * @param userId
   * @param dto
   * @returns Create a new review for a product by a user
   */
  public async createReview(
    productId: number,
    userId: number,
    dto: CreateReviewDto,
  ) {
    const productResult = await this.productsService.getOneProductBy(productId);
    const user = await this.usersService.getUserProfile(userId);

    const review = this.reviewRepository.create({
      ...dto,
      user,
      product: productResult.product,
    });

    const result = await this.reviewRepository.save(review);
    return {
      message: 'Review created successfully',
      review: {
        id: result.id,
        rating: result.rating,
        comment: result.comment,
        createdAt: result.createdAt,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
        },
        product: {
          id: productResult.product.id,
          name: productResult.product.title,
        },
      },
    };
  }

  /**
   *
   * @param pageNumber
   * @param reviewsPerPage
   * @returns Reviews based on pagination
   */
  public async getAll(pageNumber: number, reviewsPerPage: number) {
    const reviews = await this.reviewRepository.find({
      skip: reviewsPerPage * (pageNumber - 1),
      take: reviewsPerPage,
      order: { createdAt: 'DESC' },
    });
    return {
      message: 'Reviews fetched successfully',
      reviews: reviews,
    };
  }
  /**
   *
   * @param reviewId
   * @param userId
   * @param dto
   * @returns Update an existing review
   */
  public async update(reviewId: number, userId: number, dto: UpdateReviewDto) {
    const review = await this.getReviewBy(reviewId);

    if (review.user.id !== userId)
      throw new ForbiddenException('You are not allowed to update this review');

    review.rating = dto.rating ?? review.rating;
    review.comment = dto.comment ?? review.comment;

    const updatedReview = await this.reviewRepository.save(review);

    return {
      message: 'Review updated successfully',
      review: updatedReview,
    };
  }

  /**
   *
   * @param reviewId
   * @param payload
   * @returns Delete a review
   */
  public async delete(reviewId: number, payload: PayloadType) {
    const review = await this.getReviewBy(reviewId);

    if (review.user.id !== payload.id || payload.userType !== UserType.ADMIN) {
      throw new ForbiddenException('You are not allowed to delete this review');
    }

    await this.reviewRepository.remove(review);

    return {
      message: 'Review deleted successfully',
    };
  }

  /**
   * Method to get a single review by id
   * @param id
   * @returns Single review by id
   */
  public async getReviewBy(id: number) {
    const review = await this.reviewRepository.findOne({ where: { id } });
    if (!review) throw new NotFoundException('Review not found');

    return review;
  }
}
