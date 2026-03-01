import { IsIn, IsOptional, IsString } from 'class-validator';

export class EventQueryDto {
  @IsOptional()
  @IsIn(['upcoming', 'live', 'completed'])
  status?: 'upcoming' | 'live' | 'completed';

  @IsOptional()
  @IsString()
  sport?: string;

  @IsOptional()
  @IsString()
  title?: string;
}
