import { IsDateString, IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min, MinLength } from "class-validator";

export class CreateStudyGoalDto {
  @IsOptional()
  @IsUUID()
  moduleId?: string;

  @IsString()
  @MinLength(2)
  @MaxLength(200)
  title!: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  targetHours?: number;

  @IsOptional()
  @IsDateString()
  dueAt?: string;
}
