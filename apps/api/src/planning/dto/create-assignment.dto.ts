import { IsDateString, IsOptional, IsString, MinLength } from "class-validator";

export class CreateAssignmentDto {
  @IsOptional()
  @IsString()
  moduleId?: string;

  @IsString()
  @MinLength(2)
  title!: string;

  @IsDateString()
  dueAt!: string;
}
