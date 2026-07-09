import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  MaxLength,
  MinLength,
} from 'class-validator';

export class RegisterDto {
  @IsOptional()
  @IsString()
  @Length(2, 150)
  @ApiPropertyOptional({
    description: 'Username of the user',
    maxLength: 150,
    minLength: 2,
  })
  username: string;

  @IsNotEmpty()
  @IsString()
  @IsEmail()
  @MaxLength(250)
  @ApiProperty({ description: 'Email address of the user', maxLength: 250 })
  email: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  @ApiProperty({ description: 'Password for the user account', minLength: 6 })
  password: string;
}
