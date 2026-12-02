import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {

    @ApiProperty({
        example: 'Fernanda',
        description: 'E-mal do usuario'
    })
    @IsEmail()
    @IsNotEmpty()
    email!:string;

    @ApiProperty({
        example: '123456',
        description: 'Senha do usuario'
    })
    @IsString()
    @IsNotEmpty()
    senha!:string;
}