import { Injectable, ConflictException, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { ParkingSession, ParkingSessionStatus } from './entities/parking-session.entity';
import { RegisterEntryDto } from './dto/register-entry.dto';
import { RegisterExitDto } from './dto/register-exit.dto';
import { MembershipVehicle } from '../memberships/entities/membership-vehicle.entity';
import { MembershipStatus } from '../memberships/entities/membership.entity';
import { Payment } from '../payments/entities/payment.entity';

@Injectable()
export class ParkingSessionsService {
  private readonly RATE_PER_HOUR: number;

  constructor(
    private readonly dataSource: DataSource,
    private readonly configService: ConfigService,
    @InjectRepository(ParkingSession)
    private readonly sessionRepo: Repository<ParkingSession>,
  ) {
    this.RATE_PER_HOUR = Number(this.configService.get<number>('PARKING_RATE_PER_HOUR', 3000));
  }

  async registerEntry(dto: RegisterEntryDto) {
    const existing = await this.sessionRepo.findOneBy({
      plate: dto.plate,
      status: ParkingSessionStatus.OPEN
    });

    if (existing) {
      throw new ConflictException(`Vehicle ${dto.plate} already has an open session.`);
    }

    const session = this.sessionRepo.create({
      plate: dto.plate,
      parking_lot_id: dto.parking_lot_id,
      entry_at: new Date(),
      status: ParkingSessionStatus.OPEN,
    });

    return this.sessionRepo.save(session);
  }

  async registerExit(dto: RegisterExitDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      //evitar doble cobro por concurrencia
      const session = await queryRunner.manager
        .createQueryBuilder(ParkingSession, 'session')
        .setLock('pessimistic_write')
        .where('session.plate = :plate', { plate: dto.plate })
        .andWhere('session.status = :status', { status: ParkingSessionStatus.OPEN })
        .getOne();

      if (!session) {
        throw new NotFoundException(`No open session found for plate ${dto.plate}`);
      }

      // Cálculo de tarifa
      const exitTime = new Date();
      const diffMs = exitTime.getTime() - session.entry_at.getTime();
      const hours = Math.ceil(diffMs / (1000 * 60 * 60));

      let amountCharged = hours * this.RATE_PER_HOUR;

      // Verificación de Membresía Activa en la sede (Si tiene, costo $0)
      const activeMembershipQuery = await queryRunner.manager
        .createQueryBuilder(MembershipVehicle, 'mv')
        .innerJoin('mv.membership', 'membership')
        .innerJoin('mv.vehicle', 'vehicle')
        .where('vehicle.plate = :plate', { plate: dto.plate })
        .andWhere('membership.parking_lot_id = :parkingLotId', { parkingLotId: session.parking_lot_id })
        .andWhere('membership.status = :status', { status: MembershipStatus.ACTIVE })
        .getOne();

      if (activeMembershipQuery) {
        amountCharged = 0;
      }

      // Cerramos sesión
      session.exit_at = exitTime;
      session.status = ParkingSessionStatus.CLOSED;
      session.amount_charged = amountCharged;
      const savedSession = await queryRunner.manager.save(session);

      let savedPayment = null;

      // Registramos pago transaccional si hubo cobro
      if (amountCharged > 0) {
        const payment = queryRunner.manager.create(Payment, {
          amount: amountCharged,
          payment_method: dto.payment_method,
          paid_at: exitTime,
          parking_session_id: savedSession.id,
        });
        savedPayment = await queryRunner.manager.save(payment);
      }

      await queryRunner.commitTransaction();

      return {
        session: savedSession,
        payment: savedPayment,
      };

    } catch (error: unknown) {
      await queryRunner.rollbackTransaction();
      if (error instanceof NotFoundException) throw error;
      if (error instanceof Error) {
        throw new InternalServerErrorException(`Failed to process exit: ${error.message}`);
      }
      throw new InternalServerErrorException('Failed to process exit');
    } finally {
      await queryRunner.release();
    }
  }
}
