import { Body, Controller, HttpCode, Post, ServiceUnavailableException } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiExcludeController } from '@nestjs/swagger';
import { Public } from '@thallesp/nestjs-better-auth';
import { IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { MailService } from '../common/mail/mail.service';

export class ContactDto {
  @IsString() @MinLength(1) @MaxLength(100) name!: string;
  @IsEmail() @MaxLength(200) email!: string;
  @IsOptional() @IsString() @MaxLength(100) company?: string;
  @IsString() @MaxLength(100) type!: string;
  @IsString() @MinLength(10) @MaxLength(5000) goals!: string;
  /** Honeypot: hidden on the form, so only bots fill it in. */
  @IsOptional() @IsString() @MaxLength(200) website?: string;
}

/** The jnaugusto.com contact form. Sends the inquiry to Jess's inbox. */
@ApiExcludeController()
@Controller('contact')
export class ContactController {
  constructor(private readonly mail: MailService) {}

  @Public()
  @Post()
  @HttpCode(200)
  @Throttle({ default: { limit: 3, ttl: 600_000 } }) // 3 inquiries per 10 minutes per visitor
  async send(@Body() dto: ContactDto) {
    if (dto.website) return { ok: true }; // bot: pretend it worked, send nothing
    const sent = await this.mail.sendContactInquiry(dto);
    if (!sent) throw new ServiceUnavailableException('Could not send right now');
    return { ok: true };
  }
}
