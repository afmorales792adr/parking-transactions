import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterExitDto {
  @ApiProperty({ example: 'ABC123' })
  @IsString()
  @IsNotEmpty()
  plate!: string;

  @ApiProperty({ example: 'credit_card' })
  @IsString()
  @IsNotEmpty()
  payment_method!: string;
}
