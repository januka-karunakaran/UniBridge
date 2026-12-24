import { IsDateString, IsString, IsUUID, MaxLength, MinLength } from "class-validator";

export class CreateBookingDto {
  @IsUUID()
  mentorId!: string;

  @IsUUID()
  moduleId!: string;

  @IsDateString()
  startsAt!: string;

  @IsDateString()
  endsAt!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(200)
  topic!: string;
}
