import { IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from "class-validator";

export class UpdateProfileDto {
  @IsOptional()
  @IsIn(["en", "ta", "si"])
  preferredLanguage?: "en" | "ta" | "si";

  @IsOptional()
  @IsString()
  @MaxLength(160)
  universityName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  programme?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(8)
  studyYear?: number;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  bio?: string;
}
