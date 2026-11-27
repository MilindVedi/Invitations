import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, Length, MaxLength, MinLength } from 'class-validator';

// Password rules (from JSMF): at least 8 characters, the NIST SP 800-63B floor,
// and no composition rules — they push people toward predictable
// substitutions; Argon2 is what makes offline cracking expensive.

export class LoginDto {
  @ApiProperty({ example: 'you@example.com' })
  @IsEmail({}, { message: 'Enter a valid email address' })
  @MaxLength(320)
  email!: string;

  // No MinLength here: a different error for a short password at login would
  // reveal the policy behind an existing account's password.
  @ApiProperty()
  @IsString()
  @MaxLength(256)
  password!: string;
}

/** Six digits, as a string — `012345` must survive the round trip. */
class CodeField {
  @ApiProperty({ example: '482913', description: 'The six-digit code from the email' })
  @IsString()
  @Length(6, 6, { message: 'Enter the 6-digit code' })
  code!: string;
}

export class StartSignupDto {
  @ApiProperty({ example: 'you@example.com' })
  @IsEmail({}, { message: 'Enter a valid email address' })
  @MaxLength(320)
  email!: string;

  @ApiPropertyOptional({ example: 'Priya Sharma' })
  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'Enter your name' })
  @MaxLength(200)
  name?: string;

  @ApiProperty({ minLength: 8 })
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  @MaxLength(256)
  password!: string;
}

export class CompleteSignupDto extends CodeField {
  @ApiProperty({ example: 'you@example.com' })
  @IsEmail({}, { message: 'Enter a valid email address' })
  @MaxLength(320)
  email!: string;
}

export class ForgotPasswordDto {
  @ApiProperty({ example: 'you@example.com' })
  @IsEmail({}, { message: 'Enter a valid email address' })
  @MaxLength(320)
  email!: string;
}

export class VerifyResetCodeDto extends CodeField {
  @ApiProperty({ example: 'you@example.com' })
  @IsEmail({}, { message: 'Enter a valid email address' })
  @MaxLength(320)
  email!: string;
}

export class ResetPasswordDto extends CodeField {
  @ApiProperty({ example: 'you@example.com' })
  @IsEmail({}, { message: 'Enter a valid email address' })
  @MaxLength(320)
  email!: string;

  @ApiProperty({ minLength: 8 })
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  @MaxLength(256)
  password!: string;
}

export class ChangePasswordDto {
  @ApiProperty()
  @IsString()
  @MinLength(1, { message: 'Enter your current password' })
  @MaxLength(256)
  currentPassword!: string;

  @ApiProperty({ minLength: 8 })
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  @MaxLength(256)
  newPassword!: string;
}

export class RefreshDto {
  @ApiProperty()
  @IsString()
  @MinLength(20)
  @MaxLength(200)
  refreshToken!: string;
}

export class ExchangeOAuthCodeDto {
  @ApiProperty({ description: 'The single-use code from the sign-in redirect.' })
  @IsString()
  @MinLength(20)
  @MaxLength(300)
  code!: string;
}
