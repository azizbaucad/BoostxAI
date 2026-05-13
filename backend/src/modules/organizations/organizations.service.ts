import { Injectable, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateOrganizationDto } from './dto/create-organization.dto';

@Injectable()
export class OrganizationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateOrganizationDto) {
    // Check if slug is unique
    const existing = await this.prisma.organization.findUnique({
      where: { slug: dto.slug },
    });
    if (existing) {
      throw new ConflictException('Organization slug already exists');
    }

    // Check if user already has an organization with this name
    const userOrg = await this.prisma.organizationMember.findFirst({
      where: { userId },
      include: { organization: true },
    });

    if (userOrg && userOrg.organization.name === dto.name) {
      throw new BadRequestException('You already have an organization with this name');
    }

    const organization = await this.prisma.organization.create({
      data: {
        name: dto.name,
        slug: dto.slug,
        members: {
          create: { userId, role: 'OWNER' },
        },
      },
    });

    return { id: organization.id };
  }
}