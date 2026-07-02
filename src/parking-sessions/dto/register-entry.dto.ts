import { IsNotEmpty, IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterEntryDto {
  @ApiProperty({ example: 'ABC123' })
  @IsString()
  @IsNotEmpty()
  plate!: string;

  @ApiProperty({ example: 'uuid-sede' })
  @IsUUID()
  @IsNotEmpty()
  parking_lot_id!: string;
}
