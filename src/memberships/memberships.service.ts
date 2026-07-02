import { Injectable, InternalServerErrorException, ConflictException, BadRequestException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateMembershipDto } from './dto/create-membership.dto';
import { Membership, MembershipStatus } from './entities/membership.entity';
import { MembershipVehicle } from './entities/membership-vehicle.entity';
import { Payment } from '../payments/entities/payment.entity';
import { Vehicle } from '../vehicles/entities/vehicle.entity';
import { Client } from '../clients/entities/client.entity';

@Injectable()
export class MembershipsService {
  constructor(private readonly dataSource: DataSource) {}

  async createWithPayment(dto: CreateMembershipDto) {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1. Obtener o crear cliente
      let finalClientId: string;
      if (dto.client_id) {
        finalClientId = dto.client_id;
      } else {
        if (!dto.client_document || !dto.client_name || !dto.client_email) {
          throw new BadRequestException('Must provide client_id or full client details (document, name, email)');
        }
        let client = await queryRunner.manager.findOneBy(Client, { document_id: dto.client_document });
        if (!client) {
          client = queryRunner.manager.create(Client, {
            document_id: dto.client_document,
            name: dto.client_name,
            email: dto.client_email,
          });
          client = await queryRunner.manager.save(client);
        }
        finalClientId = client.id;
      }

      // 2. Validar que no tenga mensualidad activa en la sede
      const existingMembership = await queryRunner.manager.findOneBy(Membership, {
        client_id: finalClientId,
        parking_lot_id: dto.parking_lot_id,
        status: MembershipStatus.ACTIVE,
      });

      if (existingMembership) {
        throw new ConflictException('Client already has an active membership in this parking lot');
      }

      // 3. Crear Membresía (30 días)
      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + 30);
      
      const startDateStr = startDate.toISOString().split('T')[0];
      const endDateStr = endDate.toISOString().split('T')[0];

      const membership = queryRunner.manager.create(Membership, {
        client_id: finalClientId,
        parking_lot_id: dto.parking_lot_id,
        start_date: startDateStr,
        end_date: endDateStr,
        amount: dto.amount,
        status: MembershipStatus.ACTIVE,
      });
      const savedMembership = await queryRunner.manager.save(membership);

      // 4. Asociar vehículos
      for (const plate of dto.vehicles) {
        let vehicle = await queryRunner.manager.findOneBy(Vehicle, { plate });
        if (!vehicle) {
          vehicle = queryRunner.manager.create(Vehicle, {
            plate,
            client_id: finalClientId, 
          });
          vehicle = await queryRunner.manager.save(vehicle);
        }

        const membershipVehicle = queryRunner.manager.create(MembershipVehicle, {
          membership_id: savedMembership.id,
          vehicle_id: vehicle.id,
        });
        await queryRunner.manager.save(membershipVehicle);
      }

      // 5. Registrar el Pago
      const payment = queryRunner.manager.create(Payment, {
        amount: dto.amount,
        payment_method: dto.payment_method,
        paid_at: new Date(),
        membership_id: savedMembership.id,
      });
      await queryRunner.manager.save(payment);

      await queryRunner.commitTransaction();

      return {
        membership: savedMembership,
        payment,
      };
    } catch (error: unknown) {
      await queryRunner.rollbackTransaction();
      if (error instanceof ConflictException || error instanceof BadRequestException) {
        throw error;
      }
      if (error instanceof Error) {
        throw new InternalServerErrorException(`Failed to create membership: ${error.message}`);
      }
      throw new InternalServerErrorException('Failed to create membership');
    } finally {
      await queryRunner.release();
    }
  }

  async checkActiveMembership(clientId: string, dateStr: string) {
    const targetDate = new Date(dateStr);
    
    const active = await this.dataSource.getRepository(Membership)
      .createQueryBuilder('membership')
      .where('membership.client_id = :clientId', { clientId })
      .andWhere('membership.status = :status', { status: MembershipStatus.ACTIVE })
      .andWhere('membership.start_date <= :targetDate', { targetDate })
      .andWhere('membership.end_date >= :targetDate', { targetDate })
      .getOne();
      
    return {
      hasActiveMembership: !!active,
      membership: active || null
    };
  }
}
