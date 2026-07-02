import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index, OneToOne } from 'typeorm';
import { ParkingLot } from '../../parking-lots/entities/parking-lot.entity';
import { Payment } from '../../payments/entities/payment.entity';

export enum ParkingSessionStatus {
  OPEN = 'open',
  CLOSED = 'closed',
}

@Entity('parking_sessions')
@Index('IDX_UNIQUE_OPEN_SESSION', ['plate'], { unique: true, where: "status = 'open'" })
export class ParkingSession {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar' })
  plate!: string;

  @Column({ type: 'uuid' })
  parking_lot_id!: string;

  @ManyToOne(() => ParkingLot, (lot) => lot.parkingSessions)
  @JoinColumn({ name: 'parking_lot_id' })
  parkingLot!: ParkingLot;

  @Column({ type: 'timestamp' })
  entry_at!: Date;

  @Column({ type: 'timestamp', nullable: true })
  exit_at!: Date | null;

  @Column({ type: 'enum', enum: ParkingSessionStatus })
  status!: ParkingSessionStatus;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  amount_charged!: number | null;

  @CreateDateColumn({ type: 'timestamp' })
  created_at!: Date;

  @OneToOne(() => Payment, (payment) => payment.parkingSession)
  payment!: Payment;
}
