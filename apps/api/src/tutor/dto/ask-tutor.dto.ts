import { IsIn, IsOptional, IsString, IsUUID, MaxLength, MinLength } from "class-validator";

export class AskTutorDto {
  @IsUUID()
  moduleId!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(2000)
  question!: string;

  @IsOptional()
  @IsIn(["en", "ta", "si"])
  language?: "en" | "ta" | "si";
}
