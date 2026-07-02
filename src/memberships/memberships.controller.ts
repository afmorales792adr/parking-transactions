import { Controller, Post, Body, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { MembershipsService } from './memberships.service';
import { CreateMembershipDto } from './dto/create-membership.dto';

@ApiTags('Memberships')
@Controller('memberships')
export class MembershipsController {
  constructor(private readonly membershipsService: MembershipsService) {}

  @Post()
  @ApiOperation({ summary: 'Register a new membership and process payment (Transactional)' })
  @ApiResponse({ status: 201, description: 'Membership and payment successfully created.' })
  @ApiResponse({ status: 409, description: 'Client already has an active membership.' })
  create(@Body() createMembershipDto: CreateMembershipDto) {
    return this.membershipsService.createWithPayment(createMembershipDto);
  }

  @Get('active')
  @ApiOperation({ summary: 'Check if client has an active membership on a given date' })
  @ApiQuery({ name: 'clientId', required: true, type: String })
  @ApiQuery({ name: 'date', required: true, type: String, example: '2023-10-15' })
  checkActive(@Query('clientId') clientId: string, @Query('date') date: string) {
    return this.membershipsService.checkActiveMembership(clientId, date);
  }
}
