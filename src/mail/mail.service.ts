import { MailerService } from '@nestjs-modules/mailer';
import { Injectable, RequestTimeoutException } from '@nestjs/common';

@Injectable()
export class MailService {
  constructor(private readonly mailerService: MailerService) {}

  /**
   *
   * @param email
   * @returns Email sent login notification
   */
  public async sendLoginEmail(email: string) {
    try {
      const today = new Date();
      await this.mailerService.sendMail({
        to: email,
        from: `'"Mousa App" <yourgmail@gmail.com>'`,
        subject: 'New Login Notification',
        template: 'login',
        context: { email, today },
      });
    } catch (error) {
      console.error('Error sending login notification email:', error);
      throw new RequestTimeoutException(
        'Failed to send login notification email',
      );
    }
  }

  /**
   *
   * @param email
   * @param link
   */
  public async sendVerifyEmailTemplate(email: string, link: string) {
    try {
      await this.mailerService.sendMail({
        to: email,
        from: `'"Mousa App" <yourgmail@gmail.com>'`,
        subject: 'Verify Your Account',
        template: 'verify-email',
        context: { link },
      });
    } catch (error) {
      console.error('Error sending login notification email:', error);
      throw new RequestTimeoutException('Failed to send verification email');
    }
  }

  /**
   *
   * @param email
   * @param resetPasswordLink
   */
  public async sendResetPasswordTemplate(
    email: string,
    resetPasswordLink: string,
  ) {
    try {
      await this.mailerService.sendMail({
        to: email,
        from: `'"Mousa App" <yourgmail@gmail.com>'`,
        subject: 'Reset Your Password',
        template: 'reset-password',
        context: { resetPasswordLink },
      });
    } catch (error) {
      throw new RequestTimeoutException('Failed to send reset password link');
    }
  }
}
