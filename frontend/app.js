// Endereço da API Back-End.
// Usamos 127.0.0.1 para manter o mesmo padrão do CORS
// e permitir o funcionamento correto dos Cookies da Session.
const API_URL = 'http://127.0.0.1:3000';

// ============================================================
// CADASTRO DE USUÁRIO
// ============================================================

// Busca o formulário de cadastro na página.
// Se a página atual não tiver esse formulário, o valor será null.
const formCadastro = document.getElementById('formCadastro');

// Verifica se estamos na página de cadastro.
if (formCadastro) {
  formCadastro.addEventListener('submit', async function (event) {
    // Impede o recarregamento automático da página.
    event.preventDefault();

    // Captura os dados digitados no formulário.
    const nome = document.getElementById('nome').value;
    const email = document.getElementById('emailCadastro').value;
    const senha = document.getElementById('senhaCadastro').value;

    // Envia os dados para a rota de cadastro da API.
    const resposta = await fetch(`${API_URL}/usuarios`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },

      // Converte o objeto JavaScript para JSON.
      body: JSON.stringify({ nome, email, senha }),
    });

    // Converte a resposta da API para objeto JavaScript.
    const dados = await resposta.json();

    // Exibe a mensagem retornada pela API.
    document.getElementById('mensagemCadastro').textContent =
      dados.mensagem || 'Erro ao cadastrar usuário.';

    // Limpa o formulário após o envio.
    formCadastro.reset();
  });
}

// ============================================================
// LOGIN COM JWT
// ============================================================

const formLogin = document.getElementById('formLogin');

// Verifica se estamos na página de login com JWT.
if (formLogin) {
  formLogin.addEventListener('submit', async function (event) {
    event.preventDefault();

    // Captura os dados digitados no login.
    const email = document.getElementById('emailLogin').value;
    const senha = document.getElementById('senhaLogin').value;

    // Envia e-mail e senha para a rota de login.
    const resposta = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, senha }),
    });

    const dados = await resposta.json();

    if (resposta.ok) {
      // Exibe a mensagem de sucesso.
      document.getElementById('mensagemLogin').textContent = dados.mensagem;

      // Mostra a área onde o token JWT será exibido.
      document.getElementById('areaToken').style.display = 'block';

      // Exibe o token gerado pela API.
      document.getElementById('token').textContent = dados.access_token;

      // Mostra o link para a página protegida por JWT.
      document.getElementById('linkPerfil').style.display = 'block';
    } else {
      // Exibe mensagem de erro caso o login falhe.
      document.getElementById('mensagemLogin').textContent =
        dados.message || 'Erro ao realizar login.';

      // Esconde a área do token, pois o login não foi realizado.
      document.getElementById('areaToken').style.display = 'none';
      document.getElementById('linkPerfil').style.display = 'none';
    }
  });
}

// ============================================================
// ÁREA PROTEGIDA COM JWT
// ============================================================

const paginaPerfil = document.getElementById('paginaPerfil');

// Verifica se estamos na página perfil.html.
if (paginaPerfil) {
  const campoToken = document.getElementById('campoToken');
  const botaoValidar = document.getElementById('botaoValidar');
  const mensagemPerfil = document.getElementById('mensagemPerfil');
  const dadosUsuario = document.getElementById('dadosUsuario');

  botaoValidar.addEventListener('click', async function () {
    // Captura o token colado pelo usuário.
    const token = campoToken.value;

    // Se o campo estiver vazio, não faz a requisição.
    if (!token) {
      mensagemPerfil.textContent = 'Informe um token para acessar.';
      dadosUsuario.style.display = 'none';
      return;
    }

    // Envia o token no Header Authorization.
    // Esse é o padrão Bearer Token.
    const resposta = await fetch(`${API_URL}/auth/privada`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const dados = await resposta.json();

    if (resposta.ok) {
      // Exibe a mensagem retornada pela rota protegida.
      mensagemPerfil.textContent = dados.mensagem;

      // Exibe os dados do usuário autenticado.
      // O campo pode ser id ou sub, dependendo do payload do JWT.
      document.getElementById('idUsuario').textContent =
        dados.usuario?.sub || dados.usuario?.id || 'Não informado';

      document.getElementById('emailUsuario').textContent =
        dados.usuario?.email || 'Não informado';

      dadosUsuario.style.display = 'block';
    } else {
      // Se o token for inválido ou estiver ausente,
      // a API retorna erro e escondemos os dados do usuário.
      mensagemPerfil.textContent = dados.message || 'Acesso negado.';
      dadosUsuario.style.display = 'none';
    }
  });
}

// ============================================================
// LOGIN COM SESSION E COOKIE
// ============================================================

const paginaSession = document.getElementById('paginaSession');

// Verifica se estamos na página session.html.
if (paginaSession) {
  const formSessionLogin = document.getElementById('formSessionLogin');
  const mensagemSession = document.getElementById('mensagemSession');
  const dadosSession = document.getElementById('dadosSession');

  // ------------------------------------------------------------
  // LOGIN COM SESSION
  // ------------------------------------------------------------

  formSessionLogin.addEventListener('submit', async function (event) {
    event.preventDefault();

    // Captura os dados digitados no formulário.
    const email = document.getElementById('emailSession').value;
    const senha = document.getElementById('senhaSession').value;

    // Envia os dados para a rota de login com Session.
    const resposta = await fetch(`${API_URL}/auth/session-login`, {
      method: 'POST',

      // Permite que o navegador receba e envie Cookies.
      // Sem isso, a Session não será mantida entre requisições.
      credentials: 'include',

      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, senha }),
    });

    const dados = await resposta.json();

    if (resposta.ok) {
      // Exibe mensagem de sucesso.
      mensagemSession.textContent = dados.mensagem;

      // Exibe os dados retornados pela API.
      document.getElementById('idSession').textContent = dados.usuario.id;
      document.getElementById('nomeSession').textContent = dados.usuario.nome;
      document.getElementById('emailSessionUsuario').textContent =
        dados.usuario.email;

      dadosSession.style.display = 'block';
    } else {
      mensagemSession.textContent =
        dados.message || 'Erro ao realizar login com session.';

      dadosSession.style.display = 'none';
    }

    formSessionLogin.reset();
  });

  // ------------------------------------------------------------
  // VERIFICAR ÁREA PROTEGIDA POR SESSION
  // ------------------------------------------------------------

  document
    .getElementById('botaoVerificarSession')
    .addEventListener('click', async function () {
      // Não enviamos token manualmente.
      // O navegador envia automaticamente o Cookie da Session.
      const resposta = await fetch(`${API_URL}/auth/session-area`, {
        method: 'GET',

        // Necessário para enviar o Cookie junto da requisição.
        credentials: 'include',
      });

      const dados = await resposta.json();

      if (resposta.ok) {
        mensagemSession.textContent = dados.mensagem;

        document.getElementById('idSession').textContent = dados.usuario.id;
        document.getElementById('nomeSession').textContent = dados.usuario.nome;
        document.getElementById('emailSessionUsuario').textContent =
          dados.usuario.email;

        dadosSession.style.display = 'block';
      } else {
        mensagemSession.textContent =
          dados.message || 'Sessão não encontrada.';

        dadosSession.style.display = 'none';
      }
    });

  // ------------------------------------------------------------
  // LOGOUT DA SESSION
  // ------------------------------------------------------------

  document
    .getElementById('botaoLogoutSession')
    .addEventListener('click', async function () {
      // Chama a rota que destrói a Session no servidor.
      const resposta = await fetch(`${API_URL}/auth/session-logout`, {
        method: 'POST',
        credentials: 'include',
      });

      const dados = await resposta.json();

      mensagemSession.textContent = dados.mensagem;

      // Esconde os dados do usuário após o logout.
      dadosSession.style.display = 'none';
    });
}