import { forwardRef, Module } from '@nestjs/common';
import { ReviewsController } from './reviews.controller';
import { ReviewsService } from 'src/reviews/reviews.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Review } from 'src/reviews/review.entity';
import { UsersModule } from 'src/users/users.module';
import { ProductsModule } from 'src/products/products.module';
import { JwtModule } from '@nestjs/jwt';

@Module({
  controllers: [ReviewsController],
  providers: [ReviewsService],
  imports: [
    TypeOrmModule.forFeature([Review]),
    UsersModule,
    forwardRef(() => ProductsModule),
    JwtModule,
  ],
})
export class ReviewsModule {}
