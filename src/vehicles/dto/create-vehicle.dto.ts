import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateVehicleDto {
  @ApiProperty({ example: 'ABC123' })
  @IsString()
  @IsNotEmpty()
  plate!: string;

  @ApiPropertyOptional({ example: 'uuid-del-cliente' })
  @IsUUID()
  @IsOptional()
  client_id?: string;
}
