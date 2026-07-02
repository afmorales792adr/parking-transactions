import { configure } from '@vendia/serverless-express';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Callback, Context, Handler } from 'aws-lambda';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

let cachedServer: Handler;

async function bootstrap() {
  if (!cachedServer) {
    const app = await NestFactory.create(AppModule);

    // Global validation pipe
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );

    // Configurar filter global
    app.useGlobalFilters(new HttpExceptionFilter());

    // Configuración de Swagger
    const serverUrl = process.env.IS_OFFLINE ? '/' : '/dev';
    const config = new DocumentBuilder()
      .setTitle('Parking Transactions API')
      .setDescription('The parking transactions API description')
      .setVersion('1.0')
      .addServer(serverUrl)
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);

    app.enableCors();
    await app.init();

    const expressApp = app.getHttpAdapter().getInstance();
    cachedServer = configure({ app: expressApp });
  }
  return cachedServer;
}

export const handler: Handler = async (event: any, context: Context, callback: Callback) => {
  const server = await bootstrap();
  return server(event, context, callback);
};
