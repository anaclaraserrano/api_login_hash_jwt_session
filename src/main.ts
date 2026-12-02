import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common'; 
import session from 'express-session';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe());
  app.enableCors({ 

  });

    const config = new DocumentBuilder()
    .setTitle('API de cadastro e login')
    .setDescription ('Documentação de API de autenticação desenvolvida na uc7')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: ' Authorization',
        in: 'header'
      },
      'acess-token'
    )
    .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api-docs',app, document);

 // origin: 'http://127.0.0.1:5500',
 // credentials: true,

//  app.use(
///    session({
 //     secret: process.env.SESSION_SECRET!,
//      resave: false,
 //     saveUninitialized: false,
 //     cookie: {
  //      maxAge: 1000 * 60 * 10,
 //     },
////    }),
//  );

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
