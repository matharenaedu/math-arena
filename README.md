# Math Arena Kids — versão 3.3: Aventura em tela cheia

Jogo educativo de plataforma 2D com arte em estilo 3D (2.5D), em português.

## Vila dos Exploradores

Nova área central original com navegação em quatro direções, eixo de salto vertical, coordenadas espaciais e câmera em perspectiva que acompanha o personagem. O cenário utiliza elementos ilustrados (sprites) em um espaço projetado, em vez de modelos 3D poligonais; não exige WebGL ou bibliotecas externas.

- Explore a vila livremente, visite a cabana e o quiosque, procure seis estrelas e converse com o guia.
- Os portais da floresta e do lago abrem a lista das cinco fases de cada mundo.
- O guia oferece orientação e pode iniciar um deslocamento assistido até os portais.
- Use setas/WASD, analógico na tela ou toque no chão. O deslocamento assistido calcula um caminho que evita as decorações.
- Espaço ou botão Pular para saltar. E, Enter ou botão Interagir perto de um portal/guia.
- Controles físicos compatíveis com a Gamepad API: analógico esquerdo para andar, primeiro botão para pular, segundo para interagir (dependendo do navegador/dispositivo).
- Mapa reduzido para localização; as seis estrelas coletadas permanecem salvas no dispositivo.
- A opção de selecionar uma fase diretamente continua disponível.
- As fases de plataforma lateral ocupam toda a área disponível da tela. Ao entrar por um portal, a opção de retorno volta à vila.
- Habilidades individuais dos animais, câmera rotacionável, mundos 3D poligonais, animações quadro a quadro e outros modos permanecem propostas futuras.

## Tela cheia

- A vila e as fases ocupam toda a área da tela, com personagens e cenários sem esticar.
- O jogo tenta ativar o modo tela cheia ao iniciar. Use o botão ⛶ para alternar; caso o navegador não permita, o jogo ainda ocupa a área visível da página.
- Os controles aparecem sobre o cenário. Em celulares, a orientação horizontal oferece uma visão mais ampla das plataformas.

## Infantil 1

Dez fases curtas, divididas em dois mundos de cinco fases. Todas podem ser jogadas livremente, sem bloqueios por desempenho.

| Mundo | Fase | Aprendizagem |
|---|---|---|
| Floresta das descobertas | Jardim das cores | Reconhecer cores |
| Floresta das descobertas | Trilha das formas | Reconhecer círculos |
| Floresta das descobertas | Vale dos tamanhos | Comparar tamanhos |
| Floresta das descobertas | Amigos da floresta | Associar figuras iguais |
| Floresta das descobertas | Cabanas do alto e de baixo | Orientação espacial |
| Lago das aventuras | Pomar de um, dois, três | Contar de 1 a 3 |
| Lago das aventuras | Cestas do lago | Comparar quantidades |
| Lago das aventuras | Ponte das cores | Completar padrões |
| Lago das aventuras | As portas das formas | Distinguir formas |
| Lago das aventuras | Festa dos exploradores | Revisar cores, tamanhos e quantidades |

As fases combinam coleta, caminhada e salto, contagem progressiva e estações de desafios visuais alcançadas dentro do cenário. Todas incluem instruções faladas quando o navegador oferece síntese de voz.

## Progressão planejada

| Etapa | Mundos | Fases | Situação |
|---|---:|---:|---|
| Infantil 1 | 2 | 10 | Implementado |
| Infantil 2 | 3 | 15 | Planejado |
| Infantil 3 | 4 | 20 | Planejado |
| Infantil 4 | 5 | 25 | Planejado |
| Infantil 5 | 6 | 30 | Planejado |
| Total | 20 | 100 | 10 disponíveis |

A distribuição dos conteúdos deve ser adaptada à faixa etária adotada pela instituição. O Infantil 1 é uma etapa de exploração: reconhecimento e exploração visual, escuta e atividades concretas simples. As atividades não representam avaliação formal da aprendizagem.

## Recursos

- 10 personagens: Bolt, Pando, Juma, Lumi, Lola, Capi, Nino, Pingo, Teko e Aru.
- Duas paisagens originais para as fases, uma vila com arte própria, plataformas e estrelas opcionais.
- Sem contagem regressiva, publicidade, inimigos que machucam, perdas de vida ou cadastro.
- Controle por setas, espaço e botões na tela; toque nas figuras ou nos baús para deslocamento assistido.
- Nos desafios visuais, selecione as respostas tocando nas figuras ou com o teclado.
- Progresso armazenado no próprio dispositivo, mantendo as fases iniciais anteriores.
- Os animais têm física compartilhada; suas animações utilizam a pose-base com bob, inclinação e salto. Habilidades individuais e animações quadro a quadro permanecem planejadas.

## Testar em computador

Extraia o ZIP inteiro; todos os arquivos ficam na mesma pasta. No terminal, na pasta extraída:

```bash
python -m http.server 8000
```

Abra http://localhost:8000/. Se abrir o HTML diretamente, os recursos PWA e o modo offline não estarão disponíveis.

## Publicar no GitHub Pages

1. Faça backup da versão anterior antes de publicar.
2. Extraia o ZIP. Todos os arquivos devem ficar juntos, na raiz, sem criar pasta assets/.
3. Envie todo o conteúdo da raiz extraída (inclusive as imagens PNG) para a raiz da branch que publica o site.
4. Confirme a atualização e teste o endereço do GitHub Pages.
5. Se a interface anterior continuar aparecendo, recarregue a página. O service worker utiliza uma nova versão de cache.

O projeto não requer compilação, bibliotecas externas, servidor de dados ou credenciais.

## Verificação

Os testes automatizados validaram movimento em quatro direções, salto, navegação assistida por toque, desvio de obstáculos, coleta e persistência das seis estrelas, guia, dois portais com cinco fases cada, retorno à vila e conclusão das dez fases. A vila e os cenários foram renderizados em Canvas. Ainda é necessário validar o layout, a frequência de quadros, o controle físico, os gestos e a síntese de voz em navegadores e dispositivos reais.
