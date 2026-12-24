import { IsInt, IsString, Max, MaxLength, Min } from "class-validator";

export class PresignUploadDto {
  @IsString()
  @MaxLength(200)
  fileName!: string;

  @IsString()
  @MaxLength(128)
  contentType!: string;

  @IsInt()
  @Min(1)
  @Max(52_428_800)
  sizeBytes!: number;
}
