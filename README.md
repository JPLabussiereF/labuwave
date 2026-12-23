<img src="docs/icone.svg" width="96" alt="Ícone do Labuwave">

# Labuwave

Player de música para Android que encontra sozinho as músicas que já estão no celular. Roxo, com capas grandes, feito para usar com uma mão só.

O projeto está no começo. O andamento fica em [docs/proximos-passos.md](docs/proximos-passos.md).

## Primeira versão

- Listar e buscar as músicas do celular
- Tocar com a tela apagada
- Playlists e curtidas
- Letra colada manualmente
- Backup em um arquivo, para trocar de celular

## Tecnologias

Angular nas telas, Capacitor como ponte e Java na parte nativa do Android. Os motivos estão em [docs/decisoes.md](docs/decisoes.md).

## Como rodar

Requisitos: Node 24 e Android Studio 2026.1.4 ou mais novo.

```
npm install
npm start
```

Para instalar no celular conectado por USB:

```
npm run build
npx cap sync android
npx cap run android
```

## Testes

```
npm test
```
