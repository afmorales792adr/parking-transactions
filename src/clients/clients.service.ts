import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Client } from './entities/client.entity';
import { CreateClientDto } from './dto/create-client.dto';

@Injectable()
export class ClientsService {
  constructor(
    @InjectRepository(Client)
    private readonly clientRepo: Repository<Client>,
  ) {}

  async create(dto: CreateClientDto): Promise<Client> {
    const existing = await this.clientRepo.findOneBy({ document_id: dto.document_id });
    if (existing) {
      throw new ConflictException(`Client with document ${dto.document_id} already exists`);
    }

    const client = this.clientRepo.create(dto);
    return this.clientRepo.save(client);
  }

  async findByDocumentId(document_id: string): Promise<Client> {
    const client = await this.clientRepo.findOneBy({ document_id });
    if (!client) {
      throw new NotFoundException(`Client with document ${document_id} not found`);
    }
    return client;
  }
}
