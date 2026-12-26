import { IsIn, IsString, MinLength } from "class-validator";

export class TranslateGlossaryDto {
  @IsString()
  @MinLength(2)
  text!: string;

  @IsIn(["en", "ta", "si"])
  targetLanguage!: "en" | "ta" | "si";
}
