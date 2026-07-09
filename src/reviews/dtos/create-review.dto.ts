import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsNumber,
  IsString,
  Max,
  Min,
  MinLength,
} from 'class-validator';

export class CreateReviewDto {
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  @Max(5)
  @ApiProperty({
    description: 'The rating of the review (1-5)',
    example: 4,
  })
  rating: number;

  @IsNotEmpty()
  @IsString()
  @MinLength(2)
  @ApiProperty({
    description: 'The comment of the review',
    example: 'Great product! Highly recommend.',
  })
  comment: string;
}
