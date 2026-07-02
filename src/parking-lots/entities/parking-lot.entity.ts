import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';
import { Membership } from '../../memberships/entities/membership.entity';
import { ParkingSession } from '../../parking-sessions/entities/parking-session.entity';

@Entity('parking_lots')
export class ParkingLot {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar' })
  name!: string;

  @Column({ type: 'varchar' })
  city!: string;

  @Column({ type: 'varchar' })
  address!: string;

  @CreateDateColumn({ type: 'timestamp' })
  created_at!: Date;

  @OneToMany(() => Membership, (membership) => membership.parkingLot)
  memberships!: Membership[];

  @OneToMany(() => ParkingSession, (session) => session.parkingLot)
  parkingSessions!: ParkingSession[];
}
