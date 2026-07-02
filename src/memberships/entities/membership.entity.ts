import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, OneToMany, OneToOne } from 'typeorm';
import { Client } from '../../clients/entities/client.entity';
import { ParkingLot } from '../../parking-lots/entities/parking-lot.entity';
import { MembershipVehicle } from './membership-vehicle.entity';
import { Payment } from '../../payments/entities/payment.entity';

export enum MembershipStatus {
  ACTIVE = 'active',
  EXPIRED = 'expired',
  CANCELLED = 'cancelled',
}

@Entity('memberships')
export class Membership {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  client_id!: string;

  @ManyToOne(() => Client, (client) => client.memberships)
  @JoinColumn({ name: 'client_id' })
  client!: Client;

  @Column({ type: 'uuid' })
  parking_lot_id!: string;

  @ManyToOne(() => ParkingLot, (lot) => lot.memberships)
  @JoinColumn({ name: 'parking_lot_id' })
  parkingLot!: ParkingLot;

  @Column({ type: 'date' })
  start_date!: string;

  @Column({ type: 'date' })
  end_date!: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount!: number;

  @Column({ type: 'enum', enum: MembershipStatus })
  status!: MembershipStatus;

  @CreateDateColumn({ type: 'timestamp' })
  created_at!: Date;

  @OneToMany(() => MembershipVehicle, (mv) => mv.membership)
  membershipVehicles!: MembershipVehicle[];

  @OneToOne(() => Payment, (payment) => payment.membership)
  payment!: Payment;
}
