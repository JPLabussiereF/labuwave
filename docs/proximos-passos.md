# Próximos passos

## 0. Preparação

- [x] Escolher o nome
- [x] Instalar Git, Node e Android Studio
- [x] Publicar o repositório
- [x] Colocar a documentação no repositório

## 1. App vazio no celular

- [x] Criar o projeto Angular com Capacitor
- [x] Instalar no A14 pelo cabo USB
- [x] Colocar o ícone
- [x] Criar a chave de assinatura e guardar em dois lugares fora do repositório

## 2. Tocar música de verdade

- [x] Pedir permissão e listar os áudios do celular
- [x] Tocar, pausar, avançar e voltar
- [x] Continuar tocando com a tela apagada por 30 minutos (parece ter passado; ver o aviso no README)
- [x] Controlar pela tela de bloqueio
- [ ] Pausar quando o fone for desconectado (`setHandleAudioBecomingNoisy(true)` no `PlaybackService.java`)
- [ ] Testar com um fone: pausar e avançar pelos botões, e desconectar com a música tocando
- [x] Pausar quando chegar uma ligação

## 3. Estante e busca

- [x] Montar a Estante com as capas
- [ ] Mostrar o progresso da música na Estante e pular para um ponto
- [ ] Montar a lista com busca
- [ ] Conferir em 360 px, em celular grande e em tablet

## 4. Playlists e curtidas

- [ ] Criar o banco SQLite
- [ ] Criar, renomear e apagar playlists
- [ ] Curtir e filtrar curtidas
- [ ] Escrever os testes automáticos das playlists

## 5. Backup

- [ ] Exportar músicas, playlists, curtidas e letras num arquivo
- [ ] Importar esse arquivo num app recém-instalado
- [ ] Escrever os testes automáticos do backup

## 6. Letra

- [ ] Colar, editar e apagar a letra de uma música
- [ ] Conferir que a letra entra e volta no backup

## 7. Versões

- [ ] Fazer o GitHub gerar o app a cada versão
- [ ] Avisar dentro do app quando houver versão nova
- [ ] Atualizar por cima sem perder dados
- [ ] Usar por uma semana sem voltar ao player antigo
