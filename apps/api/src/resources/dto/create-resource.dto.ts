import { IsEnum, IsOptional, IsString, IsUUID, MaxLength, MinLength } from "class-validator";
import { ResourceVisibility } from "@prisma/client";

export class CreateResourceDto {
  @IsUUID()
  moduleId!: string;

  @IsOptional()
  @IsUUID()
  assetId?: string;

  @IsString()
  @MinLength(2)
  @MaxLength(200)
  title!: string;

  @IsString()
  @MaxLength(40)
  kind!: string;

  @IsOptional()
  @IsEnum(ResourceVisibility)
  visibility?: ResourceVisibility;
}
