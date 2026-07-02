import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ParkingSessionsService } from './parking-sessions.service';
import { RegisterEntryDto } from './dto/register-entry.dto';
import { RegisterExitDto } from './dto/register-exit.dto';

@ApiTags('Parking Sessions')
@Controller('parking-sessions')
export class ParkingSessionsController {
  constructor(private readonly parkingSessionsService: ParkingSessionsService) {}

  @Post('entry')
  @ApiOperation({ summary: 'Register a vehicle entry' })
  @ApiResponse({ status: 201, description: 'Entry successfully recorded.' })
  @ApiResponse({ status: 409, description: 'Vehicle already has an open session.' })
  registerEntry(@Body() registerEntryDto: RegisterEntryDto) {
    return this.parkingSessionsService.registerEntry(registerEntryDto);
  }

  @Post('exit')
  @ApiOperation({ summary: 'Register a vehicle exit and process payment' })
  @ApiResponse({ status: 201, description: 'Exit successfully recorded and paid.' })
  @ApiResponse({ status: 404, description: 'No open session found.' })
  registerExit(@Body() registerExitDto: RegisterExitDto) {
    return this.parkingSessionsService.registerExit(registerExitDto);
  }
}
