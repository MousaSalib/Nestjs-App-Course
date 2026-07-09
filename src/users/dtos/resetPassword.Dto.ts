import {
  IsNotEmpty,
  IsNumber,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

export class ResetPasswordDto {
  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  newPassword: string;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  userId: number;

  @IsNotEmpty()
  @IsString()
  @MinLength(10)
  resetPasswordToken: string;
}
