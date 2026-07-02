import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ParkingLot } from './entities/parking-lot.entity';
import { CreateParkingLotDto } from './dto/create-parking-lot.dto';

@Injectable()
export class ParkingLotsService {
  constructor(
    @InjectRepository(ParkingLot)
    private readonly parkingLotRepo: Repository<ParkingLot>,
  ) {}

  async create(dto: CreateParkingLotDto): Promise<ParkingLot> {
    const parkingLot = this.parkingLotRepo.create(dto);
    return this.parkingLotRepo.save(parkingLot);
  }

  async findAll(): Promise<ParkingLot[]> {
    return this.parkingLotRepo.find();
  }

  async findOne(id: string): Promise<ParkingLot> {
    const parkingLot = await this.parkingLotRepo.findOneBy({ id });
    if (!parkingLot) {
      throw new NotFoundException(`Parking Lot with ID ${id} not found`);
    }
    return parkingLot;
  }
}
