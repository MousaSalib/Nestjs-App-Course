import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { RegisterDto } from '../users/dtos/regitserDto';
import { User } from '../users/user.entity';
import { Repository } from 'typeorm';
import { PayloadType } from '../utils/types';
import { LoginDto } from '../users/dtos/loginDto';
import { UpdateUserDto } from '../users/dtos/updateUserDto';
import { UserType } from '../utils/enums';
import { AuthProvider } from '../users/auth.provider';
import { join } from 'path';
import { existsSync, unlinkSync } from 'fs';
import { ResetPasswordDto } from '../users/dtos/resetPassword.Dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly usersReposatory: Repository<User>,
    private readonly authProvider: AuthProvider,
  ) {}

  /**
   *
   * @param regitserDto
   * @returns Access Token
   */
  public async RegisterNewUser(regitserDto: RegisterDto) {
    return this.authProvider.RegisterNewUser(regitserDto);
  }

  /**
   *
   * @param loginDto
   * @returns Access Token
   */
  public async login(loginDto: LoginDto) {
    return this.authProvider.login(loginDto);
  }

  /**
   *
   * @param id
   * @returns User Profile
   */
  public async getUserProfile(id: number) {
    const user = await this.usersReposatory.findOne({ where: { id } });
    if (!user) {
      throw new BadRequestException('User not found');
    }
    return user;
  }

  /**
   *
   * @returns All Users
   */
  public async getAllUsers(): Promise<{ message: string; users: User[] }> {
    const users = await this.usersReposatory.find();
    return { message: 'All users fetched successfully', users };
  }

  /**
   *
   * @param id
   * @param updateUserDto
   * @returns Updated User Profile
   */
  public async update(id: number, updateUserDto: UpdateUserDto) {
    const { username, password } = updateUserDto;
    const user = await this.usersReposatory.findOne({ where: { id } });
    if (!user) {
      throw new BadRequestException('User not found');
    }

    user.username = username ?? user.username;
    if (password) {
      user.password = await this.authProvider.hashPassword(password);
    }

    await this.usersReposatory.save(user);
    return { message: 'User profile updated successfully', user };
  }

  /**
   *
   * @param userId
   * @param payload
   * @returns Delete Message
   */
  public async deleteUser(userId: number, payload: PayloadType) {
    const user = await this.getUserProfile(userId);

    if (user.id === payload?.id || user.userType === UserType.ADMIN) {
      await this.usersReposatory.remove(user);
      return { message: 'User deleted successfully' };
    }

    throw new ForbiddenException('You are not allowed to delete this user');
  }

  /**
   *
   * @param userId
   * @param newProfileImage
   * @returns Updated User with new profile image
   */
  public async setProfileImage(userId: number, newProfileImage: string) {
    const user = await this.getUserProfile(userId);
    if (user.profileImage === null) {
      user.profileImage = newProfileImage;
    } else {
      await this.removeProfileImage(userId);
      user.profileImage = newProfileImage;
    }
    await this.usersReposatory.save(user);
    return { message: 'Profile image uploaded successfully', user };
  }

  /**
   *
   * @param userId
   */
  public async removeProfileImage(userId: number) {
    const user = await this.getUserProfile(userId);
    if (user.profileImage === null)
      throw new BadRequestException('No profile image to remove');
    const imagePath = join(
      process.cwd(),
      `./images/users/${user.profileImage}`,
    );
    unlinkSync(imagePath);
    user.profileImage = null;
    await this.usersReposatory.save(user);
    return { message: 'Profile image removed successfully' };
  }

  /**
   *
   * @param image
   * @returns The path of the user profile image
   */
  public async getUserProfileImage(image: string): Promise<string> {
    const imagePath = join(process.cwd(), `./images/users/${image}`);
    if (!existsSync(imagePath)) {
      throw new BadRequestException('Image not found');
    }
    return imagePath;
  }

  /**
   *
   * @param userId
   * @param verificatonToken
   * @returns Email verified message
   */
  public async verifyEmail(userId: number, verificatonToken: string) {
    const user = await this.getUserProfile(userId);

    if (user.verificatonToken === null)
      throw new NotFoundException('Verification token not found');
    if (user.verificatonToken !== verificatonToken)
      throw new BadRequestException('Invalid verification token');

    user.isAccountVerified = true;
    user.verificatonToken = null;

    await this.usersReposatory.save(user);
    return { message: 'Email verified successfully, please login' };
  }

  /**
   *
   * @param email
   * @returns Resend verification token message
   */
  public async resendVerificationToken(email: string) {
    return this.authProvider.sendResetPasswordLink(email);
  }

  /**
   *
   * @param userId
   * @param resetPasswordToken
   * @returns Reset password link status
   */
  public async getResetPasswordLink(
    userId: number,
    resetPasswordToken: string,
  ) {
    return this.authProvider.getResetPasswordLink(userId, resetPasswordToken);
  }

  /**
   *
   * @param dto
   * @returns Status of the reset password process
   */
  public async resetPassword(dto: ResetPasswordDto) {
    return this.authProvider.resetPassword(dto);
  }
}
