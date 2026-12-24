import { DocumentBuilder } from "@nestjs/swagger";

export const openApiConfig = new DocumentBuilder().setTitle("API").setVersion("0.0.1").build();
