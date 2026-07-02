import { Injectable } from '@nestjs/common';
import { DataSource, Between } from 'typeorm';
import { Payment } from '../payments/entities/payment.entity';
import { Membership } from '../memberships/entities/membership.entity';
import { ParkingSession } from '../parking-sessions/entities/parking-session.entity';

@Injectable()
export class ReportsService {
  constructor(private readonly dataSource: DataSource) {}

  async getDailySummary(dateStr?: string) {
    const targetDate = dateStr ? new Date(dateStr) : new Date();
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    const payments = await this.dataSource
      .getRepository(Payment)
      .find({
        where: {
          paid_at: Between(startOfDay, endOfDay)
        }
      });

    let income_memberships = 0;
    let income_parking = 0;

    for (const p of payments) {
      if (p.membership_id) {
        income_memberships += Number(p.amount);
      }
      if (p.parking_session_id) {
        income_parking += Number(p.amount);
      }
    }

    const total_collected = income_memberships + income_parking;

    const membershipsSold = await this.dataSource
      .getRepository(Membership)
      .count({
        where: {
          created_at: Between(startOfDay, endOfDay)
        }
      });

    const entriesToday = await this.dataSource
      .getRepository(ParkingSession)
      .count({
        where: {
          entry_at: Between(startOfDay, endOfDay)
        }
      });

    return {
      date: startOfDay.toISOString().split('T')[0],
      total_collected,
      income_breakdown: {
        memberships: income_memberships,
        parking_sessions: income_parking
      },
      memberships_sold: membershipsSold,
      entries_today: entriesToday,
    };
  }
}
