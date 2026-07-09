import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  MinLength,
} from 'class-validator';

export class UpdateUserDto {
  @IsNotEmpty()
  @IsString()
  @Length(2, 150)
  @IsOptional()
  username?: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  @IsOptional()
  password: string;
}
