import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ParkingLotsService } from './parking-lots.service';
import { CreateParkingLotDto } from './dto/create-parking-lot.dto';

@ApiTags('Parking Lots')
@Controller('parking-lots')
export class ParkingLotsController {
  constructor(private readonly parkingLotsService: ParkingLotsService) {}

  @Post()
  @ApiOperation({ summary: 'Register a new parking lot' })
  @ApiResponse({ status: 201, description: 'Parking lot successfully created.' })
  create(@Body() createParkingLotDto: CreateParkingLotDto) {
    return this.parkingLotsService.create(createParkingLotDto);
  }

  @Get()
  @ApiOperation({ summary: 'List all parking lots' })
  @ApiResponse({ status: 200, description: 'List of parking lots.' })
  findAll() {
    return this.parkingLotsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Find a parking lot by ID' })
  @ApiResponse({ status: 200, description: 'Parking lot found.' })
  @ApiResponse({ status: 404, description: 'Parking lot not found.' })
  findOne(@Param('id') id: string) {
    return this.parkingLotsService.findOne(id);
  }
}
