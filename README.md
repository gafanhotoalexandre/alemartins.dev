# Índice — Órbita

Como seria meu portfólio se eu pudesse levar as ferramentas de hoje pra 2003?

|                       [Hoje](https://alemartins.dev.br/?edicao=hoje)                        |                           [2003](https://alemartins.dev.br/?edicao=2003)                           |
| :-----------------------------------------------------------------------------------------: | :------------------------------------------------------------------------------------------------: |
| [![Capa do dublê. em tons de salmão, com duas respostas 503](docs/hoje.jpg)](docs/hoje.jpg) | [![A mesma capa com acabamento metálico e a terceira resposta, 200](docs/2003.jpg)](docs/2003.jpg) |

Pra experimentar, abra o [dublê.](https://alemartins.dev.br/?edicao=hoje#duble), simule dois POSTs e clique no planeta ao lado da marca. Faça a terceira chamada em 2003. A sequência continua de onde você parou.

## O que dá pra testar

Além do dublê., você pode conferir quem está usando uma porta no [Airlock](https://alemartins.dev.br/#airlock), comparar dois JSONs no [Paralelo](https://alemartins.dev.br/#paralelo), cadastrar e consultar um cliente no [CustomersHub](https://alemartins.dev.br/#customershub) e ajustar uma foto no [recortes.](https://alemartins.dev.br/#recortes).

Os exemplos rodam no navegador com dados fictícios. Só a preferência de edição fica salva. As duas edições usam o mesmo HTML. Desenhei as capas com formas paramétricas em SVG e usei CSS pra mudar o acabamento. Dá pra [comparar as capas](https://alemartins.dev.br/#indice) arrastando o divisor.

## Rodar localmente

Com Node 24 e npm 11, execute

```sh
npm ci
npm run dev
```

O Vite gera o índice a partir das capas no `index.html`. Sem JavaScript, os links levam às seções em sequência.

Para conferir a versão de produção e rodar os testes, execute

```sh
npm run build
npm run test:install
npm test
```

O build verifica o TypeScript e gera o site estático em `dist/`. O Playwright inicia o preview na porta 4183. A instalação dos navegadores só precisa ser repetida quando a versão do Playwright mudar.
