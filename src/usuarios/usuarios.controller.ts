import { Controller, Body, Post } from '@nestjs/common';
import { UsuariosService } from './usuarios.service';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('Usuarios')
@Controller('usuarios')
export class UsuariosController {
    constructor(private usuariosService:UsuariosService){}
    @Post()
    @ApiOperation({ summary: 'Cadastrar um novo usuario'})
    @ApiResponse({ status: 201, description: 'USuario cadastradno com sucesso'})
    @ApiResponse({status:400, description: 'Dados inválidos'})
    criar(@Body() createUsuarioDto:CreateUsuarioDto) {
        return this.usuariosService.criar(createUsuarioDto);
    }

}
