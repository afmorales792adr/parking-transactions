import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { Membership } from './membership.entity';
import { Vehicle } from '../../vehicles/entities/vehicle.entity';

@Entity('membership_vehicles')
@Unique('UQ_MEMBERSHIP_VEHICLE', ['membership_id', 'vehicle_id'])
export class MembershipVehicle {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  membership_id!: string;

  @ManyToOne(() => Membership, (membership) => membership.membershipVehicles)
  @JoinColumn({ name: 'membership_id' })
  membership!: Membership;

  @Column({ type: 'uuid' })
  vehicle_id!: string;

  @ManyToOne(() => Vehicle, (vehicle) => vehicle.membershipVehicles)
  @JoinColumn({ name: 'vehicle_id' })
  vehicle!: Vehicle;

  @CreateDateColumn({ type: 'timestamp' })
  added_at!: Date;
}
