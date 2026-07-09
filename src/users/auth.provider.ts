import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import { MailService } from '../mail/mail.service';
import { LoginDto } from '../users/dtos/loginDto';
import { RegisterDto } from '../users/dtos/regitserDto';
import { ResetPasswordDto } from '../users/dtos/resetPassword.Dto';
import { User } from '../users/user.entity';
import { PayloadType } from '../utils/types';
import { Repository } from 'typeorm';

@Injectable()
export class AuthProvider {
  constructor(
    @InjectRepository(User) private readonly usersRepository: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly mailService: MailService,
    private readonly config: ConfigService,
  ) {}

  /**
   *
   * @param registerDto
   * @returns Access Token
   */
  public async RegisterNewUser(registerDto: RegisterDto) {
    const { username, email, password } = registerDto;

    const userFromDB = await this.usersRepository.findOne({ where: { email } });
    if (userFromDB)
      throw new BadRequestException('User with this email already exists');

    const hashedPassword = await this.hashPassword(password);

    let newUser = this.usersRepository.create({
      username,
      email,
      password: hashedPassword,
      verificationToken: randomBytes(32).toString('hex'),
    });

    newUser = await this.usersRepository.save(newUser);
    const link = await this.generateLink(newUser.id, newUser.verificationToken);
    await this.mailService.sendVerifyEmailTemplate(email, link);

    return {
      message:
        'Verification token has been sent to your email, please verify your account',
    };
  }

  /**
   *
   * @param loginDto
   * @returns Access Token
   */
  public async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    const user = await this.usersRepository.findOne({ where: { email } });
    if (!user) {
      throw new BadRequestException('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new BadRequestException('Invalid email or password');
    }

    if (!user.isAccountVerified) {
      let verificationToken = user.verificationToken;
      if (!verificationToken) {
        user.verificationToken = randomBytes(32).toString('hex');
        const result = await this.usersRepository.save(user);
        verificationToken = result.verificationToken;
      }

      const link = await this.generateLink(user.id, verificationToken);
      await this.mailService.sendVerifyEmailTemplate(email, link);

      return {
        message:
          'Your account is not verified, a new verification token has been sent to your email',
      };
    }

    const accessToken = await this.generateToken({
      id: user.id,
      userType: user.userType,
    });

    await this.mailService.sendLoginEmail(user.email);
    return { message: 'login successfully', accessToken };
  }

  /**
   *
   * @param email
   * @returns Email with reset password link
   */
  public async sendResetPasswordLink(email: string) {
    const user = await this.usersRepository.findOne({ where: { email } });

    if (!user) throw new NotFoundException('User with this email not found');

    user.resetPasswordToken = randomBytes(32).toString('hex');
    const result = await this.usersRepository.save(user);

    const resetPasswordLink = `${this.config.get<string>('CLIENT_DOMAIN')}/reset-password/${user.id}/${result.resetPasswordToken}`;
    await this.mailService.sendResetPasswordTemplate(email, resetPasswordLink);

    return {
      message:
        'Password reset link has been sent to your email, please check your email',
    };
  }

  /**
   *
   * @param userId \
   * @param resetPasswordToken
   * @returns Status of the reset password link
   */
  public async getResetPasswordLink(
    userId: number,
    resetPasswordToken: string,
  ) {
    const user = await this.usersRepository.findOne({ where: { id: userId } });

    if (!user) throw new NotFoundException('User with this email not found');

    if (
      user.resetPasswordToken === null ||
      user.resetPasswordToken !== resetPasswordToken
    )
      throw new BadRequestException('Invalid reset password token');

    return { message: 'Invalid link' };
  }

  public async resetPassword(dto: ResetPasswordDto) {
    const { newPassword, userId, resetPasswordToken } = dto;

    const user = await this.usersRepository.findOne({ where: { id: userId } });

    if (!user) throw new NotFoundException('User with this email not found');

    if (
      user.resetPasswordToken === null ||
      user.resetPasswordToken !== resetPasswordToken
    )
      throw new BadRequestException('Invalid reset password token');

    const hashedPassword = await this.hashPassword(newPassword);
    user.password = hashedPassword;
    user.resetPasswordToken = null;
    await this.usersRepository.save(user);

    return { message: 'Password reset successfully' };
  }

  /**
   *
   * @param password
   * @returns Hash Password
   */
  public async hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  }

  /**
   *
   * @param payload
   * @returns Jwt
   */
  private async generateToken(payload: PayloadType): Promise<string> {
    return this.jwtService.signAsync(payload);
  }

  /**
   *
   * @param id
   * @param verificationToken
   * @returns Verification Link
   */
  private async generateLink(id: number, verificationToken: string | null) {
    return `${this.config.get<string>('DOMAIN')}/api/users/verify-email/${id}/${verificationToken}`;
  }
}
