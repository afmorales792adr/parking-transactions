import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, JoinColumn, Check, OneToOne } from 'typeorm';
import { Membership } from '../../memberships/entities/membership.entity';
import { ParkingSession } from '../../parking-sessions/entities/parking-session.entity';

@Entity('payments')
@Check('CHK_PAYMENT_TARGET', '(membership_id IS NOT NULL) != (parking_session_id IS NOT NULL)')
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount!: number;

  @Column({ type: 'varchar' })
  payment_method!: string;

  @Column({ type: 'timestamp' })
  paid_at!: Date;

  @Column({ type: 'uuid', nullable: true })
  membership_id!: string | null;

  @OneToOne(() => Membership, (membership) => membership.payment, { nullable: true })
  @JoinColumn({ name: 'membership_id' })
  membership!: Membership | null;

  @Column({ type: 'uuid', nullable: true })
  parking_session_id!: string | null;

  @OneToOne(() => ParkingSession, (session) => session.payment, { nullable: true })
  @JoinColumn({ name: 'parking_session_id' })
  parkingSession!: ParkingSession | null;

  @CreateDateColumn({ type: 'timestamp' })
  created_at!: Date;
}
