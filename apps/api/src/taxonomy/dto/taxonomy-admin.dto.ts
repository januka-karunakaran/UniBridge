import { IsInt, IsOptional, IsString, Max, Min, MinLength } from "class-validator";

export class CreateUniversityDto {
  @IsString()
  @MinLength(2)
  code!: string;

  @IsString()
  @MinLength(2)
  name!: string;

  @IsOptional()
  @IsString()
  country?: string;
}

export class CreateProgrammeDto {
  @IsString()
  universityId!: string;

  @IsString()
  @MinLength(2)
  code!: string;

  @IsString()
  @MinLength(2)
  name!: string;
}

export class CreateModuleDto {
  @IsString()
  programmeId!: string;

  @IsString()
  @MinLength(2)
  code!: string;

  @IsString()
  @MinLength(2)
  title!: string;

  @IsInt()
  @Min(1)
  @Max(12)
  semester!: number;
}
