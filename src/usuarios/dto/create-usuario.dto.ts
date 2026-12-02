import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUsuarioDto {

    @ApiProperty({
        example:'Fernanda',
        description: 'Nome de usuario'
    })
    @IsString()
    @IsNotEmpty()
    nome!: string;

      @ApiProperty({
        example:'Fernanda@gmail.com',
        description: 'Email de usuario'
    })
    @IsEmail()
    @IsNotEmpty()
    email!:string;

      @ApiProperty({
        example:'123456',
        description: 'Senha de usuario'
    })
    @IsString()
    @IsNotEmpty()
    @MinLength(6)
    senha!:string;
}