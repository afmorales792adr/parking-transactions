import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Client } from '../../clients/entities/client.entity';
import { MembershipVehicle } from '../../memberships/entities/membership-vehicle.entity';

@Entity('vehicles')
export class Vehicle {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', unique: true })
  plate!: string;

  @Column({ type: 'uuid', nullable: true })
  client_id!: string | null;

  @ManyToOne(() => Client, (client) => client.vehicles, { nullable: true })
  @JoinColumn({ name: 'client_id' })
  client!: Client | null;

  @CreateDateColumn({ type: 'timestamp' })
  created_at!: Date;

  @OneToMany(() => MembershipVehicle, (mv) => mv.vehicle)
  membershipVehicles!: MembershipVehicle[];
}
