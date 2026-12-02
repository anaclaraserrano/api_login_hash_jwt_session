import {
  // Decorators utilizados para definir as rotas da API.
  Controller,
  Body,
  Post,
  Get,

  // Permite acessar informações da requisição HTTP.
  Req,

  // Exceção utilizada para retornar erro 401 (Unauthorized).
  UnauthorizedException,

  // Utilizado para proteger rotas através de Guards.
  UseGuards,
} from '@nestjs/common';

// Serviço responsável pela autenticação dos usuários.
import { AuthService } from './auth.service';

// DTO responsável por receber e validar os dados do login.
import { LoginDto } from './dto/login.dto';

// Guard responsável por validar o token JWT.
import { AuthGuard } from './auth.guard';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('Autenticação')
@Controller('auth')
export class AuthController {

  // Injeta o AuthService para utilizar suas regras de negócio.
  constructor(private authService: AuthService) {}

  // ============================================================
  // LOGIN COM JWT
  // ============================================================

  // Recebe o e-mail e a senha do usuário.
  // Caso as credenciais estejam corretas, retorna um JWT.
  @Post('login')
  @ApiOperation({summary: 'Realizar login do usuario'})
  @ApiResponse({ status: 200, description:'Login realizado com sucesso'})
  @ApiResponse({ status: 2401, description:'Email ou senha inválidos'})
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  // ============================================================
  // ROTA PÚBLICA
  // ============================================================

  // Exemplo de rota pública.
  // Pode ser acessada por qualquer pessoa, mesmo sem autenticação.
  @Get('publica')
  @ApiOperation({summary: 'Acessar a rota pública'})
  @ApiResponse({ status: 200, description:'Rota acessada com sucesso'})
  rotaPublica() {
    return {
      mensagem: 'Esta é uma rota pública. Qualquer pessoa pode acessar.',
    };
  }

  // ============================================================
  // ROTA PRIVADA COM JWT
  // ============================================================

  // O AuthGuard será executado antes desta rota.
  // Caso o token seja inválido ou não exista,
  // o acesso será bloqueado.
  @UseGuards(AuthGuard)

  @Get('privada')
  @ApiBearerAuth('Acess-token')
  @ApiOperation({summary: 'Acessar rota privada'})
  @ApiResponse({ status: 200, description:'Acesso autorizado'})
  @ApiResponse({ status: 2401, description:'Token inválido ou ausente'})
  rotaPrivada(@Req() req) {

    // Se o Guard validou o token,
    // ele armazenou o usuário em req.user.
    return {
      mensagem: 'Token válido! Bem-vindo à área protegida.',
      usuario: req.user,
    };
  }

  // ============================================================
  // LOGIN COM SESSION
  // ============================================================

  // Recebe o e-mail e a senha do usuário.
  // Caso estejam corretos, cria uma Session.
  @Post('session-login')
  async sessionLogin(@Body() loginDto: LoginDto, @Req() req) {

    // Valida as credenciais do usuário.
    const usuario = await this.authService.loginComSession(loginDto);

    // Armazena os dados do usuário na Session.
    // A partir deste momento, o servidor passa
    // a reconhecer esse usuário.
    req.session.usuario = usuario;

    // Retorna uma mensagem de sucesso.
    return {
      mensagem: 'Login com session realizado com sucesso!',
      usuario,
    };
  }

  // ============================================================
  // ÁREA PROTEGIDA POR SESSION
  // ============================================================

  // Só pode ser acessada se existir uma Session válida.
  @Get('session-area')
  sessionArea(@Req() req) {

    // Verifica se existe um usuário armazenado
    // dentro da Session.
    if (!req.session.usuario) {
      throw new UnauthorizedException(
        'Sessão não encontrada. Faça login.',
      );
    }

    // Caso exista uma Session válida,
    // retorna os dados do usuário.
    return {
      mensagem: 'Você acessou uma área protegida por session!',
      usuario: req.session.usuario,
    };
  }

  // ============================================================
  // LOGOUT DA SESSION
  // ============================================================

  // Remove a Session armazenada no servidor.
  @Post('session-logout')
  sessionLogout(@Req() req) {

    // Destrói completamente a Session.
    req.session.destroy();

    return {
      mensagem: 'Logout realizado com sucesso.',
    };
  }
}