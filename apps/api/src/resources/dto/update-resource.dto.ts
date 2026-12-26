import { ResourceVisibility } from "@prisma/client";
import { IsEnum, IsOptional, IsString, MinLength } from "class-validator";

export class UpdateResourceDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  title?: string;

  @IsOptional()
  @IsEnum(ResourceVisibility)
  visibility?: ResourceVisibility;
}

export class FlagResourceDto {
  @IsString()
  @MinLength(5)
  reason!: string;
}
