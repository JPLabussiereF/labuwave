# Decisões

| Assunto | Decisão | Motivo |
| --- | --- | --- |
| Tecnologia | Angular com Capacitor e parte nativa em Java | Um site instalável não consegue varrer as músicas do celular sozinho |
| Músicas | O app toca o que já está no aparelho e não baixa músicas | Mantém o app simples e respeita os termos das plataformas |
| Áudios do WhatsApp | Ficam fora da lista quando o título é só `AUD-...-WA...` | Não são músicas identificadas; as que têm título gravado continuam aparecendo |
| Tocador | Media3, do Google, dentro de um serviço do Android | Já traz fila, tela de bloqueio, fone e pausa em ligações |
| Servidor | Nenhum na primeira versão | As músicas ficam no celular, sem mensalidade |
| Dados | Playlists, curtidas e letras em SQLite | Os arquivos de música não são duplicados |
| Música que muda de pasta | Reconhecida por título, artista e duração | Não perde a letra nem sai das playlists |
| Troca de celular | Um arquivo de backup | Resolve sem conta nem sincronização |
| Atualização | Cabo USB no desenvolvimento e aviso no app nas versões prontas | É de graça e quase não exige abrir o GitHub |
| Telas | Mobile first, a partir de 360 px, até tablet | O Galaxy A14 5G com Android 15 é a referência de desempenho |
| Identificação | `com.labussiere.labuwave` | Não pode mudar depois da primeira instalação |

## Fora da primeira versão

- Conta com login e sincronização
- Outras pessoas usando
- Catálogo de música livre
- Lista "quero ter"
- Play Store
