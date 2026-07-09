import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiSecurity,
} from '@nestjs/swagger';
import { Response } from 'express';
import { Roles } from 'src/users/decorators/auth-roles.decorator';
import { CurrentUser } from 'src/users/decorators/current-user.decorator';
import { ForgotPasswordDto } from 'src/users/dtos/forgotPasswordDto';
import { ImageUploadDto } from 'src/users/dtos/image-uploadDto';
import { LoginDto } from 'src/users/dtos/loginDto';
import { RegisterDto } from 'src/users/dtos/regitserDto';
import { ResetPasswordDto } from 'src/users/dtos/resetPassword.Dto';
import { UpdateUserDto } from 'src/users/dtos/updateUserDto';
import { AuthRoleGuard } from 'src/users/guards/auth-roles.guard';
import { AuthGuard } from 'src/users/guards/auth.guard';
import { UsersService } from 'src/users/users.service';
import { UserType } from 'src/utils/enums';
import { PayloadType } from 'src/utils/types';

@Controller('/api/users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('auth/register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({ status: 201, description: 'User registered successfully' })
  public register(@Body() body: RegisterDto) {
    return this.usersService.RegisterNewUser(body);
  }

  @Post('auth/login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login a user' })
  @ApiResponse({ status: 200, description: 'User logged in successfully' })
  public login(@Body() body: LoginDto) {
    return this.usersService.login(body);
  }

  @Get('user-profile')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Get the current user profile' })
  @ApiResponse({
    status: 200,
    description: 'Current user profile retrieved successfully',
  })
  @ApiSecurity('bearer')
  public getCurrentUser(@CurrentUser() payload: PayloadType) {
    return this.usersService.getUserProfile(payload.id);
  }

  @Get()
  @Roles(UserType.ADMIN)
  @UseGuards(AuthRoleGuard)
  @ApiOperation({ summary: 'Get all users (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'List of all users retrieved successfully',
  })
  @ApiSecurity('bearer')
  public getAllUsers() {
    return this.usersService.getAllUsers();
  }

  @Put('user-profile')
  @Roles(UserType.NORMAL_USER, UserType.ADMIN)
  @UseGuards(AuthRoleGuard)
  @ApiOperation({ summary: 'Update the current user profile' })
  @ApiResponse({
    status: 200,
    description: 'User profile updated successfully',
  })
  @ApiSecurity('bearer')
  public updateUserProfile(
    @CurrentUser() payload: PayloadType,
    @Body() body: UpdateUserDto,
  ) {
    return this.usersService.update(payload.id, body);
  }

  @Delete(':id')
  @Roles(UserType.NORMAL_USER, UserType.ADMIN)
  @UseGuards(AuthRoleGuard)
  @ApiOperation({
    summary:
      'Delete a user (Admin can delete any user, Normal user can delete their own account)',
  })
  @ApiResponse({ status: 200, description: 'User deleted successfully' })
  @ApiSecurity('bearer')
  public deleteUser(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() payload: PayloadType,
  ) {
    return this.usersService.deleteUser(id, payload);
  }

  @Post('upload-profile-image')
  @ApiOperation({ summary: 'Upload a profile image' })
  @ApiResponse({
    status: 200,
    description: 'Profile image uploaded successfully',
  })
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  @UseInterceptors(FileInterceptor('profile-image'))
  @ApiSecurity('bearer')
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: ImageUploadDto, description: 'Upload a profile image' })
  public uploadProfileImage(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() payload: PayloadType,
  ) {
    if (!file) throw new BadRequestException('No image provided');
    return this.usersService.setProfileImage(payload.id, file.filename);
  }

  @Delete('images/remove-profile-image')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Remove the current user profile image' })
  @ApiResponse({
    status: 200,
    description: 'Profile image removed successfully',
  })
  @ApiSecurity('bearer')
  public removeProfileImage(@CurrentUser() payload: PayloadType) {
    return this.usersService.removeProfileImage(payload.id);
  }

  @Get('images/:image')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Get a user profile image' })
  @ApiResponse({
    status: 200,
    description: 'Profile image retrieved successfully',
  })
  @ApiSecurity('bearer')
  public async getProfileImage(
    @Param('image') image: string,
    @Res() res: Response,
  ) {
    const imagePath = await this.usersService.getUserProfileImage(image);
    return res.sendFile(imagePath);
  }

  @Get('verify-email/:id/:verificatonToken')
  @ApiOperation({ summary: 'Verify user email' })
  @ApiResponse({ status: 200, description: 'Email verified successfully' })
  public async verifyEmail(
    @Param('id', ParseIntPipe) id: number,
    @Param('verificatonToken') verificatonToken: string,
  ) {
    return this.usersService.verifyEmail(id, verificatonToken);
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request a password reset link' })
  @ApiResponse({
    status: 200,
    description: 'Password reset link sent successfully',
  })
  public async forgotPassword(@Body() body: ForgotPasswordDto) {
    return this.usersService.resendVerificationToken(body.email);
  }

  @Get('reset-password/:id/:resetPasswordToken')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get the password reset link' })
  @ApiResponse({
    status: 200,
    description: 'Password reset link retrieved successfully',
  })
  public async getResetPasswordLink(
    @Param('id', ParseIntPipe) id: number,
    @Param('resetPasswordToken') resetPasswordToken: string,
  ) {
    return this.usersService.getResetPasswordLink(id, resetPasswordToken);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset the user password' })
  @ApiResponse({ status: 200, description: 'Password reset successfully' })
  public async resetPassword(@Body() body: ResetPasswordDto) {
    return this.usersService.resetPassword(body);
  }
}
