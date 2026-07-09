import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
} from 'class-validator';

export class UpdateReviewDto {
  @IsOptional()
  @Min(1)
  @Max(5)
  @IsNumber()
  @ApiPropertyOptional({
    description: 'The rating of the review (1-5)',
    example: 4,
  })
  rating?: number;

  @IsOptional()
  @MinLength(2)
  @IsString()
  @ApiPropertyOptional({
    description: 'The comment of the review',
    example: 'Great product! Highly recommend.',
  })
  comment?: string;
}
