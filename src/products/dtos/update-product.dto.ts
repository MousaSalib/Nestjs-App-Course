import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Min,
  MinLength,
} from 'class-validator';

export class UpdateProductDto {
  @IsNotEmpty()
  @IsString()
  @Length(2, 150)
  @IsOptional()
  @ApiPropertyOptional({
    description: 'The title of the product',
    example: 'Apple iPhone 13',
  })
  title?: string;

  @IsString()
  @MinLength(5)
  @IsOptional()
  @ApiPropertyOptional({
    description: 'The description of the product',
    example: 'The latest iPhone model with advanced features',
  })
  description?: string;

  @IsNotEmpty()
  @IsNumber()
  @Min(1, { message: 'Price must be at least 1' })
  @IsOptional()
  @ApiPropertyOptional({
    description: 'The price of the product',
    example: 999.99,
  })
  price?: number;
}
