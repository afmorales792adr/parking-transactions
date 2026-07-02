import { IsArray, IsEmail, IsNotEmpty, IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateMembershipDto {
  @ApiProperty({ example: 'uuid-cliente', required: false })
  @IsUUID()
  @IsOptional()
  client_id?: string;

  @ApiProperty({ example: '123456789', required: false })
  @IsString()
  @IsOptional()
  client_document?: string;

  @ApiProperty({ example: 'John Doe', required: false })
  @IsString()
  @IsOptional()
  client_name?: string;

  @ApiProperty({ example: 'john@example.com', required: false })
  @IsEmail()
  @IsOptional()
  client_email?: string;

  @ApiProperty({ example: 'uuid-sede' })
  @IsUUID()
  @IsNotEmpty()
  parking_lot_id!: string;

  @ApiProperty({ example: 50000 })
  @IsNumber()
  @Min(0)
  amount!: number;

  @ApiProperty({ example: ['ABC123'] })
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty()
  vehicles!: string[];

  @ApiProperty({ example: 'credit_card' })
  @IsString()
  @IsNotEmpty()
  payment_method!: string;
}
