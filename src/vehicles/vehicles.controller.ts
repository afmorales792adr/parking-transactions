import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { VehiclesService } from './vehicles.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';

@ApiTags('Vehicles')
@Controller('vehicles')
export class VehiclesController {
  constructor(private readonly vehiclesService: VehiclesService) {}

  @Post()
  @ApiOperation({ summary: 'Register a new vehicle' })
  @ApiResponse({ status: 201, description: 'Vehicle successfully created.' })
  @ApiResponse({ status: 409, description: 'Vehicle already exists.' })
  create(@Body() createVehicleDto: CreateVehicleDto) {
    return this.vehiclesService.create(createVehicleDto);
  }

  @Get(':plate')
  @ApiOperation({ summary: 'Find a vehicle by plate (includes active membership status)' })
  @ApiResponse({ status: 200, description: 'Vehicle found.' })
  @ApiResponse({ status: 404, description: 'Vehicle not found.' })
  findOne(@Param('plate') plate: string) {
    return this.vehiclesService.findByPlate(plate);
  }
}
