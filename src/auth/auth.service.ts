import { Injectable, UnauthorizedException } from '@nestjs/common';

// Função do bcrypt usada para comparar
// a senha digitada com o hash salvo no banco.
import { compare } from 'bcrypt';

import { LoginDto } from './dto/login.dto';
import { Usuario } from './interface/usuario.interface';

// Serviço responsável por executar comandos no banco de dados.
import { DatabaseService } from 'src/database/database.service';

// Serviço responsável por gerar o token JWT.
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    // Permite acessar o banco de dados.
    private databaseService: DatabaseService,

    // Permite gerar o token JWT.
    private jwtService: JwtService,
  ) {}

  // ============================================================
  // LOGIN COM JWT
  // ============================================================

  async login(loginDto: LoginDto) {
    // Recebe o e-mail e a senha enviados no corpo da requisição.
    const { email, senha } = loginDto;

    // Busca no banco um usuário com o e-mail informado.
    const resultado = await this.databaseService.query(
      `
        SELECT id, nome, email, senha
        FROM usuario
        WHERE email = ?
      `,
      [email],
    );

    // Converte o resultado da consulta para uma lista de usuários.
    const usuarios = resultado as Usuario[];

    // Como o e-mail deve ser único, pegamos o primeiro resultado.
    const usuario = usuarios[0];

    // Se nenhum usuário for encontrado, o login é negado.
    if (!usuario) {
      throw new UnauthorizedException('Email ou senha inválidos');
    }

    // Compara a senha digitada com o hash salvo no banco.
    const senhaValida = await compare(senha, usuario.senha);

    // Se a senha não for válida, o login é negado.
    if (!senhaValida) {
      throw new UnauthorizedException('Email ou senha inválidos');
    }

    // Payload é o conteúdo que será colocado dentro do token.
    // Não colocamos senha nem informações sensíveis.
    const payload = {
      id: usuario.id,
      email: usuario.email,
    };

    // Gera o token JWT com base no payload.
    const token = this.jwtService.sign(payload);

    // Retorna a mensagem, o token e alguns dados do usuário.
    return {
      mensagem: 'Login realizado com sucesso',
      access_token: token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
      },
    };
  }

  // ============================================================
  // LOGIN COM SESSION
  // ============================================================

  async loginComSession(loginDto: LoginDto) {
    // Recebe o e-mail e a senha enviados no corpo da requisição.
    const { email, senha } = loginDto;

    // Busca no banco um usuário com o e-mail informado.
    const resultado = await this.databaseService.query(
      `
        SELECT id, nome, email, senha
        FROM usuario
        WHERE email = ?
      `,
      [email],
    );

    // Converte o resultado da consulta para uma lista de usuários.
    const usuarios = resultado as Usuario[];

    // Pega o primeiro usuário encontrado.
    const usuario = usuarios[0];

    // Se o usuário não existir, o login é negado.
    if (!usuario) {
      throw new UnauthorizedException('Email ou senha inválidos.');
    }

    // Compara a senha digitada com o hash salvo no banco.
    const senhaValida = await compare(senha, usuario.senha);

    // Se a senha não for válida, o login é negado.
    if (!senhaValida) {
      throw new UnauthorizedException('Email ou senha inválidos.');
    }

    // No login com Session, não geramos JWT.
    // Apenas retornamos os dados que serão armazenados na Session.
    return {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
    };
  }
}