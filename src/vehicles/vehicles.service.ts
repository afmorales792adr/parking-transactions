import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vehicle } from './entities/vehicle.entity';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { MembershipStatus } from '../memberships/entities/membership.entity';

@Injectable()
export class VehiclesService {
  constructor(
    @InjectRepository(Vehicle)
    private readonly vehicleRepo: Repository<Vehicle>,
  ) { }

  async create(dto: CreateVehicleDto): Promise<Vehicle> {
    const existing = await this.vehicleRepo.findOneBy({ plate: dto.plate });
    if (existing) {
      throw new ConflictException(`Vehicle with plate ${dto.plate} already exists`);
    }

    const vehicle = this.vehicleRepo.create(dto);
    return this.vehicleRepo.save(vehicle);
  }

  async findByPlate(plate: string) {
    const vehicle = await this.vehicleRepo.findOne({
      where: { plate },
      relations: {
        membershipVehicles: {
          membership: true,
        },
      },
    });

    if (!vehicle) {
      throw new NotFoundException(`Vehicle with plate ${plate} not found`);
    }

    const hasActiveMembership = vehicle.membershipVehicles?.some(
      (mv) => mv.membership && mv.membership.status === MembershipStatus.ACTIVE
    ) ?? false;

    // Retornamos el vehículo y un flag adicional indicando si tiene membresía activa,
    return {
      ...vehicle,
      hasActiveMembership,
    };
  }
}
